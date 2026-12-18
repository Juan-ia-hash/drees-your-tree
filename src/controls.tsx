import { base, colors } from "./scene";
import { ImageCropModal } from "./crop";
import type { Item, Original } from "./api";
import {
  Mountain,
  Wallpaper,
  Layers,
  TreePine,
  Orbit,
  Circle,
  Lightbulb,
} from "lucide-react";
export const categories = [
  ["bg", "Fondo", Mountain],
  ["wall", "Paredes", Wallpaper],
  ["floor", "Suelo", Layers],
  ["tree", "Árbol", TreePine],
  ["o0", "Adornos", Orbit],
  ["rug", "Tapete", Circle],
  ["lights", "Luces", Lightbulb],
] as const;
const models: Record<string, string[]> = {
  bg: [
    "Habitación clásica",
    "Moderna",
    "Paisaje nevado",
    "Noche",
    "Bosque mágico",
  ],
  tree: ["Clásico", "Nevado", "Blanco", "Rosado", "Azul", "Minimalista"],
  floor: ["Madera", "Madera oscura", "Mármol", "Suelo claro", "Alfombra"],
  lights: ["Cálidas", "Blancas", "Azules", "Rosadas", "Verdes", "Multicolores"],
};
export function Panel({
  part,
  id,
  value,
  old,
  change,
  select,
}: {
  part: string;
  id: string;
  value?: Item;
  old?: Original;
  change: (v: Item, o?: Original) => void;
  select?: (k: string) => void;
}) {
  const item = { ...base(part), ...value },
    box = part === "gift",
    multi = /^o\d/.test(part);
  const patch = (v: Item) => change({ ...item, ...v }, old);
  return (
    <div className="panel">
      {multi && (
        <select
          aria-label="Objeto"
          value={part}
          onChange={(e) => select?.(e.target.value)}
        >
          {Array.from({ length: 18 }, (_, i) => (
            <option key={i} value={part[0] + i}>
              Adorno {i + 1}
            </option>
          ))}
        </select>
      )}
      {models[part] ? (
        models[part].map((m, i) => (
          <button
            className={
              (part === "tree" ? "tree-option " : "") +
              (item.model === i && !item.img ? "active" : "")
            }
            key={m}
            onClick={() => change({ ...item, model: i, img: undefined })}
          >
            {part === "tree" && (
              <TreePine
                className="sample"
                fill={
                  [
                    "#257455",
                    "#96beba",
                    "#fff9ee",
                    "#ed96aa",
                    "#699ac7",
                    "#448067",
                  ][i]
                }
              />
            )}
            {m}
          </button>
        ))
      ) : (
        <>
          <p>{box ? "Envoltorio" : "Color"}</p>
          {colors.map((c) => (
            <button
              key={c}
              aria-label={c}
              className={"dot " + (item.color === c ? "chosen" : "")}
              style={{ background: c }}
              onClick={() => patch({ color: c })}
            />
          ))}
          <input
            aria-label="Color"
            type="color"
            value={item.color}
            onChange={(e) => patch({ color: e.target.value })}
          />
          <p>Diseño</p>
          {[
            "Liso",
            box ? "Lunares" : part === "wall" ? "Rombos" : "Estrellas",
            "Franjas",
          ].map((m, i) => (
            <button
              key={m}
              className={item.pattern === i ? "active" : ""}
              onClick={() => patch({ pattern: i })}
            >
              {m}
            </button>
          ))}
          {box && (
            <p>
              Cinta{" "}
              <input
                aria-label="Cinta"
                type="color"
                value={item.ribbon}
                onChange={(e) => patch({ ribbon: e.target.value })}
              />
            </p>
          )}
        </>
      )}
      {part === "lights" ? (
        <p>
          <label>
            <input
              type="checkbox"
              checked={!!item.blink}
              onChange={() => patch({ blink: !item.blink })}
            />{" "}
            Destello suave
          </label>
        </p>
      ) : (
        part !== "tree" && (
          <div>
            <ImageCropModal
              key={part}
              part={part}
              id={id}
              old={old}
              apply={(img, o) => change({ ...item, img }, o)}
            />
            {item.img && (
              <button onClick={() => change({ ...item, img: undefined })}>
                Quitar imagen
              </button>
            )}
          </div>
        )
      )}
      <button onClick={() => change(base(part))}>Restaurar</button>
    </div>
  );
}
