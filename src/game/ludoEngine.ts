import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AudioController, SfxPack, VoiceLang, nameEn, nameHi } from './audio';
import { PathHighlighter, createBoard, createDice } from './board';
import { RosterEntry, buildRoster } from './characters';
import { ConfettiSystem } from './confetti';
import {
  BASE_CELLS,
  COLORS,
  DIR,
  HI_NUM,
  HOME,
  NAMES,
  NORMAL,
  PATH,
  SAFE,
  START,
} from './constants';
import { MeshFactory } from './materials';

const V3 = THREE.Vector3;
const CANCEL = { cancel: true } as const;

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

function lerpAngle(a: number, b: number, t: number): number {
  const d = (((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}

const ez = {
  lin: (t: number) => t,
  inOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t: number) => 1 - (1 - t) * (1 - t),
};

function shuffled(n: number): number[] {
  const a: number[] = [];
  for (let i = 0; i < n; i++) a.push(i);
  for (let j = n - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    const t = a[j];
    a[j] = a[k];
    a[k] = t;
  }
  return a;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export type PlayerMode = 'human' | 'ai' | 'off';

export interface TeamTokenInfo {
  idx: number;
  name: string;
  p: number;
  selectable: boolean;
}

export interface HudSnapshot {
  started: boolean;
  over: boolean;
  turn: number;
  winner: number;
  auto: boolean;
  zoomOn: boolean;
  soundOn: boolean;
  voiceLang: VoiceLang;
  sfxPack: SfxPack;
  volume: number;
  homeCounts: [number, number, number, number];
  teams: [TeamTokenInfo[], TeamTokenInfo[], TeamTokenInfo[], TeamTokenInfo[]];
  waitingTap: boolean;
  waitingRoll: boolean;
  manualDice: boolean;
  speedMul: number;
  showHighlights: boolean;
  shadowsOn: boolean;
  elev: number;
  zoomMul: number;
  playerModes: [PlayerMode, PlayerMode, PlayerMode, PlayerMode];
}

export interface LudoCallbacks {
  onHudChange: (snapshot: HudSnapshot) => void;
  onMessage: (text: string, playerIndex: number | null) => void;
  onDiceChange: (text: string, rolling: boolean) => void;
  onWin: (
    winnerIndex: number,
    isHumanWinner: boolean,
    activePlayers: [boolean, boolean, boolean, boolean],
  ) => void;
  onWebGLError: (message: string) => void;
}

interface Token {
  player: number;
  idx: number;
  p: number;
  group: THREE.Group;
  rig: THREE.Group;
  slot: THREE.Group;
  name: string;
  ci: number;
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  hit: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  rest: THREE.Vector3;
  _base: THREE.Vector3;
  restScale: number;
  moving: boolean;
  selectable: boolean;
  phase: number;
}

interface AnimEntry {
  g: number;
  dur: number;
  t: number;
  fn: (eased: number, raw: number) => void;
  ease: (t: number) => number;
  res: () => void;
  rej: (err: unknown) => void;
}

interface PendingPick {
  opts: Token[];
  rej: (err: unknown) => void;
  res: (tk: Token) => void;
  pl: number;
  roll: number;
}

export class LudoEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: LudoCallbacks;
  private readonly audio = new AudioController();

  private readonly renderer: THREE.WebGLRenderer;
  private readonly canvas: HTMLCanvasElement;
  private readonly scene: THREE.Scene;
  private readonly cam: THREE.PerspectiveCamera;
  private readonly envTex: THREE.Texture;
  private readonly isSoftwareGl: boolean;
  private readonly coarse: boolean;
  private readonly mf: MeshFactory;
  private readonly roster: RosterEntry[];

  private readonly boardBundle: ReturnType<typeof createBoard>;
  private readonly diceBundle: ReturnType<typeof createDice>;
  private readonly highlighter: PathHighlighter;
  private readonly confetti: ConfettiSystem;

  private readonly tokens: Token[] = [];
  private readonly tokenBaseGeos: THREE.BufferGeometry[] = [];
  private readonly tokenBaseMats: THREE.Material[] = [];

  private readonly state = {
    turn: 0,
    auto: false,
    started: false,
    over: false,
    winner: -1,
    manualDice: true,
    hudHidden: false,
    speedMul: 1,
    showHighlights: true,
    shadowsOn: true,
    playerModes: ['human', 'ai', 'ai', 'ai'] as [PlayerMode, PlayerMode, PlayerMode, PlayerMode],
  };

  private readonly view = {
    az: Math.PI / 4,
    elev: 0.74,
    zoomMul: 1,
    follow: null as Token | null,
    zoomOn: true,
    focusHome: null as number | null,
  };

  private readonly cur = {
    target: new V3(),
    az: Math.PI / 4,
    elev: 0.74,
    dist: 48,
  };

  private readonly cvel = { x: 0, y: 0, z: 0, az: 0, elev: 0, dist: 0 };
  private readonly tgt = new V3();

  private W = 1;
  private H = 1;
  private time = 0;
  private gen = 0;
  private anims: AnimEntry[] = [];
  private pending: PendingPick | null = null;
  private pendingRoll: (() => void) | null = null;
  private pendingRollRej: ((err: unknown) => void) | null = null;
  private sunLight: THREE.DirectionalLight;
  private disposed = false;
  private rafId: number | null = null;
  private timeoutId: number | null = null;
  private lastTime: number | null = null;

  private readonly ray = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly ptrs = new Map<number, { x: number; y: number }>();
  private moved = 0;
  private pinch0 = 0;

  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, callbacks: LudoCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = detectSoftwareGl();
    this.coarse = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, this.coarse ? 1.5 : 2),
    );
    this.state.shadowsOn = !this.isSoftwareGl;
    this.renderer.shadowMap.enabled = this.state.shadowsOn;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-label', '3D Ludo board');
    this.canvas.style.position = 'absolute';
    this.canvas.style.inset = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.touchAction = 'none';
    this.canvas.style.cursor = 'grab';
    this.container.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111830);
    // Keep the board & tokens free of fog; smoothly fade the far studio horizon
    this.scene.fog = new THREE.Fog(0x111830, 54, 102);

    this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 300);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.envTex = pmrem.fromScene(envScene).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.34;
    envScene.dispose();
    pmrem.dispose();

    this.scene.add(new THREE.HemisphereLight(0xf4f8ff, 0x263258, 1.05));
    const sun = new THREE.DirectionalLight(0xfffaf0, 1.75);
    sun.position.set(9, 18, 8);
    sun.castShadow = this.state.shadowsOn;
    sun.shadow.mapSize.set(this.coarse ? 1024 : 2048, this.coarse ? 1024 : 2048);
    sun.shadow.radius = 4.5;
    const sc = sun.shadow.camera;
    sc.left = -12;
    sc.right = 12;
    sc.top = 12;
    sc.bottom = -12;
    sc.near = 4;
    sc.far = 48;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    this.sunLight = sun;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xa8c8ff, 0.65);
    fill.position.set(-10, 9, -8);
    this.scene.add(fill);

    this.mf = new MeshFactory(this.coarse || this.isSoftwareGl);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    this.boardBundle = createBoard(this.scene, this.mf, maxAniso);
    this.diceBundle = createDice(this.scene, maxAniso);
    this.highlighter = new PathHighlighter(this.scene);
    this.confetti = new ConfettiSystem(this.scene);

    this.roster = buildRoster(this.mf);
    this.createTokens();

    // Pre-build each character once in every team colour so shared geometry and materials exist before play
    this.roster.forEach((R) => {
      COLORS.forEach((c) => {
        R.f(c);
      });
    });
    this.assignCharacters();

    this.resize();
    this.attachEvents();
    this.layout(true);
    this.emitHud();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.cam);
    }

    this.scheduleNextFrame();
  }

  private createTokens() {
    // Large rounded glossy pedestal profile using LatheGeometry
    const lathePts: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.46, 0.03),
      new THREE.Vector2(0.45, 0.075),
      new THREE.Vector2(0.39, 0.125),
      new THREE.Vector2(0.33, 0.165),
      new THREE.Vector2(0.355, 0.205),
      new THREE.Vector2(0.31, 0.22),
      new THREE.Vector2(0, 0.22),
    ];
    const baseGeo = new THREE.LatheGeometry(lathePts, 32);
    const rimGeo = new THREE.TorusGeometry(0.34, 0.032, 12, 32);
    const rimMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbfcff,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.7,
      envMapIntensity: 0.35,
    });
    const ringGeo = new THREE.RingGeometry(0.48, 0.62, 40);
    const hitGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.35, 14);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    // Soft radial contact shadow under each rounded token
    const shadowCv = document.createElement('canvas');
    shadowCv.width = 96;
    shadowCv.height = 96;
    const sg = shadowCv.getContext('2d')!;
    const sGrad = sg.createRadialGradient(48, 48, 10, 48, 48, 46);
    sGrad.addColorStop(0, 'rgba(10, 14, 30, 0.45)');
    sGrad.addColorStop(0.6, 'rgba(10, 14, 30, 0.18)');
    sGrad.addColorStop(1, 'rgba(10, 14, 30, 0)');
    sg.fillStyle = sGrad;
    sg.fillRect(0, 0, 96, 96);
    const shadowTex = new THREE.CanvasTexture(shadowCv);
    const shadowGeo = new THREE.PlaneGeometry(1.06, 1.06);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });

    this.tokenBaseGeos.push(baseGeo, rimGeo, ringGeo, hitGeo, shadowGeo);
    this.tokenBaseMats.push(rimMat, hitMat, shadowMat);
    // Ensure texture is disposed with material
    const origDispose = shadowMat.dispose.bind(shadowMat);
    shadowMat.dispose = () => {
      shadowTex.dispose();
      origDispose();
    };

    for (let pl = 0; pl < 4; pl++) {
      const baseMat = new THREE.MeshPhysicalMaterial({
        color: COLORS[pl],
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.8,
        clearcoatRoughness: 0.14,
        envMapIntensity: 0.38,
      });
      this.tokenBaseMats.push(baseMat);

      for (let ti = 0; ti < 4; ti++) {
        const group = new THREE.Group();

        const contactDisc = new THREE.Mesh(shadowGeo, shadowMat);
        contactDisc.rotation.x = -Math.PI / 2;
        contactDisc.position.y = 0.008;
        group.add(contactDisc);

        const baseMesh = new THREE.Mesh(baseGeo, baseMat);
        baseMesh.castShadow = true;
        baseMesh.receiveShadow = true;
        group.add(baseMesh);

        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.205;
        group.add(rim);

        const rig = new THREE.Group();
        rig.position.y = 0.21;
        group.add(rig);

        const slot = new THREE.Group();
        rig.add(slot);

        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        this.tokenBaseMats.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        ring.visible = false;
        group.add(ring);

        const hit = new THREE.Mesh(hitGeo, hitMat);
        hit.position.y = 0.68;
        group.add(hit);

        this.scene.add(group);

        const tk: Token = {
          player: pl,
          idx: ti,
          p: -1,
          group,
          rig,
          slot,
          name: '',
          ci: -1,
          ring,
          hit,
          rest: new V3(),
          _base: new V3(),
          restScale: 1.12,
          moving: false,
          selectable: false,
          phase: Math.random() * 6.28,
        };
        hit.userData.tk = tk;
        this.tokens.push(tk);
      }
    }
  }

  private assignCharacters() {
    const order = shuffled(this.roster.length);
    this.tokens.forEach((tk, i) => {
      const ci = order[i];
      const R = this.roster[ci];
      while (tk.slot.children.length) {
        tk.slot.remove(tk.slot.children[0]);
      }
      tk.slot.add(R.f(COLORS[tk.player]));
      tk.slot.scale.setScalar((R.s || 0.82) * 0.94);
      tk.ci = ci;
      tk.name = R.n;
    });
  }

  private resize = () => {
    this.W = Math.max(1, this.container.clientWidth);
    this.H = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(this.W, this.H, false);
    this.cam.aspect = this.W / this.H;
    this.cam.updateProjectionMatrix();
  };

  private pdist(): number {
    const a = Array.from(this.ptrs.values());
    return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.ptrs.size === 1) this.moved = 0;
    if (this.ptrs.size === 2) this.pinch0 = this.pdist();
    if (this.ptrs.size === 1) this.canvas.style.cursor = 'grabbing';
  };

  private onPointerMove = (e: PointerEvent) => {
    const p = this.ptrs.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.ptrs.size === 1) {
      this.moved += Math.abs(dx) + Math.abs(dy);
      if (this.state.started) {
        this.view.az -= dx * 0.006;
        this.view.elev = clamp(this.view.elev + dy * 0.004, 0.6, 1.3);
      }
    } else if (this.ptrs.size === 2) {
      const d = this.pdist();
      this.view.zoomMul = clamp((this.view.zoomMul * this.pinch0) / d, 0.55, 1.25);
      this.pinch0 = d;
      this.moved += 20;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const had = this.ptrs.has(e.pointerId);
    this.ptrs.delete(e.pointerId);
    if (this.ptrs.size === 0) this.canvas.style.cursor = 'grab';
    if (had && this.ptrs.size === 0 && this.moved < 8) {
      this.handleTap(e);
    }
  };

  private onPointerCancel = (e: PointerEvent) => {
    this.ptrs.delete(e.pointerId);
    if (this.ptrs.size === 0) this.canvas.style.cursor = 'grab';
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.view.zoomMul = clamp(this.view.zoomMul * Math.exp(e.deltaY * 0.001), 0.55, 1.25);
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebGLError('Graphics ruk gayi. Page dobara kholo.');
  };

  private onContextRestored = () => {
    this.callbacks.onMessage('Graphics wapas chalu ho gayi', this.state.turn);
  };

  private attachEvents() {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.resize);
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', this.resize);
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerCancel);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
  }

  private tween(dur: number, fn: (eased: number, raw: number) => void, ease = ez.inOut): Promise<void> {
    const g = this.gen;
    return new Promise((res, rej) => {
      this.anims.push({
        g,
        dur: Math.max(dur, 0.0001),
        t: 0,
        fn,
        ease,
        res,
        rej,
      });
    });
  }

  private sleep(ms: number): Promise<void> {
    return this.tween(ms / 1000, () => {}, ez.lin);
  }

  private runAnims(dt: number) {
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i];
      if (a.g !== this.gen) {
        this.anims.splice(i, 1);
        a.rej(CANCEL);
        continue;
      }
      a.t += dt;
      const p = Math.min(a.t / a.dur, 1);
      a.fn(a.ease(p), p);
      if (p >= 1) {
        this.anims.splice(i, 1);
        a.res();
      }
    }
  }

  private posOf(tk: Token, p?: number): THREE.Vector3 {
    const step = p === undefined ? tk.p : p;
    const pl = tk.player;
    if (step === -1) {
      const b = BASE_CELLS[pl][tk.idx];
      return new V3(b[0] - 7, 0, b[1] - 7);
    }
    if (step <= 50) {
      const pc = PATH[(START[pl] + step) % 52];
      return new V3(pc[0] - 7, 0, pc[1] - 7);
    }
    if (step <= 55) {
      const hc = HOME[pl][step - 51];
      return new V3(hc[0] - 7, 0, hc[1] - 7);
    }
    const d = DIR[pl];
    const off = (tk.idx - 1.5) * 0.36;
    return new V3(d[0] * 1.05 + -d[1] * off, 0, d[1] * 1.05 + d[0] * off);
  }

  private destOf(tk: Token, roll: number): THREE.Vector3 {
    return this.posOf(tk, tk.p === -1 ? 0 : tk.p + roll);
  }

  private trailOf(tk: Token, roll: number): THREE.Vector3[] {
    if (tk.p === -1) return [this.posOf(tk, 0)];
    const out: THREE.Vector3[] = [];
    for (let k = 1; k <= roll; k++) {
      out.push(this.posOf(tk, tk.p + k));
    }
    return out;
  }

  private layout(instant = false) {
    const groups = new Map<string, Token[]>();
    this.tokens.forEach((tk) => {
      const b = this.posOf(tk);
      tk._base = b;
      const key =
        tk.p === -1
          ? `b${tk.player}${tk.idx}`
          : tk.p === 56
            ? `f${tk.player}${tk.idx}`
            : `${b.x.toFixed(2)},${b.z.toFixed(2)}`;
      let arr = groups.get(key);
      if (!arr) {
        arr = [];
        groups.set(key, arr);
      }
      arr.push(tk);
    });

    groups.forEach((arr) => {
      const n = arr.length;
      arr.forEach((tk, i) => {
        let ox = 0;
        let oz = 0;
        let s = 1.12;
        if (n === 2) {
          ox = i ? 0.22 : -0.22;
          s = 0.88;
        } else if (n === 3) {
          ox = [-0.22, 0.22, 0][i];
          oz = [0.15, 0.15, -0.22][i];
          s = 0.8;
        } else if (n >= 4) {
          const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
          const rows = Math.ceil(n / cols);
          const sp = n <= 4 ? 0.44 : n <= 9 ? 0.34 : 0.25;
          ox = ((i % cols) - (cols - 1) / 2) * sp;
          oz = (Math.floor(i / cols) - (rows - 1) / 2) * sp;
          s = n <= 4 ? 0.74 : n <= 9 ? 0.6 : 0.5;
        }
        tk.rest.set(tk._base.x + ox, 0, tk._base.z + oz);
        tk.restScale = s;
        if (instant) {
          tk.group.position.copy(tk.rest);
          tk.group.scale.setScalar(s);
        }
      });
    });
  }

  private emitHud() {
    const counts: [number, number, number, number] = [0, 0, 0, 0];
    const teams: [TeamTokenInfo[], TeamTokenInfo[], TeamTokenInfo[], TeamTokenInfo[]] = [
      [],
      [],
      [],
      [],
    ];
    this.tokens.forEach((t) => {
      if (t.p === 56) counts[t.player] += 1;
      teams[t.player].push({
        idx: t.idx,
        name: t.name,
        p: t.p,
        selectable: t.selectable,
      });
    });
    this.callbacks.onHudChange({
      started: this.state.started,
      over: this.state.over,
      turn: this.state.turn,
      winner: this.state.winner,
      auto: this.state.auto,
      zoomOn: this.view.zoomOn,
      soundOn: this.audio.soundOn,
      voiceLang: this.audio.voiceLang,
      sfxPack: this.audio.sfxPack,
      volume: this.audio.volume,
      homeCounts: counts,
      teams,
      waitingTap: this.pending !== null,
      waitingRoll: this.pendingRoll !== null,
      manualDice: this.state.manualDice,
      speedMul: this.state.speedMul,
      showHighlights: this.state.showHighlights,
      shadowsOn: this.state.shadowsOn,
      elev: this.view.elev,
      zoomMul: this.view.zoomMul,
      playerModes: [...this.state.playerModes] as [PlayerMode, PlayerMode, PlayerMode, PlayerMode],
    });
  }

  private damp(c: number, t: number, key: keyof typeof this.cvel, st: number, dt: number): number {
    const om = 2 / st;
    const x = om * dt;
    const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const ch = c - t;
    const tmp = (this.cvel[key] + om * ch) * dt;
    this.cvel[key] = (this.cvel[key] - om * tmp) * e;
    return t + (ch + tmp) * e;
  }

  private updateCamera(dt: number) {
    if (!this.state.started) {
      this.view.az = Math.PI / 4 + Math.sin(this.time * 0.18) * 0.24;
    }
    const tanH = Math.tan((this.cam.fov * Math.PI) / 360);
    const aspect = this.W / this.H;
    const spanFactor = Math.abs(Math.cos(this.view.az)) + Math.abs(Math.sin(this.view.az));
    const needV = (9.6 * spanFactor * Math.sin(this.view.elev) + 2.2) / tanH;
    const needH = (9.8 * spanFactor) / (tanH * aspect);
    const over = Math.max(needV, needH) * 1.04 * this.view.zoomMul;
    let dist = over;
    let el = this.view.elev;
    let st = 0.55;
    this.tgt.set(0, 0, 0);

    if (this.view.follow && this.view.zoomOn) {
      this.tgt.copy(this.view.follow.group.position);
      this.tgt.y = 0.52;
      dist = Math.min(over, 8.2 * Math.max(0.8, this.view.zoomMul));
      el = clamp(this.view.elev - 0.16, 0.55, 1.0);
      st = 0.42;
    } else if (this.view.focusHome !== null && this.view.zoomOn) {
      const hb = BASE_CELLS[this.view.focusHome];
      const hx = (hb[0][0] + hb[3][0]) / 2 - 7;
      const hz = (hb[0][1] + hb[3][1]) / 2 - 7;
      this.tgt.set(hx * 0.45, 0.2, hz * 0.45);
      dist = over * 0.82;
      st = 0.5;
    }

    this.cur.target.set(
      this.damp(this.cur.target.x, this.tgt.x, 'x', st, dt),
      this.damp(this.cur.target.y, this.tgt.y, 'y', st, dt),
      this.damp(this.cur.target.z, this.tgt.z, 'z', st, dt),
    );
    this.cur.dist = this.damp(this.cur.dist, dist, 'dist', st, dt);
    this.cur.elev = this.damp(this.cur.elev, el, 'elev', st, dt);
    this.cur.az = this.damp(this.cur.az, this.view.az, 'az', 0.16, dt);

    const ce = Math.cos(this.cur.elev);
    this.cam.position.set(
      this.cur.target.x + this.cur.dist * ce * Math.sin(this.cur.az),
      this.cur.target.y + this.cur.dist * Math.sin(this.cur.elev),
      this.cur.target.z + this.cur.dist * ce * Math.cos(this.cur.az),
    );
    this.cam.lookAt(this.cur.target);
  }

  private updateTokens(dt: number) {
    const k = 1 - Math.exp(-dt * 9);
    const kr = 1 - Math.exp(-dt * 5);
    this.tokens.forEach((tk) => {
      if (tk.moving) return;
      tk.group.position.lerp(tk.rest, k);
      tk.group.scale.setScalar(tk.group.scale.x + (tk.restScale - tk.group.scale.x) * k);
      tk.group.rotation.y = lerpAngle(tk.group.rotation.y, this.cur.az, kr);
      let y = 0.21;
      if (tk.selectable) y += Math.abs(Math.sin(this.time * 5 + tk.phase)) * 0.16;
      if (this.state.winner === tk.player) y += Math.abs(Math.sin(this.time * 6 + tk.phase)) * 0.35;
      tk.rig.position.y = y;
      tk.rig.scale.set(1, 1 + Math.sin(this.time * 2.2 + tk.phase) * 0.015, 1);
      tk.ring.visible = tk.selectable;
      if (tk.selectable) tk.ring.scale.setScalar(1 + Math.sin(this.time * 6) * 0.08);
    });

    this.boardBundle.glows.forEach((m, i) => {
      const on = this.state.started && !this.state.over && this.state.turn === i;
      m.material.opacity = on ? 0.2 + 0.1 * Math.sin(this.time * 3) : 0;
    });
  }

  private movable(pl: number, roll: number): Token[] {
    return this.tokens.filter((t) => {
      if (t.player !== pl) return false;
      if (t.p === -1) return roll === 6;
      return t.p + roll <= 56;
    });
  }

  private tokensAt(abs: number, exceptPl: number): Token[] {
    return this.tokens.filter(
      (t) =>
        t.player !== exceptPl &&
        this.state.playerModes[t.player] !== 'off' &&
        t.p >= 0 &&
        t.p <= 50 &&
        (START[t.player] + t.p) % 52 === abs,
    );
  }

  private threat(abs: number, pl: number): number {
    let n = 0;
    this.tokens.forEach((t) => {
      if (
        t.player === pl ||
        this.state.playerModes[t.player] === 'off' ||
        t.p < 0 ||
        t.p > 50
      ) {
        return;
      }
      const d = (abs - ((START[t.player] + t.p) % 52) + 52) % 52;
      if (d >= 1 && d <= 6) n++;
    });
    return n;
  }

  private evalMove(tk: Token, roll: number): number {
    const pl = tk.player;
    const np = tk.p === -1 ? 0 : tk.p + roll;
    let s = 0;
    if (np === 56) s += 100;
    if (tk.p >= 0 && tk.p <= 50) {
      const from = (START[pl] + tk.p) % 52;
      if (!SAFE.has(from) && this.threat(from, pl)) s += 25;
    }
    if (np <= 50) {
      const abs = (START[pl] + np) % 52;
      if (SAFE.has(abs)) {
        s += 15;
      } else {
        const v = this.tokensAt(abs, pl);
        if (v.length) s += 60 + v[0].p * 0.5;
        else s -= this.threat(abs, pl) * 12;
      }
    }
    if (tk.p === -1) s += 45;
    if (np >= 51) s += 20;
    return s + np * 0.4;
  }

  private aiPick(pl: number, roll: number, opts: Token[]): Token {
    let best = opts[0];
    let bs = -1e9;
    opts.forEach((tk) => {
      const s = this.evalMove(tk, roll) + Math.random() * 6;
      if (s > bs) {
        bs = s;
        best = tk;
      }
    });
    return best;
  }

  private isHuman(pl: number): boolean {
    return !this.state.auto && this.state.playerModes[pl] === 'human';
  }

  private hideDice(): Promise<void> {
    const { dice } = this.diceBundle;
    if (!dice.visible) return Promise.resolve();
    const s0 = dice.scale.x;
    return this.tween(
      0.25,
      (t) => {
        dice.scale.setScalar(s0 * (1 - t));
      },
      ez.out,
    ).then(() => {
      dice.visible = false;
    });
  }

  private waitForDiceTap(pl: number): Promise<void> {
    return new Promise((res, rej) => {
      this.view.focusHome = pl;
      this.pendingRollRej = rej;
      this.pendingRoll = () => {
        this.pendingRoll = null;
        this.pendingRollRej = null;
        this.emitHud();
        res();
      };
      const { dice } = this.diceBundle;
      dice.visible = true;
      dice.scale.setScalar(1);
      dice.position.set(0, 1.25, 0);
      this.callbacks.onDiceChange('•', false);
      this.callbacks.onMessage(`${NAMES[pl]}: Dice roll karne ke liye button dabao`, pl);
      this.audio.say(`${nameHi(pl)}, पासा फेंकने के लिए दबाओ`, `${nameEn(pl)}, tap to roll dice`);
      this.emitHud();
    });
  }

  private async rollDice(pl: number): Promise<number> {
    if (this.isHuman(pl) && (this.state.manualDice || this.state.hudHidden)) {
      await this.waitForDiceTap(pl);
    }

    this.view.focusHome = pl;
    this.callbacks.onMessage(`${NAMES[pl]} ka dice ghoom raha hai...`, pl);
    this.callbacks.onDiceChange('?', true);

    const val = 1 + Math.floor(Math.random() * 6);
    const n = NORMAL[val];
    const qa = new THREE.Quaternion().setFromUnitVectors(new V3(n[0], n[1], n[2]), new V3(0, 1, 0));
    const qy = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.random() * Math.PI * 2);
    const qt = qy.multiply(qa);

    const r1 = 0.6 + Math.random() * 0.8;
    const r2 = 0.6 + Math.random() * 0.8;
    const r3 = 0.6 + Math.random() * 0.8;
    const qs = new THREE.Quaternion();
    const eu = new THREE.Euler();
    const qo = new THREE.Quaternion();
    let lastTick = 0;

    const { dice } = this.diceBundle;
    dice.visible = true;
    dice.scale.setScalar(0.01);

    await this.tween(
      1.15,
      (_t, p) => {
        dice.scale.setScalar(Math.min(1, p * 8));
        const f = Math.pow(1 - p, 1.5) * 14;
        eu.set(r1 * f, r2 * f, r3 * f);
        qs.setFromEuler(eu);
        let w = clamp((p - 0.55) / 0.45, 0, 1);
        w = w * w * (3 - 2 * w);
        qo.copy(qs).slerp(qt, w);
        dice.quaternion.copy(qo);
        dice.position.y = 1.15 + 2.1 * Math.abs(Math.cos(p * Math.PI * 2.5)) * (1 - p);
        if (p - lastTick > 0.09 && p < 0.9) {
          lastTick = p;
          this.audio.playDiceTick(p);
        }
      },
      ez.lin,
    );

    dice.quaternion.copy(qt);
    dice.position.y = 1.15;
    this.callbacks.onDiceChange(String(val), false);
    this.audio.playDiceLand(val);
    this.callbacks.onMessage(`${NAMES[pl]} ko ${val} aaya`, pl);
    this.audio.say(`${nameHi(pl)} का पासा: ${HI_NUM[val]}`, `${nameEn(pl)} rolled ${val}`);
    await this.sleep(550);
    return val;
  }

  private pickToken(opts: Token[], pl: number, roll: number): Promise<Token> {
    return new Promise((res, rej) => {
      this.view.focusHome = null;
      opts.forEach((t) => {
        t.selectable = true;
      });
      if (this.state.showHighlights) {
        this.highlighter.lightCells(
          opts.map((t) => this.destOf(t, roll)),
          'preview',
          false,
        );
      }
      this.pending = {
        opts,
        rej,
        res: (tk: Token) => {
          opts.forEach((t) => {
            t.selectable = false;
          });
          this.pending = null;
          this.emitHud();
          res(tk);
        },
        pl,
        roll,
      };
      this.emitHud();
      this.callbacks.onMessage(`${NAMES[pl]}: Chamakti goti par tap karo (${roll} chalna hai)`, pl);
      this.audio.say(`${nameHi(pl)}, चमकती गोटी चुनो`, `${nameEn(pl)}, tap a glowing token`);
    });
  }

  private handleTap(e: PointerEvent) {
    if (this.state.over) return;
    const rc = this.canvas.getBoundingClientRect();
    this.ndc.set(
      ((e.clientX - rc.left) / rc.width) * 2 - 1,
      -((e.clientY - rc.top) / rc.height) * 2 + 1,
    );
    this.ray.setFromCamera(this.ndc, this.cam);

    if (this.pendingRoll) {
      const diceHits = this.ray.intersectObject(this.diceBundle.dice, true);
      if (diceHits.length) {
        this.triggerDiceRoll();
        return;
      }
    }

    if (!this.pending) return;
    const hits = this.ray.intersectObjects(
      this.pending.opts.map((t) => t.hit),
      false,
    );
    if (hits.length) {
      const tk = hits[0].object.userData.tk as Token | undefined;
      if (tk) this.pending.res(tk);
    }
  }

  private async hopTo(
    tk: Token,
    dest: THREE.Vector3,
    dur: number,
    h: number,
    stepIdx = 0,
    isSpawn = false,
  ) {
    const from = tk.group.position.clone();
    const yaw = Math.atan2(dest.x - from.x, dest.z - from.z);
    const yaw0 = tk.group.rotation.y;
    if (isSpawn) {
      this.audio.playTokenSpawn();
    } else {
      this.audio.playHop(stepIdx);
    }
    await this.tween(
      dur,
      (t) => {
        tk.group.position.set(
          from.x + (dest.x - from.x) * t,
          h * 4 * t * (1 - t),
          from.z + (dest.z - from.z) * t,
        );
        tk.group.rotation.y = lerpAngle(yaw0, yaw, Math.min(1, t * 3));
        const sq = Math.sin(t * Math.PI);
        tk.rig.scale.set(1 - 0.08 * sq, 1 + 0.14 * sq, 1 - 0.08 * sq);
      },
      ez.lin,
    );
    tk.rig.scale.set(1, 1, 1);
  }

  private async flyHome(v: Token) {
    this.view.follow = v;
    v.moving = true;
    v.group.scale.setScalar(1);
    const from = v.group.position.clone();
    v.p = -1;
    const dest = this.posOf(v);
    this.audio.playCapture();
    await this.tween(0.95, (t) => {
      v.group.position.set(
        from.x + (dest.x - from.x) * t,
        2.6 * 4 * t * (1 - t),
        from.z + (dest.z - from.z) * t,
      );
      v.rig.rotation.y = t * Math.PI * 4;
    });
    v.rig.rotation.set(0, 0, 0);
    v.moving = false;
  }

  private async moveToken(tk: Token, roll: number): Promise<{ captured: boolean; home: boolean }> {
    const pl = tk.player;
    const res = { captured: false, home: false };
    this.callbacks.onMessage(`${NAMES[pl]} ka ${tk.name} chala`, pl);
    this.view.follow = tk;
    tk.moving = true;
    tk.group.scale.setScalar(1);

    if (tk.p === -1) {
      tk.p = 0;
      await this.hopTo(tk, this.posOf(tk), 0.5, 0.6, 0, true);
    } else {
      const target = tk.p + roll;
      let stepIdx = 0;
      while (tk.p < target) {
        tk.p++;
        await this.hopTo(tk, this.posOf(tk), 0.3, 0.32, stepIdx, false);
        stepIdx++;
      }
    }

    tk.moving = false;
    this.highlighter.lightOff();

    if (tk.p <= 50) {
      const abs = (START[pl] + tk.p) % 52;
      if (SAFE.has(abs)) {
        this.audio.playSafeStar();
      } else {
        const victims = this.tokensAt(abs, pl);
        if (victims.length) {
          res.captured = true;
          this.callbacks.onMessage(
            `${NAMES[pl]} ne kaat diya! ${NAMES[victims[0].player]} ki goti wapas ghar`,
            pl,
          );
          this.audio.say(
            `${nameHi(pl)} ने ${nameHi(victims[0].player)} की गोटी काट दी`,
            `${nameEn(pl)} captured a ${nameEn(victims[0].player)} token`,
          );
          for (let i = 0; i < victims.length; i++) {
            await this.flyHome(victims[i]);
          }
          this.view.follow = tk;
        }
      }
    }

    if (tk.p === 56) {
      res.home = true;
      this.audio.playReachHome();
      this.callbacks.onMessage(`${NAMES[pl]} ki goti ghar pahunch gayi!`, pl);
      this.audio.say(`${nameHi(pl)} की गोटी घर पहुँच गई`, `${nameEn(pl)} token reached home`);
    }

    this.layout();
    this.emitHud();
    await this.sleep(450);
    this.view.follow = null;
    await this.sleep(350);
    return res;
  }

  private async takeTurn(pl: number) {
    let again = true;
    while (again && !this.state.over) {
      again = false;
      this.state.turn = pl;
      this.emitHud();
      const roll = await this.rollDice(pl);
      const opts = this.movable(pl, roll);

      if (!opts.length) {
        this.audio.playNoMove();
        this.callbacks.onMessage(`${NAMES[pl]} ki koi goti nahi chal sakti`, pl);
        this.audio.say(`${nameHi(pl)} की कोई गोटी नहीं चल सकती`, `${nameEn(pl)} has no move`);
        await this.sleep(1100);
        await this.hideDice();
        this.view.focusHome = null;
        again = roll === 6;
        continue;
      }

      let tk: Token;
      if (opts.length === 1) {
        tk = opts[0];
        await this.sleep(450);
      } else if (this.isHuman(pl)) {
        tk = await this.pickToken(opts, pl, roll);
      } else {
        await this.sleep(700);
        tk = this.aiPick(pl, roll, opts);
      }

      if (this.state.showHighlights) {
        this.highlighter.lightCells(this.trailOf(tk, roll), 'trail', true);
      }
      await this.hideDice();
      this.view.focusHome = null;

      const res = await this.moveToken(tk, roll);
      const homeCount = this.tokens.filter((t) => t.player === pl && t.p === 56).length;
      if (homeCount === 4) {
        await this.declareWin(pl);
        return;
      }

      if (roll === 6 || res.captured || res.home) {
        again = true;
        this.audio.playExtraTurn();
        this.callbacks.onMessage(`${NAMES[pl]} ko dobara chance`, pl);
        this.audio.say(`${nameHi(pl)} को दोबारा मौका`, `${nameEn(pl)} gets another turn`);
        await this.sleep(500);
      }
    }
  }

  private async declareWin(pl: number) {
    this.state.over = true;
    this.state.winner = pl;
    this.emitHud();
    this.audio.playWinFanfare();
    this.callbacks.onMessage(`${NAMES[pl]} jeet gaya!`, pl);
    this.audio.say(`${nameHi(pl)} जीत गया!`, `${nameEn(pl)} wins the game!`);
    await this.sleep(1400);
    const activePlayers = this.state.playerModes.map((m) => m !== 'off') as [
      boolean,
      boolean,
      boolean,
      boolean,
    ];
    this.confetti.trigger(pl);
    this.callbacks.onWin(pl, this.isHuman(pl), activePlayers);
  }

  private async runGame() {
    try {
      while (!this.state.over && !this.disposed) {
        if (this.state.playerModes[this.state.turn] !== 'off') {
          await this.takeTurn(this.state.turn);
        }
        if (this.state.over || this.disposed) break;
        this.state.turn = (this.state.turn + 1) % 4;
      }
    } catch (e) {
      if (e !== CANCEL) {
        console.error(e);
      }
    }
  }

  public newGame() {
    this.gen++;
    this.assignCharacters();
    this.highlighter.clear();
    this.confetti.clear();
    this.view.focusHome = null;
    if (this.pending) {
      const pr = this.pending.rej;
      this.pending = null;
      pr(CANCEL);
    }
    if (this.pendingRollRej) {
      const rr = this.pendingRollRej;
      this.pendingRoll = null;
      this.pendingRollRej = null;
      rr(CANCEL);
    }
    this.tokens.forEach((t) => {
      t.p = -1;
      t.moving = false;
      t.selectable = false;
      t.group.visible = this.state.playerModes[t.player] !== 'off';
      t.rig.rotation.set(0, 0, 0);
      t.rig.scale.set(1, 1, 1);
      t.group.rotation.y = 0;
    });
    const firstActive = this.state.playerModes.findIndex((m) => m !== 'off');
    this.state.over = false;
    this.state.winner = -1;
    this.state.turn = firstActive >= 0 ? firstActive : 0;
    this.diceBundle.dice.visible = false;
    this.diceBundle.dice.scale.setScalar(1);
    this.callbacks.onDiceChange('-', false);
    this.view.follow = null;
    this.layout(true);
    this.emitHud();
    this.callbacks.onMessage(`${NAMES[this.state.turn]} se khel shuru`, this.state.turn);
    void this.runGame();
  }

  public startGame(auto: boolean, playerModes?: [PlayerMode, PlayerMode, PlayerMode, PlayerMode]) {
    if (this.state.started) return;
    this.state.auto = auto;
    this.state.playerModes = playerModes
      ? ([...playerModes] as [PlayerMode, PlayerMode, PlayerMode, PlayerMode])
      : [auto ? 'ai' : 'human', 'ai', 'ai', 'ai'];
    this.audio.unlock();
    this.state.started = true;
    this.view.az = Math.PI / 4;
    this.view.elev = 0.74;
    this.emitHud();
    this.newGame();
  }

  public startMultiplayer(playerModes: [PlayerMode, PlayerMode, PlayerMode, PlayerMode]) {
    this.audio.unlock();
    this.state.auto = false;
    this.state.playerModes = [...playerModes] as [PlayerMode, PlayerMode, PlayerMode, PlayerMode];
    this.state.started = true;
    this.view.az = Math.PI / 4;
    this.view.elev = 0.74;
    this.emitHud();
    this.newGame();
  }

  public toggleAuto() {
    if (this.state.over) return;
    this.state.auto = !this.state.auto;
    this.emitHud();
    if (this.state.auto && this.pendingRoll) {
      this.pendingRoll();
    }
    if (this.state.auto && this.pending) {
      const p = this.pending;
      p.res(this.aiPick(p.pl, p.roll, p.opts));
    }
  }

  public toggleManualDice() {
    this.state.manualDice = !this.state.manualDice;
    if (!this.state.manualDice && !this.state.hudHidden && this.pendingRoll) {
      this.pendingRoll();
    } else {
      this.emitHud();
    }
  }

  public setHudHiddenMode(hidden: boolean) {
    this.state.hudHidden = hidden;
    if (!hidden && !this.state.manualDice && this.pendingRoll) {
      this.pendingRoll();
    } else {
      this.emitHud();
    }
  }

  public triggerDiceRoll() {
    this.audio.unlock();
    if (this.state.over) return;
    if (this.pendingRoll) {
      this.pendingRoll();
    }
  }

  public setSpeed(mul: number) {
    this.state.speedMul = clamp(mul, 0.75, 2.5);
    this.emitHud();
  }

  public toggleHighlights() {
    this.state.showHighlights = !this.state.showHighlights;
    if (!this.state.showHighlights) {
      this.highlighter.clear();
    }
    this.emitHud();
  }

  public toggleShadows() {
    if (this.isSoftwareGl) return;
    this.state.shadowsOn = !this.state.shadowsOn;
    this.renderer.shadowMap.enabled = this.state.shadowsOn;
    this.sunLight.castShadow = this.state.shadowsOn;
    this.renderer.shadowMap.needsUpdate = true;
    this.emitHud();
  }

  public setCameraControl(elev?: number, zoomMul?: number) {
    if (typeof elev === 'number') this.view.elev = clamp(elev, 0.6, 1.3);
    if (typeof zoomMul === 'number') this.view.zoomMul = clamp(zoomMul, 0.55, 1.25);
    this.emitHud();
  }

  public setCameraPreset(preset: 'default' | 'top' | 'low') {
    if (preset === 'top') {
      this.view.az = 0;
      this.view.elev = 1.3;
      this.view.zoomMul = 0.95;
    } else if (preset === 'low') {
      this.view.az = Math.PI / 4 + 0.16;
      this.view.elev = 0.58;
      this.view.zoomMul = 0.88;
    } else {
      this.view.az = Math.PI / 4;
      this.view.elev = 0.74;
      this.view.zoomMul = 1.0;
    }
    this.emitHud();
  }

  public toggleZoom() {
    if (this.state.over) return;
    this.view.zoomOn = !this.view.zoomOn;
    this.emitHud();
  }

  public toggleSound() {
    this.audio.unlock();
    this.audio.soundOn = !this.audio.soundOn;
    if (!this.audio.soundOn) {
      this.audio.stopSpeech();
    }
    this.emitHud();
  }

  public cycleVoice() {
    const next: VoiceLang =
      this.audio.voiceLang === 'off' ? 'hi' : this.audio.voiceLang === 'hi' ? 'en' : 'off';
    this.setVoiceLang(next);
  }

  public setVoiceLang(lang: VoiceLang) {
    this.audio.unlock();
    this.audio.setVoiceLang(lang);
    this.emitHud();
  }

  public setSfxPack(pack: SfxPack) {
    this.audio.unlock();
    this.audio.setSfxPack(pack);
    this.emitHud();
  }

  public setVolume(vol: number) {
    this.audio.unlock();
    this.audio.setVolume(vol);
    this.emitHud();
  }

  public playTestSfx() {
    this.audio.playTestPreview();
  }

  public resetView() {
    this.view.az = Math.PI / 4;
    this.view.elev = 0.74;
    this.view.zoomMul = 1;
    this.emitHud();
  }

  public selectTokenByIndex(idx: number) {
    if (!this.pending || this.state.over) return;
    const match = this.pending.opts.find((t) => t.idx === idx);
    if (match) this.pending.res(match);
  }

  private afterDraw(cb: () => void) {
    if (!this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(cb);
      return;
    }
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_FLUSH_COMMANDS_BIT, 0);
      if (sync) {
        gl.flush();
        const t0 = performance.now();
        const poll = () => {
          if (this.disposed) {
            gl.deleteSync(sync);
            return;
          }
          const s = gl.clientWaitSync(sync, 0, 0);
          if (s === gl.TIMEOUT_EXPIRED && performance.now() - t0 < 80) {
            this.timeoutId = window.setTimeout(poll, 4);
            return;
          }
          gl.deleteSync(sync);
          this.rafId = requestAnimationFrame(cb);
        };
        this.timeoutId = window.setTimeout(poll, 8);
        return;
      }
    } catch {
      // Fallback to rAF below
    }
    this.rafId = requestAnimationFrame(cb);
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    this.afterDraw(this.tick);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    if (this.lastTime === null) this.lastTime = now;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.time += dt;

    this.runAnims(dt * this.state.speedMul);
    this.updateTokens(dt);
    this.highlighter.update(dt, this.time);
    this.confetti.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.cam);

    this.scheduleNextFrame();
  };

  public dispose() {
    this.disposed = true;
    this.gen++;
    if (this.pending) {
      const pr = this.pending.rej;
      this.pending = null;
      pr(CANCEL);
    }
    if (this.pendingRollRej) {
      const rr = this.pendingRollRej;
      this.pendingRoll = null;
      this.pendingRollRej = null;
      rr(CANCEL);
    }
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timeoutId !== null) clearTimeout(this.timeoutId);

    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.resize);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerCancel);
    this.canvas.removeEventListener('wheel', this.onWheel);

    this.audio.dispose();
    this.boardBundle.dispose();
    this.diceBundle.dispose();
    this.highlighter.dispose();
    this.confetti.dispose();
    this.tokenBaseGeos.forEach((g) => g.dispose());
    this.tokenBaseMats.forEach((m) => m.dispose());
    this.mf.disposeAll();
    this.envTex.dispose();
    this.renderer.dispose();

    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }
}
