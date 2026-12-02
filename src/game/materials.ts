import * as THREE from 'three';

export const INK = 0x151a30;
export const WHITE = 0xffffff;

export class MeshFactory {
  private matCache = new Map<string, THREE.MeshStandardMaterial>();
  private geoCache = new Map<string, THREE.BufferGeometry>();
  public readonly coarse: boolean;

  constructor(coarse: boolean) {
    this.coarse = coarse;
  }

  public mat = (
    color: THREE.ColorRepresentation,
    o?: THREE.MeshStandardMaterialParameters,
  ): THREE.MeshStandardMaterial => {
    const hex = new THREE.Color(color).getHex();
    const key = `${hex}${JSON.stringify(o || {})}`;
    let m = this.matCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial(
        Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o || {}),
      );
      this.matCache.set(key, m);
    }
    return m;
  };

  public geo = <T extends THREE.BufferGeometry>(key: string, make: () => T): T => {
    let g = this.geoCache.get(key) as T | undefined;
    if (!g) {
      g = make();
      this.geoCache.set(key, g);
    }
    return g;
  };

  public shade(c: number, t: number): THREE.Color {
    return new THREE.Color(c).multiplyScalar(t);
  }

  public put<T extends THREE.Mesh>(m: T, x: number, y: number, z: number): T {
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
  }

  public sph = (
    r: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx?: number,
    sy?: number,
    sz?: number,
  ): THREE.Mesh => {
    const w = r >= 0.14 ? (this.coarse ? 16 : 24) : r >= 0.06 ? 12 : 8;
    const s = this.put(
      new THREE.Mesh(
        this.geo(
          `s${r},${w}`,
          () => new THREE.SphereGeometry(r, w, Math.max(6, Math.round(w * 0.7))),
        ),
        m,
      ),
      x,
      y,
      z,
    );
    s.scale.set(sx || 1, sy || 1, sz || 1);
    s.castShadow = r >= 0.09;
    return s;
  };

  public box = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh => {
    const b = this.put(
      new THREE.Mesh(this.geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m),
      x,
      y,
      z,
    );
    b.castShadow = Math.max(w, h, d) >= 0.18;
    return b;
  };

  public cyl = (
    rt: number,
    rb: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    seg = 14,
  ): THREE.Mesh => {
    const c = this.put(
      new THREE.Mesh(
        this.geo(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)),
        m,
      ),
      x,
      y,
      z,
    );
    c.castShadow = Math.max(rt, rb, h / 2) >= 0.09;
    return c;
  };

  public cone = (
    r: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ): THREE.Mesh => {
    const c = this.put(
      new THREE.Mesh(this.geo(`n${r},${h}`, () => new THREE.ConeGeometry(r, h, 12)), m),
      x,
      y,
      z,
    );
    c.castShadow = r >= 0.07 || h >= 0.22;
    return c;
  };

  public torus = (
    R: number,
    r: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx?: number,
    arc?: number,
    rz?: number,
  ): THREE.Mesh => {
    const a = arc || Math.PI * 2;
    const t = this.put(
      new THREE.Mesh(
        this.geo(
          `t${R},${r},${a}`,
          () => new THREE.TorusGeometry(R, r, 8, a < 6 ? 14 : 24, a),
        ),
        m,
      ),
      x,
      y,
      z,
    );
    t.rotation.set(rx === undefined ? Math.PI / 2 : rx, 0, rz || 0);
    t.castShadow = false;
    return t;
  };

  public disposeAll() {
    this.matCache.forEach((m) => m.dispose());
    this.matCache.clear();
    this.geoCache.forEach((g) => g.dispose());
    this.geoCache.clear();
  }
}

export function add(g: THREE.Object3D, ...items: THREE.Object3D[]): THREE.Object3D {
  for (let i = 0; i < items.length; i++) g.add(items[i]);
  return g;
}

export function rt<T extends THREE.Object3D>(m: T, x?: number, y?: number, z?: number): T {
  m.rotation.set(x || 0, y || 0, z || 0);
  return m;
}

export function sc3<T extends THREE.Object3D>(m: T, x: number, y: number, z: number): T {
  m.scale.set(x, y, z);
  return m;
}

export function surfZ(
  hr: number,
  hs: readonly [number, number, number],
  hz: number,
  dx: number,
  dy: number,
): number {
  const t = 1 - Math.pow(dx / (hr * hs[0]), 2) - Math.pow(dy / (hr * hs[1]), 2);
  return hz + hs[2] * hr * Math.sqrt(Math.max(t, 0.02));
}
