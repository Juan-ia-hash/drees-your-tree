import { createClient } from "@supabase/supabase-js";
import { get, set } from "idb-keyval";
const env = {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
};
export const db =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
    ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
        auth: { detectSessionInUrl: false },
      })
    : null;
export type Item = {
  color?: string;
  ribbon?: string;
  pattern?: number;
  img?: string;
  model?: number;
  blink?: boolean;
};
export type Original = {
  file: string;
  crop: { x: number; y: number };
  zoom: number;
};
export type Tree = {
  id: string;
  name: string;
  key?: string;
  scene: Record<string, Item>;
  originals: Record<string, Original>;
  gifts: { id: string; design: Item; opened: boolean }[];
  unlock: string;
  server: string;
};
export async function api(op: string, p: Record<string, unknown> = {}) {
  if (!db) {
    const local = await get("tree");
    if (op === "mine") return local;
    if (op === "create" || op === "save" || op === "rename") {
      const t =
        op === "create"
          ? { name: p.name, id: "demo", scene: {}, originals: {}, gifts: [] }
          : op === "rename"
            ? { ...local, name: p.name }
          : { ...local, ...p };
      await set("tree", t);
      return t;
    }
    throw Error("Esta función requiere Supabase.");
  }
  if (op === "mine" && !(await db.auth.getSession()).data.session) return null;
  if (
    ["recover", "create"].includes(op) &&
    !(await db.auth.getSession()).data.session
  ) {
    const { error } = await db.auth.signInAnonymously();
    if (error) throw error;
  }
  if (op === "rename") {
    const { data, error } = await db.rpc("rename_tree", { p_name: p.name });
    if (error) throw error;
    return data;
  }
  const { data, error } = await db.rpc("christmas", { op, p });
  if (error || data?.error) throw Error(data?.error || error?.message);
  return data;
}
export function texture(id: string, file?: string) {
  if (!file) return "";
  if (!db) return file.startsWith("data:image/jpeg;base64,") ? file : "";
  if (!/^[a-f0-9-]{36}\.jpg$/.test(file)) return "";
  return db.storage
    .from(id ? "scenes" : "wraps")
    .getPublicUrl(id ? id + "/" + file : file).data.publicUrl;
}
export async function upload(id: string, bucket: string, body: Blob) {
  if (body.size > 5242880) throw Error("La imagen supera 5 MB");
  if (!db)
    return new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(body);
    });
  const { data, error } = await db.functions.invoke(
    "texture?bucket=" + bucket + "&id=" + id,
    { body, headers: { "Content-Type": "image/jpeg" } },
  );
  if (error || !data?.file) throw Error("No se pudo subir la imagen");
  return data.file as string;
}
export async function original(id: string, file: string) {
  if (!db) return file;
  const { data, error } = await db.storage
    .from("originals")
    .download(id + "/" + file);
  if (error) throw error;
  return URL.createObjectURL(data);
}
