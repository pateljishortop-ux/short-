import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  BASE_CELLS,
  COLORS,
  CSSCOL,
  HOME,
  PATH,
  PIPS,
  START,
} from './constants';
import { MeshFactory } from './materials';

function lightenHex(hex: string, mix = 0.25): string {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color('#ffffff'), mix);
  return `#${c.getHexString()}`;
}

function darkenHex(hex: string, mix = 0.22): string {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color('#0c1224'), mix);
  return `#${c.getHexString()}`;
}

export function drawBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 128;
  const N = S * 16;
  const cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const g = cv.getContext('2d')!;
  const px = (c: number) => (c + 1) * S;

  function rr(x: number, y: number, w: number, h: number, r: number) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // Outer warm pearl border & clean playfield base
  g.fillStyle = '#e7edf9';
  g.fillRect(0, 0, N, N);
  g.fillStyle = '#f6f8ff';
  rr(S * 0.45, S * 0.45, S * 15.1, S * 15.1, 28);
  g.fill();

  const OC = [0, 9, 9, 0];
  const OR = [0, 0, 9, 9];
  for (let p = 0; p < 4; p++) {
    const col = CSSCOL[p];
    const x0 = (OC[p] + 0.5) * S;
    const y0 = (OR[p] + 0.5) * S;

    // Vibrant gradient yard card
    const grad = g.createLinearGradient(x0, y0, x0 + 6 * S, y0 + 6 * S);
    grad.addColorStop(0, lightenHex(col, 0.14));
    grad.addColorStop(1, darkenHex(col, 0.12));
    g.fillStyle = grad;
    rr(x0 + 4, y0 + 4, 6 * S - 8, 6 * S - 8, 34);
    g.fill();

    // Subtle inner highlight border on yard frame
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    rr(x0 + 10, y0 + 10, 6 * S - 20, 6 * S - 20, 28);
    g.stroke();

    // Crisp ivory inner yard pad
    g.fillStyle = '#fbfcff';
    rr((OC[p] + 1.45) * S, (OR[p] + 1.45) * S, 4.1 * S, 4.1 * S, 26);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = darkenHex(col, 0.25);
    g.stroke();

    // Soft-shadowed circular home pads
    for (let i = 0; i < 4; i++) {
      const sc2 = BASE_CELLS[p][i];
      const cx = px(sc2[0]);
      const cy = px(sc2[1]);
      g.beginPath();
      g.arc(cx, cy + 4, 0.43 * S, 0, Math.PI * 2);
      g.fillStyle = 'rgba(18, 28, 56, 0.12)';
      g.fill();

      g.beginPath();
      g.arc(cx, cy, 0.42 * S, 0, Math.PI * 2);
      g.fillStyle = lightenHex(col, 0.72);
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = col;
      g.stroke();
    }
  }

  function cell(c: number, r: number, fill: string, strokeCol = '#d0d8eb') {
    const x = (c + 0.5) * S;
    const y = (r + 0.5) * S;
    g.fillStyle = '#e5ebf8';
    g.fillRect(x, y, S, S);
    g.fillStyle = fill;
    rr(x + 4, y + 4, S - 8, S - 8, 12);
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = strokeCol;
    g.stroke();
  }

  PATH.forEach((rc) => cell(rc[0], rc[1], '#ffffff', '#cfd8ec'));

  const arrowDirs: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];

  for (let q = 0; q < 4; q++) {
    const s = PATH[START[q]];
    const col = CSSCOL[q];
    cell(s[0], s[1], col, darkenHex(col, 0.24));

    // White directional arrow on Start cell
    const [adx, ady] = arrowDirs[q];
    const sx = px(s[0]);
    const sy = px(s[1]);
    g.save();
    g.translate(sx, sy);
    g.rotate(Math.atan2(ady, adx));
    g.beginPath();
    g.moveTo(0.24 * S, 0);
    g.lineTo(-0.14 * S, -0.22 * S);
    g.lineTo(-0.06 * S, 0);
    g.lineTo(-0.14 * S, 0.22 * S);
    g.closePath();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.fill();
    g.restore();

    HOME[q].forEach((rc) => cell(rc[0], rc[1], col, darkenHex(col, 0.24)));
  }

  // Safe star cells background accent
  [8, 21, 34, 47].forEach((i) => {
    const rc = PATH[i];
    cell(rc[0], rc[1], '#f1f5ff', '#b9c6e4');
    const cx = px(rc[0]);
    const cy = px(rc[1]);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 0.14 * S : 0.31 * S;
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = '#9aa8cf';
    g.fill();
  });

  // Ornate center finish triangles
  const a0 = 6.5 * S;
  const a1 = 9.5 * S;
  const m = 8 * S;
  function tri(x1: number, y1: number, x2: number, y2: number, col: string) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineTo(m, m);
    g.closePath();
    g.fillStyle = col;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#ffffff';
    g.stroke();
  }
  tri(a0, a0, a0, a1, CSSCOL[0]);
  tri(a0, a0, a1, a0, CSSCOL[1]);
  tri(a1, a0, a1, a1, CSSCOL[2]);
  tri(a0, a1, a1, a1, CSSCOL[3]);

  // Center crown medallion circle
  g.beginPath();
  g.arc(m, m, 0.44 * S, 0, Math.PI * 2);
  g.fillStyle = '#fff9e6';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = '#e6b422';
  g.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 22, 128, 128, 126);
  grad.addColorStop(0, 'rgba(6, 10, 24, 0.72)');
  grad.addColorStop(0.55, 'rgba(6, 10, 24, 0.36)');
  grad.addColorStop(1, 'rgba(6, 10, 24, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(cv);
  return tex;
}

