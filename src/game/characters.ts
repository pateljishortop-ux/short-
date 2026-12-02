import * as THREE from 'three';
import { INK, MeshFactory, WHITE, add, rt, sc3, surfZ } from './materials';

export interface RosterEntry {
  n: string;
  f: (col: number) => THREE.Group;
  s?: number;
}

interface CritterContext {
  skin: THREE.MeshStandardMaterial;
  lim: THREE.MeshStandardMaterial;
  belly: THREE.MeshStandardMaterial;
  acc: THREE.MeshStandardMaterial;
  dk: THREE.MeshStandardMaterial;
  mz: THREE.MeshStandardMaterial;
  nose: THREE.MeshStandardMaterial;
  hr: number;
  hy: number;
  hz: number;
  hs: readonly [number, number, number];
  zf: number;
  sy: number;
  col: number;
  surf: (dx: number, dy: number) => number;
}

interface CritterOpts {
  skin: number;
  limb?: number;
  belly?: number;
  acc?: number;
  dark?: number;
  muzzle?: number;
  nose?: number;
  bodyc?: number;
  foot?: number;
  bs?: readonly [number, number, number];
  hr?: number;
  hy?: number;
  hs?: readonly [number, number, number];
  hz?: number;
  arms?: boolean;
  tailc?: number;
  tip?: number;
  tail?: 'puff' | 'long' | 'bushy' | 'curl' | 'tuft' | 'dino' | 'none';
  ex?: number;
  eR?: number;
  earc?: number;
  eartip?: number;
  ears?: 'round' | 'point' | 'long' | 'floppy' | 'big' | 'none';
  snout?: 'short' | 'long' | 'pig' | 'beak' | 'wide' | 'trunk' | 'none';
  beak?: number;
  noEyes?: boolean | number;
  er?: number;
  esp?: number;
  ey?: number;
  beady?: boolean | number;
  iris?: number;
  cheek?: number;
  mouth?: boolean | number;
  scR?: number;
  pre?: (g: THREE.Group, c: CritterContext) => void;
  x?: (g: THREE.Group, c: CritterContext) => void;
}

interface GoofyContext {
  skin: THREE.MeshStandardMaterial;
  skin2: THREE.MeshStandardMaterial;
  lim: THREE.MeshStandardMaterial;
  dk: THREE.MeshStandardMaterial;
  hz: (x: number, y: number) => number;
  ex: number;
  ey: number;
  ez: number;
  er: number;
  top: number;
  col: number;
}

interface GoofyOpts {
  skin: number;
  skin2?: number;
  limb?: number;
  belly?: number;
  shirt: number;
  shirt2?: number;
  pat?: number;
  shoe?: number;
  mouthc?: number;
  tongue?: number;
  eyew?: number;
  iris?: number;
  neck?: number;
  tail?: 'curl' | 'long' | 'stub' | 'fluffy' | 'flat' | null;
  tailc?: number;
  tilt?: number;
  hw?: number;
  hh?: number;
  hd?: number;
  ex?: number;
  ey?: number;
  ez?: number;
  er?: number;
  look?: number;
  lid?: number;
  crest?: number;
  crestc?: number;
  acc?: 'glasses' | 'sun' | 'cap' | 'bucket' | 'phones' | 'beanie' | 'goggles';
  accc?: number;
  accc2?: number;
  x?: (g: THREE.Group, h: THREE.Group, c: GoofyContext) => void;
}

