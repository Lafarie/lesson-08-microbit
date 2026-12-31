import * as THREE from "three";
import { HW_MAP, type HwId } from "@/lib/lesson";
import {
  INK,
  LED_OFF,
  LED_ON,
  PALETTE,
  createEdgeConnectorTexture,
  createFaceMaterial,
  createLabelTexture,
  createLineMaterial,
  createSpeakerGrilleTexture,
} from "./materials";

export interface CalloutAnchor {
  id: string;
  label: string;
  sub?: string;
  v2?: boolean;
  x: number;
  y: number;
  visible: boolean;
}

export interface StageState {
  step: number;
  highlightHw: HwId | null;
  side: "front" | "back";
  ledPattern: number[];
  interactiveLeds: boolean;
  showCable: boolean;
  showDims: boolean;
  turntable: boolean;
  transferring: boolean;
}

interface Highlightable {
  hw: HwId;
  mats: THREE.ShaderMaterial[];
  anchor: THREE.Object3D;
}

const BOARD_W = 5.2;
const BOARD_H = 4.2;
const BOARD_D = 0.22;

function addBoxWithEdges(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: THREE.Color,
  opts?: { pos?: [number, number, number]; edgeThreshold?: number; lineOpacity?: number; name?: string }
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = createFaceMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  if (opts?.pos) mesh.position.set(...opts.pos);
  if (opts?.name) mesh.name = opts.name;

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, opts?.edgeThreshold ?? 20),
    createLineMaterial(INK, opts?.lineOpacity ?? 1)
  );
  mesh.add(edges);
  parent.add(mesh);
  return { mesh, mat, edges };
}

