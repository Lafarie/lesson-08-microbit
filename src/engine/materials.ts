import * as THREE from "three";

export const INK = new THREE.Color("#141414");
export const INK_SOFT = new THREE.Color("#8a877f");
export const TINT_HIGHLIGHT = new THREE.Color("#ffd84d");
export const LED_OFF = new THREE.Color("#e8e5dd");
export const LED_ON = new THREE.Color("#e13223");

export const PALETTE = {
  pcb: new THREE.Color("#f6f5f0"),
  pcbEdge: new THREE.Color("#e4e1d8"),
  metal: new THREE.Color("#e8ebee"),
  gold: new THREE.Color("#ffd21f"),
  goldSoft: new THREE.Color("#f5dca0"),
  buttonCap: new THREE.Color("#1b1b1c"),
  chip: new THREE.Color("#eceae3"),
  plastic: new THREE.Color("#fbfaf6"),
  cable: new THREE.Color("#e9e7e0"),
  white: new THREE.Color("#ffffff"),
};

const faceVert = /* glsl */ `
varying vec3 vN;
void main() {
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const faceFrag = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uTint;
uniform float uTintAmt;
uniform float uOpacity;
varying vec3 vN;
void main() {
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(-0.35, 0.9, 0.65));
  float d = dot(n, L);
  float shade = d > 0.72 ? 1.0 : (d > 0.18 ? 0.962 : (d > -0.2 ? 0.922 : 0.885));
  vec3 c = mix(uColor, uTint, uTintAmt) * shade;
  gl_FragColor = vec4(c, uOpacity);
}`;

export function createFaceMaterial(color: THREE.Color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uTint: { value: TINT_HIGHLIGHT.clone() },
      uTintAmt: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: faceVert,
    fragmentShader: faceFrag,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    transparent: true,
  });
}

export function createLineMaterial(color: THREE.Color = INK, opacity = 1) {
  return new THREE.LineBasicMaterial({
    color: color.clone(),
    transparent: opacity < 1,
    opacity,
  });
}

export function createLabelTexture(
  text: string,
  opts?: {
    width?: number;
    height?: number;
    fontSize?: number;
    bg?: string;
    color?: string;
    bold?: boolean;
    border?: string;
    radius?: number;
  }
) {
  const width = opts?.width ?? 128;
  const height = opts?.height ?? 64;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, width, height);

  if (opts?.bg) {
    ctx.fillStyle = opts.bg;
    const r = opts.radius ?? 0;
    ctx.beginPath();
    ctx.roundRect(2, 2, width - 4, height - 4, r);
    ctx.fill();
  }
  if (opts?.border) {
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = 4;
    const r = opts.radius ?? 0;
    ctx.beginPath();
    ctx.roundRect(2, 2, width - 4, height - 4, r);
    ctx.stroke();
  }

  ctx.fillStyle = opts?.color ?? "#141414";
  ctx.font = `${opts?.bold === false ? "600" : "800"} ${opts?.fontSize ?? 30}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createSpeakerGrilleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#eceae3";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 184);
  ctx.fillStyle = "#141414";
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      const x = 36 + col * 30;
      const y = 36 + row * 30;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function createEdgeConnectorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 180;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 180);

  const pads = [
    { x: 96, label: "0" },
    { x: 304, label: "1" },
    { x: 512, label: "2" },
    { x: 720, label: "3V" },
    { x: 928, label: "GND" },
  ];

  // fine pins between large pads
  ctx.fillStyle = "#f2cf4e";
  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const startX = pads[i].x + 56;
    for (let j = 0; j < 4; j++) {
      const px = startX + j * 25;
      ctx.fillRect(px, 42, 16, 134);
      ctx.strokeRect(px, 42, 16, 134);
    }
  }

  // large pads
  pads.forEach((p) => {
    ctx.fillStyle = "#ffd21f";
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(p.x - 46, 30, 92, 146, [18, 18, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // contact ring hole
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(p.x, 128, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // label
    ctx.fillStyle = "#141414";
    ctx.font = "800 32px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.label, p.x, 70);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}
