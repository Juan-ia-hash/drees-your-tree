import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Minus } from "lucide-react";
import "./room.css";
import { printArt, snowyGlass } from "./prints";
import { texture, type Tree, type Item, type Original } from "./api";
import { ImageCropModal } from "./crop";
import { Panel } from "./controls";

const defaultWallColor = "#992d42";
function build(host: HTMLDivElement) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  host.append(renderer.domElement);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.1, 60);
  scene.background = new T.Color(0x351827);
  const orbit = new OrbitControls(cam, renderer.domElement);
  orbit.enableDamping = true;
  orbit.enablePan = true;
  orbit.minPolarAngle = 0.28;
  orbit.maxPolarAngle = 2.34;
  function fit() {
    const w = host.clientWidth,
      h = host.clientHeight;
    cam.aspect = w / h;
    cam.fov = Math.max(
      91,
      Math.min(112, (2 * Math.atan(0.53 / cam.aspect) * 180) / Math.PI),
    );
    cam.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  function reset() {
    orbit.maxDistance = 4.65;
    orbit.minDistance = 0.62;
    cam.position.set(0.25, 3.6, 4.55);
    orbit.target.set(0, 2.65, 0);
    orbit.update();
  }
  const resize = new ResizeObserver(fit);
  resize.observe(host);
  fit();
  reset();
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 24, 16);
  const materials = new Map<string, T.MeshStandardMaterial>();
  function mat(c: string) {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({ color: c, roughness: 0.65 }),
      );
    return materials.get(c)!;
  }
  function mesh(
    geo: T.BufferGeometry,
    c: string | T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geo, typeof c === "string" ? mat(c) : c);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = true;
    scene.add(m);
    return m;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string | T.Material,
  ) {
    const m = mesh(cube, c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function ball(
    x: number,
    y: number,
    z: number,
    r: number,
    c: string | T.Material,
  ) {
    const m = mesh(sphere, c, x, y, z);
    m.scale.setScalar(r);
    return m;
  }
  const gold = "#f3b654",
    pine = "#164f39",
    wood = "#723338",
    ivory = "#ffe1ae";
  const glow = new T.MeshBasicMaterial({ color: "#fff6be" });
  scene.add(new T.HemisphereLight(0xfff2e2, 0xfbbba3, 1.38));
  const key = new T.DirectionalLight(0xffeac9, 2.05);
  key.position.set(4, 9, 5);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.018;
  scene.add(key);
  const fire = new T.PointLight(0xff7825, 22, 6),
    moon = new T.PointLight(0x89bfff, 15, 6);
  fire.position.set(3.6, 1, -2.35);
  moon.position.set(-3.7, 3, -2.5);
  scene.add(fire, moon);
  const tau = Math.PI * 2;
  const noise = (i: number) => Math.abs(Math.sin(i * 37.27 + 9) * 1937) % 1;
  for (let i = 0; i < 39; i++)
    box(
      0,
      -0.105,
      -11 + i * 0.58,
      24,
      0.2,
      0.573,
      ["#ac6040", "#9e4f35", "#b66844"][i % 3],
    );

  let flames: T.Mesh[] = [];
  const glass = snowyGlass();
  const posters: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = [];
  const prints = [0, 1, 2].map(printArt);
  box(0, 8.6, 0, 13, 0.2, 13, "#73303a").castShadow = false;
  const wallColors = Array.from(
    { length: 4 },
    () => new T.MeshStandardMaterial({ color: "#992d42" }),
  );
  const pieces: Record<string, T.Group> = {};
  function collect(from: number) {
    const g = new T.Group();
    g.add(...scene.children.slice(from));
    scene.add(g);
    return g;
  }
  for (let n = 0; n < 4; n++) {
    const first = scene.children.length;
    box(0, 5, -4.6, 13, 10, 0.2, wallColors[n]).castShadow = false;
    for (let i = -15; i <= 15; i++)
      box(i * 0.4, 4, -4.48, 0.025, 9, 0.02, wallColors[n]).castShadow = false;
    box(0, 0.69, -4.38, 12.8, 1.4, 0.18, wood);
    for (let i = -9; i <= 9; i++)
      box(i * 0.7, 0.68, -4.26, 0.07, 1.4, 0.08, "#582738");
    for (const y of [0.1, 1.4, 6.45, 7.8])
      box(0, y, -4.22, 12.8, 0.1, 0.16, gold);
    function furniture(name: string, fn: () => void) {
      const begin = scene.children.length;
      fn();
      pieces[name] = collect(begin);
    }
    function poster(x: number, y: number) {
      const id = posters.length;
      const m = new T.Mesh(
        new T.PlaneGeometry(2.04, 2.72),
        new T.MeshBasicMaterial({ map: prints[id] }),
      );
      m.position.set(x, y, -4.435);
      scene.add(m);
      posters.push(m);
      for (const a of [-1, 1])
        box(
          x + a * 0.84,
          y + 1.325,
          -4.42,
          0.34,
          0.12,
          0.012,
          ivory,
        ).rotation.z = -a * 0.53;
    }
    function windowPane(x: number) {
      const y = 3.61;
      const pane = mesh(
        new T.PlaneGeometry(3.4, 3.82),
        new T.MeshBasicMaterial({ map: glass.map }),
        x,
        y,
        -4.44,
      );
      pane.castShadow = false;
      for (const a of [-1, 0, 1]) {
        box(x + a * 1.7, y, -4.39, a ? 0.13 : 0.075, 3.94, 0.13, ivory);
        box(x, y + a * 1.91, -4.39, 3.52, a ? 0.13 : 0.075, 0.13, ivory);
      }
      box(x, 1.6, -4.33, 3.73, 0.13, 0.31, ivory);
    }
    function lamp(x: number) {
      mesh(new T.CylinderGeometry(0.35, 0.45, 0.16), wood, x, 0.12, -3);
      mesh(new T.CylinderGeometry(0.055, 0.08, 3.25), gold, x, 1.7, -3);
      mesh(
        new T.CylinderGeometry(0.39, 0.74, 1, 18),
        new T.MeshBasicMaterial({ color: "#ffdc91" }),
        x,
        3.42,
        -3,
      );
      ball(x, 4, -3, 0.11, gold);
      const light = new T.PointLight(0xffbd69, 9, 4);
      light.position.set(x, 3, -3);
      scene.add(light);
    }
    if (n === 0) {
      windowPane(-3.72);
      // Fireplace
      box(3.65, 1.24, -3.72, 3.25, 2.5, 1.15, "#b6573f");
      box(3.65, 1, -3.1, 2.05, 1.9, 0.15, "#351721");
      for (const x of [2.38, 4.92]) box(x, 1.18, -3, 0.48, 2.38, 0.48, ivory);
      for (const y of [0.16, 2.39]) box(3.65, y, -3.43, 3.68, 0.32, 1.7, ivory);
      box(3.65, 2.62, -3.43, 3.83, 0.16, 1.8, wood);
      for (let i = 0; i < 5; i++)
        box(3.06 + i * 0.3, 0.47, -2.89, 0.26, 0.23, 0.83, wood).rotation.y =
          0.43;
      flames = Array.from({ length: 9 }, (_, i) =>
        mesh(
          new T.ConeGeometry(0.19, 1, 7),
          new T.MeshBasicMaterial({ color: i % 2 ? "#ffc54b" : "#ff722e" }),
          2.97 + i * 0.17,
          0.86,
          -2.98 + noise(i) * 0.23,
        ),
      );
      for (let i = 0; i < 34; i++) {
        const a = (tau * i) / 34,
          x = 3.65 + 0.85 * Math.cos(a),
          y = 4.25 + 0.85 * Math.sin(a);
        ball(x, y, -4.13, 0.26, i % 2 ? pine : "#1d6340");
        if (i % 3 === 0) ball(x, y, -3.89, 0.107, i % 2 ? gold : "#db1532");
      }
      for (const x of [2.4, 2.73, 4.6, 4.94]) {
        const h = 0.34 + noise(x) * 0.45;
        mesh(new T.CylinderGeometry(0.1, 0.1, h), ivory, x, 2.7 + h / 2, -3.35);
        ball(x, 2.75 + h, -3.35, 0.065, glow);
      }
    } else if (n === 1) {
      furniture("Sofá", () => {
        for (const x of [-4.8, -1.2])
          for (const z of [-3.9, -2.45])
            box(x, 0.26, z, 0.24, 0.52, 0.24, wood);
        box(-3, 0.78, -3.2, 4.5, 0.77, 1.94, "#1b5957");
        box(-3, 1.49, -3.97, 4.5, 1.72, 0.49, "#267265");
        for (const x of [-5.02, -0.98])
          box(x, 1.24, -3.2, 0.53, 0.88, 1.86, "#267265");
        for (const x of [-3.86, -2.14])
          box(x, 1.21, -3.09, 1.69, 0.27, 1.55, "#43867a");
        for (const x of [-4.23, -1.78]) {
          const p = box(x, 1.84, -3.43, 0.94, 0.93, 0.32, ivory);
          p.rotation.z = x < -3 ? 0.21 : -0.21;
          p.rotation.x = -0.22;
          ball(x, 1.84, -3.23, 0.095, gold);
        }
      });
      pieces["Sofá"].position.x = 2.12;
      furniture("Lámpara", () => lamp(4.25));
      poster(-3.32, 4.25);
      poster(2.38, 4.25);
    } else if (n === 2) {
      furniture("Biblioteca", () => {
        box(-3.57, 2.49, -4.1, 3.1, 4.9, 0.35, "#4f2630");
        for (const x of [-5.05, -2.09]) box(x, 2.5, -3.81, 0.2, 5, 0.97, wood);
        for (let j = 0; j <= 5; j++) {
          box(-3.57, 0.28 + j * 0.94, -3.78, 3.25, 0.14, 1.04, wood);
          if (j === 5) break;
          for (let i = 0; i < 10; i++) {
            const h = 0.41 + 0.35 * noise(j * 10 + i);
            box(
              -4.8 + i * 0.27,
              0.35 + j * 0.94 + h / 2,
              -3.69,
              0.24,
              h,
              0.6,
              [ivory, "#35827a", gold, "#c34639", "#344765"][(i + j * 2) % 5],
            );
          }
        }
      });
      box(3.4, 2.64, -4.06, 3.02, 5.28, 0.44, ivory);
      box(3.4, 2.55, -3.8, 2.68, 5.1, 0.18, "#254e50");
      for (const x of [2.8, 4])
        for (const y of [1.26, 3.76])
          box(x, y, -3.65, 0.98, 2, 0.13, "#326966");
      ball(4.37, 2.33, -3.45, 0.14, gold);
      furniture("Reloj", () => {
        const clock = mesh(
          new T.CylinderGeometry(0.8, 0.8, 0.18, 48),
          gold,
          0,
          4.5,
          -4.12,
        );
        clock.rotation.x = Math.PI / 2;
        mesh(
          new T.CylinderGeometry(0.7, 0.7, 0.13, 48),
          ivory,
          0,
          4.5,
          -4,
        ).rotation.x = Math.PI / 2;
        box(0.13, 4.66, -3.9, 0.06, 0.45, 0.05, wood).rotation.z = -0.68;
        box(-0.22, 4.62, -3.9, 0.05, 0.56, 0.05, wood).rotation.z = 1.05;
      });
    } else {
      furniture("Escritorio", () => {
        for (const x of [1.9, 5])
          for (const z of [-3.95, -2.83])
            box(x, 0.82, z, 0.17, 1.64, 0.17, wood);
        box(3.45, 1.68, -3.4, 3.72, 0.19, 1.66, "#be7647");
        for (let i = 0; i < 3; i++)
          box(
            4.35,
            1.85 + i * 0.15,
            -3.29,
            0.94,
            0.14,
            0.74,
            [pine, ivory, wood][i],
          ).rotation.y = i * 0.18;
        mesh(
          new T.CylinderGeometry(0.28, 0.19, 0.46),
          ivory,
          2.45,
          1.99,
          -3.37,
        );
        for (let j = 0; j < 3; j++)
          mesh(
            new T.ConeGeometry(0.55 - j * 0.11, 0.91, 12),
            pine,
            2.45,
            2.55 + j * 0.34,
            -3.37,
          );
      });
      furniture("Banco", () => {
        for (const x of [-4.95, -1.95])
          box(x, 0.54, -3.44, 0.23, 1.08, 1.07, wood);
        box(-3.45, 1.07, -3.44, 3.68, 0.24, 1.32, wood);
        box(-3.45, 1.31, -3.44, 3.58, 0.25, 1.22, "#cc4243");
      });
      pieces.Banco.scale.x = 0.78;
      pieces.Banco.position.x = 0.31;
      poster(3.32, 4.25);
      windowPane(-2.38);
    }
    for (let i = 10; i <= 54; i++) {
      const x = i * 0.28 - 9;
      ball(x, 6.28 - 0.57 * Math.abs(Math.sin(x * 0.79)), -3.94, 0.055, glow);
    }

    const wall = collect(first);
    wall.rotation.y = (n * Math.PI) / 2;
    wall.position.set(
      -1.9 * Math.sin(wall.rotation.y),
      0,
      -1.9 * Math.cos(wall.rotation.y),
    );
  }
  fire.position.z -= 1.9;
  moon.position.z -= 1.9;
  // Rug and gold piping
  const carpet = mesh(
    new T.CylinderGeometry(2.6, 2.6, 0.055, 96),
    "#ac1839",
    0,
    0.028,
    0,
  );
  for (const r of [2.17, 2.4, 2.48])
    mesh(new T.TorusGeometry(r, 0.024, 8, 100), gold, 0, 0.065, 0).rotation.x =
      Math.PI / 2;
  mesh(new T.CylinderGeometry(0.21, 0.27, 1.25), wood, 0, 0.63, 0);
  const cone = new T.ConeGeometry(1, 1, 9);
  const branches = new T.InstancedMesh(cone, mat("#ffffff"), 12 * 32 * 4);
  const tmp = new T.Object3D(),
    up = new T.Vector3(0, 1, 0);
  const anchors: T.Vector3[][] = Array.from({ length: 12 }, () => []);
  let k = 0;
  for (let j = 0; j < 12; j++) {
    const size = 1 - j * 0.073,
      y = 0.87 + j * 0.355;
    mesh(
      new T.ConeGeometry(1.34 * size, Math.min(1.44, 5.43 - y), 38),
      pine,
      0,
      y + Math.min(1.44, 5.43 - y) / 2 - 0.04,
      0,
    );
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32 + j * 2.14;
      for (let b = 0; b < 4; b++) {
        const angle = a + (b - 1.5) * 0.09,
          rad = (1.31 + noise(k) * 0.25) * size;
        const start = new T.Vector3(
          Math.sin(a) * 0.36 * size,
          y + 0.63,
          Math.cos(a) * 0.36 * size,
        );
        const end = new T.Vector3(
          Math.sin(angle) * rad,
          y + noise(k + 5) * 0.26,
          Math.cos(angle) * rad,
        );
        if (b === 2) anchors[j].push(end.clone().lerp(start, 0.035));
        const vec = end.clone().sub(start);
        tmp.position.lerpVectors(start, end, 0.5);
        tmp.scale.set(0.225 * size + 0.04, vec.length(), 0.22 * size + 0.04);
        tmp.quaternion.setFromUnitVectors(up, vec.normalize());
        tmp.updateMatrix();
        branches.setMatrixAt(k, tmp.matrix);
        branches.setColorAt(
          k,
          new T.Color(
            ["#135338", "#23704b", "#206344", "#14583e"][
              Math.floor(noise(k + 2) * 4)
            ],
          ),
        );
        k++;
      }
    }
  }
  branches.castShadow = branches.receiveShadow = true;
  scene.add(branches);
  const lights = new T.Group();
  scene.add(lights);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!,
    grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "#fffed8");
  grad.addColorStop(0.22, "#ffc15088");
  grad.addColorStop(1, "#ff920000");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(canvas),
    halo = new T.SpriteMaterial({
      map: tex,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
  const cord = [];
  const bulbs: T.MeshBasicMaterial[] = [];
  const ornaments: T.Mesh[] = [];
  for (let i = 0; i <= 360; i++) {
    const f = i / 360,
      a = f * tau * 6,
      r = 1.54 - 1.38 * f;
    const v = new T.Vector3(
      Math.sin(a) * r,
      1 + 4.07 * f + 0.09 * Math.cos(3 * a),
      Math.cos(a) * r,
    );
    cord.push(v);
    if (i % 2 === 0) {
      const bulb = glow.clone();
      bulbs.push(bulb);
      const light = ball(v.x, v.y, v.z, 0.034, bulb);
      lights.add(light);
      const s = new T.Sprite(halo);
      s.position.copy(v);
      s.scale.setScalar(0.31);
      lights.add(s);
    }
  }
  lights.add(
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(cord), 420, 0.012, 6),
      gold,
      0,
      0,
      0,
    ),
  );
  for (let i = 0; i < 18; i++) {
    const tier = 1 + Math.floor(i / 2);
    const anchor = anchors[tier][(i * 13 + tier * 3) % 32];
    const radius = 0.145 - tier * 0.003;
    const capY = anchor.y - 0.115;
    const color = ["#d20e2f", "#ffb62a", "#ffefc9", "#d03544", "#64bbbf"][
      i % 5
    ];
    const surface = mat(color).clone();
    surface.roughness = 0.19;
    surface.metalness = 0.22;
    const ornament = ball(
      anchor.x,
      capY - radius - 0.025,
      anchor.z,
      radius,
      surface,
    );
    const key = "o" + i;
    ornament.userData = { color, edit: key };
    ornaments.push(ornament);
    const cap = mesh(
      new T.CylinderGeometry(0.035, 0.048, 0.057, 12),
      gold,
      anchor.x,
      capY,
      anchor.z,
    );
    cap.userData.edit = key;
    const loop = mesh(
      new T.TorusGeometry(0.043, 0.007, 6, 16),
      gold,
      anchor.x,
      anchor.y - 0.047,
      anchor.z,
    );
    loop.scale.y = 1.45;
    loop.rotation.y = Math.atan2(anchor.x, anchor.z);
    loop.userData.edit = key;
    // A short woody shoot also supports the ornament on the pared-down tree model.
    const inner = anchor.clone().multiplyScalar(0.72);
    inner.y = anchor.y + 0.09;
    const axis = anchor.clone().sub(inner),
      mid = inner.clone().lerp(anchor, 0.5);
    const twig = mesh(
      new T.CylinderGeometry(0.011, 0.029, axis.length(), 6),
      "#544332",
      mid.x,
      mid.y,
      mid.z,
    );
    twig.quaternion.setFromUnitVectors(up, axis.normalize());
    twig.userData.edit = key;
  }
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.21 : 0.48;
    star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
  }
  star.closePath();
  const crown = mesh(
    new T.ExtrudeGeometry(star, {
      depth: 0.09,
      bevelThickness: 0.052,
      bevelSize: 0.038,
      bevelSegments: 3,
    }),
    new T.MeshStandardMaterial({
      color: gold,
      emissive: "#ed840a",
      emissiveIntensity: 0.65,
    }),
    0,
    5.96,
    0,
  );
  mesh(new T.CylinderGeometry(0.045, 0.089, 0.51, 12), gold, 0, 5.57, 0);
  const starLight = new T.PointLight(0xffba47, 5, 3);
  starLight.position.set(0, 5.36, 0.55);
  lights.add(starLight);
  function decorate(color: string) {
    wallColors.forEach((material) => material.color.set(color));
  }
  const gifts = new T.Group();
  scene.add(gifts);
  let giftKey = "",
    blink = false;
  const maps = new Map<string, T.Texture>();
  const used = new Set<string>();
  function paint(
    material: T.MeshBasicMaterial | T.MeshStandardMaterial,
    url: string,
    fallback: T.Texture | null = null,
  ) {
    let next = fallback;
    if (url) {
      used.add(url);
      if (!maps.has(url)) {
        const t = new T.TextureLoader().load(url);
        t.colorSpace = T.SRGBColorSpace;
        maps.set(url, t);
      }
      next = maps.get(url)!;
    }
    if (material.map !== next) {
      material.map = next;
      material.needsUpdate = true;
    }
  }
  function sync(t: Tree) {
    used.clear();
    posters.forEach((p, i) =>
      paint(p.material, texture(t.id, t.scene["poster" + i]?.img), prints[i]),
    );
    const rug = carpet.material as T.MeshStandardMaterial;
    paint(rug, texture(t.id, t.scene.rug?.img));
    if (rug.map) rug.color.set("#ffffff");
    else if (t.scene.rug?.color) rug.color.set(t.scene.rug.color);
    const model = t.scene.tree?.model || 0;
    (branches.material as T.MeshStandardMaterial).color.set(
      ["#ffffff", "#bbffee", "#ffffff", "#ffb6cf", "#96c3ff", "#a1e4bc"][model],
    );
    const palette = [
      "#ffffff",
      "#bfd8cd",
      "#fff9ea",
      "#e78ba9",
      "#568cc1",
      "#377e5c",
    ];
    mat(pine).color.set(model ? palette[model] : pine);
    branches.visible = model !== 5;
    if (!branches.userData.original)
      branches.userData.original = branches.instanceColor!.array.slice();
    const data = branches.instanceColor!;
    const tint = new T.Color(palette[model]);
    for (let i = 0; i < data.count; i++) {
      const raw = branches.userData.original;
      if (model === 0 || model === 5)
        data.setXYZ(i, raw[3 * i], raw[3 * i + 1], raw[3 * i + 2]);
      else
        branches.setColorAt(
          i,
          tint.clone().multiplyScalar(0.55 + 0.55 * noise(i)),
        );
    }
    data.needsUpdate = true;
    ornaments.forEach((m, i) => {
      const item = t.scene["o" + (i % 18)],
        material = m.material as T.MeshStandardMaterial;
      paint(material, texture(t.id, item?.img));
      material.color.set(
        material.map ? "#ffffff" : item?.color || mat(m.userData.color).color,
      );
    });
    const colors = ["#ffdf86", "#fff", "#7fbbff", "#ff88bd", "#93ffac"];
    const mode = t.scene.lights?.model || 0;
    bulbs.forEach((m, i) => m.color.set(colors[mode === 5 ? i % 5 : mode]));
    halo.color.set(colors[mode === 5 ? 0 : mode]);
    blink = !!t.scene.lights?.blink;
    const visible = t.gifts.slice(-10);
    const key = visible.map((g) => g.id).join(",");
    for (const g of visible) {
      const url = texture("", g.design.img);
      if (url) used.add(url);
    }
    if (giftKey !== key) {
      giftKey = key;
      renderer.domElement.dataset.gifts = String(visible.length);
      gifts.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o.geometry !== cube) o.geometry.dispose();
          o.material.dispose();
        }
      });
      gifts.clear();
      visible.forEach((g, i) => {
        const a = (i * tau) / visible.length;
        const group = new T.Group();
        group.position.set(Math.sin(a) * 1.98, 0.08, Math.cos(a) * 1.98);
        group.rotation.y = a;
        group.userData.gid = g.id;
        const paper = new T.MeshStandardMaterial({ color: g.design.color });
        paint(paper, texture("", g.design.img));
        if (paper.map) paper.color.set("white");
        const ribbon = new T.MeshStandardMaterial({ color: g.design.ribbon });
        function face(w: number, h: number, d: number, m: T.Material) {
          const b = new T.Mesh(cube, m);
          b.scale.set(w, h, d);
          b.position.y = 0.34;
          b.castShadow = true;
          group.add(b);
        }
        face(0.7, 0.68, 0.7, paper);
        face(0.105, 0.7, 0.72, ribbon);
        face(0.72, 0.7, 0.105, ribbon);
        for (const side of [-1, 1]) {
          const bow = new T.Mesh(
            new T.TorusGeometry(0.1, 0.027, 6, 16),
            ribbon,
          );
          bow.position.set(side * 0.091, 0.78, 0);
          bow.scale.y = 0.6;
          bow.rotation.z = side * 0.55;
          group.add(bow);
        }
        gifts.add(group);
      });
    }
    for (const [url, map] of maps)
      if (!used.has(url)) {
        map.dispose();
        maps.delete(url);
      }
  }
  const ray = new T.Raycaster();
  function hit(e: PointerEvent) {
    const b = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      ),
      cam,
    );
    const first = ray.intersectObjects(scene.children, true).find((h) => {
      let node: T.Object3D | null = h.object;
      while (node) {
        if (!node.visible) return false;
        node = node.parent;
      }
      return h.object instanceof T.Mesh;
    });
    if (!first) return;
    const o = first.object as T.Mesh;
    if (o.parent?.userData.gid) return "gift:" + o.parent.userData.gid;
    const poster = posters.findIndex((p) => p === o);
    const key =
      o.userData.edit ||
      (poster >= 0
        ? "poster" + poster
        : o === carpet
          ? "rug"
          : o.parent === lights
            ? "lights"
            : o === branches || o === crown || o.material === mat(pine)
              ? "tree"
              : wallColors.includes(o.material as T.MeshStandardMaterial)
                ? "room"
                : "");
    if (key) {
      picked = { key, point: first.point.clone() };
      return key;
    }
  }
  let picked: { key: string; point: T.Vector3 } | undefined;
  let flight:
    | {
        time: number;
        eye: T.Vector3;
        target: T.Vector3;
        to: T.Vector3;
        at: T.Vector3;
      }
    | undefined;
  const cancelFocus = () => {
    flight = undefined;
  };
  orbit.addEventListener("start", cancelFocus);
  function focus(key: string) {
    const direction = cam.position.clone().sub(orbit.target);
    direction.y = 0;
    direction.normalize();
    const at = new T.Vector3(0, 2.8, 0);
    let distance = 3.6;
    if (key.startsWith("poster")) {
      const p = posters[Number(key.slice(6))];
      if (!p) return;
      p.getWorldPosition(at);
      p.getWorldDirection(direction);
      distance = 2.25;
    } else if (/^o[0-9]+$/.test(key)) {
      const ornament = ornaments[Number(key.slice(1))];
      if (!ornament) return;
      at.copy(ornament.position);
      direction.set(at.x, 0.12, at.z).normalize();
      distance = 1.05;
    } else if (key === "rug") {
      at.set(0, 0.15, 0);
      direction.y = 1.1;
      direction.normalize();
      distance = 3.85;
    } else if (picked?.key === key) {
      at.copy(picked.point);
      direction.copy(cam.position).sub(at).normalize();
      distance = key === "lights" ? 1.4 : 2.5;
    } else if (key === "room") return;
    const to = at.clone().addScaledVector(direction, distance);
    to.clamp(new T.Vector3(-5.85, 0.25, -5.85), new T.Vector3(5.85, 7.7, 5.85));
    flight = {
      time: performance.now(),
      eye: cam.position.clone(),
      target: orbit.target.clone(),
      to,
      at,
    };
    picked = undefined;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setAnimationLoop((time) => {
    const t = time * 0.001;
    if (!reduced) {
      glass.tick(t);
      flames.forEach(
        (s, i) =>
          (s.scale.y = 0.62 + 0.23 * Math.sin(6 * t + i) + 0.21 * noise(i)),
      );
      fire.intensity = 21 + Math.sin(7 * t) * 2;
      halo.opacity = blink ? 0.56 + 0.39 * Math.cos(t * 2) : 0.68;
    }
    orbit.update();
    if (cam.position.y < 0.24) {
      cam.position.y = 0.24;
      cam.lookAt(orbit.target);
    }
    if (flight) {
      const u = reduced
          ? 1
          : Math.min(1, (performance.now() - flight.time) / 430),
        ease = u * u * (3 - 2 * u);
      cam.position.lerpVectors(flight.eye, flight.to, ease);
      orbit.target.lerpVectors(flight.target, flight.at, ease);
      cam.lookAt(orbit.target);
      if (u === 1) flight = undefined;
    }
    cam.position.clamp(new T.Vector3(-6, 0.24, -6), new T.Vector3(6, 7.8, 6));
    crown.rotation.y = orbit.getAzimuthalAngle();
    renderer.render(scene, cam);
  });
  return {
    decorate,
    sync,
    hit,
    focus,
    overview: () => {
      cancelFocus();
      orbit.enableDamping = false;
      orbit.update();
      orbit.enableDamping = true;
      fit();
      reset();
    },
    names: Object.keys(pieces),
    height: (y: number) => {
      cam.position.y = Math.max(0.32, cam.position.y + y - orbit.target.y);
      orbit.target.y = y;
      orbit.update();
    },
    side: (i: number) => {
      orbit.target.set(0, 3.13, 0);
      if (i === 4) {
        const a = orbit.getAzimuthalAngle();
        orbit.target.y = 0.35;
        cam.position.set(2.52 * Math.sin(a), 3.4, 2.52 * Math.cos(a));
        orbit.update();
        return;
      }
      const d = 3.96;
      cam.position.set(
        d * Math.sin((i * tau) / 4),
        3.56,
        d * Math.cos((i * tau) / 4),
      );
      orbit.update();
    },
    reset,
    zoom: (scale: number) => {
      cancelFocus();
      cam.position.sub(orbit.target).multiplyScalar(scale).add(orbit.target);
      orbit.update();
    },
    toggle: () => (lights.visible = !lights.visible),
    stop: () => {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      orbit.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      branches.dispose();
      key.shadow.dispose();
      halo.dispose();
      tex.dispose();
      glass.map.dispose();
      prints.forEach((p) => p.dispose());
      maps.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export default function Room({
  tree,
  update,
  open,
  fallback,
}: {
  tree: Tree;
  update?: (t: Tree) => void;
  open?: (id: string) => void;
  fallback: () => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    api = useRef<ReturnType<typeof build> | null>(null);
  const [panel, show] = useState(false),
    [part, select] = useState("room");
  const down = useRef([0, 0]);
  const wallColor =
    tree.scene.wall?.color || tree.scene.r0?.color || defaultWallColor;
  function apply(value: Item, o?: Original) {
    const originals = { ...tree.originals };
    if (o) originals[part] = o;
    else delete originals[part];
    update?.({ ...tree, scene: { ...tree.scene, [part]: value }, originals });
  }
  function choose(key: string) {
    select(key);
    api.current?.focus(key);
  }
  const [failed, set] = useState(false);
  useEffect(() => {
    try {
      api.current = build(host.current!);
    } catch (e) {
      console.error(e);
      set(true);
    }
    return () => api.current?.stop();
  }, []);
  useEffect(() => {
    api.current?.decorate(wallColor);
    api.current?.sync(tree);
  }, [tree]);
  const editable = !!update && panel;
  return (
    <div className={"room" + (editable ? " editing" : "")}>
      <div
        ref={host}
        className="viewport"
        onPointerDown={(e) => (down.current = [e.clientX, e.clientY])}
        onPointerUp={(e) => {
          if (
            Math.hypot(
              e.clientX - down.current[0],
              e.clientY - down.current[1],
            ) > 5
          )
            return;
          const key = api.current?.hit(e.nativeEvent);
          if (key?.startsWith("gift:")) open?.(key.slice(5));
          else if (key && update) {
            show(true);
            choose(key);
          }
        }}
      />
      {update && !failed && (
        <button
          className="decorate"
          onClick={() => {
            if (panel) api.current?.overview();
            show(!panel);
          }}
        >
          {panel ? "Cerrar" : "Decorar cuarto"}
        </button>
      )}
      {editable && (
        <div className="room-options">
          <h2>Mi cuarto</h2>
          <div className="room-tabs">
            {[
              ["room", "Cuarto"],
              ["poster0", "Pósteres"],
              ["tree", "Árbol"],
              ["o0", "Adornos"],
              ["rug", "Tapete"],
              ["lights", "Luces"],
            ].map(([k, n]) => (
              <button
                key={k}
                className={
                  part === k ||
                  (k === "poster0" && part.startsWith("poster")) ||
                  (k === "o0" && part.startsWith("o"))
                    ? "active"
                    : ""
                }
                onClick={() => choose(k)}
              >
                {n}
              </button>
            ))}
          </div>
          {part.startsWith("poster") ? (
            <div className="prints">
              <select
                aria-label="Póster"
                value={part}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="poster0">Salón · Izquierda</option>
                <option value="poster1">Salón · Derecha</option>
                <option value="poster2">Estudio</option>
              </select>
              {tree.scene[part]?.img && (
                <img
                  alt="Póster"
                  src={texture(tree.id, tree.scene[part].img)}
                />
              )}
              <ImageCropModal
                key={part}
                part={part}
                id={tree.id}
                old={tree.originals[part]}
                apply={(img, o) => apply({ img }, o)}
              />
              {tree.scene[part]?.img && (
                <button onClick={() => apply({})}>Quitar imagen</button>
              )}
              <p>Quien tenga el enlace podrá ver el póster.</p>
            </div>
          ) : part !== "room" ? (
            <Panel
              key={part}
              part={part}
              id={tree.id}
              value={tree.scene[part]}
              old={tree.originals[part]}
              change={apply}
              select={choose}
            />
          ) : (
            <label>
              Color de las paredes
              <input
                type="color"
                value={wallColor}
                onChange={(e) =>
                  update?.({
                    ...tree,
                    scene: {
                      ...tree.scene,
                      wall: { ...tree.scene.wall, color: e.target.value },
                    },
                  })
                }
              />
            </label>
          )}
        </div>
      )}
      {failed ? (
        <p>
          WebGL 2 no disponible. <button onClick={fallback}>Usar 2D</button>
        </p>
      ) : (
        <button
          className="zoom-out"
          aria-label="Alejar cámara"
          title="Alejar cámara"
          onClick={() => api.current?.zoom(1.09)}
        >
          <Minus />
        </button>
      )}
    </div>
  );
}
