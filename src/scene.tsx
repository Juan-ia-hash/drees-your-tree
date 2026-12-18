import { memo, useId } from "react";
import { texture, type Item, type Tree } from "./api";
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const rand = (i: number) => Math.abs(Math.sin(i * 45.38 + 11) * 8734) % 1;
const pine = ["#227459", "#6a9c85", "#dfe7df", "#e992ab", "#5389b0", "#388565"];
const light = ["#ffdc82", "#fff", "#81dfff", "#ffa6cc", "#8effbb"];
export const colors = [
  "#b83243",
  "#edb453",
  "#f8e7ba",
  "#247465",
  "#86aacf",
  "#dd8492",
];
export const base = (k: string): Item => ({
  model: 0,
  pattern: 0,
  ribbon: "#ffd486",
  color:
    k === "wall"
      ? "#9f3c43"
      : k === "rug"
        ? "#982f38"
        : colors[Number(k.slice(1)) % 6] || colors[0],
});
export function Box({
  item,
  id = "",
  lid = false,
}: {
  item: Item;
  id?: string;
  lid?: boolean;
}) {
  const uid = useId(),
    img = texture(id, item.img),
    r = item.ribbon;
  return (
    <g>
      <defs>
        <pattern id={uid} patternUnits="userSpaceOnUse" width="12" height="12">
          {item.pattern === 1 ? (
            <circle cx="4" cy="4" r="2" fill="#fff9" />
          ) : item.pattern === 2 ? (
            <path d="M0 0L12 12" stroke="#fff6" strokeWidth="4" />
          ) : null}
        </pattern>
        <g id={uid + "f"}>
          <rect width="80" height="72" fill={item.color} />
          {img && (
            <image
              href={img}
              width="80"
              height="72"
              preserveAspectRatio="none"
            />
          )}
          <rect width="80" height="72" fill={"url(#" + uid + ")"} />
          <path d="M33 0h15v72H33z" fill={r} />
          <path d="M36 0v72" stroke="#fff6" strokeWidth="3" />
        </g>
      </defs>
      <ellipse cx="53" cy="94" rx="65" ry="10" fill="#13091155" />
      <use href={"#" + uid + "f"} transform="translate(0 23) skewY(6)" />
      <use
        href={"#" + uid + "f"}
        transform="translate(80 31.4) skewY(-25) scale(.37 1)"
      />
      <path d="M80 31l30 -14v72l-30 14z" fill="#18091a55" />
      <g className={lid ? "lid" : ""}>
        <path fill={item.color} d="M-3 18L28 4l85 8v15L81 41 -3 33Z" />
        <path d="M-3 18L28 4l85 8 -32 15Z" fill="#fff4" />
        <path
          fill={r}
          d="M33 36V22L65 8l15 1 -32 15v14ZM12 11l83 9v15l8 -4V16L21 7Z"
        />
        <path
          d="M54 15Q4 -24 26 7Q35 15 54 15Q98 -20 84 4Q78 14 54 15"
          stroke={r}
          strokeWidth="6"
          fill="none"
        />
      </g>
    </g>
  );
}
const Fir = memo(function Fir({ model: m }: { model: number }) {
  return (
    <g fill={pine[m]}>
      <path d="M400 82L234 444Q400 491 566 444Z" />
      {seq(11)
        .reverse()
        .map((i) => (
          <g
            key={i}
            transform={
              "translate(400 " +
              (83 + i * 30) +
              ") scale(" +
              (0.23 + i * 0.08) +
              ")"
            }
          >
            {seq(25).map((j) => {
              const x = (j % 2 ? 1 : -1) * (12 - Math.floor(j / 2)) * 14,
                y = 105 - Math.abs(x) * 0.25 + rand(i * 30 + j) * 16;
              return (
                <g key={j}>
                  <path
                    d={`M0 -25 Q${x * 0.8} ${y * 0.83} ${x} ${y - 24} L${x * 0.75} ${y - 26} l${x * 0.18} 20 Q${x * 0.5} ${y} 0 48`}
                  />
                  <path
                    d={`M0 -25 Q${x * 0.8} ${y * 0.83} ${x} ${y - 24} L${x * 0.75} ${y - 26} l${x * 0.18} 20 Q${x * 0.5} ${y} 0 48`}
                    fill={j % 3 ? "#001e23" : "#fff"}
                    opacity={rand(i + j) * 0.38}
                  />
                  {m !== 5 && (
                    <path
                      d={`M${x} ${y - 24} q${-x * 0.2} 4 ${-x * 0.56} -37 l${x * 0.26} 35 -12 -8 6 14`}
                      stroke={
                        m === 1 ? "#fff" : j % 2 ? "#ffeeb544" : "#9dfac755"
                      }
                      strokeWidth={m === 1 ? 8 : 2}
                      fill="none"
                    />
                  )}
                </g>
              );
            })}
          </g>
        ))}
    </g>
  );
});
export function Scene({
  tree: t,
  select,
  hero = false,
  open,
}: {
  tree: Tree;
  select?: (k: string) => void;
  hero?: boolean;
  open?: (id: string) => void;
}) {
  const get = (k: string) => ({ ...base(k), ...t.scene[k] }),
    pic = (k: string) => texture(t.id, get(k).img);
  const hit = (k: string) => ({
    onClick: () => select?.(k),
    className: select ? "hit" : "",
    "data-part": k,
  });
  const bg = get("bg").model!,
    room = !hero && !pic("bg") && bg < 2,
    w = get("wall"),
    floor = get("floor").model!,
    l = get("lights"),
    rug = get("rug");
  return (
    <svg
      className="scene"
      viewBox={hero ? "130 0 540 560" : "0 0 800 600"}
      aria-label="Escenario navideño"
    >
      <defs>
        {["#ffca59", "#fff4a0", "#ff991f"].map((c, i) => (
          <radialGradient key={i} id={"glow" + i}>
            <stop stopColor={c} />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id="shine" cx=".32" cy=".23" r=".8">
          <stop stopColor="#fff" stopOpacity=".72" />
          <stop offset=".4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#210919" stopOpacity=".52" />
        </radialGradient>
        <linearGradient id="gold" x2=".7" y2="1">
          <stop stopColor="#fffadb" />
          <stop offset=".55" stopColor="#ffce65" />
          <stop offset="1" stopColor="#ad5924" />
        </linearGradient>
        <pattern
          id="wallpaper"
          width="42"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d={w.pattern === 1 ? "M21 0L42 32 21 64 0 32Z" : "M5 0V64"}
            stroke="#ffedbc33"
            fill="none"
            strokeWidth={w.pattern === 1 ? 2 : 8}
          />
        </pattern>
        <clipPath id="disc">
          <circle r="15" />
        </clipPath>
        <clipPath id="carpet">
          <circle r="256" />
        </clipPath>
        <g id="spark">
          <path
            d="M0 -13Q1 0 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13"
            fill="#ffe5a0"
          />
        </g>
      </defs>
      {!hero && (
        <>
          <g {...hit("bg")}>
            <rect
              width="800"
              height="600"
              fill={["#113442", "#8da8ad", "#8eb4cd", "#122038", "#114c48"][bg]}
            />
            {seq(23).map((i) => (
              <path
                key={i}
                transform={`translate(${i * 39} 440) scale(${1 + rand(i) * 2})`}
                fill="#082e36"
                opacity=".6"
                d="M0 -131L-27 -63H-19L-39 -18H-30L-50 0H50L30 -18H39L19 -63H27Z"
              />
            ))}
            {seq(140).map((i) => (
              <circle
                key={i}
                cx={800 * rand(i)}
                cy={420 * rand(i + 14)}
                r={2 * rand(i + 5)}
                fill="#fff"
              />
            ))}
            {pic("bg") && <image href={pic("bg")} width="800" height="420" />}
          </g>
          {room && (
            <g {...hit("wall")}>
              <rect
                width="800"
                height="420"
                fill={bg === 1 && !t.scene.wall ? "#cfa889" : w.color}
              />
              {pic("wall") && (
                <image href={pic("wall")} width="800" height="420" />
              )}
              {!!w.pattern && (
                <rect width="800" height="420" fill="url(#wallpaper)" />
              )}
              <path
                d="M0 372H800V422H0Z"
                fill="#502d26"
                stroke="#d39a60"
                strokeWidth="5"
              />
              {!pic("wall") && !w.pattern && bg === 0 && (
                <g opacity=".11" stroke="#ffdd99" strokeWidth="2">
                  {seq(24).map((i) => (
                    <path key={i} d={"M" + i * 35 + " 0v370"} />
                  ))}
                </g>
              )}
              {[0, 400].map((x) => (
                <g key={x} transform={"translate(" + x + " -5)"}>
                  <path
                    d="M0 0Q200 113 400 0"
                    stroke="#53232c"
                    strokeWidth="4"
                    fill="none"
                  />
                  {seq(12).map((i) => {
                    const f = (i + 0.5) / 12;
                    return (
                      <g
                        key={i}
                        transform={
                          "translate(" + 400 * f + " " + 226 * f * (1 - f) + ")"
                        }
                      >
                        <path d="M0 0v8" stroke="#59232c" strokeWidth="4" />
                        <circle
                          cy="12"
                          r="21"
                          fill="url(#glow0)"
                          opacity=".52"
                        />
                        <ellipse
                          cy="12"
                          rx="4"
                          ry="6"
                          fill={i % 2 ? "#fff9c8" : "#ffb55c"}
                        />
                      </g>
                    );
                  })}
                </g>
              ))}
              <clipPath id="glass">
                <rect x="52" y="75" width="160" height="213" rx="74" />
              </clipPath>
              <g stroke="#e4a965" strokeWidth="10">
                <rect
                  x="46"
                  y="69"
                  width="172"
                  height="225"
                  rx="80"
                  fill="#283057"
                />
                <g clipPath="url(#glass)" stroke="none">
                  <circle cx="98" cy="133" r="21" fill="#ffdf9d" />
                  <circle cx="106" cy="125" r="20" fill="#283057" />
                  <path d="M44 235Q126 196 220 251V300H44Z" fill="#adafd2" />
                  {[72, 99, 169, 202].map((x, i) => (
                    <path
                      key={x}
                      transform={
                        "translate(" + x + " " + (191 + (i % 2) * 18) + ")"
                      }
                      fill="#1b3544"
                      d="M0 -24l-17 34h9l-19 31h16l-22 34h66L11 41h16L8 10h9Z"
                    />
                  ))}
                  <path
                    d="M38 267Q77 237 136 258T228 244V300H38Z"
                    fill="#fff1e4"
                  />
                  {seq(50).map((i) => (
                    <circle
                      className="flake"
                      style={{ animationDelay: -i * 0.71 + "s" }}
                      key={i}
                      stroke="none"
                      fill="white"
                      cx={66 + rand(i) * 130}
                      cy={109 + rand(i + 1) * 158}
                      r="1.6"
                    />
                  ))}
                </g>
                <path d="M132 70V293M48 177H217M26 294H238" />
              </g>
              <path
                d="M572 420V248H774V420"
                fill="#963f32"
                stroke="#703328"
                strokeWidth="7"
              />
              {seq(6).map((i) => (
                <path
                  key={i}
                  d={"M575 " + (270 + 26 * i) + "h196"}
                  stroke="#ffc48a55"
                  strokeWidth="4"
                />
              ))}
              <path
                d="M612 420V337A61 61 0 0 1 734 337V420"
                fill="#341f21"
                stroke="#d99059"
                strokeWidth="10"
              />
              <path
                d="M550 227h245v28H550"
                fill="#663c2c"
                stroke="#dfaa71"
                strokeWidth="5"
              />
              {seq(3).map((i) => (
                <g key={i} transform={"translate(" + (644 + i * 30) + " 403)"}>
                  <path
                    d="M0 0Q-30 -8 0 -70Q0 -46 13 -37Q32 -5 0 0"
                    className="flame"
                    style={{ animationDelay: -i * 0.32 + "s" }}
                    fill="#ffa328"
                  />
                  <circle r="21" fill="url(#glow1)" />
                </g>
              ))}
              <circle
                cx="673"
                cy="380"
                r="166"
                fill="url(#glow2)"
                opacity=".57"
              />
              <circle
                cx="670"
                cy="133"
                r="51"
                fill="none"
                stroke="#123a2b"
                strokeWidth="29"
                strokeDasharray="7 2"
              />
              {seq(12).map((i) => (
                <circle
                  key={i}
                  transform={"translate(670 133) rotate(" + i * 30 + ")"}
                  cy="51"
                  r="6"
                  fill={i % 2 ? "#f7be66" : "#bc3637"}
                />
              ))}
            </g>
          )}
          <g {...hit("floor")}>
            <rect
              y="420"
              width="800"
              height="180"
              fill={
                bg === 2 && !t.scene.floor
                  ? "#e5f4fa"
                  : ["#b86d48", "#58352d", "#ded1c5", "#dfb589", "#782c35"][
                      floor
                    ]
              }
            />
            {[0, 1, 3].includes(floor) &&
              !pic("floor") &&
              seq(105).map((i) => (
                <path
                  key={"grain" + i}
                  d={`M${rand(i) * 830 - 75} ${422 + rand(i + 8) * 177}q35 -3 57 0t42 0`}
                  fill="none"
                  stroke={i % 2 ? "#ffc77c30" : "#55250e30"}
                  strokeWidth={1 + rand(i + 3)}
                />
              ))}
            {floor !== 4 &&
              seq(17).map((i) => (
                <path
                  key={i}
                  d={
                    floor === 2
                      ? `M${i * 55} 420l-50 60 10 15 -123 105`
                      : `M${400 + (i - 8) * 60} 420L${400 + (i - 8) * 112} 600M0 ${420 + i * i * 6}h800`
                  }
                  stroke="#35120c33"
                  fill="none"
                  strokeWidth="2"
                />
              ))}
            {pic("floor") && (
              <image
                href={pic("floor")}
                y="420"
                width="800"
                height="180"
                preserveAspectRatio="none"
                style={{
                  transformOrigin: "400px 420px",
                  transform: "perspective(450px) rotateX(45deg) scaleY(1.01)",
                }}
              />
            )}
          </g>
          <g {...hit("rug")} transform="translate(400 491) scale(1 .32)">
            <circle r="263" fill="#24131666" />
            <circle r="256" fill={rug.color} />
            {pic("rug") ? (
              <image
                href={pic("rug")}
                x="-256"
                y="-256"
                width="512"
                height="512"
                clipPath="url(#carpet)"
              />
            ) : (
              <circle
                r="225"
                fill="none"
                stroke="#ffde99"
                strokeWidth={rug.pattern === 2 ? 35 : 9}
                strokeDasharray={rug.pattern === 1 ? "9 8" : ""}
              />
            )}
            <circle r="247" stroke="#faca84" fill="none" strokeWidth="4" />
          </g>
        </>
      )}
      <ellipse cx="400" cy="473" rx="199" ry="29" fill="#061c1c77" />
      <circle
        cx="400"
        cy="269"
        r="275"
        fill="url(#glow0)"
        opacity=".25"
        pointerEvents="none"
      />
      <g {...hit("tree")}>
        <Fir model={get("tree").model!} />
        <circle cx="400" cy="61" r="61" fill="url(#glow0)" opacity=".8" />
        <path
          fill="url(#gold)"
          stroke="#fff5af"
          strokeWidth="2"
          d="M400 19L411 48 443 50 418 70 426 101 400 83 374 101 382 70 357 50 389 48Z"
        />
        <path
          fill="#fff4af"
          d="M400 19V61L374 101 382 70 400 61 357 50 389 48Z"
        />
      </g>
      {seq(6).map((i) => {
        const a = 37 + i * 23,
          y = 130 + i * 51;
        return (
          <g key={i} {...hit("lights")}>
            <path
              d={`M${400 - a} ${y}q${a} 67 ${2 * a} -6`}
              stroke="#d9ab60"
              strokeWidth="2"
              fill="none"
            />
            {seq(7 + i * 3).map((j) => {
              const f = j / (6 + i * 3);
              return (
                <g
                  key={j}
                  transform={`translate(${400 - a + 2 * a * f} ${y + 134 * f * (1 - f) - 6 * f * f})`}
                  className={l.blink ? "blink" : ""}
                  style={{ animationDelay: -rand(j) * 3 + "s" }}
                >
                  <circle r="20" fill="url(#glow1)" opacity=".46" />
                  <circle
                    r="4.2"
                    fill={light[l.model === 5 ? j % 5 : l.model!]}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
      {seq(18).map((i) => {
        const k = "o" + i,
          a = get(k),
          row = Math.floor(i / 3);
        return (
          <g
            key={k}
            {...hit(k)}
            transform={`translate(${400 + ((i % 3) - 1) * (32 + row * 19) + 14 * Math.cos(i * 7)} ${148 + row * 52 + (i % 3 === 1 ? 32 : 0)}) scale(${0.72 + row * 0.065})`}
          >
            <rect x="-5" y="-19" width="10" height="8" fill="#f7cc79" />
            <circle r="15" fill={a.color} />
            {pic(k) ? (
              <image
                href={pic(k)}
                x="-15"
                y="-15"
                width="30"
                height="30"
                clipPath="url(#disc)"
              />
            ) : a.pattern === 1 ? (
              <use href="#spark" />
            ) : a.pattern === 2 ? (
              <path stroke="#fff9" strokeWidth="6" d="M-14 0H14" />
            ) : null}
            <circle r="15" fill="url(#shine)" />
            <circle cx="-6" cy="-7" r="3" fill="white" />
          </g>
        );
      })}
      {t.gifts.slice(-10).map((g, i, all) => (
        <g
          key={g.id}
          data-gift={g.id}
          className={open ? "hit" : ""}
          onClick={() => open?.(g.id)}
          transform={`translate(${400 - Math.min(all.length, 5) * 39 + (i % 5) * 78} ${474 + Math.floor(i / 5) * 60}) scale(.6)`}
        >
          <g className="arrival">
            <Box item={g.design} />
          </g>
        </g>
      ))}
      {seq(17).map((i) => (
        <use
          key={i}
          href="#spark"
          pointerEvents="none"
          transform={`translate(${189 + rand(i) * 423} ${44 + rand(i + 10) * 355}) scale(${0.35 + rand(i + 3) * 0.65})`}
        />
      ))}
    </svg>
  );
}
