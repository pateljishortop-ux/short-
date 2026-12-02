import * as THREE from 'three';
import { COLORS } from './constants';

const RIBBON_COUNT = 240;
const SPARKLE_COUNT = 96;
const GRAVITY = 10.5;

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface RibbonParticle {
  active: boolean;
  delay: number;
  age: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  flutterPhase: number;
  flutterFreq: number;
  flutterAmp: number;
  scaleX: number;
  scaleY: number;
  settled: boolean;
  settleTimer: number;
  settleDuration: number;
  colorHex: number;
}

interface SparkleParticle {
  active: boolean;
  delay: number;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
  baseScale: number;
  colorHex: number;
}

const CANNON_ORIGINS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [-4.8, -4.8],
  [4.8, -4.8],
  [4.8, 4.8],
  [-4.8, 4.8],
];

export class ConfettiSystem {
  private readonly scene: THREE.Scene;
  private readonly ribbonGeo: THREE.PlaneGeometry;
  private readonly ribbonMat: THREE.MeshStandardMaterial;
  private readonly ribbonMesh: THREE.InstancedMesh;

  private readonly sparkleGeo: THREE.OctahedronGeometry;
  private readonly sparkleMat: THREE.MeshBasicMaterial;
  private readonly sparkleMesh: THREE.InstancedMesh;

  private readonly ribbons: RibbonParticle[] = [];
  private readonly sparkles: SparkleParticle[] = [];