export function buildRoster(mf: MeshFactory): RosterEntry[] {
  const { mat, sph, box, cyl, cone, torus } = mf;

  function eyes(
    g: THREE.Object3D,
    y: number,
    z: number,
    sp: number,
    r: number,
    iris?: number,
  ) {
    const w = mat(WHITE, { roughness: 0.2 });
    const p = mat(iris || INK, { roughness: 0.15 });
    const h = mat(WHITE, { emissive: 0xffffff, emissiveIntensity: 0.7 });
    [-1, 1].forEach((s) => {
      add(
        g,
        sph(r, w, s * sp, y, z),
        sph(r * 0.64, p, s * sp, y, z + r * 0.55),
        sph(r * 0.2, h, s * sp + r * 0.22, y + r * 0.24, z + r * 1.05),
      );
    });
  }

  function beads(g: THREE.Object3D, y: number, z: number, sp: number, r: number) {
    const p = mat(INK, { roughness: 0.1 });
    const h = mat(WHITE, { emissive: 0xffffff, emissiveIntensity: 0.7 });
    [-1, 1].forEach((s) => {
      add(g, sph(r, p, s * sp, y, z), sph(r * 0.3, h, s * sp + r * 0.25, y + r * 0.3, z + r * 0.8));
    });
  }

  function cheeks(g: THREE.Object3D, y: number, z: number, sp: number, r: number, c?: number) {
    const m = mat(c || 0xff8fa3, { roughness: 0.8 });
    [-1, 1].forEach((s) => {
      add(g, sph(r, m, s * sp, y, z, 1, 0.65, 0.4));
    });
  }

  function smile(
    g: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    R: number,
    dk: THREE.Material,
  ) {
    add(g, torus(R, 0.011, dk, x, y, z, 0, Math.PI, Math.PI));
  }

  function scarf(g: THREE.Object3D, col: number, y: number, R: number, z = 0) {
    const m = mat(col, { roughness: 0.6 });
    add(
      g,
      torus(R, 0.05, m, 0, y, z),
      rt(box(0.08, 0.17, 0.035, m, 0.075, y - 0.1, z + R * 0.9), 0, 0, 0.18),
      rt(box(0.07, 0.12, 0.035, m, -0.015, y - 0.08, z + R * 0.94), 0, 0, -0.1),
    );
  }

  function whisk(g: THREE.Object3D, y: number, z: number, sp: number, dk: THREE.Material) {
    [-1, 1].forEach((s) => {
      for (let i = -1; i <= 1; i++) {
        add(
          g,
          rt(
            cyl(0.005, 0.005, 0.15, dk, s * (sp + 0.07), y + i * 0.025, z),
            0,
            0,
            Math.PI / 2 + s * i * 0.18,
          ),
        );
      }
    });
  }

  function critter(o: CritterOpts, col: number): THREE.Group {
    const g = new THREE.Group();
    const skin = mat(o.skin);
    const lim = mat(o.limb || o.skin);
    const belly = mat(o.belly || o.skin);
    const acc = mat(o.acc || 0xff9fb2);
    const dk = mat(o.dark || INK, { roughness: 0.35 });
    const mz = mat(o.muzzle || o.skin);
    const nose = mat(o.nose || INK, { roughness: 0.25 });
    const bodyM = mat(o.bodyc || o.skin);
    const foot = mat(o.foot || o.limb || o.skin);
    const bs = o.bs || [1, 1.05, 0.92];
    const hr = o.hr || 0.25;
    const hy = o.hy || 0.74;
    const hs = o.hs || [1, 0.94, 0.96];
    const hz = o.hz === undefined ? 0.03 : o.hz;
    const zf = hz + hr * hs[2];
    const sy = hy - 0.075;
    const c: CritterContext = {
      skin,
      lim,
      belly,
      acc,
      dk,
      mz,
      nose,
      hr,
      hy,
      hz,
      hs,
      zf,
      sy,
      col,
      surf: (dx: number, dy: number) => surfZ(hr, hs, hz, dx, dy),
    };
    add(
      g,
      sph(0.085, foot, -0.12, 0.06, 0.07, 1, 0.62, 1.45),
      sph(0.085, foot, 0.12, 0.06, 0.07, 1, 0.62, 1.45),
    );
    add(g, sph(0.27, bodyM, 0, 0.32, 0, bs[0], bs[1], bs[2]));
    if (o.belly) add(g, sph(0.19, belly, 0, 0.3, 0.15, 0.95, 1.12, 0.5));
    if (o.arms !== false) {
      add(
        g,
        rt(sph(0.075, lim, -0.29, 0.34, 0.03, 0.8, 1.5, 0.8), 0, 0, 0.35),
        rt(sph(0.075, lim, 0.29, 0.34, 0.03, 0.8, 1.5, 0.8), 0, 0, -0.35),
        sph(0.058, lim, -0.35, 0.2, 0.05),
        sph(0.058, lim, 0.35, 0.2, 0.05),
      );
    }
    add(g, sph(hr, skin, 0, hy, hz, hs[0], hs[1], hs[2]));
    const tc = mat(o.tailc || o.skin);
    const tip = mat(o.tip || o.tailc || o.skin);
    switch (o.tail) {
      case 'puff':
        add(g, sph(0.075, tc, 0, 0.24, -0.3));
        break;
      case 'long':
        add(
          g,
          sph(0.055, tc, 0, 0.2, -0.3),
          sph(0.05, tc, 0, 0.27, -0.4),
          sph(0.045, tc, 0, 0.38, -0.44),
          sph(0.04, tip, 0, 0.5, -0.42),
        );
        break;
      case 'bushy':
        add(
          g,
          sph(0.12, tc, 0, 0.3, -0.34, 0.8, 0.9, 1.5),
          sph(0.075, tip, 0, 0.34, -0.47, 0.9, 0.9, 1.1),
        );
        break;
      case 'curl':
        add(g, torus(0.05, 0.016, tc, 0, 0.3, -0.29, 0, 4.6));
        break;
      case 'tuft':
        add(
          g,
          rt(cyl(0.016, 0.016, 0.3, tc, 0, 0.28, -0.34), -0.5),
          sph(0.06, tip, 0, 0.42, -0.43, 0.8, 1.4, 0.8),
        );
        break;
      case 'dino':
        add(
          g,
          sph(0.12, tc, 0, 0.26, -0.3),
          sph(0.085, tc, 0, 0.22, -0.42),
          sph(0.05, tc, 0, 0.2, -0.5),
        );
        break;
    }
    const ex = o.ex || 0.15;
    const eR = o.eR || 0.09;
    const ec = mat(o.earc || o.skin);
    switch (o.ears) {
      case 'round':
        [-1, 1].forEach((s) => {
          add(
            g,
            sph(eR, ec, s * ex, hy + hr * 0.78, hz - 0.02, 1, 1, 0.55),
            sph(eR * 0.62, acc, s * ex, hy + hr * 0.78, hz, 1, 1, 0.4),
          );
        });
        break;
      case 'point':
        [-1, 1].forEach((s) => {
          add(
            g,
            rt(cone(eR, eR * 2.3, ec, s * ex, hy + hr * 0.86, hz - 0.01), 0, 0, -s * 0.28),
            rt(cone(eR * 0.6, eR * 1.7, acc, s * ex, hy + hr * 0.84, hz + 0.025), 0, 0, -s * 0.28),
          );
        });
        break;
      case 'long':
        [-1, 1].forEach((s) => {
          add(
            g,
            rt(sph(0.07, ec, s * 0.09, hy + hr + 0.13, hz - 0.03, 0.55, 2.9, 0.45), 0, 0, -s * 0.12),
            rt(
              sph(0.042, acc, s * 0.09, hy + hr + 0.13, hz - 0.005, 0.4, 2.5, 0.3),
              0,
              0,
              -s * 0.12,
            ),
          );
        });
        break;
      case 'floppy':
        [-1, 1].forEach((s) => {
          add(g, rt(sph(0.085, ec, s * hr * 0.86, hy - 0.01, hz - 0.02, 0.5, 1.7, 0.75), 0, 0, -s * 0.28));
        });
        break;
      case 'big':
        [-1, 1].forEach((s) => {
          add(
            g,
            rt(sph(0.17, ec, s * 0.27, hy, hz - 0.05, 0.3, 1.05, 1), 0, s * 0.3, 0),
            rt(sph(0.12, acc, s * 0.275, hy, hz - 0.03, 0.25, 0.9, 0.85), 0, s * 0.3, 0),
          );
        });
        break;
    }
    if (o.pre) o.pre(g, c);
    switch (o.snout) {
      case 'short':
        add(
          g,
          sph(0.115, mz, 0, sy, zf - 0.04, 1.2, 0.82, 0.85),
          sph(0.036, nose, 0, sy + 0.04, zf + 0.055, 1.3, 0.9, 0.9),
        );
        break;
      case 'long':
        add(
          g,
          sph(0.125, mz, 0, sy - 0.01, zf + 0.01, 0.88, 0.72, 1.55),
          sph(0.042, nose, 0, sy + 0.03, zf + 0.17, 1.2, 0.9, 0.9),
        );
        break;
      case 'pig':
        add(
          g,
          rt(cyl(0.105, 0.105, 0.11, mz, 0, sy, zf + 0.03), Math.PI / 2),
          sph(0.02, dk, -0.04, sy, zf + 0.092, 1, 1.4, 0.5),
          sph(0.02, dk, 0.04, sy, zf + 0.092, 1, 1.4, 0.5),
        );
        break;
      case 'beak':
        add(g, rt(cone(0.07, 0.16, mat(o.beak || 0xffa31a), 0, hy - 0.04, zf + 0.06), Math.PI / 2));
        break;
      case 'wide':
        add(
          g,
          sph(0.17, mz, 0, sy - 0.01, zf - 0.02, 1.35, 0.8, 1.05),
          sph(0.026, dk, -0.07, sy + 0.075, zf + 0.12),
          sph(0.026, dk, 0.07, sy + 0.075, zf + 0.12),
        );
        break;
      case 'trunk':
        add(
          g,
          sph(0.088, mz, 0, hy - 0.07, zf),
          sph(0.08, mz, 0, hy - 0.135, zf + 0.05),
          sph(0.072, mz, 0, hy - 0.2, zf + 0.085),
          sph(0.066, mz, 0, hy - 0.265, zf + 0.105),
          sph(0.06, mz, 0, hy - 0.33, zf + 0.1),
          sph(0.056, mat(0x8d99b0), 0, hy - 0.385, zf + 0.085),
        );
        break;
    }
    if (!o.noEyes) {
      const er = o.er || 0.052;
      const esp = o.esp || 0.095;
      const ey = hy + (o.ey === undefined ? 0.035 : o.ey);
      if (o.beady) beads(g, ey, c.surf(esp, ey - hy) - er * 0.4, esp, er * 0.85);
      else eyes(g, ey, c.surf(esp, ey - hy) - er * 0.38, esp, er, o.iris);
    }
    if (o.cheek) cheeks(g, hy - 0.045, c.surf(0.15, -0.045) - 0.02, 0.15, 0.04, o.cheek);
    if (o.mouth) smile(g, 0, sy - 0.05, zf + 0.015, 0.045, dk);
    scarf(g, col, hy - 0.2, o.scR || 0.185, hz - 0.03);
    if (o.x) o.x(g, c);
    return g;
  }

  /* ---------- characters 1-4: Duck, Cat, Penguin, Alien ---------- */
  function makeDuck(col: number): THREE.Group {
    const g = new THREE.Group();
    const y = mat(0xffd23f);
    const yl = mat(0xffea8a);
    const or = mat(0xff9a1f);
    const or2 = mat(0xf08a10);
    const dk = mat(INK);
    add(g, box(0.15, 0.035, 0.22, or, -0.1, 0.018, 0.1), box(0.15, 0.035, 0.22, or, 0.1, 0.018, 0.1));
    add(g, sph(0.3, y, 0, 0.3, -0.02, 0.95, 0.9, 1.2), sph(0.2, yl, 0, 0.27, 0.17, 0.95, 1, 0.55));
    add(g, rt(cone(0.1, 0.24, y, 0, 0.45, -0.36), -1.0));
    add(
      g,
      rt(sph(0.15, mat(0xf5b81c), -0.29, 0.33, -0.02, 0.4, 0.95, 1.05), 0, 0, 0.28),
      rt(sph(0.15, mat(0xf5b81c), 0.29, 0.33, -0.02, 0.4, 0.95, 1.05), 0, 0, -0.28),
    );
    add(g, sph(0.215, y, 0, 0.75, 0.1));
    add(g, rt(cone(0.035, 0.11, y, 0, 0.98, 0.06), -0.4), rt(cone(0.03, 0.09, y, -0.04, 0.97, 0.05), -0.4, 0, 0.5));
    add(
      g,
      sph(0.1, or, 0, 0.7, 0.3, 1.3, 0.42, 1.45),
      sph(0.09, or2, 0, 0.66, 0.29, 1.2, 0.35, 1.3),
      sph(0.012, dk, -0.03, 0.715, 0.4),
      sph(0.012, dk, 0.03, 0.715, 0.4),
    );
    eyes(g, 0.8, 0.275, 0.09, 0.05);
    cheeks(g, 0.7, 0.27, 0.15, 0.04);
    scarf(g, col, 0.58, 0.17, 0.08);
    return g;
  }

  function makeCat(col: number): THREE.Group {
    return critter(
      {
        skin: 0xf2a65a,
        belly: 0xfff1e0,
        acc: 0xff9fb2,
        snout: 'short',
        nose: 0xff7f9a,
        ears: 'point',
        tail: 'long',
        mouth: 1,
        cheek: 0xff8fa3,
        x: (g, c) => {
          const s = mat(0xc2681f);
          add(
            g,
            box(0.026, 0.09, 0.02, s, 0, c.hy + 0.2, c.hz + 0.17),
            rt(box(0.02, 0.07, 0.02, s, -0.06, c.hy + 0.19, c.hz + 0.16), 0, 0, 0.3),
            rt(box(0.02, 0.07, 0.02, s, 0.06, c.hy + 0.19, c.hz + 0.16), 0, 0, -0.3),
          );
          add(
            g,
            rt(box(0.1, 0.03, 0.02, s, -0.27, 0.42, 0.08), 0, 0, 0.35),
            rt(box(0.1, 0.03, 0.02, s, 0.27, 0.42, 0.08), 0, 0, -0.35),
          );
          whisk(g, c.sy, c.zf, 0.07, c.dk);
        },
      },
      col,
    );
  }

  function makePenguin(col: number): THREE.Group {
    const g = new THREE.Group();
    const body = mat(0x2a3552);
    const white = mat(0xffffff);
    const or = mat(0xff9a1f);
    const or2 = mat(0xf08a10);
    add(g, box(0.16, 0.04, 0.22, or, -0.12, 0.02, 0.1), box(0.16, 0.04, 0.22, or, 0.12, 0.02, 0.1));
    add(g, sph(0.31, body, 0, 0.4, 0, 1, 1.22, 0.95), sph(0.25, white, 0, 0.37, 0.17, 1, 1.2, 0.5));
    add(g, sph(0.22, body, 0, 0.86, 0), sph(0.14, white, 0, 0.82, 0.12, 1.1, 0.9, 0.8));
    add(
      g,
      rt(sph(0.1, body, -0.34, 0.42, 0, 0.4, 1.4, 0.8), 0, 0, 0.32),
      rt(sph(0.1, body, 0.34, 0.42, 0, 0.4, 1.4, 0.8), 0, 0, -0.32),
    );
    add(
      g,
      sph(0.06, or, 0, 0.8, 0.24, 1.3, 0.45, 1.5),
      sph(0.05, or2, 0, 0.77, 0.235, 1.2, 0.35, 1.3),
    );
    eyes(g, 0.9, 0.19, 0.085, 0.048);
    cheeks(g, 0.8, 0.2, 0.15, 0.035);
    add(g, rt(cone(0.07, 0.14, body, 0, 0.3, -0.3), -1.2));
    scarf(g, col, 0.68, 0.19, 0);
    return g;
  }

  function makeAlien(col: number): THREE.Group {
    const g = new THREE.Group();
    const body = mat(col, { roughness: 0.5 });
    const sk = mat(0x7ad36b);
    const sk2 = mat(0x98e68a);
    const blk = mat(0x0c1020, { roughness: 0.15 });
    const wh = mat(WHITE);
    const ball = mat(0xfff3a0, { emissive: 0xffd54a, emissiveIntensity: 0.9 });
    add(g, sph(0.08, sk, -0.1, 0.05, 0.05, 1, 0.6, 1.4), sph(0.08, sk, 0.1, 0.05, 0.05, 1, 0.6, 1.4));
    add(
      g,
      sph(0.2, body, 0, 0.27, 0, 1, 1.2, 0.95),
      rt(sph(0.06, sk, -0.24, 0.31, 0.02, 0.8, 1.5, 0.8), 0, 0, 0.5),
      rt(sph(0.06, sk, 0.24, 0.31, 0.02, 0.8, 1.5, 0.8), 0, 0, -0.5),
    );
    add(g, rt(box(0.12, 0.03, 0.03, mat(0xffffff), 0, 0.3, 0.18), 0, 0, 0));
    add(g, sph(0.3, sk, 0, 0.7, 0, 1.1, 1, 1), sph(0.22, sk2, 0, 0.77, 0.08, 1, 0.8, 0.7));
    [-1, 1].forEach((s) => {
      add(
        g,
        rt(sph(0.1, blk, s * 0.14, 0.72, 0.22, 1, 1.45, 0.5), 0, 0, -s * 0.42),
        sph(0.025, wh, s * 0.12, 0.78, 0.28),
        sph(0.012, wh, s * 0.17, 0.68, 0.285),
      );
      add(
        g,
        rt(cyl(0.014, 0.014, 0.26, blk, s * 0.12, 1.03, 0, 8), 0, 0, s * 0.3),
        sph(0.055, ball, s * 0.19, 1.16, 0),
      );
    });
    add(g, sph(0.014, blk, -0.03, 0.6, 0.29), sph(0.014, blk, 0.03, 0.6, 0.29));
    smile(g, 0, 0.58, 0.285, 0.04, blk);
    scarf(g, col, 0.5, 0.17, 0);
    return g;
  }

  /* ---------- characters 5-30 ---------- */
  function makeRobot(col: number): THREE.Group {
    const g = new THREE.Group();
    const met = mat(0xcfd8ea, { metalness: 0.4, roughness: 0.3 });
    const dark = mat(0x2a3150);
    const glow = mat(0x8cf6ff, { emissive: 0x2fc8dc, emissiveIntensity: 1 });
    const red = mat(0xff5a5f, { emissive: 0xff2a30, emissiveIntensity: 0.9 });
    const tm = mat(col, { emissive: col, emissiveIntensity: 0.35 });
    add(
      g,
      cyl(0.09, 0.09, 0.06, dark, -0.12, 0.05, 0.02, 12),
      cyl(0.09, 0.09, 0.06, dark, 0.12, 0.05, 0.02, 12),
      box(0.2, 0.1, 0.14, dark, -0.12, 0.14, 0.02),
      box(0.2, 0.1, 0.14, dark, 0.12, 0.14, 0.02),
    );
    add(
      g,
      box(0.5, 0.38, 0.34, met, 0, 0.4, 0),
      box(0.2, 0.12, 0.02, dark, 0, 0.42, 0.175),
      sph(0.035, tm, -0.06, 0.42, 0.19),
      sph(0.035, glow, 0, 0.42, 0.19),
      sph(0.035, red, 0.06, 0.42, 0.19),
    );
    add(g, box(0.1, 0.07, 0.2, dark, 0, 0.62, 0));
    [-1, 1].forEach((s) => {
      add(
        g,
        cyl(0.045, 0.045, 0.3, dark, s * 0.33, 0.38, 0, 10),
        sph(0.07, met, s * 0.33, 0.52, 0),
        box(0.12, 0.1, 0.1, met, s * 0.33, 0.2, 0.04),
        box(0.04, 0.07, 0.07, dark, s * 0.33, 0.15, 0.1),
      );
    });
    add(
      g,
      box(0.44, 0.34, 0.36, met, 0, 0.84, 0),
      box(0.34, 0.16, 0.02, dark, 0, 0.86, 0.185),
      box(0.5, 0.05, 0.4, dark, 0, 0.67, 0),
    );
    [-1, 1].forEach((s) => {
      add(
        g,
        sph(0.06, glow, s * 0.09, 0.87, 0.2, 1, 1, 0.5),
        sph(0.02, mat(WHITE), s * 0.09 + 0.015, 0.89, 0.225),
        cyl(0.04, 0.04, 0.06, dark, s * 0.23, 0.84, 0, 10),
      );
    });
    add(g, rt(box(0.14, 0.025, 0.02, glow, 0, 0.78, 0.19), 0, 0, 0));
    add(g, cyl(0.016, 0.016, 0.16, dark, 0, 1.08, 0, 8), sph(0.05, red, 0, 1.18, 0));
    scarf(g, col, 0.66, 0.2, 0);
    return g;
  }

  function makeDog(col: number): THREE.Group {
    return critter(
      {
        skin: 0xd29a5e,
        belly: 0xfff0d8,
        snout: 'long',
        muzzle: 0xf3d9b4,
        nose: INK,
        ears: 'floppy',
        earc: 0x8a5530,
        tail: 'long',
        tailc: 0xd29a5e,
        tip: 0xd29a5e,
        mouth: 0,
        cheek: 0xff9aa8,
        x: (g, c) => {
          add(
            g,
            sph(0.1, mat(0x8a5530), 0.1, c.hy + 0.06, c.surf(0.1, 0.06) - 0.04, 1, 1.1, 0.4),
            sph(0.03, mat(0xff7f9a), 0, c.sy - 0.075, c.zf + 0.1, 1, 0.4, 1.3),
          );
        },
      },
      col,
    );
  }

  function makeRabbit(col: number): THREE.Group {
    return critter(
      {
        skin: 0xf3f0f6,
        belly: 0xffffff,
        snout: 'short',
        muzzle: 0xffffff,
        nose: 0xff8fa3,
        ears: 'long',
        tail: 'puff',
        tailc: 0xffffff,
        acc: 0xffb3c6,
        mouth: 1,
        cheek: 0xffb3c6,
        x: (g, c) => {
          const w = mat(WHITE);
          add(
            g,
            box(0.026, 0.04, 0.015, w, -0.014, c.sy - 0.075, c.zf + 0.045),
            box(0.026, 0.04, 0.015, w, 0.014, c.sy - 0.075, c.zf + 0.045),
          );
        },
      },
      col,
    );
  }

  function makeBear(col: number): THREE.Group {
    return critter(
      {
        skin: 0x9a6a43,
        belly: 0xd9b38c,
        snout: 'short',
        muzzle: 0xdcb98f,
        nose: INK,
        ears: 'round',
        eR: 0.085,
        ex: 0.17,
        tail: 'puff',
        acc: 0xd9a27a,
        mouth: 1,
        cheek: 0xe48a7a,
      },
      col,
    );
  }

  function makePanda(col: number): THREE.Group {
    const blk = 0x24272f;
    return critter(
      {
        skin: 0xffffff,
        limb: blk,
        belly: 0xffffff,
        snout: 'short',
        muzzle: 0xffffff,
        nose: blk,
        ears: 'round',
        earc: blk,
        acc: 0x555a66,
        eR: 0.085,
        ex: 0.18,
        tail: 'puff',
        tailc: 0xffffff,
        beady: 1,
        mouth: 1,
        cheek: 0xffb3c6,
        pre: (g, c) => {
          const b = mat(blk, { roughness: 0.5 });
          [-1, 1].forEach((s) => {
            add(
              g,
              rt(
                sph(0.062, b, s * 0.095, c.hy + 0.03, c.surf(0.095, 0.03) - 0.012, 1, 1.35, 0.45),
                0,
                0,
                -s * 0.5,
              ),
            );
          });
        },
      },
      col,
    );
  }

  function makeFrog(col: number): THREE.Group {
    return critter(
      {
        skin: 0x5fc46b,
        belly: 0xdff5b0,
        hs: [1.18, 0.78, 0.98],
        hy: 0.7,
        hr: 0.26,
        snout: 'none',
        tail: 'none',
        noEyes: 1,
        cheek: 0xff9aa8,
        x: (g, c) => {
          const sk = mat(0x5fc46b);
          const w = mat(WHITE, { roughness: 0.2 });
          const p = mat(INK, { roughness: 0.15 });
          [-1, 1].forEach((s) => {
            add(
              g,
              sph(0.075, sk, s * 0.14, c.hy + 0.17, c.hz + 0.04),
              sph(0.058, w, s * 0.14, c.hy + 0.2, c.hz + 0.09),
              sph(0.036, p, s * 0.14, c.hy + 0.2, c.hz + 0.135),
              sph(0.012, w, s * 0.15, c.hy + 0.215, c.hz + 0.165),
            );
          });
          add(g, torus(0.11, 0.012, c.dk, 0, c.hy - 0.06, c.hz + 0.2, 0, Math.PI, Math.PI));
          add(
            g,
            sph(0.012, c.dk, -0.025, c.hy + 0.02, c.hz + 0.245),
            sph(0.012, c.dk, 0.025, c.hy + 0.02, c.hz + 0.245),
          );
          const sp = mat(0x3f9f50);
          add(
            g,
            sph(0.04, sp, -0.1, 0.5, -0.15, 1, 0.5, 1),
            sph(0.035, sp, 0.12, 0.45, -0.12, 1, 0.5, 1),
            sph(0.03, sp, 0.02, 0.55, -0.2, 1, 0.5, 1),
          );
        },
      },
      col,
    );
  }

  function makeOwl(col: number): THREE.Group {
    return critter(
      {
        skin: 0x8a6a4a,
        limb: 0x6f5238,
        belly: 0xe8d2a8,
        foot: 0xff9a1f,
        snout: 'beak',
        beak: 0xffa31a,
        ears: 'point',
        eR: 0.07,
        ex: 0.14,
        earc: 0x6f5238,
        acc: 0x8a6a4a,
        er: 0.07,
        esp: 0.1,
        iris: 0xe59a00,
        tail: 'none',
        hs: [1.08, 0.92, 0.95],
        pre: (g, c) => {
          const d = mat(0xf0e0bd);
          [-1, 1].forEach((s) => {
            add(g, sph(0.12, d, s * 0.1, c.hy + 0.03, c.surf(0.1, 0.03) - 0.02, 1, 1, 0.4));
          });
        },
        x: (g) => {
          const f = mat(0xc9a878);
          for (let i = 0; i < 3; i++) {
            for (let j = -1; j <= 1; j++) {
              add(g, sph(0.025, f, j * 0.08, 0.4 - i * 0.09, 0.255 - i * 0.01, 1, 0.7, 0.5));
            }
          }
        },
      },
      col,
    );
  }

  function makeElephant(col: number): THREE.Group {
    return critter(
      {
        skin: 0xa0abc0,
        belly: 0xc7cfdd,
        snout: 'trunk',
        muzzle: 0xa0abc0,
        ears: 'big',
        earc: 0x8d99b0,
        acc: 0xe6a1b0,
        tail: 'tuft',
        tailc: 0xa0abc0,
        tip: 0x7a869c,
        hs: [1.04, 0.95, 0.95],
        hr: 0.26,
        x: (g, c) => {
          const iv = mat(0xfff1d6);
          [-1, 1].forEach((s) => {
            add(
              g,
              rt(cone(0.028, 0.14, iv, s * 0.09, c.hy - 0.15, c.zf - 0.01), 1.9, 0, 0),
              rt(box(0.05, 0.03, 0.02, iv, s * 0.1, 0.07, 0.18), 0, 0, 0),
            );
          });
        },
      },
      col,
    );
  }

  function makeLion(col: number): THREE.Group {
    const mane = mat(0x9a5a1e);
    return critter(
      {
        skin: 0xe5a63e,
        belly: 0xf6dca0,
        snout: 'short',
        muzzle: 0xf6dca0,
        nose: 0x7a3b1b,
        ears: 'round',
        eR: 0.07,
        ex: 0.17,
        earc: 0xe5a63e,
        tail: 'tuft',
        tailc: 0xe5a63e,
        tip: 0x9a5a1e,
        mouth: 1,
        pre: (g, c) => {
          add(g, sph(0.34, mane, 0, c.hy - 0.01, c.hz - 0.1, 1, 1, 0.75));
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2;
            add(
              g,
              sph(0.085, mane, Math.sin(a) * 0.3, c.hy - 0.01 + Math.cos(a) * 0.3, c.hz - 0.04, 1, 1, 0.9),
            );
          }
        },
      },
      col,
    );
  }

  function makeMonkey(col: number): THREE.Group {
    return critter(
      {
        skin: 0x9b6a45,
        belly: 0xe8c9a0,
        snout: 'short',
        muzzle: 0xf0cfa6,
        nose: 0x4a2f1e,
        ears: 'round',
        eR: 0.105,
        ex: 0.25,
        acc: 0xf0b899,
        tail: 'long',
        tailc: 0x9b6a45,
        tip: 0x9b6a45,
        mouth: 1,
        hr: 0.24,
        pre: (g, c) => {
          add(
            g,
            sph(0.17, mat(0xf0cfa6), 0, c.hy - 0.02, c.surf(0, -0.02) - 0.05, 1.15, 1.05, 0.45),
          );
        },
        x: (g) => {
          add(
            g,
            torus(0.09, 0.025, mat(0xffd23f, { roughness: 0.5 }), 0.37, 0.3, 0.13, 0, 2.6, 1.9),
            sph(0.018, mat(0x5a4a22), 0.43, 0.23, 0.13),
          );
        },
      },
      col,
    );
  }

  function makeFox(col: number): THREE.Group {
    return critter(
      {
        skin: 0xea7a2e,
        belly: 0xffffff,
        muzzle: 0xffffff,
        snout: 'long',
        nose: INK,
        ears: 'point',
        earc: 0xea7a2e,
        acc: 0x2b2220,
        tail: 'bushy',
        tailc: 0xea7a2e,
        tip: 0xffffff,
        mouth: 0,
        limb: 0x3a2a22,
        foot: 0x3a2a22,
        x: (g, c) => {
          const w = mat(WHITE);
          [-1, 1].forEach((s) => {
            add(g, sph(0.085, w, s * 0.15, c.hy - 0.07, c.hz + 0.1, 1, 0.8, 0.6));
            add(g, sph(0.03, mat(0x2b2220), s * 0.17, c.hy + 0.23, c.hz - 0.01, 1, 1.2, 1));
          });
        },
      },
      col,
    );
  }

  function makePig(col: number): THREE.Group {
    return critter(
      {
        skin: 0xf5a9ba,
        belly: 0xf9c4cf,
        snout: 'pig',
        muzzle: 0xf08ca3,
        ears: 'point',
        eR: 0.08,
        ex: 0.16,
        earc: 0xf08ca3,
        acc: 0xe879a0,
        tail: 'curl',
        tailc: 0xf08ca3,
        cheek: 0xff7fa0,
        hs: [1.06, 0.92, 0.96],
      },
      col,
    );
  }

  function makeCow(col: number): THREE.Group {
    const blk = mat(0x25262e);
    const pink = 0xf4a6b0;
    return critter(
      {
        skin: 0xffffff,
        belly: 0xffffff,
        snout: 'short',
        muzzle: pink,
        nose: 0xe0707f,
        ears: 'floppy',
        earc: 0x25262e,
        eR: 0.08,
        tail: 'tuft',
        tailc: 0xffffff,
        tip: 0x25262e,
        mouth: 1,
        limb: 0xffffff,
        foot: 0x25262e,
        pre: (g, c) => {
          const h = mat(0xfff0c9);
          [-1, 1].forEach((s) => {
            add(g, rt(cone(0.03, 0.12, h, s * 0.12, c.hy + 0.22, c.hz - 0.02), 0, 0, -s * 0.5));
          });
        },
        x: (g, c) => {
          add(
            g,
            sph(0.13, mat(pink), 0, c.sy - 0.01, c.zf - 0.02, 1.3, 0.78, 0.8),
            sph(0.022, mat(0xe0707f), -0.045, c.sy, c.zf + 0.075),
            sph(0.022, mat(0xe0707f), 0.045, c.sy, c.zf + 0.075),
          );
          add(
            g,
            sph(0.1, blk, 0.11, c.hy + 0.1, c.surf(0.11, 0.1) - 0.03, 1, 1.1, 0.4),
            sph(0.11, blk, 0.2, 0.4, 0.1, 0.6, 1, 1),
            sph(0.1, blk, -0.12, 0.28, 0.18, 1, 0.9, 0.5),
            sph(0.08, blk, -0.02, 0.5, -0.2, 1, 1, 0.5),
          );
        },
      },
      col,
    );
  }

  function makeChicken(col: number): THREE.Group {
    const red = mat(0xe5383b);
    return critter(
      {
        skin: 0xfdfdfd,
        belly: 0xffffff,
        snout: 'beak',
        beak: 0xffb21f,
        ears: 'none',
        tail: 'none',
        foot: 0xffb21f,
        limb: 0xf0eee8,
        x: (g, c) => {
          add(
            g,
            sph(0.05, red, 0, c.hy + c.hr * 0.95, c.hz + 0.02),
            sph(0.055, red, 0, c.hy + c.hr * 0.95 + 0.03, c.hz - 0.04),
            sph(0.05, red, 0, c.hy + c.hr * 0.9, c.hz - 0.1),
            sph(0.034, red, 0, c.hy - 0.14, c.zf + 0.01, 0.8, 1.6, 0.6),
          );
          const f = mat(0xf0eee8);
          add(
            g,
            rt(cone(0.08, 0.3, f, 0, 0.5, -0.3), -0.55),
            rt(cone(0.07, 0.26, f, -0.08, 0.46, -0.3), -0.55, 0, 0.4),
            rt(cone(0.07, 0.26, f, 0.08, 0.46, -0.3), -0.55, 0, -0.4),
          );
        },
      },
      col,
    );
  }

  function makeMouse(col: number): THREE.Group {
    return critter(
      {
        skin: 0xbfc0d0,
        belly: 0xefeff6,
        snout: 'short',
        muzzle: 0xe3e3ee,
        nose: 0xff8fa3,
        ears: 'round',
        eR: 0.12,
        ex: 0.19,
        acc: 0xffb3c6,
        tail: 'long',
        tailc: 0xffb3c6,
        tip: 0xffb3c6,
        hs: [0.95, 0.98, 0.98],
        hr: 0.24,
        mouth: 1,
        cheek: 0xff9aa8,
        x: (g, c) => {
          whisk(g, c.sy + 0.01, c.zf, 0.07, c.dk);
        },
      },
      col,
    );
  }

  function makeHedgehog(col: number): THREE.Group {
    const sp = mat(0x6b4a33);
    const sp2 = mat(0x8a6446);
    return critter(
      {
        skin: 0xe6c9a0,
        belly: 0xf2dfc0,
        snout: 'long',
        muzzle: 0xe6c9a0,
        nose: INK,
        ears: 'round',
        eR: 0.06,
        ex: 0.15,
        earc: 0xe6c9a0,
        tail: 'none',
        hs: [0.98, 0.92, 1.02],
        mouth: 0,
        cheek: 0xff9aa8,
        limb: 0xe6c9a0,
        x: (g) => {
          add(g, sph(0.3, sp, 0, 0.36, -0.12, 0.95, 0.95, 0.85));
          for (let rr = 0; rr < 3; rr++) {
            for (let k = 0; k < 7; k++) {
              const aa = (k / 6 - 0.5) * 2.6;
              add(
                g,
                rt(
                  cone(
                    0.05,
                    0.16,
                    rr % 2 ? sp2 : sp,
                    Math.sin(aa) * 0.3,
                    0.38 + Math.cos(aa) * 0.27 - rr * 0.1,
                    -0.16 - rr * 0.07,
                  ),
                  -0.6 - rr * 0.15,
                  0,
                  -aa,
                ),
              );
            }
          }
        },
      },
      col,
    );
  }

  function makeKoala(col: number): THREE.Group {
    return critter(
      {
        skin: 0xa9b2bf,
        belly: 0xe9edf2,
        snout: 'short',
        muzzle: 0xa9b2bf,
        nose: INK,
        ears: 'round',
        eR: 0.13,
        ex: 0.2,
        earc: 0xa9b2bf,
        acc: 0xeef1f5,
        tail: 'none',
        hr: 0.26,
        mouth: 0,
        x: (g, c) => {
          add(g, sph(0.06, mat(INK, { roughness: 0.25 }), 0, c.sy + 0.045, c.zf + 0.04, 1.2, 1.5, 0.9));
        },
      },
      col,
    );
  }

  function makeGiraffe(col: number): THREE.Group {
    const gold = 0xf2c14e;
    const br = mat(0xb5782a);
    return critter(
      {
        skin: gold,
        belly: 0xfff0c7,
        snout: 'short',
        muzzle: 0xfff0c7,
        nose: 0x7a4a1e,
        ears: 'point',
        eR: 0.06,
        ex: 0.14,
        earc: gold,
        acc: 0xb5782a,
        tail: 'tuft',
        tailc: gold,
        tip: 0x7a4a1e,
        hy: 1.12,
        hr: 0.19,
        hs: [0.92, 1, 1.05],
        er: 0.045,
        esp: 0.075,
        scR: 0.12,
        bs: [0.95, 1, 0.92],
        mouth: 0,
        x: (g, c) => {
          add(g, cyl(0.085, 0.11, 0.46, mat(gold), 0, 0.78, 0, 14));
          [-1, 1].forEach((s) => {
            add(
              g,
              cyl(0.012, 0.012, 0.12, mat(0xc99a3c), s * 0.06, c.hy + 0.2, c.hz - 0.02, 6),
              sph(0.03, br, s * 0.06, c.hy + 0.27, c.hz - 0.02),
            );
          });
          add(
            g,
            sph(0.04, br, 0.1, 0.4, 0.15, 1, 1, 0.4),
            sph(0.045, br, -0.12, 0.28, 0.17, 1, 1, 0.4),
            sph(0.04, br, 0.12, 0.22, -0.12, 1, 1, 0.4),
            sph(0.04, br, -0.1, 0.46, -0.18, 1, 1, 0.4),
            sph(0.034, br, 0, 0.9, 0.085, 1, 1, 0.5),
            sph(0.03, br, 0.04, 0.7, 0.095, 1, 1, 0.5),
            sph(0.03, br, -0.04, 0.6, 0.1, 1, 1, 0.5),
            sph(0.03, br, 0.05, 0.82, -0.08, 1, 1, 0.5),
          );
          add(
            g,
            sph(0.018, mat(INK), -0.025, c.sy + 0.01, c.zf + 0.12),
            sph(0.018, mat(INK), 0.025, c.sy + 0.01, c.zf + 0.12),
          );
        },
      },
      col,
    );
  }

  function makeZebra(col: number): THREE.Group {
    const blk = mat(0x23242c);
    return critter(
      {
        skin: 0xfafafa,
        belly: 0xffffff,
        snout: 'long',
        muzzle: 0xe9e9ef,
        nose: 0x23242c,
        ears: 'point',
        eR: 0.07,
        ex: 0.13,
        earc: 0xfafafa,
        acc: 0x23242c,
        tail: 'tuft',
        tailc: 0x23242c,
        tip: 0x23242c,
        foot: 0x23242c,
        mouth: 0,
        hr: 0.24,
        pre: (g, c) => {
          for (let i = 0; i < 6; i++) {
            add(g, sph(0.04, blk, 0, c.hy + 0.22 - i * 0.075, c.hz - 0.17, 1.3, 1.2, 1.6));
          }
        },
        x: (g, c) => {
          for (let i = 0; i < 4; i++) {
            const dy = -0.15 + i * 0.1;
            const rx = 0.27 * Math.sqrt(1 - Math.pow(dy / 0.28, 2));
            add(g, sc3(torus(rx, 0.028, blk, 0, 0.32 + dy, 0), 1, 0.92, 1));
          }
          [-1, 1].forEach((s) => {
            for (let j = 0; j < 2; j++) {
              add(
                g,
                rt(
                  box(
                    0.012,
                    0.06,
                    0.02,
                    blk,
                    s * (0.1 + j * 0.06),
                    c.hy + 0.12 - j * 0.05,
                    c.surf(s * (0.1 + j * 0.06), 0.12 - j * 0.05) - 0.01,
                  ),
                  0,
                  0,
                  s * 0.5,
                ),
              );
            }
          });
        },
      },
      col,
    );
  }

  function makeHippo(col: number): THREE.Group {
    return critter(
      {
        skin: 0x9a8fc0,
        belly: 0xc9c0e4,
        snout: 'wide',
        muzzle: 0xb3a8d6,
        ears: 'round',
        eR: 0.06,
        ex: 0.17,
        earc: 0x9a8fc0,
        acc: 0xe6a1c8,
        tail: 'puff',
        hs: [1.1, 0.9, 1.0],
        hr: 0.26,
        mouth: 0,
        x: (g, c) => {
          const w = mat(WHITE);
          add(
            g,
            box(0.03, 0.03, 0.015, w, -0.06, c.sy - 0.1, c.zf + 0.12),
            box(0.03, 0.03, 0.015, w, 0.06, c.sy - 0.1, c.zf + 0.12),
          );
        },
      },
      col,
    );
  }

  function makeTiger(col: number): THREE.Group {
    const blk = mat(0x1f1d22);
    return critter(
      {
        skin: 0xf08c2a,
        belly: 0xfff1e0,
        muzzle: 0xfff1e0,
        snout: 'short',
        nose: 0xff7f9a,
        ears: 'round',
        eR: 0.08,
        ex: 0.17,
        earc: 0xf08c2a,
        tail: 'long',
        tailc: 0xf08c2a,
        tip: 0x1f1d22,
        mouth: 1,
        x: (g, c) => {
          add(
            g,
            box(0.02, 0.08, 0.02, blk, 0, c.hy + 0.2, c.hz + 0.17),
            rt(box(0.02, 0.07, 0.02, blk, -0.07, c.hy + 0.19, c.hz + 0.16), 0, 0, 0.35),
            rt(box(0.02, 0.07, 0.02, blk, 0.07, c.hy + 0.19, c.hz + 0.16), 0, 0, -0.35),
          );
          [-1, 1].forEach((s) => {
            add(
              g,
              rt(box(0.07, 0.016, 0.02, blk, s * 0.2, c.hy - 0.02, c.hz + 0.12), 0, s * 0.7, 0),
              rt(box(0.07, 0.016, 0.02, blk, s * 0.2, c.hy - 0.07, c.hz + 0.12), 0, s * 0.7, 0),
            );
          });
          for (let i = 0; i < 4; i++) {
            const dy = -0.15 + i * 0.1;
            const rx = 0.27 * Math.sqrt(1 - Math.pow(dy / 0.28, 2));
            add(g, sc3(torus(rx, 0.024, blk, 0, 0.32 + dy, 0), 1, 0.92, 1));
          }
          whisk(g, c.sy, c.zf, 0.07, c.dk);
        },
      },
      col,
    );
  }

  function makeWolf(col: number): THREE.Group {
    return critter(
      {
        skin: 0x7e8aa0,
        belly: 0xdfe5ee,
        muzzle: 0xb9c3d3,
        snout: 'long',
        nose: INK,
        ears: 'point',
        eR: 0.085,
        earc: 0x7e8aa0,
        acc: 0x4a5368,
        tail: 'bushy',
        tailc: 0x7e8aa0,
        tip: 0xdfe5ee,
        mouth: 0,
        hs: [1.02, 0.94, 0.96],
        x: (g, c) => {
          const f = mat(0xdfe5ee);
          [-1, 1].forEach((s) => {
            add(g, rt(cone(0.05, 0.12, f, s * 0.19, c.hy - 0.09, c.hz), 0, 0, s * 1.7));
          });
          add(g, rt(cone(0.035, 0.1, f, 0, 0.64, 0.13), Math.PI, 0, 0));
        },
      },
      col,
    );
  }

  function makeSheep(col: number): THREE.Group {
    const wool = mat(0xf6f3ea, { roughness: 0.95 });
    return critter(
      {
        skin: 0x3b3a44,
        bodyc: 0xf6f3ea,
        belly: 0xf6f3ea,
        limb: 0x3b3a44,
        snout: 'short',
        muzzle: 0x4a4954,
        nose: INK,
        ears: 'floppy',
        eR: 0.075,
        earc: 0x3b3a44,
        tail: 'puff',
        tailc: 0xf6f3ea,
        hr: 0.22,
        hs: [0.95, 1, 0.96],
        mouth: 0,
        iris: 0x6b4b2a,
        x: (g, c) => {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            add(g, sph(0.1, wool, Math.sin(a) * 0.2, 0.32 + Math.cos(a) * 0.22, 0, 1, 1, 1));
          }
          add(
            g,
            sph(0.13, wool, -0.1, 0.34, 0.1),
            sph(0.13, wool, 0.1, 0.34, 0.1),
            sph(0.11, wool, 0, c.hy + c.hr * 0.85, c.hz - 0.02),
            sph(0.07, wool, -0.1, c.hy + c.hr * 0.78, c.hz),
            sph(0.07, wool, 0.1, c.hy + c.hr * 0.78, c.hz),
          );
        },
      },
      col,
    );
  }

  function makeHorse(col: number): THREE.Group {
    const mane = mat(0x3b2416);
    return critter(
      {
        skin: 0xb2764a,
        belly: 0xb2764a,
        muzzle: 0xc99264,
        snout: 'long',
        nose: INK,
        ears: 'point',
        eR: 0.07,
        ex: 0.11,
        earc: 0xb2764a,
        acc: 0x6b4026,
        tail: 'bushy',
        tailc: 0x3b2416,
        tip: 0x3b2416,
        foot: 0xefe6d4,
        hr: 0.24,
        hs: [0.92, 1, 0.98],
        mouth: 0,
        pre: (g, c) => {
          for (let i = 0; i < 5; i++) {
            add(g, sph(0.06, mane, 0, c.hy + 0.2 - i * 0.08, c.hz - 0.17, 0.9, 1.1, 1.1));
          }
          add(g, sph(0.06, mane, 0, c.hy + 0.22, c.hz + 0.1, 1, 1.2, 1));
        },
        x: (g, c) => {
          add(g, box(0.034, 0.15, 0.014, mat(WHITE), 0, c.hy + 0.04, c.surf(0, 0.04)));
        },
      },
      col,
    );
  }

  function makeParrot(col: number): THREE.Group {
    const red = mat(0xe5383b);
    const blue = mat(0x2a6fdb);
    const yel = mat(0xffc93a);
    const g2 = mat(0x2fb36a);
    return critter(
      {
        skin: 0xe5383b,
        belly: 0xff8a5b,
        limb: 0x2a6fdb,
        foot: 0x555a66,
        snout: 'none',
        ears: 'none',
        tail: 'none',
        hs: [0.98, 0.95, 0.96],
        noEyes: 1,
        x: (g, c) => {
          const w = mat(WHITE, { roughness: 0.2 });
          const p = mat(INK, { roughness: 0.15 });
          const bk = mat(0xf4f0e6);
          [-1, 1].forEach((s) => {
            add(
              g,
              sph(0.06, mat(0xf4f0e6), s * 0.1, c.hy + 0.04, c.surf(0.1, 0.04) - 0.02, 1, 1, 0.5),
              sph(0.036, p, s * 0.1, c.hy + 0.04, c.surf(0.1, 0.04) + 0.015),
              sph(0.012, w, s * 0.11, c.hy + 0.055, c.surf(0.1, 0.04) + 0.04),
            );
          });
          add(
            g,
            sph(0.1, bk, 0, c.hy - 0.06, c.zf, 1.1, 0.9, 1.3),
            rt(cone(0.07, 0.15, mat(0x3a3a44), 0, c.hy - 0.1, c.zf + 0.1), 1.9, 0, 0),
          );
          add(
            g,
            rt(cone(0.04, 0.16, yel, 0, c.hy + 0.27, c.hz - 0.02), -0.3),
            rt(cone(0.035, 0.14, red, -0.06, c.hy + 0.26, c.hz - 0.04), -0.3, 0, 0.5),
            rt(cone(0.035, 0.14, red, 0.06, c.hy + 0.26, c.hz - 0.04), -0.3, 0, -0.5),
          );
          add(
            g,
            rt(cone(0.06, 0.38, blue, 0, 0.3, -0.36), -1.3),
            rt(cone(0.05, 0.34, yel, -0.07, 0.28, -0.34), -1.3, 0, 0.25),
            rt(cone(0.05, 0.34, g2, 0.07, 0.28, -0.34), -1.3, 0, -0.25),
          );
          add(
            g,
            rt(box(0.02, 0.12, 0.12, yel, -0.33, 0.3, 0), 0, 0, 0.3),
            rt(box(0.02, 0.12, 0.12, yel, 0.33, 0.3, 0), 0, 0, -0.3),
          );
        },
      },
      col,
    );
  }

  function makeBat(col: number): THREE.Group {
    const wing = mat(0x3d3258, { side: THREE.DoubleSide });
    const rib = mat(0x2b2240);
    const w = mat(WHITE);
    return critter(
      {
        skin: 0x5a4a7a,
        belly: 0x8b7bb0,
        limb: 0x5a4a7a,
        snout: 'short',
        muzzle: 0x6b5a8c,
        nose: 0xff8fa3,
        ears: 'point',
        eR: 0.11,
        ex: 0.13,
        earc: 0x5a4a7a,
        acc: 0xff9fb2,
        tail: 'none',
        mouth: 0,
        iris: 0xff4f6f,
        x: (g, c) => {
          [-1, 1].forEach((s) => {
            add(
              g,
              rt(sph(0.25, wing, s * 0.34, 0.55, -0.2, 1, 1.05, 0.07), 0, s * 0.5, s * 0.45),
              rt(cyl(0.013, 0.013, 0.46, rib, s * 0.33, 0.56, -0.19, 6), 0, s * 0.5, s * 1.1),
              rt(cyl(0.011, 0.011, 0.34, rib, s * 0.4, 0.64, -0.2, 6), 0, s * 0.5, s * 0.5),
            );
            add(g, rt(cone(0.014, 0.05, w, s * 0.035, c.sy - 0.075, c.zf + 0.025), Math.PI, 0, 0));
          });
        },
      },
      col,
    );
  }

  /* ---------- characters 31-50 ---------- */
  function makeTurtle(col: number): THREE.Group {
    const g = new THREE.Group();
    const sk = mat(0x8fd16a);
    const sk2 = mat(0xb5e68c);
    const sh = mat(0x3f9f50);
    const sh2 = mat(0x2a7a3a);
    const rim = mat(0xd9c27a);
    add(
      g,
      sph(0.09, sk, -0.2, 0.07, 0.14, 1, 0.7, 1.3),
      sph(0.09, sk, 0.2, 0.07, 0.14, 1, 0.7, 1.3),
      sph(0.09, sk, -0.2, 0.07, -0.16, 1, 0.7, 1.3),
      sph(0.09, sk, 0.2, 0.07, -0.16, 1, 0.7, 1.3),
    );
    add(
      g,
      sph(0.3, sk2, 0, 0.2, -0.02, 1, 0.55, 1.05),
      sph(0.34, sh, 0, 0.36, -0.04, 1, 0.7, 1.05),
      sc3(torus(0.32, 0.03, rim, 0, 0.26, -0.04), 1, 1.05, 1),
    );
    add(g, sph(0.11, sh2, 0, 0.6, -0.04, 1, 0.45, 1));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(g, sph(0.09, sh2, Math.sin(a) * 0.22, 0.5, -0.04 + Math.cos(a) * 0.22, 1, 0.45, 1));
    }
    add(g, sph(0.12, sk, 0, 0.38, 0.24, 1, 1.2, 1), sph(0.2, sk, 0, 0.56, 0.3));
    eyes(g, 0.61, 0.455, 0.085, 0.048);
    cheeks(g, 0.52, 0.46, 0.13, 0.03);
    smile(g, 0, 0.5, 0.49, 0.045, mat(INK));
    add(g, rt(cone(0.05, 0.12, sk, 0, 0.2, -0.4), -1.4));
    scarf(g, col, 0.42, 0.14, 0.24);
    return g;
  }

  function makeOctopus(col: number): THREE.Group {
    const g = new THREE.Group();
    const sk = mat(0xb06ad8);
    const sk2 = mat(0xd49af0);
    const dk = mat(INK);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const s = Math.sin(a);
      const c = Math.cos(a);
      add(
        g,
        sph(0.085, sk, s * 0.19, 0.3, c * 0.19),
        sph(0.07, sk, s * 0.29, 0.16, c * 0.29),
        sph(0.055, sk2, s * 0.35, 0.07, c * 0.35),
      );
    }
    add(
      g,
      sph(0.3, sk, 0, 0.68, 0, 1, 1.1, 1),
      sph(0.04, sk2, -0.14, 0.92, 0.1),
      sph(0.032, sk2, 0.1, 0.95, 0.06),
      sph(0.03, sk2, 0.2, 0.84, 0.1),
      sph(0.036, sk2, -0.05, 0.97, -0.04),
    );
    eyes(g, 0.66, 0.255, 0.11, 0.075);
    cheeks(g, 0.55, 0.27, 0.2, 0.045);
    smile(g, 0, 0.52, 0.285, 0.06, dk);
    scarf(g, col, 0.44, 0.26, 0);
    return g;
  }

  function makeFish(col: number): THREE.Group {
    const g = new THREE.Group();
    const or = mat(0xff8a3d);
    const or2 = mat(0xff6a2b);
    const bel = mat(0xffd9a8);
    const wh = mat(WHITE);
    const pk = mat(0xff7f9a);
    const dk = mat(INK);
    const eyeW = mat(WHITE, { roughness: 0.2 });
    const eyeP = mat(INK, { roughness: 0.15 });
    add(g, sph(0.3, or, 0, 0.4, 0, 0.8, 1, 1.2), sph(0.22, bel, 0, 0.31, 0.05, 0.75, 0.7, 1.1));
    add(
      g,
      sc3(torus(0.283, 0.03, wh, 0, 0.4, -0.12, 0), 0.8, 1, 1),
      sc3(torus(0.21, 0.03, wh, 0, 0.4, -0.26, 0), 0.8, 1, 1),
    );
    add(
      g,
      sph(0.22, or2, 0, 0.4, -0.42, 0.1, 1.2, 0.9),
      sph(0.12, or2, 0, 0.6, -0.52, 0.1, 1, 1),
      sph(0.12, or2, 0, 0.22, -0.52, 0.1, 1, 1),
      sph(0.14, or2, 0, 0.7, -0.04, 0.1, 1, 1.3),
    );
    add(
      g,
      rt(sph(0.1, or2, -0.25, 0.32, 0.02, 0.1, 0.7, 1.1), 0, 0, 0.6),
      rt(sph(0.1, or2, 0.25, 0.32, 0.02, 0.1, 0.7, 1.1), 0, 0, -0.6),
    );
    [-1, 1].forEach((s) => {
      add(
        g,
        sph(0.08, eyeW, s * 0.2, 0.5, 0.2),
        sph(0.05, eyeP, s * 0.255, 0.5, 0.215),
        sph(0.016, wh, s * 0.265, 0.52, 0.235),
        sph(0.04, pk, s * 0.22, 0.36, 0.2, 0.6, 0.8, 0.8),
      );
    });
    add(g, sph(0.06, pk, 0, 0.37, 0.37, 1.3, 0.9, 1), sph(0.012, dk, 0, 0.37, 0.42));
    add(g, sc3(torus(0.3, 0.038, mat(col, { roughness: 0.6 }), 0, 0.4, 0.06, 0), 0.8, 1, 1));
    const w = new THREE.Group();
    w.add(g);
    w.rotation.y = -1.05;
    return w;
  }

  function makeDino(col: number): THREE.Group {
    const or = mat(0xff9a3d);
    return critter(
      {
        skin: 0x6cc070,
        belly: 0xe6f2b5,
        snout: 'long',
        muzzle: 0x6cc070,
        nose: 0x3f8f4a,
        ears: 'none',
        tail: 'dino',
        tailc: 0x6cc070,
        hr: 0.26,
        hs: [0.95, 0.9, 1.08],
        mouth: 0,
        iris: 0x2a7a3a,
        x: (g, c) => {
          add(
            g,
            rt(cone(0.05, 0.12, or, 0, c.hy + 0.25, c.hz - 0.05), -0.5),
            rt(cone(0.055, 0.13, or, 0, 0.6, -0.13), -0.7),
            rt(cone(0.055, 0.13, or, 0, 0.52, -0.22), -0.9),
            rt(cone(0.05, 0.12, or, 0, 0.42, -0.3), -1.1),
          );
          add(
            g,
            sph(0.012, c.dk, -0.035, c.sy + 0.05, c.zf + 0.17),
            sph(0.012, c.dk, 0.035, c.sy + 0.05, c.zf + 0.17),
          );
          const w = mat(WHITE);
          for (let i = 0; i < 3; i++) {
            add(g, rt(cone(0.014, 0.04, w, -0.05 + i * 0.05, c.sy - 0.06, c.zf + 0.07), Math.PI, 0, 0));
          }
        },
      },
      col,
    );
  }

  function makeDragon(col: number): THREE.Group {
    const wing = mat(0xa47ae8, { side: THREE.DoubleSide });
    const rib = mat(0x5b3aa0);
    const cream = mat(0xfff0c9);
    const or = mat(0xff6a3d);
    return critter(
      {
        skin: 0x8a5bd6,
        belly: 0xe8d6ff,
        snout: 'short',
        muzzle: 0xa47ae8,
        nose: 0x5b3aa0,
        ears: 'none',
        tail: 'long',
        tailc: 0x8a5bd6,
        tip: 0xff6a3d,
        mouth: 1,
        cheek: 0xff9fb8,
        iris: 0xffb02e,
        pre: (g, c) => {
          [-1, 1].forEach((s) => {
            add(g, rt(cone(0.04, 0.2, cream, s * 0.12, c.hy + 0.2, c.hz - 0.02), -0.2, 0, -s * 0.4));
          });
        },
        x: (g) => {
          [-1, 1].forEach((s) => {
            add(
              g,
              rt(sph(0.25, wing, s * 0.34, 0.55, -0.2, 1, 1.05, 0.07), 0, s * 0.5, s * 0.45),
              rt(cyl(0.013, 0.013, 0.46, rib, s * 0.33, 0.56, -0.19, 6), 0, s * 0.5, s * 1.1),
              rt(cyl(0.011, 0.011, 0.34, rib, s * 0.4, 0.64, -0.2, 6), 0, s * 0.5, s * 0.5),
            );
          });
          add(
            g,
            rt(cone(0.04, 0.1, or, 0, 0.6, -0.14), -0.7),
            rt(cone(0.04, 0.1, or, 0, 0.5, -0.24), -0.95),
            rt(cone(0.035, 0.09, or, 0, 0.4, -0.32), -1.2),
          );
        },
      },
      col,
    );
  }

  function makeUnicorn(col: number): THREE.Group {
    const gold = mat(0xffd54a, { metalness: 0.4, roughness: 0.3 });
    const rb = [0xff6f91, 0xffa94d, 0xffe66d, 0x6fe39a, 0x66b2ff];
    return critter(
      {
        skin: 0xfdfbff,
        belly: 0xffffff,
        snout: 'long',
        muzzle: 0xffe6f0,
        nose: 0xff9fb8,
        ears: 'point',
        eR: 0.065,
        ex: 0.1,
        earc: 0xfdfbff,
        acc: 0xffb3c6,
        tail: 'bushy',
        tailc: 0xff8fd0,
        tip: 0x8fd0ff,
        foot: 0xffd54a,
        hr: 0.24,
        hs: [0.92, 1, 0.98],
        mouth: 0,
        iris: 0x8a5bd6,
        pre: (g, c) => {
          for (let i = 0; i < 5; i++) {
            add(g, sph(0.06, mat(rb[i]), 0, c.hy + 0.2 - i * 0.08, c.hz - 0.17, 0.9, 1.1, 1.1));
          }
        },
        x: (g, c) => {
          const bx = 0;
          const by = c.hy + 0.34;
          const bz = c.hz + 0.1;
          const ax = [0, Math.cos(0.4), Math.sin(0.4)];
          add(g, rt(cone(0.055, 0.48, gold, bx, by, bz), 0.4));
          [
            [-0.13, 0.05],
            [-0.02, 0.037],
            [0.09, 0.024],
            [0.18, 0.012],
          ].forEach((k) => {
            add(
              g,
              torus(k[1] + 0.012, 0.01, gold, 0, by + ax[1] * k[0], bz + ax[2] * k[0], Math.PI / 2 + 0.4),
            );
          });
          add(
            g,
            sph(0.035, mat(0xffffff, { emissive: 0xffe6f8, emissiveIntensity: 0.8 }), 0.28, 0.66, 0.1),
            sph(0.03, mat(0xffffff, { emissive: 0xe6f0ff, emissiveIntensity: 0.8 }), -0.26, 0.74, 0.12),
          );
        },
      },
      col,
    );
  }

  function makeGhost(col: number): THREE.Group {
    const g = new THREE.Group();
    const w = mat(0xf4f6ff, { emissive: 0xdfe6ff, emissiveIntensity: 0.25 });
    const blk = mat(0x1a1f3a, { roughness: 0.15 });
    const wh = mat(WHITE);
    add(g, sph(0.3, w, 0, 0.52, 0, 0.95, 1.3, 0.95));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      add(g, sph(0.1, w, Math.sin(a) * 0.23, 0.13 + (i % 2) * 0.025, Math.cos(a) * 0.23));
    }
    add(
      g,
      rt(sph(0.07, w, -0.3, 0.46, 0.05, 0.7, 1.4, 0.7), 0, 0, 0.8),
      rt(sph(0.07, w, 0.3, 0.46, 0.05, 0.7, 1.4, 0.7), 0, 0, -0.8),
    );
    [-1, 1].forEach((s) => {
      add(
        g,
        sph(0.055, blk, s * 0.1, 0.66, 0.265, 0.8, 1.4, 0.4),
        sph(0.016, wh, s * 0.1 + 0.012, 0.7, 0.285),
      );
    });
    cheeks(g, 0.55, 0.27, 0.16, 0.04);
    add(g, sph(0.04, blk, 0, 0.52, 0.285, 1, 1.25, 0.4));
    add(g, torus(0.28, 0.045, mat(col, { roughness: 0.6 }), 0, 0.4, 0));
    return g;
  }

  function makePumpkin(col: number): THREE.Group {
    const g = new THREE.Group();
    const o1 = mat(0xf28a1f);
    const o2 = mat(0xe07a10);
    const gr = mat(0x4f8f3a);
    const gl = mat(0xffe27a, { emissive: 0xffc14a, emissiveIntensity: 0.9 });
    add(g, sph(0.1, o2, -0.14, 0.05, 0.1, 1, 0.7, 1.2), sph(0.1, o2, 0.14, 0.05, 0.1, 1, 0.7, 1.2));
    add(
      g,
      sph(0.25, o1, 0, 0.35, 0, 1.1, 0.95, 1.05),
      sph(0.2, o2, -0.2, 0.35, 0, 0.8, 0.95, 1),
      sph(0.2, o2, 0.2, 0.35, 0, 0.8, 0.95, 1),
      sph(0.2, o1, -0.1, 0.35, 0.1, 0.8, 0.95, 0.9),
      sph(0.2, o1, 0.1, 0.35, 0.1, 0.8, 0.95, 0.9),
    );
    add(
      g,
      cyl(0.04, 0.05, 0.12, gr, 0, 0.67, 0, 10),
      rt(sph(0.06, gr, 0.07, 0.7, 0, 1.3, 0.35, 0.8), 0, 0, 0.5),
      rt(torus(0.045, 0.012, gr, -0.03, 0.75, 0, 0, 4.5)),
    );
    [-1, 1].forEach((s) => {
      add(g, rt(box(0.07, 0.07, 0.02, gl, s * 0.11, 0.44, 0.265), 0, 0, Math.PI / 4));
    });
    for (let i = 0; i < 5; i++) {
      add(g, rt(box(0.05, 0.045, 0.02, gl, -0.12 + i * 0.06, 0.28 + (i % 2) * 0.03, 0.27), 0, 0, i % 2 ? 0.3 : -0.3));
    }
    add(g, torus(0.1, 0.025, mat(col, { roughness: 0.6 }), 0, 0.62, 0));
    return g;
  }

  function makeSnowman(col: number): THREE.Group {
    const g = new THREE.Group();
    const w = mat(0xfdfdff);
    const blk = mat(0x23242c);
    const or = mat(0xff8a2b);
    const wood = mat(0x7a5230);
    add(g, sph(0.27, w, 0, 0.27, 0), sph(0.2, w, 0, 0.63, 0), sph(0.155, w, 0, 0.92, 0));
    [-1, 1].forEach((s) => {
      add(
        g,
        rt(cyl(0.012, 0.012, 0.28, wood, s * 0.3, 0.64, 0, 6), 0, 0, -s * 1.0),
        sph(0.03, blk, s * 0.06, 0.97, 0.145),
        sph(0.012, w, s * 0.065, 0.985, 0.168),
      );
    });
    add(g, rt(cone(0.03, 0.15, or, 0, 0.92, 0.2), Math.PI / 2));
    for (let i = 0; i < 5; i++) {
      add(g, sph(0.014, blk, Math.sin((i - 2) * 0.28) * 0.08, 0.87 + Math.cos((i - 2) * 0.28) * 0.02, 0.135));
    }
    for (let j = 0; j < 3; j++) {
      add(g, sph(0.025, blk, 0, 0.7 - j * 0.1, 0.185));
    }
    add(
      g,
      cyl(0.13, 0.13, 0.2, blk, 0, 1.14, 0, 14),
      cyl(0.21, 0.21, 0.025, blk, 0, 1.05, 0, 18),
      torus(0.13, 0.022, mat(col, { roughness: 0.6 }), 0, 1.08, 0),
    );
    scarf(g, col, 0.78, 0.18, 0);
    return g;
  }

  function makeNinja(col: number): THREE.Group {
    const g = new THREE.Group();
    const blk = mat(0x23263a);
    const blk2 = mat(0x333861);
    const sk = mat(0xf2c9a0);
    const steel = mat(0xc9d2e0, { metalness: 0.5, roughness: 0.3 });
    const tm = mat(col, { roughness: 0.6 });
    add(
      g,
      sph(0.09, blk, -0.11, 0.1, 0.03, 1, 1.4, 1.1),
      sph(0.09, blk, 0.11, 0.1, 0.03, 1, 1.4, 1.1),
      box(0.17, 0.04, 0.2, blk2, -0.11, 0.03, 0.08),
      box(0.17, 0.04, 0.2, blk2, 0.11, 0.03, 0.08),
    );
    add(g, sph(0.25, blk, 0, 0.34, 0, 1, 1.15, 0.9), torus(0.25, 0.035, tm, 0, 0.27, 0), box(0.06, 0.14, 0.03, tm, 0.06, 0.2, 0.24));
    add(
      g,
      rt(sph(0.075, blk, -0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, 0.4),
      rt(sph(0.075, blk, 0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, -0.4),
      sph(0.05, sk, -0.37, 0.24, 0.07),
      sph(0.05, sk, 0.37, 0.24, 0.07),
    );
    add(g, sph(0.23, blk, 0, 0.78, 0), sph(0.2, sk, 0, 0.8, 0.09, 0.98, 0.3, 0.82));
    eyes(g, 0.8, 0.2, 0.07, 0.04);
    [-1, 1].forEach((s) => {
      add(g, rt(box(0.09, 0.02, 0.02, blk, s * 0.07, 0.86, 0.2), 0, 0, -s * 0.35));
    });
    add(
      g,
      torus(0.21, 0.032, tm, 0, 0.88, 0),
      rt(box(0.05, 0.2, 0.02, tm, -0.05, 0.82, -0.23), 0.25, 0, 0.2),
      rt(box(0.05, 0.17, 0.02, tm, 0.06, 0.8, -0.24), 0.25, 0, -0.25),
    );
    add(g, rt(box(0.05, 0.5, 0.03, steel, 0, 0.52, -0.27), 0, 0, 0.6), rt(box(0.04, 0.14, 0.04, blk2, -0.14, 0.78, -0.27), 0, 0, 0.6));
    return g;
  }

  function makePirate(col: number): THREE.Group {
    const g = new THREE.Group();
    const sk = mat(0xf0c29a);
    const wh = mat(0xf5f5f0);
    const nv = mat(0x2b3f7a);
    const blk = mat(0x1b1b22);
    const boot = mat(0x4a2f1e);
    const gold = mat(0xffd54a, { metalness: 0.5, roughness: 0.3 });
    const tm = mat(col, { roughness: 0.6 });
    add(
      g,
      sph(0.09, boot, -0.11, 0.08, 0.03, 1, 1.3, 1.2),
      sph(0.09, boot, 0.11, 0.08, 0.03, 1, 1.3, 1.2),
      box(0.17, 0.05, 0.22, boot, -0.11, 0.03, 0.08),
      box(0.17, 0.05, 0.22, boot, 0.11, 0.03, 0.08),
    );
    add(g, sph(0.26, wh, 0, 0.34, 0, 1, 1.1, 0.9));
    [-0.1, 0, 0.1].forEach((dy) => {
      add(g, sc3(torus(0.26 * Math.sqrt(1 - Math.pow(dy / 0.286, 2)), 0.014, nv, 0, 0.34 + dy, 0), 1, 0.9, 1));
    });
    add(g, torus(0.25, 0.04, tm, 0, 0.2, 0), box(0.07, 0.18, 0.03, tm, 0.1, 0.12, 0.23));
    add(
      g,
      rt(sph(0.075, wh, -0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, 0.4),
      rt(sph(0.075, wh, 0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, -0.4),
      sph(0.05, sk, 0.37, 0.24, 0.07),
      rt(torus(0.04, 0.012, mat(0xb9c4d6, { metalness: 0.5 }), -0.38, 0.2, 0.1, 0, 4.2), 0, 0.5, 0),
    );
    add(g, sph(0.22, sk, 0, 0.76, 0.02), sph(0.04, sk, 0, 0.72, 0.235), sph(0.035, mat(0xe8a98a), 0, 0.72, 0.255));
    eyes(g, 0.82, 0.17, 0.09, 0.042);
    add(g, sph(0.065, blk, -0.09, 0.82, 0.205, 1, 1, 0.4), rt(box(0.34, 0.015, 0.015, blk, 0, 0.87, 0.1), 0, 0, 0.3));
    add(g, sph(0.1, blk, 0, 0.6, 0.13, 1.25, 0.85, 0.8), sph(0.07, blk, -0.13, 0.65, 0.12), sph(0.07, blk, 0.13, 0.65, 0.12));
    add(
      g,
      sc3(sph(0.3, blk, 0, 0.97, 0), 1, 0.28, 1),
      sph(0.19, blk, 0, 1.03, 0, 1, 0.7, 1),
      torus(0.2, 0.022, tm, 0, 0.99, 0),
      sph(0.03, wh, 0, 1.04, 0.18, 1, 1, 0.4),
      rt(box(0.08, 0.014, 0.014, wh, 0, 1.0, 0.19), 0, 0, 0.4),
    );
    add(g, torus(0.03, 0.008, gold, 0.21, 0.7, 0, 0));
    return g;
  }

  function makeWizard(col: number): THREE.Group {
    const g = new THREE.Group();
    const robe = mat(0x3a4db5);
    const robe2 = mat(0x2c3a94);
    const sk = mat(0xf0c29a);
    const wh = mat(0xf4f4f8);
    const star = mat(0xffe66d, { emissive: 0xffd23f, emissiveIntensity: 0.8 });
    const wood = mat(0x7a5230);
    const orb = mat(0x8cf6ff, { emissive: 0x2fc8dc, emissiveIntensity: 1 });
    const tm = mat(col, { roughness: 0.6 });
    add(g, box(0.14, 0.04, 0.2, mat(0x3a2a22), -0.12, 0.02, 0.1), box(0.14, 0.04, 0.2, mat(0x3a2a22), 0.12, 0.02, 0.1));
    add(g, cone(0.34, 0.62, robe, 0, 0.33, 0), torus(0.145, 0.035, tm, 0, 0.4, 0));
    [
      [-0.1, 0.2],
      [0.08, 0.26],
      [-0.04, 0.35],
      [0.12, 0.16],
    ].forEach((p) => {
      add(g, sph(0.018, star, p[0], p[1], 0.2, 1, 1, 0.4));
    });
    add(
      g,
      rt(sph(0.07, robe2, -0.2, 0.4, 0.1, 0.8, 1.4, 0.8), 0.5, 0, 0.5),
      rt(sph(0.07, robe2, 0.2, 0.4, 0.1, 0.8, 1.4, 0.8), 0.5, 0, -0.5),
      sph(0.05, sk, -0.26, 0.3, 0.18),
      sph(0.05, sk, 0.26, 0.3, 0.18),
    );
    add(g, sph(0.2, sk, 0, 0.78, 0.02), sph(0.045, sk, 0, 0.74, 0.22, 1, 1.1, 1));
    eyes(g, 0.83, 0.175, 0.08, 0.04);
    add(g, rt(box(0.09, 0.02, 0.02, wh, -0.08, 0.9, 0.2), 0, 0, 0.2), rt(box(0.09, 0.02, 0.02, wh, 0.08, 0.9, 0.2), 0, 0, -0.2));
    add(
      g,
      rt(cone(0.17, 0.38, wh, 0, 0.55, 0.1), Math.PI, 0, 0),
      sph(0.055, wh, -0.06, 0.72, 0.2, 1.6, 0.7, 0.7),
      sph(0.055, wh, 0.06, 0.72, 0.2, 1.6, 0.7, 0.7),
    );
    add(
      g,
      cyl(0.31, 0.31, 0.03, robe2, 0, 0.95, 0, 20),
      rt(cone(0.22, 0.5, robe, 0, 1.2, 0), 0.12, 0, 0.15),
      torus(0.2, 0.03, tm, 0, 0.99, 0),
      sph(0.025, star, 0, 1.0, 0.22),
    );
    add(g, cyl(0.015, 0.015, 0.9, wood, 0.36, 0.45, 0.14, 8), sph(0.065, orb, 0.36, 0.95, 0.14));
    return g;
  }

  function makeKnight(col: number): THREE.Group {
    const g = new THREE.Group();
    const st = mat(0xb9c4d6, { metalness: 0.5, roughness: 0.3 });
    const st2 = mat(0x8d99b0, { metalness: 0.5, roughness: 0.35 });
    const dk = mat(0x1a1f2e);
    const tm = mat(col, { roughness: 0.5 });
    const gold = mat(0xffd54a, { metalness: 0.5, roughness: 0.3 });
    add(
      g,
      cyl(0.07, 0.08, 0.2, st2, -0.1, 0.13, 0, 10),
      cyl(0.07, 0.08, 0.2, st2, 0.1, 0.13, 0, 10),
      box(0.15, 0.05, 0.2, st, -0.1, 0.03, 0.07),
      box(0.15, 0.05, 0.2, st, 0.1, 0.03, 0.07),
    );
    add(g, sph(0.26, st, 0, 0.37, 0, 1, 1.1, 0.9), box(0.13, 0.15, 0.02, tm, 0, 0.38, 0.235), torus(0.25, 0.03, gold, 0, 0.24, 0));
    add(
      g,
      sph(0.1, st, -0.28, 0.52, 0),
      sph(0.1, st, 0.28, 0.52, 0),
      rt(sph(0.07, st2, -0.31, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, 0.3),
      rt(sph(0.07, st2, 0.31, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, -0.3),
    );
    add(
      g,
      sph(0.17, tm, -0.4, 0.34, 0.1, 0.2, 1.15, 0.9),
      sph(0.04, gold, -0.45, 0.34, 0.1),
      rt(box(0.03, 0.42, 0.015, st, 0.4, 0.52, 0.14), 0, 0, -0.1),
      box(0.12, 0.025, 0.03, gold, 0.4, 0.33, 0.14),
    );
    add(g, sph(0.24, st, 0, 0.8, 0), box(0.22, 0.045, 0.06, dk, 0, 0.8, 0.205), box(0.04, 0.14, 0.06, dk, 0, 0.74, 0.215));
    add(g, sph(0.018, mat(WHITE), -0.06, 0.8, 0.225), sph(0.018, mat(WHITE), 0.06, 0.8, 0.225));
    for (let i = 0; i < 4; i++) {
      add(g, sph(0.065 - i * 0.007, tm, 0, 1.02 - i * 0.03, -0.02 - i * 0.07, 1, 1.2, 1.1));
    }
    add(g, torus(0.22, 0.025, gold, 0, 0.64, 0));
    return g;
  }

  function makeAstronaut(col: number): THREE.Group {
    const g = new THREE.Group();
    const w = mat(0xf6f8ff, { roughness: 0.5 });
    const gr = mat(0xb9c2d4);
    const vis = mat(0x1c2b55, { roughness: 0.08, metalness: 0.6 });
    const tm = mat(col, { roughness: 0.5 });
    const red = mat(0xff4f4f, { emissive: 0xff2a2a, emissiveIntensity: 0.6 });
    const blu = mat(0x4fa3ff, { emissive: 0x2f7fff, emissiveIntensity: 0.6 });
    add(g, sph(0.1, gr, -0.11, 0.1, 0.04, 1, 1.1, 1.3), sph(0.1, gr, 0.11, 0.1, 0.04, 1, 1.1, 1.3));
    add(
      g,
      sph(0.28, w, 0, 0.34, 0, 1, 1.1, 0.95),
      box(0.2, 0.12, 0.03, gr, 0, 0.37, 0.26),
      sph(0.025, red, -0.05, 0.37, 0.285),
      sph(0.025, blu, 0.05, 0.37, 0.285),
      box(0.3, 0.34, 0.14, gr, 0, 0.4, -0.27),
      cyl(0.03, 0.03, 0.1, gr, -0.1, 0.18, -0.3, 8),
    );
    add(
      g,
      rt(sph(0.08, w, -0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, 0.4),
      rt(sph(0.08, w, 0.3, 0.38, 0.05, 0.8, 1.5, 0.8), 0, 0, -0.4),
      sph(0.06, gr, -0.38, 0.24, 0.07),
      sph(0.06, gr, 0.38, 0.24, 0.07),
      box(0.07, 0.045, 0.02, tm, -0.33, 0.46, 0.1),
    );
    add(
      g,
      sph(0.28, w, 0, 0.84, 0),
      sph(0.2, vis, 0, 0.84, 0.13, 1.15, 0.95, 0.92),
      sph(0.05, mat(0xdbe9ff, { emissive: 0xbcd4ff, emissiveIntensity: 0.7 }), -0.09, 0.93, 0.31, 1, 0.6, 0.3),
      sph(0.03, mat(0xdbe9ff, { emissive: 0xbcd4ff, emissiveIntensity: 0.6 }), -0.04, 0.97, 0.32, 1, 0.5, 0.3),
    );
    add(
      g,
      sph(0.03, mat(0xfff3a0, { emissive: 0xffd54a, emissiveIntensity: 0.9 }), -0.07, 0.82, 0.31),
      sph(0.03, mat(0xfff3a0, { emissive: 0xffd54a, emissiveIntensity: 0.9 }), 0.07, 0.82, 0.31),
    );
    add(g, cyl(0.012, 0.012, 0.2, gr, 0.2, 1.1, -0.06, 6), sph(0.035, red, 0.2, 1.21, -0.06), torus(0.22, 0.04, tm, 0, 0.62, 0));
    return g;
  }

  function makeCrab(col: number): THREE.Group {
    const g = new THREE.Group();
    const r1 = mat(0xe5483f);
    const r2 = mat(0xff7a63);
    const dk = mat(INK);
    add(g, sph(0.3, r1, 0, 0.34, 0, 1.15, 0.78, 0.95), sph(0.2, r2, 0, 0.3, 0.12, 1, 0.55, 0.6));
    [-1, 1].forEach((s) => {
      add(g, cyl(0.012, 0.012, 0.14, r1, s * 0.1, 0.58, 0.16, 6));
      add(
        g,
        rt(cyl(0.03, 0.03, 0.2, r1, s * 0.4, 0.38, 0.1, 8), 0, 0, s * 0.9),
        sph(0.12, r1, s * 0.5, 0.5, 0.22, 1, 0.8, 1.1),
        rt(cone(0.05, 0.14, r1, s * 0.45, 0.54, 0.35), Math.PI / 2, 0, -s * 0.25),
        rt(cone(0.05, 0.14, r1, s * 0.55, 0.54, 0.35), Math.PI / 2, 0, s * 0.25),
      );
      for (let i = 0; i < 3; i++) {
        add(g, rt(cyl(0.012, 0.012, 0.22, r1, s * 0.38, 0.14, -0.12 + i * 0.1, 6), 0, 0, s * 0.9));
      }
    });
    eyes(g, 0.67, 0.17, 0.1, 0.055);
    cheeks(g, 0.33, 0.29, 0.17, 0.04);
    smile(g, 0, 0.34, 0.3, 0.05, dk);
    add(g, sc3(torus(0.3, 0.04, mat(col, { roughness: 0.6 }), 0, 0.34, 0), 1.15, 0.95, 1));
    return g;
  }

  function makeBee(col: number): THREE.Group {
    const g = new THREE.Group();
    const y = mat(0xffd23f);
    const blk = mat(0x23242c);
    const wing = mat(0xcfefff, { transparent: true, opacity: 0.65, emissive: 0x9fd8ff, emissiveIntensity: 0.2 });
    add(g, sph(0.08, blk, -0.1, 0.06, 0.06, 1, 0.7, 1.3), sph(0.08, blk, 0.1, 0.06, 0.06, 1, 0.7, 1.3));
    add(g, sph(0.27, y, 0, 0.34, 0, 1, 1.05, 0.95));
    [0.18, 0.3, 0.42].forEach((yy) => {
      const dy = yy - 0.34;
      add(g, sc3(torus(0.27 * Math.sqrt(1 - Math.pow(dy / 0.284, 2)), 0.03, blk, 0, yy, 0), 1, 0.95, 1));
    });
    add(g, sph(0.22, y, 0, 0.8, 0.02));
    eyes(g, 0.82, 0.2, 0.09, 0.05);
    cheeks(g, 0.72, 0.2, 0.15, 0.035);
    smile(g, 0, 0.7, 0.22, 0.045, blk);
    [-1, 1].forEach((s) => {
      add(g, rt(cyl(0.012, 0.012, 0.2, blk, s * 0.07, 1.07, 0, 6), 0, 0, s * 0.3), sph(0.04, blk, s * 0.13, 1.17, 0));
    });
    [-1, 1].forEach((s) => {
      add(g, rt(sph(0.2, wing, s * 0.22, 0.64, -0.22, 0.14, 1.2, 0.7), 0, 0, -s * 0.5));
    });
    add(g, rt(cone(0.04, 0.1, blk, 0, 0.22, -0.28), -1.7));
    scarf(g, col, 0.62, 0.19, 0.02);
    return g;
  }

  function makeLadybug(col: number): THREE.Group {
    const g = new THREE.Group();
    const red = mat(0xe5383b);
    const blk = mat(0x23242c);
    const r2 = mat(0xff6a5f);
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) {
        add(g, sph(0.045, blk, s * 0.3, 0.07, -0.2 + i * 0.17, 1, 1.2, 1));
      }
      add(g, rt(cyl(0.012, 0.012, 0.16, blk, s * 0.07, 0.7, 0.35, 6), -0.2, 0, s * 0.4), sph(0.03, blk, s * 0.11, 0.78, 0.35));
    });
    add(g, sph(0.32, red, 0, 0.34, -0.04, 1, 0.85, 1.05), sph(0.06, r2, -0.13, 0.54, 0, 1, 0.4, 1.4));
    add(g, rt(box(0.014, 0.02, 0.6, blk, 0, 0.6, -0.05), 0, 0, 0));
    [
      [-0.14, 0.1],
      [0.14, 0.1],
      [-0.19, -0.1],
      [0.19, -0.1],
      [-0.08, -0.24],
      [0.08, -0.24],
    ].forEach((p) => {
      const yy =
        0.34 +
        0.272 * Math.sqrt(Math.max(0.02, 1 - Math.pow(p[0] / 0.32, 2) - Math.pow((p[1] + 0.04) / 0.336, 2)));
      add(g, sph(0.05, blk, p[0], yy - 0.012, p[1], 1, 0.45, 1));
    });
    add(g, sph(0.19, blk, 0, 0.4, 0.3, 1.1, 0.9, 0.9));
    eyes(g, 0.46, 0.43, 0.085, 0.05);
    add(g, torus(0.17, 0.04, mat(col, { roughness: 0.6 }), 0, 0.34, 0.28));
    return g;
  }

  function makeSnail(col: number): THREE.Group {
    const g = new THREE.Group();
    const b = mat(0xf3d38b);
    const sh = mat(0xd9733a);
    const sh2 = mat(0xa4491f);
    const w = mat(WHITE);
    const dk = mat(INK);
    add(g, sph(0.3, b, 0, 0.14, 0.04, 0.75, 0.5, 1.25), sph(0.15, b, 0, 0.38, 0.24, 1, 1.25, 1));
    add(g, sph(0.3, sh, 0, 0.5, -0.1, 0.82, 1, 1));
    [-1, 1].forEach((s) => {
      add(
        g,
        rt(torus(0.21, 0.03, sh2, s * 0.165, 0.5, -0.1, 0), 0, Math.PI / 2, 0),
        rt(torus(0.13, 0.03, sh2, s * 0.17, 0.5, -0.1, 0), 0, Math.PI / 2, 0),
        rt(torus(0.06, 0.03, sh2, s * 0.175, 0.5, -0.1, 0), 0, Math.PI / 2, 0),
      );
      add(
        g,
        cyl(0.012, 0.012, 0.2, b, s * 0.07, 0.55, 0.27, 6),
        sph(0.052, w, s * 0.07, 0.67, 0.28),
        sph(0.03, dk, s * 0.07, 0.67, 0.32),
      );
    });
    cheeks(g, 0.34, 0.38, 0.1, 0.03);
    smile(g, 0, 0.33, 0.39, 0.04, dk);
    scarf(g, col, 0.3, 0.13, 0.24);
    return g;
  }

  function makeCactus(col: number): THREE.Group {
    const g = new THREE.Group();
    const gr = mat(0x4fb06a);
    const gd = mat(0x3a8f55);
    const pot = mat(0xc46a3f);
    const wh = mat(WHITE);
    const pk = mat(0xff7fb0);
    const ye = mat(0xffd23f);
    const tm = mat(col, { roughness: 0.6 });
    add(g, cyl(0.24, 0.19, 0.17, pot, 0, 0.085, 0, 18), torus(0.24, 0.03, tm, 0, 0.17, 0));
    add(g, cyl(0.2, 0.21, 0.6, gr, 0, 0.46, 0, 16), sph(0.2, gr, 0, 0.76, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(g, cyl(0.01, 0.01, 0.6, gd, Math.sin(a) * 0.208, 0.46, Math.cos(a) * 0.208, 5));
    }
    add(
      g,
      rt(cyl(0.07, 0.07, 0.2, gr, 0.28, 0.44, 0, 10), 0, 0, Math.PI / 2),
      cyl(0.07, 0.07, 0.22, gr, 0.38, 0.54, 0, 10),
      sph(0.07, gr, 0.38, 0.65, 0),
      rt(cyl(0.06, 0.06, 0.16, gr, -0.25, 0.38, 0, 10), 0, 0, Math.PI / 2),
      cyl(0.06, 0.06, 0.16, gr, -0.33, 0.46, 0, 10),
      sph(0.06, gr, -0.33, 0.54, 0),
    );
    [
      [0.1, 0.42],
      [-0.12, 0.5],
      [0.0, 0.62],
      [0.15, 0.6],
      [-0.16, 0.38],
    ].forEach((p) => {
      add(g, rt(cone(0.012, 0.05, wh, p[0], p[1], 0.21), Math.PI / 2, 0, 0));
    });
    eyes(g, 0.6, 0.19, 0.075, 0.045);
    cheeks(g, 0.5, 0.2, 0.13, 0.033);
    smile(g, 0, 0.48, 0.205, 0.04, mat(INK));
    for (let k = 0; k < 5; k++) {
      const aa = (k / 5) * Math.PI * 2;
      add(g, sph(0.045, pk, Math.sin(aa) * 0.07, 0.99, Math.cos(aa) * 0.07, 1, 0.7, 1));
    }
    add(g, sph(0.04, ye, 0, 1.0, 0));
    return g;
  }

  function makeMushroom(col: number): THREE.Group {
    const g = new THREE.Group();
    const st = mat(0xf6e7c9);
    const red = mat(0xe5383b);
    const wh = mat(0xfff8ec);
    const dk = mat(INK);
    add(g, sph(0.09, st, -0.1, 0.05, 0.06, 1, 0.6, 1.3), sph(0.09, st, 0.1, 0.05, 0.06, 1, 0.6, 1.3));
    add(
      g,
      cyl(0.14, 0.17, 0.34, st, 0, 0.2, 0, 18),
      cyl(0.33, 0.33, 0.03, mat(0xfff3dc), 0, 0.42, 0, 22),
      sph(0.34, red, 0, 0.46, 0, 1, 0.74, 1),
    );
    [
      [0, 0],
      [0.18, 0.04],
      [-0.18, 0.04],
      [0.05, 0.21],
      [-0.1, -0.2],
      [0.14, -0.16],
      [-0.05, 0.22],
    ].forEach((p) => {
      const yy = 0.46 + 0.34 * 0.74 * Math.sqrt(Math.max(0.02, 1 - (p[0] * p[0] + p[1] * p[1]) / 0.1156));
      add(g, sph(0.06, wh, p[0], yy - 0.012, p[1], 1, 0.4, 1));
    });
    eyes(g, 0.28, 0.13, 0.065, 0.042);
    cheeks(g, 0.22, 0.145, 0.1, 0.03);
    smile(g, 0, 0.2, 0.158, 0.04, dk);
    add(g, torus(0.165, 0.04, mat(col, { roughness: 0.6 }), 0, 0.37, 0));
    return g;
  }

  /* ---------- characters 51-70: goofy dressed creatures ---------- */
  function goofy(o: GoofyOpts, col: number): THREE.Group {
    const g = new THREE.Group();
    const skin = mat(o.skin, { roughness: 0.55 });
    const skin2 = mat(o.skin2 || o.skin, { roughness: 0.55 });
    const lim = mat(o.limb || o.skin, { roughness: 0.55 });
    const sh = mat(o.shirt, { roughness: 0.8 });
    const sh2 = mat(o.shirt2 || 0xfff7ec, { roughness: 0.8 });
    const pat = mat(o.pat || 0x2b2b3a);
    const shoe = mat(o.shoe || 0xa3395a, { roughness: 0.6 });
    const sole = mat(0xfdf6ea);
    const dk = mat(INK, { roughness: 0.3 });
    const mIn = mat(o.mouthc || 0x9c2f48);
    const tong = mat(o.tongue || 0xe8667a, { roughness: 0.35 });
    const eW = mat(o.eyew || 0xfff3ee, { roughness: 0.2 });
    const iris = mat(o.iris || 0x8a6a3a, { roughness: 0.2 });
    const hl = mat(WHITE, { emissive: 0xffffff, emissiveIntensity: 0.7 });

    [-1, 1].forEach((s) => {
      add(g, cyl(0.04, 0.05, 0.2, lim, s * 0.12, 0.2, 0));
      add(
        g,
        box(0.15, 0.04, 0.23, sole, s * 0.125, 0.03, 0.06),
        sph(0.085, shoe, s * 0.125, 0.085, 0.05, 1, 0.72, 1.45),
        sph(0.05, sole, s * 0.125, 0.07, 0.16, 1.1, 0.8, 0.9),
        box(0.07, 0.012, 0.07, sole, s * 0.125, 0.128, 0.02),
      );
    });

    add(g, sph(0.25, sh, 0, 0.43, 0, 1, 1.12, 0.86));
    function bz(x: number, y: number): number {
      const t = 1 - (x * x) / 0.0625 - ((y - 0.43) * (y - 0.43)) / 0.0784;
      return 0.215 * Math.sqrt(Math.max(t, 0.02)) + 0.006;
    }
    add(g, sph(0.017, dk, 0, 0.54, bz(0, 0.54)), sph(0.017, dk, 0, 0.43, bz(0, 0.43)));
    [
      [-0.11, 0.5, 0.4],
      [0.1, 0.4, -0.5],
      [-0.08, 0.33, 0.9],
      [0.12, 0.54, -0.2],
    ].forEach((p) => {
      add(g, rt(box(0.05, 0.012, 0.012, pat, p[0], p[1], bz(p[0], p[1])), 0, 0, p[2]));
    });
    add(
      g,
      rt(box(0.1, 0.025, 0.06, sh2, -0.06, 0.655, 0.15), 0.5, 0, 0.5),
      rt(box(0.1, 0.025, 0.06, sh2, 0.06, 0.655, 0.15), 0.5, 0, -0.5),
    );
    [-1, 1].forEach((s) => {
      add(g, rt(cyl(0.07, 0.085, 0.12, sh, s * 0.27, 0.57, 0), 0, 0, s * 1.0));
      add(g, rt(cyl(0.03, 0.035, 0.24, lim, s * 0.34, 0.4, 0.03), 0, 0, s * 0.3), sph(0.05, lim, s * 0.385, 0.27, 0.05));
    });

    add(g, cyl(0.065, 0.085, 0.12 + (o.neck || 0), skin, 0, 0.7 + (o.neck || 0) / 2, 0));
    scarf(g, col, 0.665, 0.16, 0.02);

    if (o.tail) {
      const tailMap: Record<'curl' | 'long' | 'stub' | 'fluffy' | 'flat', number[][]> = {
        curl: [
          [0.2, -0.24, 0.075],
          [0.15, -0.36, 0.065],
          [0.14, -0.47, 0.055],
          [0.2, -0.55, 0.045],
          [0.29, -0.56, 0.04],
          [0.34, -0.5, 0.035],
        ],
        long: [
          [0.22, -0.26, 0.07],
          [0.17, -0.4, 0.06],
          [0.13, -0.52, 0.05],
          [0.12, -0.63, 0.04],
          [0.13, -0.72, 0.03],
        ],
        stub: [[0.22, -0.28, 0.085]],
        fluffy: [
          [0.3, -0.3, 0.13],
          [0.33, -0.45, 0.11],
          [0.36, -0.57, 0.08],
        ],
        flat: [
          [0.18, -0.3, 0.07],
          [0.15, -0.45, 0.08],
        ],
      };
      const tl = tailMap[o.tail];
      tl.forEach((p, i) => {
        add(
          g,
          sph(
            p[2],
            i && o.tail !== 'stub' && o.tailc ? mat(o.tailc) : skin2,
            0,
            p[0],
            p[1],
            o.tail === 'flat' ? 2.2 : 1,
            o.tail === 'flat' ? 0.4 : 1,
            1,
          ),
        );
      });
    }

    const h = new THREE.Group();
    h.position.set(0, 0.93 + (o.neck || 0), 0.03);
    h.scale.setScalar(1.18);
    h.rotation.z = o.tilt === undefined ? 0.16 : o.tilt;
    g.add(h);
    add(h, sph(0.27, skin, 0, 0, 0, o.hw || 1.08, o.hh || 0.9, o.hd || 1.1));
    function hz(x: number, y: number): number {
      const t =
        1 - Math.pow(x / (0.27 * (o.hw || 1.08)), 2) - Math.pow(y / (0.27 * (o.hh || 0.9)), 2);
      return 0.27 * (o.hd || 1.1) * Math.sqrt(Math.max(t, 0.02));
    }
    const ex = o.ex || 0.115;
    const ey = o.ey === undefined ? 0.075 : o.ey;
    const er = o.er || 0.105;
    const ez = o.ez === undefined ? hz(ex, ey) - 0.02 : o.ez;
    [-1, 1].forEach((s) => {
      const x = s * ex;
      add(
        h,
        sph(er, eW, x, ey, ez),
        sph(er * 0.55, iris, x + s * (o.look || -0.012), ey, ez + er * 0.82, 1, 1, 0.55),
        sph(er * 0.27, dk, x + s * (o.look || -0.012), ey, ez + er * 0.98, 1, 1, 0.4),
        sph(er * 0.14, hl, x + 0.02, ey + 0.025, ez + er * 1.0, 1, 1, 0.4),
      );
      add(h, sph(er * 1.04, skin2, x, ey + er * (o.lid === undefined ? 0.42 : o.lid), ez - 0.005, 1, 0.52, 1));
      add(h, torus(er * 0.95, 0.014, skin2, x, ey + er * 0.55, ez + 0.03, 0, Math.PI, 0));
    });

    add(h, sph(0.12, mIn, 0, -0.105, hz(0, -0.105) - 0.025, 1.25, 0.5, 0.5));
    add(h, torus(0.145, 0.015, skin2, 0, -0.075, hz(0, -0.1) - 0.005, 0, Math.PI, Math.PI));
    add(
      h,
      sph(0.05, tong, 0.07, -0.175, hz(0, -0.1), 0.95, 1.55, 0.5),
      sph(0.042, tong, 0.07, -0.235, hz(0, -0.1) + 0.01, 1, 0.9, 0.5),
    );
    add(h, sph(0.014, dk, -0.04, -0.03, hz(0.04, -0.03) + 0.002), sph(0.014, dk, 0.04, -0.03, hz(0.04, -0.03) + 0.002));
    if (o.crest) {
      const n = o.crest;
      const cm = mat(o.crestc || o.skin2 || o.skin);
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0;
        const a = -0.35 + 1.75 * t;
        add(
          h,
          rt(
            cone(
              0.045,
              0.15 + 0.06 * Math.sin(t * 3.1),
              cm,
              0,
              (0.285 * Math.cos(a) * (o.hh || 0.9)) / 0.9,
              -0.34 * Math.sin(a),
            ),
            -a,
            0,
            0,
          ),
        );
      }
    }

    const A = o.acc;
    const am = mat(o.accc || 0x7a1f3d, { roughness: 0.5 });
    const am2 = mat(o.accc2 || 0xf2f2f2);
    const top = (0.245 * (o.hh || 0.9)) / 0.9;
    if (A === 'glasses') {
      const gl = new THREE.Group();
      gl.position.set(0, top + 0.02, 0.03);
      gl.rotation.x = -0.2;
      h.add(gl);
      add(
        gl,
        torus(0.072, 0.013, am, -0.085, 0, 0, 1.25),
        torus(0.072, 0.013, am, 0.085, 0, 0, 1.25),
        box(0.04, 0.012, 0.012, am, 0, 0, 0),
        rt(box(0.012, 0.012, 0.2, am, -0.15, 0, -0.1), 0, 0, 0),
        rt(box(0.012, 0.012, 0.2, am, 0.15, 0, -0.1), 0, 0, 0),
      );
    } else if (A === 'sun') {
      add(
        h,
        sph(0.115, dk, -ex, ey + 0.02, ez + 0.07, 1.1, 0.85, 0.4),
        sph(0.115, dk, ex, ey + 0.02, ez + 0.07, 1.1, 0.85, 0.4),
        box(0.06, 0.02, 0.02, dk, 0, ey + 0.04, ez + 0.13),
        box(0.02, 0.02, 0.3, dk, -0.3, ey + 0.05, ez - 0.1),
        box(0.02, 0.02, 0.3, dk, 0.3, ey + 0.05, ez - 0.1),
      );
    } else if (A === 'cap') {
      add(
        h,
        sph(0.29, am, 0, top - 0.1, -0.015, 1.04, 0.66, 1.08),
        rt(box(0.22, 0.02, 0.16, am, 0, top - 0.06, 0.29), 0.15, 0, 0),
        sph(0.03, am2, 0, top + 0.09, -0.01),
      );
    } else if (A === 'bucket') {
      add(
        h,
        cyl(0.19, 0.24, 0.16, am, 0, top + 0.04, 0, 18),
        cyl(0.34, 0.34, 0.02, am, 0, top - 0.04, 0.01, 20),
        sph(0.19, am, 0, top + 0.12, 0, 1, 0.3, 1),
      );
    } else if (A === 'phones') {
      add(
        h,
        torus(0.3, 0.022, am, 0, top - 0.24, 0, 0, Math.PI, 0),
        sph(0.07, am2, -0.31, 0, 0, 0.55, 1, 1),
        sph(0.07, am2, 0.31, 0, 0, 0.55, 1, 1),
      );
    } else if (A === 'beanie') {
      add(
        h,
        sph(0.285, am, 0, top - 0.11, -0.005, 1.04, 0.7, 1.06),
        torus(0.27, 0.035, am2, 0, top - 0.18, -0.005, Math.PI / 2),
        sph(0.06, am2, 0, top + 0.12, -0.005),
      );
    } else if (A === 'goggles') {
      add(
        h,
        torus(0.075, 0.022, am, -0.09, top - 0.01, 0.1, 1.1),
        torus(0.075, 0.022, am, 0.09, top - 0.01, 0.1, 1.1),
        sph(0.07, mat(0x9fe3ff, { roughness: 0.1 }), -0.09, top - 0.005, 0.1, 1, 0.3, 1),
        sph(0.07, mat(0x9fe3ff, { roughness: 0.1 }), 0.09, top - 0.005, 0.1, 1, 0.3, 1),
        torus(0.285, 0.012, am, 0, top - 0.12, 0, Math.PI / 2),
      );
    }
    if (o.x) o.x(g, h, { skin, skin2, lim, dk, hz, ex, ey, ez, er, top, col });
    return g;
  }

  function tusks(h: THREE.Group, c: GoofyContext, s: number, m: THREE.Material) {
    [-1, 1].forEach((k) => {
      add(h, rt(cone(0.025, 0.11 * s, m, k * 0.09, -0.19, c.hz(0.09, -0.15)), Math.PI, 0, k * 0.15));
    });
  }

  function spots(h: THREE.Group, c: GoofyContext, m: THREE.Material, list: number[][]) {
    list.forEach((p) => {
      add(h, sph(0.026, m, p[0], p[1], c.hz(p[0], p[1]) + 0.004, 1, 1, 0.35));
    });
  }

  const makeIguana = (col: number) =>
    goofy(
      {
        skin: 0x7fa75c,
        skin2: 0x9bbf72,
        shirt: 0xf4efe3,
        pat: 0x4a3b2a,
        shoe: 0x8a3a58,
        tail: 'long',
        crest: 7,
        crestc: 0xd9b779,
        acc: 'glasses',
        accc: 0x5a1a35,
        iris: 0x9b7a32,
        x: (_g, h, c) => {
          spots(h, c, mat(0xc79b6a), [
            [-0.16, 0.17],
            [0.17, 0.14],
            [0, 0.19],
            [-0.2, -0.04],
          ]);
        },
      },
      col,
    );

  const makeChameleon = (col: number) =>
    goofy(
      {
        skin: 0x3fb59b,
        skin2: 0x2f9e86,
        shirt: 0xffd166,
        pat: 0x7a3b00,
        shoe: 0x2d6cdf,
        tail: 'curl',
        acc: 'cap',
        accc: 0xd1495b,
        ex: 0.19,
        ey: 0.1,
        ez: 0.16,
        er: 0.125,
        lid: 0.5,
        iris: 0xe0a800,
        x: (_g, h, c) => {
          add(
            h,
            rt(cone(0.05, 0.2, mat(0x2f9e86), 0, 0.2, -0.2), -0.8, 0, 0),
            sph(0.04, mat(0xf6a1c2), 0, -0.02, c.hz(0, -0.02), 1, 1, 0.4),
          );
        },
      },
      col,
    );

  const makeGecko = (col: number) =>
    goofy(
      {
        skin: 0xf2994a,
        skin2: 0xe0803a,
        shirt: 0x6fd3c7,
        pat: 0x0f4c5c,
        shoe: 0xf5f5f5,
        tail: 'long',
        acc: 'goggles',
        accc: 0x2f3a4a,
        iris: 0x3a8f5a,
        er: 0.115,
        x: (g, h, c) => {
          [-1, 1].forEach((s) => {
            for (let i = 0; i < 2; i++) {
              add(g, sph(0.025, mat(0xffc58a), s * (0.395 + i * 0.02), 0.24, 0.07 + i * 0.03));
            }
          });
          spots(h, c, mat(0xfff0d0), [
            [-0.17, 0.15],
            [0.16, 0.17],
            [0.0, 0.2],
            [0.2, -0.02],
            [-0.21, -0.03],
          ]);
        },
      },
      col,
    );

  const makeToad = (col: number) =>
    goofy(
      {
        skin: 0x8a7a4e,
        skin2: 0x6e6139,
        shirt: 0xe86f6f,
        shirt2: 0xffe9e9,
        pat: 0xffffff,
        shoe: 0x3f7cac,
        tail: 'stub',
        acc: 'bucket',
        accc: 0x3b6e3a,
        ex: 0.14,
        ey: 0.14,
        ez: 0.17,
        er: 0.12,
        hw: 1.18,
        hd: 1.0,
        lid: 0.5,
        iris: 0xb8860b,
        x: (_g, h, c) => {
          spots(h, c, mat(0x5c5230), [
            [-0.2, 0.02],
            [0.2, 0.0],
            [-0.12, 0.19],
            [0.13, 0.2],
            [0, -0.01],
            [0.23, -0.08],
            [-0.23, -0.1],
          ]);
        },
      },
      col,
    );

  const makeAxolotl = (col: number) =>
    goofy(
      {
        skin: 0xf3a6c0,
        skin2: 0xf08aab,
        shirt: 0x6ec6ff,
        pat: 0x0b3d6b,
        shoe: 0xffd23f,
        tail: 'flat',
        acc: 'phones',
        accc: 0x333b55,
        accc2: 0xff6b8b,
        iris: 0x333344,
        er: 0.095,
        x: (_h0, h) => {
          const gm = mat(0xff6f91);
          [-1, 1].forEach((s) => {
            for (let i = 0; i < 3; i++) {
              add(h, rt(cone(0.028, 0.16, gm, s * 0.26, 0.1 - i * 0.07, -0.02), 0, 0, -s * (1.15 + i * 0.1)));
            }
          });
        },
      },
      col,
    );

  const makeCroc = (col: number) =>
    goofy(
      {
        skin: 0x5f9c4a,
        skin2: 0x4d853b,
        shirt: 0xff8c42,
        pat: 0xfff1d6,
        shoe: 0x222a3f,
        tail: 'long',
        acc: 'sun',
        crest: 5,
        crestc: 0x3f7a30,
        x: (_g, h, c) => {
          add(h, sph(0.14, mat(0x6aa954), 0, -0.06, c.hz(0, -0.06) + 0.02, 0.95, 0.55, 1.1));
          [-1, 1].forEach((s) => {
            for (let i = 0; i < 3; i++) {
              add(
                h,
                rt(cone(0.014, 0.045, mat(WHITE), s * (0.04 + i * 0.05), -0.145, c.hz(0, -0.1) + 0.015), Math.PI, 0, 0),
              );
            }
          });
        },
      },
      col,
    );

  const makeSalamander = (col: number) =>
    goofy(
      {
        skin: 0xf06a2f,
        skin2: 0xd9541c,
        shirt: 0x2b2d42,
        shirt2: 0xf2f2f2,
        pat: 0xffd166,
        shoe: 0xffd166,
        tail: 'long',
        acc: 'beanie',
        accc: 0x1f8a70,
        accc2: 0xf4f1de,
        x: (_g, h, c) => {
          spots(h, c, mat(0x20202a), [
            [-0.15, 0.17],
            [0.16, 0.15],
            [0.0, 0.2],
            [-0.22, -0.05],
            [0.22, -0.04],
            [0.1, -0.2],
          ]);
        },
      },
      col,
    );

  const makeNewt = (col: number) =>
    goofy(
      {
        skin: 0x3b6fb6,
        skin2: 0x2d5a99,
        belly: 0xf59e42,
        shirt: 0xf7d6e0,
        pat: 0x7a2e51,
        shoe: 0xffffff,
        tail: 'flat',
        acc: 'cap',
        accc: 0xf2c14e,
        x: (g, h, c) => {
          add(g, rt(box(0.015, 0.16, 0.28, mat(0x244b82), 0, 0.2, -0.42), -0.3, 0, 0));
          spots(h, c, mat(0xf59e42), [
            [-0.14, 0.17],
            [0.15, 0.16],
            [0.0, 0.2],
          ]);
        },
      },
      col,
    );

  const makeSloth = (col: number) =>
    goofy(
      {
        skin: 0xa88a64,
        skin2: 0x8d704d,
        shirt: 0x9ad1a0,
        pat: 0x2f5d3a,
        shoe: 0x7b5e3b,
        tail: null,
        acc: 'bucket',
        accc: 0xe0c27a,
        lid: 0.8,
        hw: 1.12,
        iris: 0x3b2a18,
        x: (g, h, c) => {
          const mk = mat(0x4a3826);
          add(
            h,
            sph(0.095, mk, -c.ex, c.ey - 0.01, c.hz(0.115, 0.05) - 0.03, 1.15, 1.6, 0.45),
            sph(0.095, mk, c.ex, c.ey - 0.01, c.hz(0.115, 0.05) - 0.03, 1.15, 1.6, 0.45),
          );
          [-1, 1].forEach((s) => {
            for (let i = 0; i < 3; i++) {
              add(g, rt(cone(0.012, 0.07, mat(0xf5ecd0), s * (0.4 + i * 0.018), 0.2, 0.1), Math.PI, 0, s * 0.25));
            }
          });
        },
      },
      col,
    );

  const makeMeerkat = (col: number) =>
    goofy(
      {
        skin: 0xd9b27a,
        skin2: 0xbf9560,
        shirt: 0xf26b6b,
        pat: 0xffffff,
        shoe: 0x4059ad,
        tail: 'long',
        acc: 'goggles',
        accc: 0x333b55,
        hw: 0.98,
        hd: 1.25,
        x: (_g, h, c) => {
          const mk = mat(0x4a3826);
          add(
            h,
            sph(0.085, mk, -c.ex, c.ey, c.hz(0.115, 0.05) - 0.045, 1.1, 1.5, 0.4),
            sph(0.085, mk, c.ex, c.ey, c.hz(0.115, 0.05) - 0.045, 1.1, 1.5, 0.4),
          );
          [-1, 1].forEach((s) => {
            add(
              h,
              sph(0.06, mat(0xbf9560), s * 0.22, 0.18, -0.02, 1, 1, 0.5),
              sph(0.03, mat(0xf0a8a8), s * 0.22, 0.18, 0.005, 1, 1, 0.4),
            );
          });
        },
      },
      col,
    );

  const makeRaccoon = (col: number) =>
    goofy(
      {
        skin: 0x8c8f99,
        skin2: 0x6d7080,
        shirt: 0xf4a261,
        pat: 0x264653,
        shoe: 0x264653,
        tail: 'fluffy',
        tailc: 0x6d7080,
        acc: 'beanie',
        accc: 0xe76f51,
        accc2: 0xf1faee,
        x: (g, h, c) => {
          add(h, box(0.5, 0.1, 0.1, mat(0x2b2d36), 0, c.ey, c.hz(0, 0.07) - 0.07));
          [-1, 1].forEach((s) => {
            add(h, sph(0.075, mat(0x6d7080), s * 0.2, 0.2, -0.03, 1, 1, 0.55));
          });
          [0, 1].forEach((i) => {
            add(g, torus(0.1 + 0.015 * i, 0.03, mat(0x2b2d36), 0, 0.3, -0.3 - i * 0.12, 0));
          });
        },
      },
      col,
    );

  const makeSkunk = (col: number) =>
    goofy(
      {
        skin: 0x2c2c3a,
        skin2: 0x1f1f2a,
        shirt: 0xff5d8f,
        pat: 0xfff1f5,
        shoe: 0xffffff,
        tail: 'fluffy',
        tailc: 0x2c2c3a,
        acc: 'sun',
        iris: 0x6a4a2a,
        x: (g, h, c) => {
          add(h, box(0.07, 0.015, 0.32, mat(WHITE), 0, c.top - 0.005, -0.02));
          add(g, sph(0.1, mat(WHITE), 0, 0.42, -0.45, 0.7, 1.5, 1.2));
        },
      },
      col,
    );

  const makeLlama = (col: number) =>
    goofy(
      {
        skin: 0xf1e3c8,
        skin2: 0xe0cda7,
        shirt: 0x7bd389,
        pat: 0x1b4332,
        shoe: 0xd4504b,
        tail: 'stub',
        acc: 'phones',
        accc: 0x4a4e69,
        accc2: 0xf2e9e4,
        neck: 0.12,
        hw: 0.98,
        hd: 1.15,
        x: (_g, h) => {
          [-1, 1].forEach((s) => {
            add(h, rt(sph(0.055, mat(0xf1e3c8), s * 0.12, 0.3, -0.02, 0.55, 2.2, 0.5), 0, 0, -s * 0.2));
          });
          add(h, sph(0.1, mat(0xf8efdc), 0, 0.2, 0.12, 1.2, 0.8, 1));
        },
      },
      col,
    );

  const makeKangaroo = (col: number) =>
    goofy(
      {
        skin: 0xc9894e,
        skin2: 0xa86e3b,
        shirt: 0x4cc9f0,
        pat: 0x03396c,
        shoe: 0xf72585,
        tail: 'fluffy',
        tailc: 0xa86e3b,
        acc: 'cap',
        accc: 0x3a0ca3,
        hd: 1.2,
        x: (g, h) => {
          [-1, 1].forEach((s) => {
            add(
              h,
              rt(sph(0.07, mat(0xc9894e), s * 0.14, 0.3, -0.04, 0.5, 2.4, 0.5), 0, 0, -s * 0.22),
              rt(sph(0.04, mat(0xf0a8a8), s * 0.14, 0.3, -0.02, 0.4, 1.9, 0.3), 0, 0, -s * 0.22),
            );
          });
          add(g, sph(0.1, mat(0x2fa3c9), 0, 0.3, 0.21, 1.3, 0.8, 0.5));
        },
      },
      col,
    );

  const makePlatypus = (col: number) =>
    goofy(
      {
        skin: 0x6a5a4d,
        skin2: 0x4d4036,
        shirt: 0xffe066,
        pat: 0x6c4a00,
        shoe: 0x2ec4b6,
        tail: 'flat',
        acc: 'goggles',
        accc: 0xe36414,
        x: (g, h, c) => {
          add(h, sph(0.16, mat(0x2f3a45), 0, -0.06, c.hz(0, -0.06) + 0.05, 1.25, 0.38, 1.1));
          [-1, 1].forEach((s) => {
            add(h, sph(0.012, mat(0x111111), s * 0.05, -0.04, c.hz(0, -0.06) + 0.18));
          });
          [-1, 1].forEach((s) => {
            add(g, rt(sph(0.07, mat(0x2f3a45), s * 0.14, 0.04, 0.2, 1.3, 0.3, 1.6), 0, 0, 0));
          });
        },
      },
      col,
    );

  const makeVulture = (col: number) =>
    goofy(
      {
        skin: 0xe0a48c,
        skin2: 0xc9876f,
        shirt: 0x3d405b,
        shirt2: 0xf4f1de,
        pat: 0xe07a5f,
        shoe: 0x81b29a,
        tail: 'stub',
        acc: 'sun',
        neck: 0.1,
        x: (g, h, c) => {
          add(h, rt(cone(0.07, 0.16, mat(0xf2c14e), 0, -0.07, c.hz(0, -0.07) + 0.08), Math.PI / 2 + 0.4, 0, 0));
          add(g, torus(0.15, 0.05, mat(0x3a302b), 0, 0.68, 0.02, Math.PI / 2));
          add(g, sph(0.12, mat(0x3a302b), 0, 0.3, -0.3, 1.3, 1, 1.2));
          [-1, 1].forEach((s) => {
            add(g, rt(sph(0.07, mat(0x3a302b), s * 0.3, 0.35, -0.02, 0.4, 1.7, 0.9), 0, 0, s * 0.3));
          });
        },
      },
      col,
    );

  const makeWalrus = (col: number) =>
    goofy(
      {
        skin: 0x9b7b6a,
        skin2: 0x7e6153,
        shirt: 0x219ebc,
        pat: 0xffffff,
        shoe: 0xfb8500,
        tail: 'flat',
        acc: 'beanie',
        accc: 0xd62828,
        accc2: 0xf7e7ce,
        hw: 1.15,
        x: (_g, h, c) => {
          tusks(h, c, 1.4, mat(0xfff8e7));
          add(
            h,
            sph(0.09, mat(0x6b4f40), -0.07, -0.07, c.hz(0.07, -0.07) + 0.02, 1.2, 0.7, 0.8),
            sph(0.09, mat(0x6b4f40), 0.07, -0.07, c.hz(0.07, -0.07) + 0.02, 1.2, 0.7, 0.8),
          );
        },
      },
      col,
    );

  const makeGoblin = (col: number) =>
    goofy(
      {
        skin: 0x8ccf4a,
        skin2: 0x6fb336,
        shirt: 0x9d4edd,
        pat: 0xffd60a,
        shoe: 0x5c3d2e,
        tail: null,
        acc: 'cap',
        accc: 0x6a040f,
        x: (_g, h, c) => {
          [-1, 1].forEach((s) => {
            add(
              h,
              rt(cone(0.06, 0.3, mat(0x8ccf4a), s * 0.3, 0.05, -0.02), 0, 0, -s * 1.35),
              rt(cone(0.035, 0.2, mat(0xf0a8a8), s * 0.3, 0.05, 0), 0, 0, -s * 1.35),
            );
          });
          add(h, rt(cone(0.05, 0.12, mat(0x6fb336), 0, 0, c.hz(0, 0) + 0.04), Math.PI / 2, 0, 0));
          spots(h, c, mat(0x5a9a2a), [
            [-0.2, -0.06],
            [0.2, -0.07],
            [0.1, 0.2],
          ]);
        },
      },
      col,
    );

  const makeTroll = (col: number) =>
    goofy(
      {
        skin: 0x6c8cc2,
        skin2: 0x56739f,
        shirt: 0xe9c46a,
        pat: 0x6a3d00,
        shoe: 0x264653,
        tail: null,
        acc: 'phones',
        accc: 0x9b5de5,
        accc2: 0xf15bb5,
        crest: 5,
        crestc: 0xf15bb5,
        hw: 1.15,
        x: (_g, h, c) => {
          tusks(h, c, 1.1, mat(0xf7f1d5));
          add(h, sph(0.05, mat(0x56739f), 0, -0.01, c.hz(0, -0.01) + 0.03, 1.2, 1, 1));
        },
      },
      col,
    );

  const makeYeti = (col: number) =>
    goofy(
      {
        skin: 0xe8f2fa,
        skin2: 0xcfe3f2,
        limb: 0xe8f2fa,
        shirt: 0xff7b54,
        pat: 0xffffff,
        shoe: 0x3a86ff,
        tail: 'stub',
        acc: 'glasses',
        accc: 0x1d3557,
        hw: 1.14,
        hh: 0.95,
        x: (_g, h, c) => {
          add(h, sph(0.17, mat(0x8ec8e8), 0, -0.03, c.hz(0, -0.03) - 0.065, 1.2, 1.05, 0.35));
          [
            [-0.2, 0.12],
            [0.2, 0.12],
            [0, 0.22],
            [-0.26, -0.04],
            [0.26, -0.04],
          ].forEach((p) => {
            add(h, rt(cone(0.04, 0.1, mat(0xe8f2fa), p[0] * 1.1, p[1] * 1.05, -0.02), 0, 0, -p[0] * 2));
          });
          add(
            h,
            rt(cone(0.025, 0.1, mat(0xcfe3f2), -0.07, c.top, 0.05), -0.2, 0, 0.4),
            rt(cone(0.025, 0.1, mat(0xcfe3f2), 0.07, c.top, 0.05), -0.2, 0, -0.4),
          );
        },
      },
      col,
    );

  return [
    { n: 'Duck', f: makeDuck },
    { n: 'Cat', f: makeCat },
    { n: 'Penguin', f: makePenguin },
    { n: 'Alien', f: makeAlien },
    { n: 'Robot', f: makeRobot },
    { n: 'Dog', f: makeDog },
    { n: 'Rabbit', f: makeRabbit },
    { n: 'Bear', f: makeBear },
    { n: 'Panda', f: makePanda },
    { n: 'Frog', f: makeFrog },
    { n: 'Owl', f: makeOwl },
    { n: 'Elephant', f: makeElephant },
    { n: 'Lion', f: makeLion },
    { n: 'Monkey', f: makeMonkey },
    { n: 'Fox', f: makeFox },
    { n: 'Pig', f: makePig },
    { n: 'Cow', f: makeCow },
    { n: 'Chicken', f: makeChicken },
    { n: 'Mouse', f: makeMouse },
    { n: 'Hedgehog', f: makeHedgehog },
    { n: 'Koala', f: makeKoala },
    { n: 'Giraffe', f: makeGiraffe, s: 0.68 },
    { n: 'Zebra', f: makeZebra },
    { n: 'Hippo', f: makeHippo },
    { n: 'Tiger', f: makeTiger },
    { n: 'Wolf', f: makeWolf },
    { n: 'Sheep', f: makeSheep },
    { n: 'Horse', f: makeHorse },
    { n: 'Parrot', f: makeParrot },
    { n: 'Bat', f: makeBat },
    { n: 'Turtle', f: makeTurtle, s: 0.78 },
    { n: 'Octopus', f: makeOctopus, s: 0.8 },
    { n: 'Fish', f: makeFish, s: 0.8 },
    { n: 'Dino', f: makeDino },
    { n: 'Dragon', f: makeDragon },
    { n: 'Unicorn', f: makeUnicorn },
    { n: 'Ghost', f: makeGhost },
    { n: 'Pumpkin', f: makePumpkin },
    { n: 'Snowman', f: makeSnowman, s: 0.7 },
    { n: 'Ninja', f: makeNinja },
    { n: 'Pirate', f: makePirate, s: 0.78 },
    { n: 'Wizard', f: makeWizard, s: 0.74 },
    { n: 'Knight', f: makeKnight, s: 0.78 },
    { n: 'Astronaut', f: makeAstronaut, s: 0.78 },
    { n: 'Crab', f: makeCrab, s: 0.8 },
    { n: 'Bee', f: makeBee },
    { n: 'Ladybug', f: makeLadybug, s: 0.8 },
    { n: 'Snail', f: makeSnail, s: 0.8 },
    { n: 'Cactus', f: makeCactus, s: 0.78 },
    { n: 'Mushroom', f: makeMushroom },
    { n: 'Iguana', f: makeIguana, s: 0.7 },
    { n: 'Chameleon', f: makeChameleon, s: 0.7 },
    { n: 'Gecko', f: makeGecko, s: 0.7 },
    { n: 'Toad', f: makeToad, s: 0.7 },
    { n: 'Axolotl', f: makeAxolotl, s: 0.7 },
    { n: 'Croc', f: makeCroc, s: 0.7 },
    { n: 'Salamander', f: makeSalamander, s: 0.7 },
    { n: 'Newt', f: makeNewt, s: 0.7 },
    { n: 'Sloth', f: makeSloth, s: 0.7 },
    { n: 'Meerkat', f: makeMeerkat, s: 0.7 },
    { n: 'Raccoon', f: makeRaccoon, s: 0.7 },
    { n: 'Skunk', f: makeSkunk, s: 0.7 },
    { n: 'Llama', f: makeLlama, s: 0.7 },
    { n: 'Kangaroo', f: makeKangaroo, s: 0.7 },
    { n: 'Platypus', f: makePlatypus, s: 0.7 },
    { n: 'Vulture', f: makeVulture, s: 0.7 },
    { n: 'Walrus', f: makeWalrus, s: 0.7 },
    { n: 'Goblin', f: makeGoblin, s: 0.7 },
    { n: 'Troll', f: makeTroll, s: 0.7 },
    { n: 'Yeti', f: makeYeti, s: 0.7 },
  ];
}
