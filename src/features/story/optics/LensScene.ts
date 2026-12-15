/**
 * LensScene — WebGL adapter for chapters 01–03 (docs/01-STORYBOARD.md).
 * Mechanisms studied (not copied): exploded optical groups (REF-014/017), light through the
 * axis (REF-015/016), dolly into the aperture + circular portal (REF-015), studio reflections
 * on black glass (Kron/REF-006 mood). Geometry, materials, shaders and timing are original.
 * Contract: SceneAdapter-like — setState(), render(), resize(), project(), dispose().
 */
import * as THREE from 'three';
import { ELEMENTS, IRIS_EXPLODED_Z, IRIS_Z, barrelGeometry, engravingTexture, explodedZ, irisGeometry, knurledRing, lensGeometry } from './lensModel.ts';
import type { OpticalState } from './timeline.ts';
import { lerp } from '../../../shared/motion/motion.ts';
import { noteRenderer } from '../../../shared/ui/gpuTier.ts';

const BEAM_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
// Soft volumetric-looking shaft: view-dependent edge falloff × travelling head × slow flow noise.
const BEAM_FRAG = /* glsl */ `
uniform float uHead; uniform float uGain; uniform float uTime; uniform vec3 uColor; uniform float uSoft;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
float hash(float n){ return fract(sin(n)*43758.5453); }
float noise(float x){ float i=floor(x); float f=fract(x); return mix(hash(i),hash(i+1.0),f*f*(3.0-2.0*f)); }
void main(){
  float facing = pow(abs(dot(normalize(vN), normalize(vV))), uSoft);
  float along = vUv.y;                       // 0 at the front of the lens → 1 at the sensor
  float head = smoothstep(uHead, uHead - 0.06, along) ;          // shaft exists behind the head
  float tail = smoothstep(0.0, 0.05, along);
  float flow = 0.75 + 0.25 * noise(along * 18.0 - uTime * 1.6);
  float a = facing * head * tail * flow * uGain;
  gl_FragColor = vec4(uColor * a, a);
}`;

export interface Projected { x: number; y: number; r: number; visible: boolean }