function makeRoundedBoardGeometry(w: number, h: number, r: number, depth: number) {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

export class MicrobitStage {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private root: THREE.Group;
  private cableGroup: THREE.Group;
  private cablePulses: THREE.Mesh[] = [];
  private statusLedMat: THREE.MeshBasicMaterial;
  private ledMeshes: THREE.Mesh[] = [];
  private ledMats: THREE.MeshBasicMaterial[] = [];
  private ledHalos: THREE.Mesh[] = [];
  private buttonACap: THREE.Object3D;
  private buttonBCap: THREE.Object3D;
  private dimGroup: THREE.Group;
  private highlightables: Highlightable[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  // Camera orbit targets
  private targetYaw = -0.32;
  private targetPitch = 0.18;
  private targetDist = 9.2;
  private yaw = -0.32;
  private pitch = 0.18;
  private dist = 9.2;
  private dragging = false;
  private dragMoved = false;
  private lastX = 0;
  private lastY = 0;
  private userOrbited = false;
  private btnPressA = 0;
  private btnPressB = 0;
  private cableSlide = 0;

  private state: StageState;
  private onToggleLed?: (index: number) => void;
  private onPickHw?: (hw: HwId) => void;
  private onCallout?: (anchor: CalloutAnchor | null) => void;
  private onDimLabels?: (labels: { w: { x: number; y: number }; h: { x: number; y: number } } | null) => void;

  private lastCalloutKey = "";
  private lastDimKey = "";
  private animTime = 0;

  constructor(
    container: HTMLElement,
    initialState: StageState,
    callbacks?: {
      onToggleLed?: (index: number) => void;
      onPickHw?: (hw: HwId) => void;
      onCallout?: (anchor: CalloutAnchor | null) => void;
      onDimLabels?: (labels: { w: { x: number; y: number }; h: { x: number; y: number } } | null) => void;
    }
  ) {
    this.container = container;
    this.state = initialState;
    this.onToggleLed = callbacks?.onToggleLed;
    this.onPickHw = callbacks?.onPickHw;
    this.onCallout = callbacks?.onCallout;
    this.onDimLabels = callbacks?.onDimLabels;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#ffffff");

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    this.camera.position.set(0, 0, this.dist);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.renderer.domElement.style.cursor = "grab";
    container.appendChild(this.renderer.domElement);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    // Subtle drafted floor shadow ring
    const shadowGeo = new THREE.EllipseCurve(0, 0, 2.3, 0.34, 0, Math.PI * 2, false, 0);
    const shadowPts = shadowGeo.getPoints(48).map((p) => new THREE.Vector3(p.x, -2.55, p.y));
    const shadowLoop = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(shadowPts),
      createLineMaterial(new THREE.Color("#e8e6e0"), 1)
    );
    this.scene.add(shadowLoop);

    const shadowFill = new THREE.Mesh(
      new THREE.CircleGeometry(1, 48),
      new THREE.MeshBasicMaterial({ color: "#f5f4f0", transparent: true, opacity: 0.75 })
    );
    shadowFill.scale.set(2.25, 0.33, 1);
    shadowFill.rotation.x = -Math.PI / 2;
    shadowFill.position.y = -2.56;
    this.scene.add(shadowFill);

    // 1. Main PCB body
    const pcbGeo = makeRoundedBoardGeometry(BOARD_W, BOARD_H, 0.42, BOARD_D);
    const pcbMesh = new THREE.Mesh(pcbGeo, createFaceMaterial(PALETTE.pcb));
    this.root.add(pcbMesh);

    const pcbEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(pcbGeo, 24),
      createLineMaterial(INK, 1)
    );
    pcbMesh.add(pcbEdges);

    // Decorative top triangular drafting waves (subtle BBC micro:bit silhouette nod)
    const notchShape = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-1.35, 2.08, 0.145),
        new THREE.Vector3(-0.92, 1.48, 0.145),
        new THREE.Vector3(-0.48, 2.08, 0.145),
      ]),
      createLineMaterial(new THREE.Color("#d0cdc3"), 1)
    );
    this.root.add(notchShape);

    const notchShapeR = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0.48, 2.08, 0.145),
        new THREE.Vector3(0.92, 1.48, 0.145),
        new THREE.Vector3(1.35, 2.08, 0.145),
      ]),
      createLineMaterial(new THREE.Color("#d0cdc3"), 1)
    );
    this.root.add(notchShapeR);

    // Corner mounting decorative label
    const bbcTex = createLabelTexture("BBC  micro:bit", {
      width: 300,
      height: 54,
      fontSize: 30,
      color: "#141414",
    });
    const bbcPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 0.26),
      new THREE.MeshBasicMaterial({ map: bbcTex, transparent: true })
    );
    bbcPlane.position.set(-1.62, 1.62, 0.148);
    this.root.add(bbcPlane);

    // 2. Edge Connector Pins (Front & Back textured strips + subtle bevel plate)
    const pinTex = createEdgeConnectorTexture();
    const pinFront = new THREE.Mesh(
      new THREE.PlaneGeometry(4.56, 0.8),
      new THREE.MeshBasicMaterial({ map: pinTex, transparent: true })
    );
    pinFront.position.set(0, -1.72, 0.149);
    pinFront.userData = { hw: "pins" as HwId };
    this.root.add(pinFront);

    const pinBack = new THREE.Mesh(
      new THREE.PlaneGeometry(4.56, 0.8),
      new THREE.MeshBasicMaterial({ map: pinTex, transparent: true })
    );
    pinBack.position.set(0, -1.72, -0.149);
    pinBack.rotation.y = Math.PI;
    pinBack.userData = { hw: "pins" as HwId };
    this.root.add(pinBack);

    const pinPlate = addBoxWithEdges(this.root, 4.56, 0.72, 0.27, PALETTE.goldSoft, {
      pos: [0, -1.75, 0],
      lineOpacity: 0.4,
      name: "pins",
    });
    pinPlate.mesh.userData = { hw: "pins" as HwId };
    pinPlate.edges.visible = false;
    pinPlate.mesh.visible = false;

    const pinHighlight = addBoxWithEdges(this.root, 4.66, 0.88, 0.31, PALETTE.gold, {
      pos: [0, -1.72, 0],
      lineOpacity: 0.9,
    });
    pinHighlight.mesh.material.transparent = true;
    pinHighlight.mesh.material.uniforms.uOpacity.value = 0;
    pinHighlight.edges.visible = false;

    const pinAnchor = new THREE.Object3D();
    pinAnchor.position.set(0, -1.72, 0.2);
    this.root.add(pinAnchor);
    this.highlightables.push({ hw: "pins", mats: [pinHighlight.mat], anchor: pinAnchor });

    // 3. Touch-Sensitive Gold Logo (V2)
    const logoGroup = new THREE.Group();
    logoGroup.position.set(0, 1.48, 0.148);
    const logoBox = addBoxWithEdges(logoGroup, 0.92, 0.48, 0.06, PALETTE.gold, { name: "touchlogo" });
    logoBox.mesh.userData = { hw: "touchlogo" as HwId };
    const logoTex = createLabelTexture("LOGO", {
      width: 160,
      height: 64,
      fontSize: 32,
      color: "#141414",
    });
    const logoLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.27),
      new THREE.MeshBasicMaterial({ map: logoTex, transparent: true })
    );
    logoLbl.position.z = 0.036;
    logoLbl.userData = { hw: "touchlogo" as HwId };
    logoGroup.add(logoLbl);
    this.root.add(logoGroup);

    const logoAnchor = new THREE.Object3D();
    logoAnchor.position.set(0, 1.56, 0.24);
    this.root.add(logoAnchor);
    this.highlightables.push({ hw: "touchlogo", mats: [logoBox.mat], anchor: logoAnchor });

    // 4. Microphone (V2 front right of logo)
    const micGroup = new THREE.Group();
    micGroup.position.set(1.12, 1.45, 0.15);
    const micBox = addBoxWithEdges(micGroup, 0.44, 0.34, 0.07, PALETTE.metal, { name: "mic" });
    micBox.mesh.userData = { hw: "mic" as HwId };
    const micHole = new THREE.Mesh(
      new THREE.CircleGeometry(0.065, 16),
      new THREE.MeshBasicMaterial({ color: "#141414" })
    );
    micHole.position.set(0, 0, 0.04);
    micGroup.add(micHole);
    const micTex = createLabelTexture("MIC", { width: 112, height: 40, fontSize: 24, color: "#141414" });
    const micLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.15),
      new THREE.MeshBasicMaterial({ map: micTex, transparent: true })
    );
    micLbl.position.set(0, -0.27, 0.01);
    micGroup.add(micLbl);
    this.root.add(micGroup);

    const micAnchor = new THREE.Object3D();
    micAnchor.position.set(1.12, 1.5, 0.24);
    this.root.add(micAnchor);
    this.highlightables.push({ hw: "mic", mats: [micBox.mat], anchor: micAnchor });

    // 5. 5x5 LED Display Matrix
    const ledFrame = addBoxWithEdges(this.root, 2.26, 2.26, 0.05, PALETTE.white, {
      pos: [0, -0.02, 0.125],
      name: "leds",
    });
    ledFrame.mesh.userData = { hw: "leds" as HwId };

    const gridGap = 0.41;
    const ledGeo = new THREE.BoxGeometry(0.24, 0.28, 0.06);
    const haloGeo = new THREE.PlaneGeometry(0.38, 0.42);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const idx = r * 5 + c;
        const lx = (c - 2) * gridGap;
        const ly = (2 - r) * gridGap - 0.02;

        const mat = new THREE.MeshBasicMaterial({ color: LED_OFF.clone() });
        const led = new THREE.Mesh(ledGeo, mat);
        led.position.set(lx, ly, 0.165);
        led.userData = { ledIndex: idx, hw: "leds" as HwId };

        const edge = new THREE.LineSegments(
          new THREE.EdgesGeometry(ledGeo, 20),
          createLineMaterial(INK, 0.85)
        );
        led.add(edge);

        const halo = new THREE.Mesh(
          haloGeo,
          new THREE.MeshBasicMaterial({ color: "#ff6b57", transparent: true, opacity: 0 })
        );
        halo.position.set(lx, ly, 0.153);
        this.root.add(halo);
        this.ledHalos.push(halo);

        this.root.add(led);
        this.ledMeshes.push(led);
        this.ledMats.push(mat);
      }
    }

    const ledsAnchor = new THREE.Object3D();
    ledsAnchor.position.set(0, 0.1, 0.28);
    this.root.add(ledsAnchor);
    this.highlightables.push({ hw: "leds", mats: [ledFrame.mat], anchor: ledsAnchor });

    // 6. Buttons A & B
    const btnA = this.buildTactileButton(-1.86, 0.02, "A", "btna");
    this.buttonACap = btnA.cap;
    this.highlightables.push({ hw: "btna", mats: [btnA.housingMat], anchor: btnA.anchor });

    const btnB = this.buildTactileButton(1.86, 0.02, "B", "btnb");
    this.buttonBCap = btnB.cap;
    this.highlightables.push({ hw: "btnb", mats: [btnB.housingMat], anchor: btnB.anchor });

    // 7. BACK SIDE HARDWARE
    const usbGroup = new THREE.Group();
    usbGroup.position.set(0, 1.88, -0.25);
    const usbBody = addBoxWithEdges(usbGroup, 0.86, 0.56, 0.3, PALETTE.metal, { name: "usb" });
    usbBody.mesh.userData = { hw: "usb" as HwId };
    const usbMouth = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.18),
      new THREE.MeshBasicMaterial({ color: "#141414" })
    );
    usbMouth.rotation.x = -Math.PI / 2;
    usbMouth.position.set(0, 0.285, 0);
    usbGroup.add(usbMouth);
    this.root.add(usbGroup);

    const usbAnchor = new THREE.Object3D();
    usbAnchor.position.set(0, 2.02, -0.45);
    this.root.add(usbAnchor);
    this.highlightables.push({ hw: "usb", mats: [usbBody.mat], anchor: usbAnchor });

    // Reset button & Yellow status LED (back)
    const rstBase = addBoxWithEdges(this.root, 0.42, 0.28, 0.12, PALETTE.metal, {
      pos: [-0.95, 1.62, -0.18],
    });
    void rstBase;
    const rstCap = addBoxWithEdges(this.root, 0.22, 0.14, 0.1, PALETTE.buttonCap, {
      pos: [-0.95, 1.62, -0.26],
    });
    void rstCap;
    const rstLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.17),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture("RESET", { width: 120, height: 36, fontSize: 22 }),
        transparent: true,
      })
    );
    rstLbl.position.set(-0.95, 1.32, -0.149);
    rstLbl.rotation.y = Math.PI;
    this.root.add(rstLbl);

    this.statusLedMat = new THREE.MeshBasicMaterial({ color: "#f5b800" });
    const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), this.statusLedMat);
    statusLed.position.set(-0.62, 1.88, -0.16);
    statusLed.add(
      new THREE.LineSegments(new THREE.EdgesGeometry(statusLed.geometry), createLineMaterial(INK))
    );
    this.root.add(statusLed);

    // Battery socket (back top-right)
    const jst = addBoxWithEdges(this.root, 0.62, 0.48, 0.24, PALETTE.plastic, {
      pos: [1.56, 1.56, -0.24],
    });
    void jst;
    const batLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.18),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture("BATTERY", { width: 140, height: 38, fontSize: 20 }),
        transparent: true,
      })
    );
    batLbl.position.set(1.56, 1.18, -0.149);
    batLbl.rotation.y = Math.PI;
    this.root.add(batLbl);

    // Processor IC (back left-center)
    const procBox = addBoxWithEdges(this.root, 0.92, 0.92, 0.12, PALETTE.chip, {
      pos: [-1.18, 0.08, -0.19],
      name: "processor",
    });
    procBox.mesh.userData = { hw: "processor" as HwId };
    const procLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.3),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture("CPU", { width: 140, height: 56, fontSize: 32 }),
        transparent: true,
      })
    );
    procLbl.position.set(-1.18, 0.08, -0.256);
    procLbl.rotation.y = Math.PI;
    this.root.add(procLbl);

    const procAnchor = new THREE.Object3D();
    procAnchor.position.set(-1.18, 0.22, -0.35);
    this.root.add(procAnchor);
    this.highlightables.push({ hw: "processor", mats: [procBox.mat], anchor: procAnchor });

    // Speaker V2 (back center-right)
    const spkBox = addBoxWithEdges(this.root, 1.38, 0.96, 0.22, PALETTE.chip, {
      pos: [0.68, 0.12, -0.24],
      name: "speaker",
    });
    spkBox.mesh.userData = { hw: "speaker" as HwId };
    const spkGrille = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 0.84),
      new THREE.MeshBasicMaterial({ map: createSpeakerGrilleTexture() })
    );
    spkGrille.position.set(0.68, 0.12, -0.355);
    spkGrille.rotation.y = Math.PI;
    spkGrille.userData = { hw: "speaker" as HwId };
    this.root.add(spkGrille);

    const spkAnchor = new THREE.Object3D();
    spkAnchor.position.set(0.68, 0.32, -0.45);
    this.root.add(spkAnchor);
    this.highlightables.push({ hw: "speaker", mats: [spkBox.mat], anchor: spkAnchor });

    // Accelerometer (back lower-left)
    const accelBox = addBoxWithEdges(this.root, 0.64, 0.42, 0.1, PALETTE.chip, {
      pos: [-0.95, -0.84, -0.18],
      name: "accel",
    });
    accelBox.mesh.userData = { hw: "accel" as HwId };
    const accelLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.18),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture("ACCEL", { width: 132, height: 36, fontSize: 22 }),
        transparent: true,
      })
    );
    accelLbl.position.set(-0.95, -0.84, -0.236);
    accelLbl.rotation.y = Math.PI;
    this.root.add(accelLbl);

    const accelAnchor = new THREE.Object3D();
    accelAnchor.position.set(-0.95, -0.84, -0.32);
    this.root.add(accelAnchor);
    this.highlightables.push({ hw: "accel", mats: [accelBox.mat], anchor: accelAnchor });

    // Compass (back lower-right)
    const cmpBox = addBoxWithEdges(this.root, 0.64, 0.42, 0.1, PALETTE.chip, {
      pos: [0.68, -0.84, -0.18],
      name: "compass",
    });
    cmpBox.mesh.userData = { hw: "compass" as HwId };
    const cmpLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.18),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture("COMPASS", { width: 168, height: 36, fontSize: 22 }),
        transparent: true,
      })
    );
    cmpLbl.position.set(0.68, -0.84, -0.236);
    cmpLbl.rotation.y = Math.PI;
    this.root.add(cmpLbl);

    const cmpAnchor = new THREE.Object3D();
    cmpAnchor.position.set(0.68, -0.84, -0.32);
    this.root.add(cmpAnchor);
    this.highlightables.push({ hw: "compass", mats: [cmpBox.mat], anchor: cmpAnchor });

    // 8. Animated USB Data Cable (slides into top port on Step 12)
    this.cableGroup = new THREE.Group();
    this.cableGroup.position.set(0, 2.7, -0.25);
    addBoxWithEdges(this.cableGroup, 0.52, 0.24, 0.16, PALETTE.metal, { pos: [0, -0.58, 0] });
    addBoxWithEdges(this.cableGroup, 0.86, 0.82, 0.4, PALETTE.cable, { pos: [0, -0.05, 0] });
    addBoxWithEdges(this.cableGroup, 0.34, 0.48, 0.26, PALETTE.cable, { pos: [0, 0.6, 0] });
    addBoxWithEdges(this.cableGroup, 0.18, 2.0, 0.18, PALETTE.cable, { pos: [0, 1.84, 0] });

    // Data pulses along cable
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.24),
        new THREE.MeshBasicMaterial({ color: "#ffd21f" })
      );
      p.position.set(0, 2.4 - i * 0.7, 0);
      this.cableGroup.add(p);
      this.cablePulses.push(p);
    }
    this.cableGroup.visible = false;
    this.root.add(this.cableGroup);

    // 9. Drafting dimension lines (Bygga hero style)
    this.dimGroup = new THREE.Group();
    this.buildDimLine(-2.6, -2.55, 2.6, -2.55, "y");
    this.buildDimLine(3.02, -2.1, 3.02, 2.1, "x");
    this.root.add(this.dimGroup);

    this.applyLedPattern(this.state.ledPattern);
    this.syncCameraTarget(true);
    this.bindEvents();
    this.animate();
  }

  private buildTactileButton(x: number, y: number, label: string, hw: HwId) {
    const g = new THREE.Group();
    g.position.set(x, y, 0.12);

    const housing = addBoxWithEdges(g, 0.76, 0.76, 0.12, PALETTE.metal, { name: hw });
    housing.mesh.userData = { hw };

    const cap = new THREE.Group();
    cap.position.set(0, 0, 0.1);
    const cylGeo = new THREE.CylinderGeometry(0.24, 0.25, 0.16, 24);
    cylGeo.rotateX(Math.PI / 2);
    const capMesh = new THREE.Mesh(cylGeo, createFaceMaterial(PALETTE.buttonCap));
    capMesh.userData = { hw };
    cap.add(capMesh);
    cap.add(new THREE.LineSegments(new THREE.EdgesGeometry(cylGeo, 25), createLineMaterial(INK)));
    g.add(cap);

    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.42),
      new THREE.MeshBasicMaterial({
        map: createLabelTexture(label, { width: 96, height: 96, fontSize: 56, color: "#141414" }),
        transparent: true,
      })
    );
    lbl.position.set(0, -0.66, 0.03);
    g.add(lbl);

    this.root.add(g);
    const anchor = new THREE.Object3D();
    anchor.position.set(x, y + 0.16, 0.28);
    this.root.add(anchor);
    return { housingMat: housing.mat, cap, anchor };
  }

  private buildDimLine(x1: number, y1: number, x2: number, y2: number, tickAxis: "x" | "y") {
    const pts = [new THREE.Vector3(x1, y1, 0), new THREE.Vector3(x2, y2, 0)];
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      createLineMaterial(new THREE.Color("#8a877f"), 0.85)
    );
    this.dimGroup.add(line);

    const t = 0.12;
    const t1 =
      tickAxis === "y"
        ? [new THREE.Vector3(x1, y1 - t, 0), new THREE.Vector3(x1, y1 + t, 0)]
        : [new THREE.Vector3(x1 - t, y1, 0), new THREE.Vector3(x1 + t, y1, 0)];
    const t2 =
      tickAxis === "y"
        ? [new THREE.Vector3(x2, y2 - t, 0), new THREE.Vector3(x2, y2 + t, 0)]
        : [new THREE.Vector3(x2 - t, y2, 0), new THREE.Vector3(x2 + t, y2, 0)];
    this.dimGroup.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints(t1), createLineMaterial(new THREE.Color("#8a877f"), 0.85))
    );
    this.dimGroup.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints(t2), createLineMaterial(new THREE.Color("#8a877f"), 0.85))
    );
  }

  public updateState(next: StageState) {
    const stepChanged = next.step !== this.state.step;
    const sideChanged = next.side !== this.state.side;
    const hwChanged = next.highlightHw !== this.state.highlightHw;
    this.state = next;

    this.applyLedPattern(next.ledPattern);
    this.cableGroup.visible = next.showCable;
    this.dimGroup.visible = next.showDims;

    if (stepChanged || sideChanged || hwChanged) {
      if (stepChanged || sideChanged) this.userOrbited = false;
      this.syncCameraTarget(false);
    }
  }

  public resetView() {
    this.userOrbited = false;
    this.syncCameraTarget(false);
  }

  private syncCameraTarget(snap: boolean) {
    const s = this.state;
    if (s.step === 6) {
      this.targetYaw = 0;
      this.targetPitch = 0;
      this.targetDist = 8.4;
    } else if (s.step === 12) {
      this.targetYaw = Math.PI - 0.35;
      this.targetPitch = 0.28;
      this.targetDist = 11.4;
    } else if (s.step === 5 && s.side === "back") {
      this.targetYaw = Math.PI - 0.26;
      this.targetPitch = 0.14;
      this.targetDist = 9.0;
    } else if (s.step === 5 && s.side === "front") {
      this.targetYaw = -0.24;
      this.targetPitch = 0.14;
      this.targetDist = 9.0;
    } else if (s.step === 8 || s.step === 9 || s.step === 10 || s.step === 11) {
      this.targetYaw = -0.14;
      this.targetPitch = 0.08;
      this.targetDist = 8.6;
    } else if (s.step === 1) {
      this.targetYaw = -0.34;
      this.targetPitch = 0.18;
      this.targetDist = 9.6;
    } else {
      this.targetYaw = -0.28;
      this.targetPitch = 0.15;
      this.targetDist = 9.2;
    }

    if (snap) {
      this.yaw = this.targetYaw;
      this.pitch = this.targetPitch;
      this.dist = this.targetDist;
    }
  }

  private applyLedPattern(pattern: number[]) {
    for (let i = 0; i < 25; i++) {
      const on = Boolean(pattern[i]);
      this.ledMats[i].color.copy(on ? LED_ON : LED_OFF);
      (this.ledHalos[i].material as THREE.MeshBasicMaterial).opacity = on ? 0.22 : 0;
    }
  }

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.dragging = true;
    this.dragMoved = false;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.renderer.domElement.style.cursor = "grabbing";
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.dragging) {
      // Hover cursor check for clickable LEDs / hardware
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      if (this.state.interactiveLeds) {
        const hit = this.raycaster.intersectObjects(this.ledMeshes, false);
        this.renderer.domElement.style.cursor = hit.length ? "pointer" : "grab";
      } else {
        this.renderer.domElement.style.cursor = "grab";
      }
      return;
    }
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.userOrbited = true;
    this.targetYaw -= dx * 0.008;
    this.targetPitch = Math.max(-0.95, Math.min(0.95, this.targetPitch + dy * 0.008));
  };

  private handlePointerUp = (e: PointerEvent) => {
    const wasClick = this.dragging && !this.dragMoved;
    this.dragging = false;
    this.renderer.domElement.style.cursor = "grab";
    if (!wasClick) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Clickable LEDs in Step 6
    if (this.state.interactiveLeds) {
      const hits = this.raycaster.intersectObjects(this.ledMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.ledIndex as number;
        this.onToggleLed?.(idx);
        return;
      }
    }

    // 2. Clickable hardware parts
    const allHits = this.raycaster.intersectObjects(this.root.children, true);
    for (const hit of allHits) {
      const hw = hit.object.userData?.hw as HwId | undefined;
      if (hw) {
        if (hw === "btna") this.btnPressA = 1;
        if (hw === "btnb") this.btnPressB = 1;
        this.onPickHw?.(hw);
        return;
      }
    }
  };

  private handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.targetDist = Math.max(6.2, Math.min(13.8, this.targetDist + e.deltaY * 0.004));
  };

  private bindEvents() {
    window.addEventListener("resize", this.handleResize);
    const dom = this.renderer.domElement;
    dom.addEventListener("pointerdown", this.handlePointerDown);
    window.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.handlePointerUp);
    dom.addEventListener("wheel", this.handleWheel, { passive: false });
  }

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.animTime += dt;

    // Gentle turntable on Welcome / Complete steps unless user grabbed it
    if (this.state.turntable && !this.userOrbited && !this.dragging) {
      this.targetYaw = Math.sin(this.animTime * 0.42) * 0.42;
      this.targetPitch = 0.14 + Math.cos(this.animTime * 0.31) * 0.06;
    }

    const lerp = 1 - Math.exp(-7 * dt);
    this.yaw += (this.targetYaw - this.yaw) * lerp;
    this.pitch += (this.targetPitch - this.pitch) * lerp;
    this.dist += (this.targetDist - this.dist) * lerp;

    const cp = Math.cos(this.pitch);
    this.camera.position.set(
      Math.sin(this.yaw) * cp * this.dist,
      Math.sin(this.pitch) * this.dist,
      Math.cos(this.yaw) * cp * this.dist
    );
    this.camera.lookAt(0, this.state.showCable ? 0.35 : -0.05, 0);

    // Tactile button rebound
    this.btnPressA = Math.max(0, this.btnPressA - dt * 5);
    this.btnPressB = Math.max(0, this.btnPressB - dt * 5);
    this.buttonACap.position.z = 0.1 - this.btnPressA * 0.06;
    this.buttonBCap.position.z = 0.1 - this.btnPressB * 0.06;

    // Cable slide-in + data pulses on Step 12
    const cableTarget = this.state.showCable ? 1 : 0;
    this.cableSlide += (cableTarget - this.cableSlide) * (1 - Math.exp(-5 * dt));
    if (this.state.showCable) {
      this.cableGroup.position.y = 2.68 + (1 - this.cableSlide) * 1.45;
      this.cablePulses.forEach((p, idx) => {
        const phase = (this.animTime * 1.2 + idx * 0.33) % 1;
        p.position.y = 2.6 - phase * 2.7;
        p.visible = this.state.transferring;
      });
      const blink = Math.sin(this.animTime * 14) > 0;
      this.statusLedMat.color.set(blink ? "#ffd21f" : "#6b5911");
    } else {
      this.statusLedMat.color.set("#d9c26b");
    }

    // Highlight tint pulse for focused hardware
    const pulse = 0.65 + 0.28 * Math.sin(this.animTime * 3.8);
    let activeAnchor: Highlightable | null = null;
    for (const h of this.highlightables) {
      const active = this.state.highlightHw === h.hw;
      if (active) activeAnchor = h;
      for (const m of h.mats) {
        const current = m.uniforms.uTintAmt.value as number;
        const target = active ? pulse : 0;
        m.uniforms.uTintAmt.value = current + (target - current) * lerp;
        if (h.hw === "pins") {
          m.uniforms.uOpacity.value = active ? 0.55 : 0;
        }
      }
    }

    this.renderer.render(this.scene, this.camera);

    // Project callout pin to 2D screen space
    if (this.onCallout) {
      if (activeAnchor && this.state.highlightHw) {
        const wp = new THREE.Vector3();
        activeAnchor.anchor.getWorldPosition(wp);
        wp.project(this.camera);
        const w = this.container.clientWidth;
        const h = this.container.clientHeight;
        const x = (wp.x * 0.5 + 0.5) * w;
        const y = (-wp.y * 0.5 + 0.5) * h;
        const info = HW_MAP[this.state.highlightHw];
        const key = `${info.id}:${Math.round(x)}:${Math.round(y)}`;
        if (key !== this.lastCalloutKey) {
          this.lastCalloutKey = key;
          this.onCallout({
            id: info.id,
            label: `${info.number}. ${info.short}`,
            v2: info.v2,
            x,
            y,
            visible: wp.z < 1,
          });
        }
      } else if (this.lastCalloutKey !== "") {
        this.lastCalloutKey = "";
        this.onCallout(null);
      }
    }

    // Project dimension labels on Step 1
    if (this.onDimLabels) {
      if (this.state.showDims) {
        const cw = this.container.clientWidth;
        const ch = this.container.clientHeight;
        const pw = new THREE.Vector3(0, -2.74, 0).applyMatrix4(this.root.matrixWorld).project(this.camera);
        const ph = new THREE.Vector3(3.32, 0, 0).applyMatrix4(this.root.matrixWorld).project(this.camera);
        const wx = Math.round((pw.x * 0.5 + 0.5) * cw);
        const wy = Math.round((-pw.y * 0.5 + 0.5) * ch);
        const hx = Math.round((ph.x * 0.5 + 0.5) * cw);
        const hy = Math.round((-ph.y * 0.5 + 0.5) * ch);
        const key = `${wx}:${wy}:${hx}:${hy}`;
        if (key !== this.lastDimKey) {
          this.lastDimKey = key;
          this.onDimLabels({ w: { x: wx, y: wy }, h: { x: hx, y: hy } });
        }
      } else if (this.lastDimKey !== "") {
        this.lastDimKey = "";
        this.onDimLabels(null);
      }
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.handlePointerUp);
    this.renderer.domElement.removeEventListener("pointerdown", this.handlePointerDown);
    this.renderer.domElement.removeEventListener("wheel", this.handleWheel);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
