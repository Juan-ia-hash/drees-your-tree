import { useState, useRef, useEffect } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { upload, original, type Original } from "./api";
import { ImagePlus } from "lucide-react";
function jpeg(img: CanvasImageSource, a: Area, max: number, round = false) {
  const c = document.createElement("canvas"),
    scale = Math.min(1, max / Math.max(a.width, a.height));
  c.width = Math.max(1, Math.round(a.width * scale));
  c.height = Math.max(1, Math.round(a.height * scale));
  const ctx = c.getContext("2d")!;
  if (round) {
    ctx.beginPath();
    ctx.arc(c.width / 2, c.height / 2, c.width / 2, 0, 7);
    ctx.clip();
  }
  ctx.fillStyle = "#fff8ed";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, a.x, a.y, a.width, a.height, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok, no) =>
    c.toBlob(
      (b) => (b ? ok(b) : no(Error("Imagen inválida"))),
      "image/jpeg",
      0.89,
    ),
  );
}
export function ImageCropModal({
  part,
  id,
  old,
  apply,
}: {
  part: string;
  id: string;
  old?: Original;
  apply: (img: string, o: Original) => void;
}) {
  const [src, show] = useState(""),
    [crop, move] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1),
    [busy, wait] = useState(false),
    [reuse, edit] = useState(false);
  const area = useRef<Area | null>(null);
  const round = part === "rug" || part.startsWith("o");
  useEffect(
    () => () => {
      if (src.startsWith("blob:")) URL.revokeObjectURL(src);
    },
    [src],
  );
  async function run(fn: () => Promise<void>) {
    wait(true);
    try {
      await fn();
    } catch (e) {
      alert(String(e));
    } finally {
      wait(false);
    }
  }
  function start(s: string, o?: Original) {
    area.current = null;
    move(o?.crop || { x: 0, y: 0 });
    scale(o?.zoom || 1);
    edit(!!o);
    show(s);
  }
  async function load(file: File) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5242880
    )
      throw Error("Usa PNG, JPEG o WebP de hasta 5 MB");
    const img = await createImageBitmap(file);
    if (img.width * img.height > 50000000) throw Error("Máximo 50 megapíxeles");
    const blob = await jpeg(
      img,
      { x: 0, y: 0, width: img.width, height: img.height },
      1920,
    );
    img.close();
    start(URL.createObjectURL(blob));
  }
  async function save() {
    const img = new Image();
    img.src = src;
    await img.decode();
    if (!area.current) throw Error("Espera a que cargue la imagen");
    const file =
      part === "gift"
        ? ""
        : reuse
          ? old!.file
          : await upload(id, "originals", await (await fetch(src)).blob());
    const result = await upload(
      id,
      part === "gift" ? "wraps" : "scenes",
      await jpeg(img, area.current, part.startsWith("o") ? 256 : 1024, round),
    );
    show("");
    apply(result, { file, crop, zoom });
  }
  return (
    <>
      <label className="btn">
        <ImagePlus size={18} /> Subir imagen
        <input
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) run(() => load(f));
            e.target.value = "";
          }}
        />
      </label>
      {old && (
        <button
          disabled={busy}
          onClick={() =>
            run(async () => start(await original(id, old.file), old))
          }
        >
          Editar recorte
        </button>
      )}
      {src && (
        <div className="veil">
          <section>
            <h2>Ajusta tu imagen</h2>
            <div className="crop">
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                cropShape={round ? "round" : "rect"}
                aspect={
                  part.startsWith("poster")
                    ? 3 / 4
                    : ["bg", "wall"].includes(part)
                      ? 800 / 420
                      : part === "floor"
                        ? 2
                        : 1
                }
                onCropChange={move}
                onZoomChange={scale}
                onCropComplete={(_, a) => (area.current = a)}
              />
            </div>
            <input
              aria-label="Zoom"
              type="range"
              min="1"
              max="3"
              step=".01"
              value={zoom}
              onChange={(e) => scale(+e.target.value)}
            />
            <button
              disabled={busy}
              onClick={() => {
                move({ x: 0, y: 0 });
                scale(1);
              }}
            >
              Centrar
            </button>
            <button disabled={busy} onClick={() => show("")}>
              Cancelar
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => run(save)}
            >
              {busy ? "Procesando…" : "Aplicar"}
            </button>
          </section>
        </div>
      )}
    </>
  );
}