export class LensScene {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.05, 80);
  private rig = new THREE.Group();
  private elements: { mesh: THREE.Mesh; z: number; ez: number; r: number; flare: THREE.Sprite }[] = [];
  private readonly probe = new THREE.Vector3();
  private barrel = new THREE.Group();
  private barrelMats: THREE.MeshStandardMaterial[] = [];
  private iris = new THREE.Group();
  private irisPlate: THREE.Mesh;
  private irisSeams: THREE.LineSegments;
  private irisOpen = -1;
  private beam: THREE.Mesh;
  private halo: THREE.Mesh;
  private beamLight = new THREE.PointLight(0xffb46b, 0, 6, 1.6);
  private disposables: { dispose(): void }[] = [];
  private state: OpticalState | null = null;
  private pointer = new THREE.Vector2();
  private pointerSmoothed = new THREE.Vector2();
  private time = 0;
  private width = 1;
  private height = 1;

  constructor(canvas: HTMLCanvasElement, { maxDpr = 1.75 } = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    noteRenderer(this.renderer.getContext());
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene.background = new THREE.Color('#070708');
    this.buildEnvironment();
    this.scene.add(this.rig);

    // ---- glass ------------------------------------------------------------------------------
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.35, ior: 1.62,
      attenuationColor: new THREE.Color('#dfe9e4'), attenuationDistance: 2.2,
      clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1,
      // multi-layer AR coating reads as thin-film interference (purple/green/amber glints)
      iridescence: 0.55, iridescenceIOR: 1.38, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520,
      envMapIntensity: 1.35, transparent: false,
    });
    this.disposables.push(glass);
    const flareTex = this.flareTexture();
    for (const e of ELEMENTS) {
      const geo = lensGeometry(e);
      const mesh = new THREE.Mesh(geo, glass);
      mesh.position.z = e.z;
      mesh.renderOrder = 2;
      const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, color: 0xffc58a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      flare.scale.setScalar(e.radius * 1.5);
      mesh.add(flare);
      this.rig.add(mesh);
      this.elements.push({ mesh, z: e.z, ez: explodedZ(e.z), r: e.radius, flare });
      this.disposables.push(geo, flare.material);
    }

    // ---- barrel -----------------------------------------------------------------------------
    const satin = new THREE.MeshStandardMaterial({ color: '#141416', metalness: 0.55, roughness: 0.42, side: THREE.DoubleSide, transparent: true });
    const rubber = new THREE.MeshStandardMaterial({ color: '#0c0c0d', metalness: 0.1, roughness: 0.78, side: THREE.DoubleSide, transparent: true });
    const chrome = new THREE.MeshStandardMaterial({ color: '#b9b7b2', metalness: 1, roughness: 0.22, side: THREE.DoubleSide, transparent: true });
    const ruby = new THREE.MeshStandardMaterial({ color: '#b61f2c', metalness: 0.4, roughness: 0.35, emissive: '#3a0508', side: THREE.DoubleSide, transparent: true });
    this.barrelMats.push(satin, rubber, chrome, ruby);
    const shell = barrelGeometry([
      [1.08, 0.12], [1.24, 0.1], [1.3, 0.02], [1.3, -0.36], [1.27, -0.4], [1.27, -1.18], [1.3, -1.22], [1.3, -1.78],
      [1.22, -1.82], [1.22, -2.2], [1.1, -2.24], [1.06, -2.24], [1.0, -2.2], [0.98, 0.0], [1.04, 0.1],
    ]);
    const knurl = knurledRing(1.31, 0.022, 0.74);
    knurl.translate(0, 0, -0.79);
    const mount = barrelGeometry([[1.1, -2.24], [1.12, -2.3], [1.12, -2.42], [0.96, -2.44], [0.92, -2.3], [0.95, -2.24]]);
    const ringGeo = new THREE.TorusGeometry(1.295, 0.012, 8, 160);
    ringGeo.translate(0, 0, -1.25);
    const nameRingGeo = new THREE.RingGeometry(1.04, 1.24, 160, 1);
    nameRingGeo.translate(0, 0, 0.105);
    const engraving = engravingTexture(1.24, 1.15, '● PHOTOGRAPHER SET · LAB OPTIC 01 · 1:1.4  f=35mm · Ø58 · SET77 LABS · ');
    const nameMat = new THREE.MeshStandardMaterial({ map: engraving, metalness: 0.3, roughness: 0.5, transparent: true });
    this.barrelMats.push(nameMat);
    this.barrel.add(new THREE.Mesh(shell, satin), new THREE.Mesh(knurl, rubber), new THREE.Mesh(mount, chrome), new THREE.Mesh(ringGeo, ruby), new THREE.Mesh(nameRingGeo, nameMat));
    this.rig.add(this.barrel);
    this.disposables.push(shell, knurl, mount, ringGeo, nameRingGeo, engraving, satin, rubber, chrome, ruby, nameMat, flareTex);

    // ---- iris -------------------------------------------------------------------------------
    const ig = irisGeometry(0.86, 0.9);
    const bladeMat = new THREE.MeshStandardMaterial({ color: '#2b2b30', metalness: 0.92, roughness: 0.32, side: THREE.DoubleSide });
    const seamMat = new THREE.LineBasicMaterial({ color: '#6b6b72' });
    this.irisPlate = new THREE.Mesh(ig.plate, bladeMat);
    this.irisSeams = new THREE.LineSegments(ig.seams, seamMat);
    this.iris.add(this.irisPlate, this.irisSeams);
    this.iris.position.z = IRIS_Z;
    this.rig.add(this.iris);
    this.disposables.push(bladeMat, seamMat);

    // ---- light beam ---------------------------------------------------------------------------
    const mkBeam = (radius: number, soft: number, color: string) => {
      const g = new THREE.CylinderGeometry(radius, radius, 9.5, 48, 1, true);
      g.rotateX(-Math.PI / 2); // uv.y 0 at +Z (front) → 1 at -Z
      g.translate(0, 0, IRIS_EXPLODED_Z + 0.2);
      const m = new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uHead: { value: 0 }, uGain: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uSoft: { value: soft } },
      });
      this.disposables.push(g, m);
      const mesh = new THREE.Mesh(g, m);
      mesh.renderOrder = 3;
      return mesh;
    };
    this.beam = mkBeam(0.06, 2.2, '#fff1dc');
    this.halo = mkBeam(0.42, 3.0, '#ff9a4a');
    this.rig.add(this.beam, this.halo, this.beamLight);

    // key / rim lights complement the environment
    const key = new THREE.DirectionalLight(0xffffff, 0.6);
    key.position.set(-3, 4, 6);
    const rim = new THREE.DirectionalLight(0xff3344, 0.9);
    rim.position.set(5, -1, -3);
    this.scene.add(key, rim);

    this.irisOpen = 0.9;
    this.disposables.push(ig.plate, ig.seams);
  }

  /** Studio cyclorama baked to PMREM: softboxes + one ruby strip (signature reflection). */
  private buildEnvironment() {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#020203');
    const box = new THREE.BoxGeometry(1, 1, 1);
    const add = (color: string, intensity: number, pos: [number, number, number], scale: [number, number, number]) => {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
      const mesh = new THREE.Mesh(box, m);
      mesh.position.set(...pos);
      mesh.scale.set(...scale);
      env.add(mesh);
      return m;
    };
    const mats = [
      add('#ffffff', 6, [-6, 5, 5], [4, 0.35, 1.6]), // top-left strip softbox
      add('#ffffff', 3, [6, 1, 6], [0.3, 6, 1.4]), // right vertical strip
      add('#ffffff', 1.4, [1.5, 3, 9], [1.2, 1.2, 0.2]), // small frontal kicker → crisp specular dot
      add('#b61f2c', 7, [-7, -2, -2], [0.5, 6, 5]), // ruby strip behind-left
      add('#ffd2a0', 1.2, [0, -6, 4], [10, 0.4, 6]), // warm floor bounce
    ];
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const rt = pmrem.fromScene(env, 0.02);
    this.scene.environment = rt.texture;
    pmrem.dispose();
    box.dispose();
    mats.forEach((m) => m.dispose());
    this.disposables.push(rt);
  }

  private flareTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,240,220,1)');
    grad.addColorStop(0.08, 'rgba(255,200,140,0.55)');
    grad.addColorStop(0.35, 'rgba(255,140,60,0.10)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  setPointer(nx: number, ny: number) {
    this.pointer.set(THREE.MathUtils.clamp(nx, -1, 1), THREE.MathUtils.clamp(ny, -1, 1));
  }

  setState(s: OpticalState) {
    this.state = s;
  }

  /** Advance pointer smoothing + shader time. Returns true while still settling. */
  tick(dt: number): boolean {
    this.time += dt / 1000;
    const k = 1 - Math.exp(-dt / 220);
    this.pointerSmoothed.lerp(this.pointer, k);
    return this.pointerSmoothed.distanceToSquared(this.pointer) > 1e-6 || (this.state?.beamGain ?? 0) > 0;
  }

  private apply(s: OpticalState) {
    for (const el of this.elements) {
      el.mesh.position.z = lerp(el.z, el.ez, s.explode);
      // glint when the beam head crosses an element
      const along = (IRIS_EXPLODED_Z + 0.2 + 4.75 - el.mesh.position.z) / 9.5;
      const hit = Math.max(0, 1 - Math.abs(s.beam - along) * 9) * s.beamGain;
      (el.flare.material as THREE.SpriteMaterial).opacity = hit * 0.9;
    }
    this.iris.position.z = lerp(IRIS_Z, IRIS_EXPLODED_Z, s.explode);
    if (Math.abs(s.iris - this.irisOpen) > 0.004) {
      const g = irisGeometry(0.86, s.iris);
      this.irisPlate.geometry.dispose();
      this.irisSeams.geometry.dispose();
      this.irisPlate.geometry = g.plate;
      this.irisSeams.geometry = g.seams;
      this.irisOpen = s.iris;
    }
    this.barrel.position.z = lerp(0, -1.6, s.explode);
    for (const m of this.barrelMats) {
      m.opacity = s.barrel;
      m.depthWrite = s.barrel > 0.95;
    }
    this.barrel.visible = s.barrel > 0.02;
    for (const b of [this.beam, this.halo]) {
      const u = (b.material as THREE.ShaderMaterial).uniforms;
      u.uHead!.value = s.beam * 1.08;
      u.uGain!.value = s.beamGain * (b === this.beam ? 1.4 : 0.35) * Math.max(s.explode, 0.25);
      u.uTime!.value = this.time;
      b.visible = s.beamGain > 0.001;
    }
    this.beamLight.intensity = s.beamGain * 6;
    this.beamLight.position.set(0, 0, lerp(IRIS_EXPLODED_Z + 4.6, IRIS_EXPLODED_Z - 4.6, s.beam));

    // camera orbit — distance corrected so the lens keeps its width on portrait screens
    const aspect = this.width / this.height;
    // portrait: keep the lens (and the exploded side view) inside the narrow frame
    const fit = aspect < 1 ? Math.min(2.6, 0.95 / aspect) : Math.max(1, 1.35 - aspect * 0.2);
    const az = s.azimuth + this.pointerSmoothed.x * 0.06 * s.heroCopy;
    const el = s.elevation + this.pointerSmoothed.y * 0.04 * s.heroCopy;
    const target = new THREE.Vector3(0, 0, lerp(-1.1, IRIS_EXPLODED_Z, s.explode) * (1 - s.portal) + lerp(0, -1.1, s.portal));
    let d = s.distance * fit;
    // framing: push the lens beside the copy (desktop: right; portrait: above hero copy, below light copy)
    if (aspect >= 1) {
      let ox = -0.19 * s.heroCopy * this.width;
      if (s.lightCopy > 0.001) {
        // ch.02 — fit the exploded lens into the band right of the copy column (copy ends ≈ .42 W),
        // measured from the real projection so every landscape viewport is framed the same way.
        const fitted = this.fitBand(d, az, el, target, 0.5, 0.95);
        d = lerp(d, fitted.d, s.lightCopy);
        ox += fitted.ox * s.lightCopy;
      }
      this.camera.setViewOffset(this.width, this.height, ox, -0.06 * s.lightCopy * this.height, this.width, this.height);
    } else {
      let ox = 0;
      if (s.lightCopy > 0.001) {
        // portrait ch.02: the exploded side view must fit the narrow frame edge to edge (no clipped front element)
        const fitted = this.fitBand(d, az, el, target, 0.05, 0.95);
        d = lerp(d, fitted.d, s.lightCopy);
        ox = fitted.ox * s.lightCopy;
      }
      this.camera.setViewOffset(this.width, this.height, ox, (0.17 * s.heroCopy - 0.16 * s.lightCopy) * this.height, this.width, this.height);
    }
    this.placeCamera(d, az, el, target);
  }

  private placeCamera(d: number, az: number, el: number, target: THREE.Vector3) {
    this.camera.position.set(target.x + Math.sin(az) * Math.cos(el) * d, target.y + Math.sin(el) * d, target.z + Math.cos(az) * Math.cos(el) * d);
    this.camera.lookAt(target);
    this.camera.updateMatrixWorld();
  }

  /** Horizontal extent (px, no view offset) of the outer glass rims at camera distance d. */
  private spanAt(d: number, az: number, el: number, target: THREE.Vector3): [number, number] {
    this.camera.clearViewOffset();
    this.placeCamera(d, az, el, target);
    this.scene.updateMatrixWorld();
    let min = Infinity, max = -Infinity;
    for (const e of [this.elements[0]!, this.elements[this.elements.length - 1]!]) {
      for (const [x, y] of [[e.r, 0], [-e.r, 0], [0, e.r], [0, -e.r]] as const) {
        const v = this.probe.set(x, y, 0).applyMatrix4(e.mesh.matrixWorld).project(this.camera);
        const px = (v.x * 0.5 + 0.5) * this.width;
        min = Math.min(min, px);
        max = Math.max(max, px);
      }
    }
    return [min, max];
  }

  /** Camera distance + horizontal view offset that place the lens inside [x0, x1] (fractions of width). */
  private fitBand(d: number, az: number, el: number, target: THREE.Vector3, x0: number, x1: number) {
    const band = (x1 - x0) * this.width;
    let dist = d;
    for (let i = 0; i < 2; i++) {
      const [a, b] = this.spanAt(dist, az, el, target);
      if (b - a <= band) break;
      dist *= (b - a) / band;
    }
    const [a, b] = this.spanAt(dist, az, el, target);
    return { d: dist, ox: (a + b) / 2 - ((x0 + x1) / 2) * this.width };
  }

  render() {
    if (!this.state) return;
    this.apply(this.state);
    this.renderer.render(this.scene, this.camera);
  }

  resize(w: number, h: number) {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  /** Screen-space centre + radius (CSS px) of the clear aperture — pivot of the portal mask. */
  projectAperture(): Projected {
    const z = this.elements[0]!.mesh.position.z + 0.1;
    const c = new THREE.Vector3(0, 0, z).project(this.camera);
    const e = new THREE.Vector3(0.86, 0, z).project(this.camera);
    const x = (c.x * 0.5 + 0.5) * this.width, y = (-c.y * 0.5 + 0.5) * this.height;
    const ex = (e.x * 0.5 + 0.5) * this.width, ey = (-e.y * 0.5 + 0.5) * this.height;
    return { x, y, r: Math.hypot(ex - x, ey - y), visible: c.z < 1 };
  }

  /** Screen position of a lens group (for DOM callouts with leader lines). */
  projectGroup(which: 'front' | 'iris' | 'rear'): Projected {
    const z = which === 'front' ? this.elements[0]!.mesh.position.z : which === 'iris' ? this.iris.position.z : this.elements[this.elements.length - 1]!.mesh.position.z;
    const r = which === 'iris' ? 0.86 : which === 'front' ? 1 : 0.6;
    const c = new THREE.Vector3(0, r, z).project(this.camera);
    return { x: (c.x * 0.5 + 0.5) * this.width, y: (-c.y * 0.5 + 0.5) * this.height, r: 0, visible: c.z < 1 };
  }

  dispose() {
    this.irisPlate.geometry.dispose();
    this.irisSeams.geometry.dispose();
    for (const d of this.disposables) d.dispose();
    this.scene.environment = null;
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

let webglCached: boolean | null = null;
/** Probes once per page and gives the probe context back: on a software rasteriser every extra live context
 *  is a frame-stall risk (R-KIN-2), and later chapters ask the same question. */
export function webglAvailable(): boolean {
  if (webglCached !== null) return webglCached;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    webglCached = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCached = false;
  }
  return webglCached;
}
