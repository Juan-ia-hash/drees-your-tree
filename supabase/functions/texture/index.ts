import { createClient } from "npm:@supabase/supabase-js@2";
import jpeg from "npm:jpeg-js@0.4.4";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: {
        headers: { Authorization: req.headers.get("Authorization") || "" },
      },
    });
    const query = new URL(req.url).searchParams,
      b = query.get("bucket")!,
      id = query.get("id")!;
    if (
      !["wraps", "originals", "scenes"].includes(b) ||
      !/^[a-f0-9]{32}$/.test(id)
    )
      throw Error();
    const { data } = await user.rpc("christmas", {
      op: b === "wraps" ? "visit" : "mine",
      p: { id },
    });
    if (data?.id !== id) throw Error();
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length > 5242880 || bytes[0] !== 255 || bytes[1] !== 216)
      throw Error();
    const {
      width,
      height,
      data: pixels,
    } = jpeg.decode(bytes, {
      useTArray: true,
      maxResolutionInMP: 4.3,
      maxMemoryUsageInMB: 100,
      tolerantDecoding: false,
    });
    if (!width || !height || Math.max(width, height) > 2048) throw Error();
    const file = crypto.randomUUID() + ".jpg";
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await admin.storage
      .from(b)
      .upload(
        b === "wraps" ? file : id + "/" + file,
        jpeg.encode({ width, height, data: pixels }, 90).data,
        { contentType: "image/jpeg" },
      );
    if (error) throw error;
    return Response.json({ file }, { headers });
  } catch {
    return Response.json(
      { error: "Imagen rechazada" },
      { headers, status: 400 },
    );
  }
});