  private running = false;
  private elapsed = 0;
  private winnerIdx = 0;
  private palette: number[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.ribbonGeo = new THREE.PlaneGeometry(0.28, 0.13);
    this.ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.2,
      side: THREE.DoubleSide,
      envMapIntensity: 0.95,
    });
    this.ribbonMesh = new THREE.InstancedMesh(this.ribbonGeo, this.ribbonMat, RIBBON_COUNT);
    this.ribbonMesh.frustumCulled = false;
    this.ribbonMesh.visible = false;
    this.ribbonMesh.castShadow = false;
    this.ribbonMesh.receiveShadow = false;

    this.sparkleGeo = new THREE.OctahedronGeometry(0.085, 0);
    this.sparkleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.sparkleMesh = new THREE.InstancedMesh(this.sparkleGeo, this.sparkleMat, SPARKLE_COUNT);
    this.sparkleMesh.frustumCulled = false;
    this.sparkleMesh.visible = false;

    _dummy.position.set(0, -10, 0);
    _dummy.scale.setScalar(0);
    _dummy.updateMatrix();
    _color.setHex(0xffffff);

    for (let i = 0; i < RIBBON_COUNT; i++) {
      this.ribbonMesh.setMatrixAt(i, _dummy.matrix);
      this.ribbonMesh.setColorAt(i, _color);
      this.ribbons.push({
        active: false,
        delay: 0,
        age: 0,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        vrz: 0,
        flutterPhase: 0,
        flutterFreq: 4,
        flutterAmp: 1,
        scaleX: 1,
        scaleY: 1,
        settled: false,
        settleTimer: 0,
        settleDuration: 2,
        colorHex: 0xffffff,
      });
    }

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      this.sparkleMesh.setMatrixAt(i, _dummy.matrix);
      this.sparkleMesh.setColorAt(i, _color);
      this.sparkles.push({
        active: false,
        delay: 0,
        age: 0,
        life: 1.8,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        phase: 0,
        baseScale: 1,
        colorHex: 0xffd166,
      });
    }

    this.ribbonMesh.instanceMatrix.needsUpdate = true;
    if (this.ribbonMesh.instanceColor) this.ribbonMesh.instanceColor.needsUpdate = true;
    this.sparkleMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkleMesh.instanceColor) this.sparkleMesh.instanceColor.needsUpdate = true;

    this.scene.add(this.ribbonMesh);
    this.scene.add(this.sparkleMesh);
  }

  private buildPalette(winner: number): number[] {
    const winCol = COLORS[winner] ?? 0xffd166;
    const brightWin = new THREE.Color(winCol).lerp(new THREE.Color(0xffffff), 0.35).getHex();
    return [
      winCol,
      winCol,
      winCol,
      brightWin,
      0xffd166,
      0xffd166,
      0xf8fbff,
      0x19d3ff,
      0xff5c8a,
      0x2ee59d,
    ];
  }

  private pickColor(): number {
    return this.palette[Math.floor(Math.random() * this.palette.length)];
  }

  private initRibbonBurst(r: RibbonParticle, delay: number, fromSky: boolean) {
    r.active = true;
    r.delay = delay;
    r.age = 0;
    r.settled = false;
    r.settleTimer = 0;
    r.settleDuration = 1.6 + Math.random() * 1.6;
    r.colorHex = this.pickColor();
    r.scaleX = 0.78 + Math.random() * 0.6;
    r.scaleY = 0.75 + Math.random() * 0.65;
    r.flutterPhase = Math.random() * Math.PI * 2;
    r.flutterFreq = 3.2 + Math.random() * 3.5;
    r.flutterAmp = 0.6 + Math.random() * 1.1;
    r.rx = Math.random() * Math.PI * 2;
    r.ry = Math.random() * Math.PI * 2;
    r.rz = Math.random() * Math.PI * 2;
    r.vrx = (Math.random() - 0.5) * 11;
    r.vry = (Math.random() - 0.5) * 9;
    r.vrz = (Math.random() - 0.5) * 11;

    if (fromSky) {
      r.x = (Math.random() - 0.5) * 13;
      r.y = 9.5 + Math.random() * 3.5;
      r.z = (Math.random() - 0.5) * 13;
      r.vx = (Math.random() - 0.5) * 1.2;
      r.vy = -(0.6 + Math.random() * 1.2);
      r.vz = (Math.random() - 0.5) * 1.2;
      return;
    }

    // First cannon is center crown, others are the 4 corner cannons aiming slightly inward
    const cannonIdx = Math.random() < 0.45 ? 0 : 1 + Math.floor(Math.random() * 4);
    const [ox, oz] = CANNON_ORIGINS[cannonIdx];
    r.x = ox + (Math.random() - 0.5) * 0.7;
    r.y = 0.35 + Math.random() * 0.25;
    r.z = oz + (Math.random() - 0.5) * 0.7;

    if (cannonIdx === 0) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 5.2;
      r.vx = Math.cos(ang) * spd;
      r.vz = Math.sin(ang) * spd;
      r.vy = 8.4 + Math.random() * 5.4;
    } else {
      // Aim inward toward the center of the board with spread
      const toCenterAng = Math.atan2(-oz, -ox) + (Math.random() - 0.5) * 1.15;
      const spd = 2.4 + Math.random() * 4.2;
      r.vx = Math.cos(toCenterAng) * spd;
      r.vz = Math.sin(toCenterAng) * spd;
      r.vy = 7.6 + Math.random() * 4.6;
    }
  }

  private initSparkle(s: SparkleParticle, delay: number) {
    s.active = true;
    s.delay = delay;
    s.age = 0;
    s.life = 1.3 + Math.random() * 1.1;
    s.phase = Math.random() * Math.PI * 2;
    s.baseScale = 0.7 + Math.random() * 0.9;
    s.colorHex = Math.random() < 0.55 ? 0xffd166 : (COLORS[this.winnerIdx] ?? 0xffffff);

    const cannonIdx = Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 4);
    const [ox, oz] = CANNON_ORIGINS[cannonIdx];
    s.x = ox + (Math.random() - 0.5) * 0.8;
    s.y = 0.4 + Math.random() * 0.3;
    s.z = oz + (Math.random() - 0.5) * 0.8;

    const ang =
      cannonIdx === 0
        ? Math.random() * Math.PI * 2
        : Math.atan2(-oz, -ox) + (Math.random() - 0.5) * 1.25;
    const spd = 1.6 + Math.random() * 4.4;
    s.vx = Math.cos(ang) * spd;
    s.vz = Math.sin(ang) * spd;
    s.vy = 6.2 + Math.random() * 5.6;
  }

  public trigger(winner: number) {
    this.winnerIdx = winner;
    this.palette = this.buildPalette(winner);
    this.running = true;
    this.elapsed = 0;

    for (let i = 0; i < RIBBON_COUNT; i++) {
      const delay = i < 120 ? 0 : i < 190 ? 0.42 : 0.98;
      const r = this.ribbons[i];
      this.initRibbonBurst(r, delay, false);
      _color.setHex(r.colorHex);
      this.ribbonMesh.setColorAt(i, _color);
    }

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const delay = i < 48 ? 0 : i < 76 ? 0.42 : 0.98;
      const s = this.sparkles[i];
      this.initSparkle(s, delay);
      _color.setHex(s.colorHex);
      this.sparkleMesh.setColorAt(i, _color);
    }

    if (this.ribbonMesh.instanceColor) this.ribbonMesh.instanceColor.needsUpdate = true;
    if (this.sparkleMesh.instanceColor) this.sparkleMesh.instanceColor.needsUpdate = true;
    this.ribbonMesh.visible = true;
    this.sparkleMesh.visible = true;
    this.update(0);
  }

  public clear() {
    this.running = false;
    this.elapsed = 0;
    this.ribbonMesh.visible = false;
    this.sparkleMesh.visible = false;
    for (let i = 0; i < RIBBON_COUNT; i++) {
      this.ribbons[i].active = false;
    }
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      this.sparkles[i].active = false;
    }
  }

  public update(dt: number) {
    if (!this.running) return;
    this.elapsed += dt;

    let colorDirty = false;
    const drag = Math.exp(-1.15 * dt);

    for (let i = 0; i < RIBBON_COUNT; i++) {
      const r = this.ribbons[i];
      if (!r.active || this.elapsed < r.delay) {
        _dummy.position.set(0, -10, 0);
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        this.ribbonMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      r.age += dt;
      if (!r.settled) {
        r.vy -= GRAVITY * dt;
        // Terminal flutter speed so confetti glides gracefully downward
        if (r.vy < -2.35) {
          r.vy += (-2.35 - r.vy) * Math.min(1, dt * 6);
        }
        r.vx *= drag;
        r.vz *= drag;

        const sway = Math.cos(r.age * r.flutterFreq + r.flutterPhase) * r.flutterAmp;
        r.x += (r.vx + sway * 0.55) * dt;
        r.y += r.vy * dt;
        r.z += (r.vz + Math.sin(r.age * r.flutterFreq + r.flutterPhase) * r.flutterAmp * 0.45) * dt;

        r.rx += r.vrx * dt;
        r.ry += r.vry * dt;
        r.rz += r.vrz * dt;

        const onBoard = Math.abs(r.x) <= 7.45 && Math.abs(r.z) <= 7.45;
        const floorY = onBoard ? 0.045 : -0.18;
        if (r.y <= floorY && r.vy < 0) {
          r.y = floorY;
          r.settled = true;
          r.settleTimer = 0;
          // Lie nearly flat on the board surface
          r.rx = Math.PI / 2 + (Math.random() - 0.5) * 0.14;
          r.rz = (Math.random() - 0.5) * 0.14;
        }
      } else {
        r.settleTimer += dt;
        if (r.settleTimer >= r.settleDuration) {
          this.initRibbonBurst(r, 0, true);
          _color.setHex(r.colorHex);
          this.ribbonMesh.setColorAt(i, _color);
          colorDirty = true;
        }
      }

      let fade = 1;
      if (r.settled && r.settleTimer > r.settleDuration * 0.65) {
        fade = Math.max(
          0,
          1 - (r.settleTimer - r.settleDuration * 0.65) / (r.settleDuration * 0.35),
        );
      }

      _dummy.position.set(r.x, r.y, r.z);
      _dummy.rotation.set(r.rx, r.ry, r.rz);
      _dummy.scale.set(r.scaleX * fade, r.scaleY * fade, fade);
      _dummy.updateMatrix();
      this.ribbonMesh.setMatrixAt(i, _dummy.matrix);
    }

    if (colorDirty && this.ribbonMesh.instanceColor) {
      this.ribbonMesh.instanceColor.needsUpdate = true;
    }
    this.ribbonMesh.instanceMatrix.needsUpdate = true;

    let sparkleColorDirty = false;
    const sparkleDrag = Math.exp(-1.8 * dt);

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const s = this.sparkles[i];
      if (!s.active || this.elapsed < s.delay) {
        _dummy.position.set(0, -10, 0);
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        this.sparkleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      s.age += dt;
      if (s.age >= s.life) {
        this.initSparkle(s, 0);
        _color.setHex(s.colorHex);
        this.sparkleMesh.setColorAt(i, _color);
        sparkleColorDirty = true;
      }

      s.vy -= 4.2 * dt;
      s.vx *= sparkleDrag;
      s.vz *= sparkleDrag;
      s.x += s.vx * dt;
      s.y = Math.max(0.08, s.y + s.vy * dt);
      s.z += s.vz * dt;

      const t = s.age / s.life;
      const env = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
      const twinkle = 0.55 + 0.45 * Math.sin(s.age * 16 + s.phase);
      const sc = s.baseScale * env * twinkle;

      _dummy.position.set(s.x, s.y, s.z);
      _dummy.rotation.set(s.age * 3.5, s.age * 4.5, s.phase);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      this.sparkleMesh.setMatrixAt(i, _dummy.matrix);
    }

    if (sparkleColorDirty && this.sparkleMesh.instanceColor) {
      this.sparkleMesh.instanceColor.needsUpdate = true;
    }
    this.sparkleMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose() {
    this.scene.remove(this.ribbonMesh);
    this.scene.remove(this.sparkleMesh);
    this.ribbonGeo.dispose();
    this.ribbonMat.dispose();
    this.sparkleGeo.dispose();
    this.sparkleMat.dispose();
  }
}
