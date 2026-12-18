import { useState, type CSSProperties } from "react";
import { RotateCcw, Check, X } from "lucide-react";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/lilita-one/latin-400.css";
import "./intro.css";
const names = ["Bosque dorado", "Noche de cristal", "Villa de canela"];
export const choice = () => {
  const stored = localStorage.getItem("villa-intro");
  return stored === "0" || stored === "1" ? Number(stored) : 2;
};
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
const r = (i: number) => Math.abs(Math.sin(i * 765 + 13) * 8463) % 1;
export function Snow({ speed = 1 }: { speed?: number }) {
  return (
    <div className="snow" aria-hidden>
      {list(94).map((i) => (
        <i
          key={i}
          style={
            {
              left: r(i) * 100 + "%",
              width: 1 + 5 * r(i + 120) + "px",
              opacity: 0.24 + r(i + 30) * 0.65,
              animationDuration: (6 + 10 * r(i + 91)) / speed + "s",
              animationDelay: -r(i + 100) * 24 + "s",
              "--drift": (r(i + 223) - 0.5) * 16 + "vw",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
function Village() {
  return (
    <svg
      className="village"
      viewBox="0 0 1440 340"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        <g id="fir">
          <path
            fill="currentColor"
            d="M0 0l-39 79 15 -4 -31 55 21 -6 -40 71q74 23 148 0l-40 -71 21 6 -31 -55 15 4Z"
          />
          <path
            fill="#fffc"
            d="M0 0l-29 59 17 -10 6 8 7 -19 25 14ZM-24 75l-19 34 29 -20 9 6ZM33 122l26 49 -41 -33Z"
          />
        </g>
        <g id="house">
          <rect width="106" height="72" fill="#8e4b42" />
          <path d="M73 -23v-29h13V0M-11 4L52 -44 118 4Z" fill="var(--deep)" />
          <path
            d="M-12 1L52 -46 119 1"
            stroke="#fff8ed"
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M42 74V30H64V74" fill="var(--deep)" />
          {[12, 76].map((x) => (
            <g key={x} transform={"translate(" + x + " 22)"}>
              <rect width="18" height="22" fill="#ffe8a7" className="lit" />
              <path d="M9 0V22M0 10H18" stroke="#824f32" strokeWidth="2" />
            </g>
          ))}
        </g>
      </defs>
      {list(38).map((i) => (
        <use
          href="#fir"
          key={i}
          color="var(--deep)"
          opacity=".52"
          transform={`translate(${i * 40} ${78 + 96 * r(i)}) scale(.73)`}
        />
      ))}
      <path
        fill="var(--ice)"
        d="M0 155Q280 100 720 243Q1120 93 1440 162V340H0Z"
      />
      {[200, 465, 881, 1140].map((x, i) => (
        <use
          key={x}
          href="#house"
          transform={`translate(${x} ${i === 1 || i === 2 ? 174 : 119}) scale(${i % 2 ? 0.75 : 1})`}
        />
      ))}
      <path
        fill="#fff8ed"
        d="M0 165Q552 240 720 260Q1130 178 1440 183V340H0Z"
      />
      {[28, 138, 368, 612, 838, 1060, 1270, 1404].map((x, i) => (
        <use
          key={x}
          href="#fir"
          color="var(--deep)"
          transform={`translate(${x} ${[9, 82, 128, 169, 184, 88, 69, 15][i]}) scale(${[1.4, 1, 0.7, 0.5, 0.46, 0.8, 1, 1.4][i]})`}
        />
      ))}
      <path fill="var(--ice)" d="M0 223Q400 342 746 275T1440 245V340H0Z" />
    </svg>
  );
}
export function Intro({ example = false }: { example?: boolean }) {
  const [style, set] = useState(choice),
    [play, replay] = useState(0);
  const save = () => {
    localStorage.setItem("villa-intro", String(style));
    location.assign("/");
  };
  return (
    <div
      className={"intro mood" + style + (example ? " example" : "")}
      key={style + "-" + play}
    >
      <Village />
      <Snow speed={[1, 0.72, 1.55][style]} />
      <div className="mark">
        <svg viewBox="0 0 160 155" aria-hidden>
          <path
            className="draw"
            d="M61 55Q129 19 70 61T100 65Q151 44 71 89T108 93Q168 72 83 116T81 134"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            pathLength="1"
          />
          <path
            className="lit"
            fill="currentColor"
            d="M80 0Q82 17 99 20Q82 22 80 40Q78 22 61 20Q78 17 80 0"
          />
          {[
            [-48, 38],
            [42, 18],
            [52, 61],
            [-36, 2],
          ].map(([x, y], i) => (
            <path
              key={x}
              className="twinkle"
              style={{ animationDelay: i * 0.35 + "s" }}
              transform={"translate(" + x + " " + y + ")"}
              d="M80 20v14m-7 -7h14"
              stroke="currentColor"
              strokeWidth="2"
            />
          ))}
        </svg>
        <div className="word">
          Dress Your <b>Tree</b>
        </div>
        {!example && <span role="status">Cargando…</span>}
      </div>
      {example && (
        <>
          <a className="exit" href="/" aria-label="Salir">
            <X />
          </a>
          <div className="choices">
            <div>
              {names.map((n, i) => (
                <button
                  key={n}
                  aria-pressed={style === i}
                  onClick={() => set(i)}
                >
                  {n}
                </button>
              ))}
            </div>
            <button onClick={() => replay(play + 1)}>
              <RotateCcw /> Repetir
            </button>
            <button className="primary" onClick={save}>
              <Check />
              Usar esta entrada
            </button>
          </div>
        </>
      )}
    </div>
  );
}
