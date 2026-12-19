import { lazy, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  KeyRound,
  Share2,
  Eye,
  Gift,
  Settings,
  X,
  TreePine,
  Lock,
  Copy,
  Star,
} from "lucide-react";
import { api, db, type Tree, type Item, type Original } from "./api";
import { Scene, Box, base } from "./scene";
import { Panel, categories } from "./controls";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-500-italic.css";
import "./style.css";
import { Intro, Snow } from "./Intro";
const path = location.pathname,
  visit = path.startsWith("/tree/"),
  recover = path === "/recover";
const normalizedKey = (value: string) =>
  value.toUpperCase().replace(/[-\s]/g, "");
const looksLikeRecoveryKey = (value: string) =>
  /^[A-F0-9]{36}$/.test(normalizedKey(value)) ||
  /^(?:[A-F0-9]{4}-){6,8}[A-F0-9]{0,4}$/i.test(value);
const demo = {
  name: "",
  id: "",
  scene: {},
  originals: {},
  gifts: [],
} as unknown as Tree;
const logo = (
  <a className="logo" href="/">
    <TreePine />
    <span>
      Dress Your <b>Tree</b>
    </span>
  </a>
);
function Countdown({ tree: t }: { tree: Tree }) {
  const [left, set] = useState(
    () => Date.parse(t.unlock) - Date.parse(t.server),
  );
  useEffect(() => {
    const timer = setInterval(() => set((v) => v - 1000), 1000);
    return () => clearInterval(timer);
  }, []);
  return left > 0 ? (
    <p>
      <Lock size={16} /> 25 de diciembre · Lima
      <br />
      {Math.floor(left / 86400000)} días ·{" "}
      {new Date(left).toISOString().slice(11, 19)}
    </p>
  ) : (
    <p>¡Ya puedes abrirlos!</p>
  );
}
function Present({ item, lid = false }: { item: Item; lid?: boolean }) {
  return (
    <svg width="115" viewBox="-14 -35 142 150">
      <Box item={item} lid={lid} />
    </svg>
  );
}
function Designer({
  id,
  send,
}: {
  id: string;
  send: (p: Record<string, unknown>) => Promise<void>;
}) {
  const [item, set] = useState({ ...base("gift") }),
    [message, write] = useState(""),
    [gid] = useState(() => crypto.randomUUID()),
    [busy, wait] = useState(false);
  return (
    <>
      <h2>Diseña tu regalo</h2>
      <Present item={item} />
      <Panel part="gift" id={id} value={item} change={(v) => set(v)} />
      <textarea
        maxLength={1000}
        placeholder="Escribe tu mensaje navideño"
        value={message}
        onChange={(e) => write(e.target.value)}
      />
      <p>
        Tu mensaje será una sorpresa hasta el 25 de diciembre. Solo el
        envoltorio es público.
      </p>
      <button
        className="primary"
        disabled={busy || !message.trim()}
        onClick={async () => {
          wait(true);
          try {
            await send({
              id,
              design: {
                color: item.color,
                ribbon: item.ribbon,
                pattern: item.pattern,
                img: item.img,
              },
              message,
              gid,
            });
          } catch (e) {
            alert(String(e));
            wait(false);
          }
        }}
      >
        Colocar regalo bajo el árbol
      </button>
    </>
  );
}
function App() {
  const [intro, showIntro] = useState(
    !visit &&
      !recover &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (!intro) return;
    const timeout = setTimeout(() => showIntro(false), 2550);
    return () => clearTimeout(timeout);
  }, [intro]);
  const [tree, setTree] = useState<Tree | null>(null),
    [loading, load] = useState(true),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [name, type] = useState(""),
    [newName, rename] = useState("");
  const [part, select] = useState("tree"),
    [modal, popup] = useState(""),
    [preview, see] = useState(false),
    [key, secret] = useState(""),
    [msg, read] = useState(""),
    [selected, pick] = useState<Item>({});
  const [status, state] = useState("Cambios guardados"),
    [version, bump] = useState(0);
  const queue = useRef(Promise.resolve()),
    saved = useRef(demo),
    revision = useRef(0);
  const [three, view] = useState(true);
  const shared = visit || preview;
  const fetchTree = () =>
    visit ? api("visit", { id: path.split("/")[2] }) : api("mine");
  function enter(t: Tree) {
    if (!visit) history.replaceState(null, "", "/editor");
    if (!db && !visit && !localStorage.getItem("villa-imported")) {
      const legacy = JSON.parse(localStorage.getItem("villa-3d-v1") || "{}");
      const labels = [
        "Pared 1",
        "Pared 2",
        "Pared 3",
        "Pared 4",
        "Tapete",
        "Suelo",
        "Sofá",
        "Bolas",
        "Estrella",
        "showSofá",
        "showLámpara",
        "showBiblioteca",
        "showEscritorio",
        "showBanco",
      ];
      labels.forEach((k, i) => {
        if (legacy[k] && !t.scene["r" + i])
          t.scene["r" + i] =
            i < 9 ? { color: legacy[k] } : { blink: legacy[k] === "off" };
      });
      if (Object.keys(legacy).length) update(t);
      localStorage.setItem("villa-imported", "1");
    }
    const clean = { ...t, key: undefined };
    saved.current = clean;
    setTree(clean);
    if (t.key) {
      secret(t.key.match(/.{4}/g)!.join("-"));
      popup("key");
    }
  }
  useEffect(() => {
    fetchTree()
      .then((t) => {
        if (t) enter(t);
        else if (path === "/editor") history.replaceState(null, "", "/");
      })
      .catch((e) => fail(e.message))
      .finally(() => load(false));
  }, []);
  useEffect(() => {
    if (!tree || !db) return;
    const timer = setInterval(
      () =>
        fetchTree()
          .then((t) => {
            if (t?.id === tree.id)
              setTree((prev) =>
                visit
                  ? t
                  : prev && { ...prev, gifts: t.gifts, server: t.server },
              );
          })
          .catch(() => {}),
      5000,
    );
    return () => clearInterval(timer);
  }, [tree?.id]);
  function update(t: Tree) {
    revision.current++;
    setTree(t);
    state("Guardando…");
    bump(revision.current);
  }
  useEffect(() => {
    if (!version || !tree) return;
    const { scene, originals, id } = tree;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        try {
          await api("save", { scene, originals });
          const prev = saved.current;
          saved.current = tree;
          if (version === revision.current) state("Cambios guardados");
          if (db)
            for (const k of Object.keys(prev.originals)) {
              const a = prev.originals[k].file,
                b = prev.scene[k]?.img;
              if (a !== originals[k]?.file)
                await db.storage.from("originals").remove([id + "/" + a]);
              if (b && b !== scene[k]?.img)
                await db.storage.from("scenes").remove([id + "/" + b]);
            }
        } catch {
          if (version === revision.current) state("Error al guardar");
        }
      });
    }, 420);
    return () => clearTimeout(timer);
  }, [version]);
  useEffect(() => {
    if (status === "Cambios guardados") return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);
  if (loading || intro) return <Intro />;
  if (!tree)
    return (
      <div className="home">
        <Snow />
        <header>
          {logo}
          <small>Alpha 0.1</small>
        </header>
        <main className="welcome">
          <article>
            <h1>
              Dress Your
              <br />
              <em>Tree</em>
            </h1>
            {visit || (error && path === "/editor") ? (
              <a href="/">Ir al inicio</a>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (busy || !name.trim()) return;
                  wait(true);
                  try {
                    const recovering = recover || looksLikeRecoveryKey(name);
                    if (!recovering && name.trim().length > 40)
                      throw Error("El nombre debe tener como máximo 40 caracteres.");
                    enter(
                      await api(
                        recovering ? "recover" : "create",
                        recovering
                          ? { key: normalizedKey(name) }
                          : { name: name.trim() },
                      ),
                    );
                  } catch (e) {
                    fail(String(e));
                  } finally {
                    wait(false);
                  }
                }}
              >
                <label>
                  {recover ? "Clave privada" : "¿Cómo te llamas?"}
                  <input
                    required
                    maxLength={64}
                    placeholder={recover ? "XXXX-XXXX-…" : "Tu nombre o apodo"}
                    value={name}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
                {recover && !db ? (
                  <p>La recuperación requiere Supabase.</p>
                ) : (
                  <button disabled={busy} className="primary">
                    {recover ? "Recuperar mi árbol" : "Crear mi árbol"}{" "}
                    <ArrowRight size={20} />
                  </button>
                )}
                <a href={recover ? "/" : "/recover"}>
                  <KeyRound size={17} />
                  {recover ? "Volver al inicio" : "Recuperar mi árbol"}
                </a>
              </form>
            )}
            {error && <p role="alert">{error}</p>}
          </article>
          <Scene hero tree={demo} />
        </main>
      </div>
    );
  const t = tree,
    url = location.origin + "/tree/" + t.id,
    text =
      "¡He creado mi árbol en Dress Your Tree! Entra, déjame un regalo y descubriré tu mensaje en Navidad.";
  const category = categories.find(
    ([k]) => k === part || (/^o\d/.test(part) && k[0] === part[0]),
  )!;
  function change(value: Item, o?: Original) {
    const originals = { ...t.originals },
      scene = { ...t.scene, [part]: value };
    if (o) originals[part] = o;
    else delete originals[part];
    if (part === "wall" && (scene.bg?.img || (scene.bg?.model || 0) > 1)) {
      delete scene.bg;
      delete originals.bg;
    }
    update({ ...t, scene, originals });
  }
  async function open(gid: string) {
    const gift = t.gifts.find((g) => g.id === gid)!;
    try {
      const message = await api("open", { gid });
      pick(gift.design);
      read(message);
      popup("message");
      setTree(
        (prev) =>
          prev && {
            ...prev,
            gifts: prev.gifts.map((g) =>
              g.id === gid ? { ...g, opened: true } : g,
            ),
          },
      );
    } catch {
      popup("gifts");
    }
  }
  function copy(s: string) {
    navigator.clipboard
      .writeText(s)
      .then(() => alert("Copiado"))
      .catch(() => prompt("Copia este texto", s));
  }
  return (
    <>
      <div className="sky" aria-hidden>
        <Snow speed={0.55} />
      </div>
      <header>
        {logo}
        <strong>
          El árbol de {looksLikeRecoveryKey(t.name) ? "un amigo" : t.name}
        </strong>
        {!shared ? (
          <>
            {(db || status !== "Cambios guardados") && (
              <span className="status">{status}</span>
            )}
            {status.startsWith("Error") && (
              <button onClick={() => update(t)}>Reintentar</button>
            )}
            <button onClick={() => see(true)}>
              <Eye /> Vista previa
            </button>
            <button onClick={() => popup("gifts")}>
              <Gift /> Mis regalos ({t.gifts.length})
            </button>
            <button
              className="primary"
              disabled={status !== "Cambios guardados"}
              onClick={() => popup("share")}
            >
              <Share2 />
              Compartir mi árbol
            </button>
            <button
              aria-label="Configuración"
              onClick={() => {
                rename(looksLikeRecoveryKey(t.name) ? "" : t.name);
                popup("settings");
              }}
            >
              <Settings />
            </button>
          </>
        ) : (
          preview && (
            <button onClick={() => see(false)}>Volver al editor</button>
          )
        )}
      </header>
      <main className={three ? "world" : shared ? "public" : "editor"}>
        {!shared && !three && (
          <nav>
            {categories.map(([k, n, I]) => (
              <button
                key={k}
                className={category[0] === k ? "active" : ""}
                onClick={() => select(k)}
              >
                <I />
                {n}
              </button>
            ))}
          </nav>
        )}
        {three ? (
          <Room
            tree={t}
            update={shared ? undefined : update}
            open={shared ? undefined : open}
            fallback={() => view(false)}
          />
        ) : (
          <div className="stage">
            <Scene
              tree={t}
              select={shared ? undefined : select}
              open={shared ? undefined : open}
            />
          </div>
        )}
        {shared ? (
          <div>
            <p>
              {t.gifts.length}{" "}
              {t.gifts.length === 1 ? "regalo recibido" : "regalos recibidos"}
            </p>
            <button
              disabled={preview}
              className="primary"
              onClick={() => popup("design")}
            >
              <Gift />
              Dejar mi regalo
            </button>
            {t.gifts.length > 10 && (
              <details>
                <summary>Todos los regalos</summary>
                {t.gifts.map((g) => (
                  <Present key={g.id} item={g.design} />
                ))}
              </details>
            )}
          </div>
        ) : (
          !three && (
            <aside>
              <h2>{category[1]}</h2>
              {part === "wall" &&
                (t.scene.bg?.img || (t.scene.bg?.model || 0) > 1) && (
                  <p>Editar la pared restaura la habitación clásica.</p>
                )}
              <Panel
                part={part}
                id={t.id}
                value={t.scene[part]}
                old={t.originals[part]}
                change={change}
                select={select}
              />
              <p>Quien tenga el enlace verá las imágenes del escenario.</p>
            </aside>
          )
        )}
      </main>
      {modal && (
        <div className="veil">
          <section role="dialog">
            <button
              className="close"
              aria-label="Cerrar"
              onClick={() => {
                popup("");
                secret("");
              }}
            >
              <X />
            </button>
            {modal === "settings" && (
              <>
                <h2>Configuración</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const value = newName.trim();
                    if (!value || looksLikeRecoveryKey(value)) {
                      alert("Escribe un nombre, no una clave privada.");
                      return;
                    }
                    try {
                      await api("rename", { name: value });
                      setTree((previous) =>
                        previous ? { ...previous, name: value } : previous,
                      );
                      popup("");
                    } catch (e) {
                      alert(String(e));
                    }
                  }}
                >
                  <label htmlFor="tree-name">Nombre de tu árbol</label>
                  <input
                    id="tree-name"
                    required
                    maxLength={40}
                    value={newName}
                    onChange={(e) => rename(e.target.value)}
                  />
                  <button className="primary">Guardar nombre</button>
                </form>
                <a href="/estilos">Estilos de entrada</a>
                <button
                  disabled={!db}
                  onClick={async () => {
                    if (confirm("¿Invalidar la clave anterior?"))
                      try {
                        const r = await api("rotate");
                        secret(r.key.match(/.{4}/g).join("-"));
                        popup("key");
                      } catch (e) {
                        alert(String(e));
                      }
                  }}
                >
                  Regenerar clave
                </button>
                <button
                  onClick={() => {
                    if (confirm("¿Reiniciar solo la decoración?")) {
                      update({ ...t, scene: {}, originals: {} });
                      popup("");
                    }
                  }}
                >
                  Reiniciar decoración
                </button>
                <p>
                  {db
                    ? "Alpha 0.1"
                    : "Demo local · Compartir, regalos y recuperación requieren Supabase."}
                </p>
              </>
            )}
            {modal === "key" && (
              <>
                <KeyRound />
                <h2>Tu nueva clave privada</h2>
                <p>
                  Guarda esta clave en un lugar seguro. Te permitirá recuperar
                  tu árbol si cambias de dispositivo o pierdes los datos de tu
                  navegador.
                </p>
                <code>{key}</code>
                <button onClick={() => copy(key)}>
                  <Copy />
                  Copiar clave
                </button>
              </>
            )}
            {modal === "share" && !db && (
              <>
                <h2>Compartir mi árbol</h2>
                <p>
                  Tu árbol está guardado en este navegador. Para generar enlaces
                  y recibir regalos, esta web necesita conexión con Supabase.
                </p>
              </>
            )}
            {modal === "share" && db && (
              <>
                <h2>Compartir mi árbol</h2>
                <p>Quien tenga el enlace verá tus imágenes.</p>
                <code>{url}</code>
                <button onClick={() => copy(url)}>Copiar enlace</button>
                {!!navigator.share && (
                  <button
                    onClick={() =>
                      navigator.share({ url, text }).catch(() => {})
                    }
                  >
                    Compartir
                  </button>
                )}
                <a
                  className="primary btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={
                    "https://wa.me/?text=" +
                    encodeURIComponent(text + " " + url)
                  }
                >
                  Enviar por WhatsApp
                </a>
              </>
            )}
            {modal === "design" && (
              <Designer
                id={t.id}
                send={async (p) => {
                  await api("send", p);
                  setTree(await fetchTree());
                  popup("done");
                }}
              />
            )}
            {modal === "done" && (
              <>
                <Star />
                <h2>¡Regalo colocado!</h2>
              </>
            )}
            {modal === "gifts" && (
              <>
                <h2>Mis regalos ({t.gifts.length})</h2>
                {db ? (
                  <Countdown key={t.server} tree={t} />
                ) : (
                  <p>La recepción de regalos requiere Supabase.</p>
                )}
                {t.gifts.map((g, i) => (
                  <button
                    key={g.id}
                    disabled={Date.parse(t.server) < Date.parse(t.unlock)}
                    onClick={() => open(g.id)}
                  >
                    <Present item={g.design} />
                    {g.opened ? "Releer" : "Abrir"} {i + 1}
                  </button>
                ))}
              </>
            )}
            {modal === "message" && (
              <>
                <Present item={selected} lid />
                <p className="letter">{msg}</p>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
const Room = lazy(() => import("./Room"));
createRoot(document.getElementById("root")!).render(
  path === "/estilos" ? <Intro example /> : <App />,
);
