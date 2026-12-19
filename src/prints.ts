import * as T from "three";
function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return { map, ctx: c.getContext("2d")! };
}
export function snowyGlass() {
  const { map, ctx } = surface(384, 432);
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const sky = ctx.createLinearGradient(0, 0, 0, 432);
  sky.addColorStop(0, "#152142");
  sky.addColorStop(1, "#818abb");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 384, 432);
  ctx.fillStyle = "#fff2ba";
  ctx.beginPath();
  ctx.arc(97, 97, 32, 0, 7);
  ctx.fill();
  for (let i = 0; i < 24; i++) {
    const x = i * 17,
      y = 160 + Math.sin(i * 63) * 64 + (i % 3) * 41;
    ctx.fillStyle = i % 3 ? "#324668" : "#1a3048";
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(x, y + j * 35);
      ctx.lineTo(x - 31 - j * 5, y + j * 35 + 88);
      ctx.lineTo(x + 31 + j * 5, y + j * 35 + 88);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#e0e7ff";
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.quadraticCurveTo(110, 315, 384, 375);
  ctx.lineTo(384, 432);
  ctx.lineTo(0, 432);
  ctx.fill();
  const bg = document.createElement("canvas");
  bg.width = 384;
  bg.height = 432;
  bg.getContext("2d")!.drawImage(ctx.canvas, 0, 0);
  let last = -1;
  function tick(t: number) {
    if (t - last < 1 / 24) return;
    last = t;
    ctx.drawImage(bg, 0, 0);
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 94; i++) {
      ctx.beginPath();
      ctx.arc(
        (i * 83.3 + 10 * Math.sin(i + t) + 12) % 384,
        (i * 141.37 + t * (20 + (i % 7) * 4)) % 438,
        (i % 3) + 0.75,
        0,
        7,
      );
      ctx.fill();
    }
    map.needsUpdate = true;
  }
  tick(0);
  return { map, tick };
}
export function printArt(i: number) {
  const { map, ctx } = surface(480, 640);
  ctx.fillStyle = ["#134445", "#ad3747", "#25355b"][i];
  ctx.fillRect(0, 0, 480, 640);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff2d3";
  ctx.font = "bold 58px Georgia";
  ctx.fillText(["WINTER", "NOËL", "NOCHE"][i], 240, 108);
  ctx.fillStyle = "#ffce79";
  ctx.beginPath();
  ctx.arc(240, 315, 130, 0, 7);
  ctx.fill();
  for (let j = 0; j < 3; j++) {
    ctx.fillStyle = ["#308378", "#873647", "#fff1d4"][j];
    ctx.beginPath();
    ctx.moveTo(j * 152 - 90, 565);
    ctx.lineTo(j * 152 + 84, [300, 214, 320][j]);
    ctx.lineTo(j * 152 + 275, 565);
    ctx.fill();
  }
  ctx.fillStyle = "#fff2d3";
  ctx.font = "24px Georgia";
  ctx.fillText("V I L L A   D E   C A N E L A", 240, 614);
  return map;
}