function makeStarShape(outerR: number, innerR: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const r = k % 2 ? innerR : outerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (k === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export interface BoardBundle {
  glows: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[];
  dispose: () => void;
}

export function createBoard(
  scene: THREE.Scene,
  mf: MeshFactory,
  maxAnisotropy: number,
): BoardBundle {
  const disposables: Array<{ dispose: () => void }> = [];

  // Clean studio ground floor
  const groundGeo = new THREE.CircleGeometry(74, 64);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x111830,
    roughness: 0.94,
    metalness: 0,
    envMapIntensity: 0.08,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.76;
  ground.receiveShadow = true;
  scene.add(ground);
  disposables.push(groundGeo, groundMat);

  // Soft radial contact shadow under the elevated 3D board
  const contactTex = makeContactShadowTexture();
  const contactGeo = new THREE.PlaneGeometry(24, 24);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const contactPlane = new THREE.Mesh(contactGeo, contactMat);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = -0.752;
  scene.add(contactPlane);
  disposables.push(contactTex, contactGeo, contactMat);

  // Beveled rounded outer tray casing
  const outerTrayGeo = new RoundedBoxGeometry(17.5, 0.72, 17.5, 5, 0.42);
  const outerTrayMat = mf.mat(0x1b2442, {
    roughness: 0.4,
    metalness: 0.14,
    envMapIntensity: 0.35,
  });
  const outerTray = new THREE.Mesh(outerTrayGeo, outerTrayMat);
  outerTray.position.y = -0.38;
  outerTray.receiveShadow = true;
  outerTray.castShadow = true;
  scene.add(outerTray);
  disposables.push(outerTrayGeo);

  // Inner pearl-ivory beveled bezel beneath the playing surface
  const innerBezelGeo = new RoundedBoxGeometry(16.45, 0.5, 16.45, 4, 0.24);
  const innerBezelMat = mf.mat(0xeaf0fc, {
    roughness: 0.45,
    metalness: 0.04,
    envMapIntensity: 0.24,
  });
  const innerBezel = new THREE.Mesh(innerBezelGeo, innerBezelMat);
  innerBezel.position.y = -0.252;
  innerBezel.receiveShadow = true;
  scene.add(innerBezel);
  disposables.push(innerBezelGeo);

  // High-resolution board top plane
  const boardTex = drawBoardTexture(maxAnisotropy);
  const boardGeo = new THREE.PlaneGeometry(16, 16);
  const boardMat = new THREE.MeshStandardMaterial({
    map: boardTex,
    roughness: 0.72,
    metalness: 0.02,
    envMapIntensity: 0.18,
  });
  const boardPlane = new THREE.Mesh(boardGeo, boardMat);
  boardPlane.rotation.x = -Math.PI / 2;
  boardPlane.position.y = 0.002;
  boardPlane.receiveShadow = true;
  scene.add(boardPlane);
  disposables.push(boardTex, boardGeo, boardMat);

  // 4 subtle metallic gold corner accent studs on the outer frame
  const studGeo = new THREE.CylinderGeometry(0.16, 0.19, 0.06, 20);
  const studMat = mf.mat(0xf5c84c, { roughness: 0.26, metalness: 0.72, envMapIntensity: 0.65 });
  disposables.push(studGeo);
  const studPos: Array<[number, number]> = [
    [-8.15, -8.15],
    [8.15, -8.15],
    [8.15, 8.15],
    [-8.15, 8.15],
  ];
  studPos.forEach(([sx, sz]) => {
    const stud = new THREE.Mesh(studGeo, studMat);
    stud.position.set(sx, -0.015, sz);
    stud.castShadow = true;
    scene.add(stud);
  });

  // 16 raised 3D home pad plinth rings around the starting positions
  const padRingGeo = new THREE.TorusGeometry(0.42, 0.028, 10, 28);
  disposables.push(padRingGeo);
  for (let p = 0; p < 4; p++) {
    const ringMat = mf.mat(COLORS[p], { roughness: 0.35, metalness: 0.1, envMapIntensity: 0.3 });
    for (let i = 0; i < 4; i++) {
      const sc2 = BASE_CELLS[p][i];
      const ring = new THREE.Mesh(padRingGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(sc2[0] - 7, 0.01, sc2[1] - 7);
      ring.receiveShadow = true;
      scene.add(ring);
    }
  }

  // 4 embossed 3D golden safe-star emblems on safe tiles
  const starShape = makeStarShape(0.32, 0.14);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  starGeo.rotateX(Math.PI / 2);
  const starMat = mf.mat(0xf6c945, { roughness: 0.32, metalness: 0.55, envMapIntensity: 0.45 });
  disposables.push(starGeo);
  [8, 21, 34, 47].forEach((idx) => {
    const [c, r] = PATH[idx];
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(c - 7, 0.02, r - 7);
    star.castShadow = true;
    star.receiveShadow = true;
    scene.add(star);
  });

  // Subtle low-profile center finish crown medallion
  const crownGeo = new THREE.CylinderGeometry(0.4, 0.48, 0.036, 24);
  const crownMat = mf.mat(0xf5c84c, { roughness: 0.28, metalness: 0.65, envMapIntensity: 0.55 });
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.position.set(0, 0.02, 0);
  crown.receiveShadow = true;
  scene.add(crown);
  disposables.push(crownGeo);

  // Active turn quadrant glow planes
  const glowCoords: Array<[number, number]> = [
    [-4.5, -4.5],
    [4.5, -4.5],
    [4.5, 4.5],
    [-4.5, 4.5],
  ];
  const glowGeo = new THREE.PlaneGeometry(6, 6);
  const glows = glowCoords.map((xz, i) => {
    const m = new THREE.Mesh(
      glowGeo,
      new THREE.MeshBasicMaterial({
        color: COLORS[i],
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(xz[0], 0.014, xz[1]);
    scene.add(m);
    return m;
  });

  return {
    glows,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
      glowGeo.dispose();
      glows.forEach((g) => g.material.dispose());
    },
  };
}

function pipTex(n: number, maxAnisotropy: number): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, 256, 256);

  // Clean recessed ivory disc face
  g.beginPath();
  g.roundRect(10, 10, 236, 236, 46);
  g.fillStyle = '#fcfdff';
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = 'rgba(200, 212, 236, 0.65)';
  g.stroke();

  PIPS[n].forEach((pt) => {
    const px = pt[0] * 256;
    const py = pt[1] * 256;
    const r = n === 1 ? 34 : 23;
    // Soft inner pip shadow for recessed look
    g.beginPath();
    g.arc(px, py + 2, r + 2, 0, Math.PI * 2);
    g.fillStyle = 'rgba(15, 22, 48, 0.14)';
    g.fill();

    g.beginPath();
    g.arc(px, py, r, 0, Math.PI * 2);
    g.fillStyle = n === 1 ? '#ff3b5c' : '#182144';
    g.fill();
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface DiceBundle {
  dice: THREE.Group;
  dispose: () => void;
}

export function createDice(scene: THREE.Scene, maxAnisotropy: number): DiceBundle {
  const dice = new THREE.Group();
  dice.visible = false;
  dice.position.set(0, 1.2, 0);

  const bodyGeo = new RoundedBoxGeometry(1.16, 1.16, 1.16, 5, 0.22);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8faff,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.4,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  dice.add(body);

  const faceGeo = new THREE.PlaneGeometry(0.9, 0.9);
  const faceSpecs: Array<{
    val: number;
    pos: [number, number, number];
    rot: [number, number, number];
  }> = [
    { val: 2, pos: [0.582, 0, 0], rot: [0, Math.PI / 2, 0] },
    { val: 5, pos: [-0.582, 0, 0], rot: [0, -Math.PI / 2, 0] },
    { val: 1, pos: [0, 0.582, 0], rot: [-Math.PI / 2, 0, 0] },
    { val: 6, pos: [0, -0.582, 0], rot: [Math.PI / 2, 0, 0] },
    { val: 3, pos: [0, 0, 0.582], rot: [0, 0, 0] },
    { val: 4, pos: [0, 0, -0.582], rot: [0, Math.PI, 0] },
  ];

  const textures: THREE.CanvasTexture[] = [];
  const faceMats: THREE.MeshStandardMaterial[] = [];

  faceSpecs.forEach((spec) => {
    const tex = pipTex(spec.val, maxAnisotropy);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.3,
      metalness: 0,
      envMapIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const plane = new THREE.Mesh(faceGeo, mat);
    plane.position.set(...spec.pos);
    plane.rotation.set(...spec.rot);
    dice.add(plane);
    textures.push(tex);
    faceMats.push(mat);
  });

  scene.add(dice);

  return {
    dice,
    dispose: () => {
      bodyGeo.dispose();
      bodyMat.dispose();
      faceGeo.dispose();
      faceMats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

interface TileState {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  target: number;
  op: number;
  wait: number;
  strong: boolean;
}

export class PathHighlighter {
  private readonly tileGeo = new THREE.PlaneGeometry(0.92, 0.92);
  private readonly ringGeo = new THREE.RingGeometry(0.32, 0.45, 32);
  private readonly tiles: TileState[] = [];
  private readonly ringMesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly ringT = { target: 0, op: 0, wait: 0 };

  constructor(scene: THREE.Scene) {
    const HLCOL = 0x19d3ff;
    for (let i = 0; i < 7; i++) {
      const mesh = new THREE.Mesh(
        this.tileGeo,
        new THREE.MeshBasicMaterial({
          color: HLCOL,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.022;
      mesh.visible = false;
      scene.add(mesh);
      this.tiles.push({ mesh, target: 0, op: 0, wait: 0, strong: false });
    }

    this.ringMesh = new THREE.Mesh(
      this.ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.ringMesh.rotation.x = -Math.PI / 2;
    this.ringMesh.position.y = 0.032;
    this.ringMesh.visible = false;
    scene.add(this.ringMesh);
  }

  public lightCells(list: THREE.Vector3[], kind: 'preview' | 'trail', ringAtEnd: boolean) {
    for (let i = 0; i < this.tiles.length; i++) {
      const t = this.tiles[i];
      if (i < list.length) {
        t.mesh.position.set(list[i].x, 0.022, list[i].z);
        t.target = 1;
        t.wait = kind === 'trail' ? i * 0.09 : 0;
        t.strong = i === list.length - 1;
      } else {
        t.target = 0;
      }
    }
    if (ringAtEnd && list.length) {
      const e = list[list.length - 1];
      this.ringMesh.position.set(e.x, 0.032, e.z);
      this.ringT.target = 1;
      this.ringT.wait = kind === 'trail' ? list.length * 0.09 : 0;
    } else {
      this.ringT.target = 0;
    }
  }

  public lightOff() {
    this.tiles.forEach((t) => {
      t.target = 0;
    });
    this.ringT.target = 0;
  }

  public clear() {
    this.tiles.forEach((t) => {
      t.target = 0;
      t.op = 0;
      t.wait = 0;
      t.mesh.visible = false;
      t.mesh.material.opacity = 0;
    });
    this.ringT.target = 0;
    this.ringT.op = 0;
    this.ringT.wait = 0;
    this.ringMesh.visible = false;
    this.ringMesh.material.opacity = 0;
  }

  public update(dt: number, time: number) {
    this.tiles.forEach((t) => {
      if (t.target > 0 && t.wait > 0) {
        t.wait -= dt;
      } else {
        t.op += (t.target - t.op) * (1 - Math.exp(-dt * (t.target ? 16 : 7)));
      }
      t.mesh.visible = t.op > 0.02;
      t.mesh.material.opacity = t.op * (t.strong ? 0.82 : 0.58) * (0.88 + 0.12 * Math.sin(time * 7));
    });

    if (this.ringT.target > 0 && this.ringT.wait > 0) {
      this.ringT.wait -= dt;
    } else {
      this.ringT.op +=
        (this.ringT.target - this.ringT.op) * (1 - Math.exp(-dt * (this.ringT.target ? 16 : 7)));
    }
    this.ringMesh.visible = this.ringT.op > 0.02;
    this.ringMesh.material.opacity = this.ringT.op * 0.95;
    this.ringMesh.scale.setScalar(1 + 0.08 * Math.sin(time * 7));
  }

  public dispose() {
    this.tileGeo.dispose();
    this.ringGeo.dispose();
    this.tiles.forEach((t) => t.mesh.material.dispose());
    this.ringMesh.material.dispose();
  }
}
