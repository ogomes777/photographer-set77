/**
 * C7 · A parede — three.js (lazy chunk). One InstancedMesh of tiles; every pose is computed in the vertex
 * shader from four uniforms (assemble, scene, breakup, aspect), so a scroll frame costs one draw call and no
 * per-instance CPU work. Texture: a 2×2 atlas of the procedural lab plates (scenes.ts) — own assets only.
 *
 * Geometry of the panorama: concave cylinder around the camera, x = R·sin θ, z = −R·cos θ, tile facing the
 * axis (rotY(−θ)). Scene change = per-tile flip swept left→right; breakup = tiles fly toward the viewer.
 */
import * as THREE from 'three';
import type { WallState } from './wallTimeline.ts';

const vertex = /* glsl */ `
attribute vec2 aCell;
attribute float aSeed;
attribute vec3 aRand;
uniform float uCols, uRows, uAssemble, uScene, uBreak, uArc, uRadius, uHeight;
varying vec2 vUv;
varying float vAlpha;
varying float vShow;
varying float vShade;
float range(float x, float a, float b) { return clamp((x - a) / (b - a), 0.0, 1.0); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
void main() {
  float u = (aCell.x + 0.5) / uCols;
  float v = (aCell.y + 0.5) / uRows;
  float theta = (u - 0.5) * uArc;
  float tw = uArc * uRadius / uCols, th = uHeight / uRows;
  vec3 local = vec3(position.x * tw * 0.965, position.y * th * 0.965, 0.0);

  float a = smoothstep(0.0, 1.0, range(uAssemble, aSeed * 0.6, aSeed * 0.6 + 0.4));
  float base = floor(uScene);
  float f = range(uScene - base, u * 0.55, u * 0.55 + 0.45);
  float flip = f < 0.5 ? 3.14159265 * f : 3.14159265 * (f - 1.0);
  vShow = f < 0.5 ? base : base + 1.0;
  float b = smoothstep(0.0, 1.0, range(uBreak, aSeed * 0.45, aSeed * 0.45 + 0.55));

  mat3 scatter = rotY((aRand.x) * 1.6 * (1.0 - a) + aRand.y * 2.0 * b) * rotX(aRand.y * 1.2 * (1.0 - a) + aRand.z * 1.5 * b);
  vec3 p = vec3(uRadius * sin(theta), (v - 0.5) * uHeight, -uRadius * cos(theta));
  vec3 world = p + rotY(-theta) * (scatter * (rotY(flip) * local));
  world += (1.0 - a) * vec3(aRand.x * 9.0, aRand.y * 6.0, -6.0 - abs(aRand.z) * 18.0);
  world += b * vec3(aRand.x * 6.0, aRand.y * 4.0 + 1.5 * b, 9.0 + aRand.z * 6.0);

  vUv = vec2((aCell.x + uv.x) / uCols, (aCell.y + uv.y) / uRows);
  vAlpha = mix(0.4, 1.0, a) * (1.0 - b);
  vShade = 0.82 + 0.18 * cos(flip) - 0.25 * (1.0 - a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}`;

const fragment = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying float vAlpha;
varying float vShow;
varying float vShade;
void main() {
  float s = mod(vShow, 4.0);
  vec2 origin = vec2(mod(s, 2.0) * 0.5, s < 2.0 ? 0.5 : 0.0);
  vec3 c = texture2D(uAtlas, origin + clamp(vUv, 0.002, 0.998) * 0.5).rgb;
  gl_FragColor = vec4(c * vShade, vAlpha);
  #include <colorspace_fragment>
}`;

export class WallScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);
  private mesh: THREE.InstancedMesh;
  private material: THREE.ShaderMaterial;
  private texture: THREE.CanvasTexture;
  private readonly arc = 1.25;
  private readonly radius = 10;
  private readonly height: number;

  constructor(canvas: HTMLCanvasElement, plates: HTMLCanvasElement[], cols: number, rows: number) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.height = (this.arc * this.radius) / 1.6; // plates are 16:10

    const atlas = document.createElement('canvas');
    atlas.width = 2048; atlas.height = 1280;
    const g = atlas.getContext('2d')!;
    plates.slice(0, 4).forEach((pl, i) => g.drawImage(pl, (i % 2) * 1024, Math.floor(i / 2) * 640, 1024, 640));
    this.texture = new THREE.CanvasTexture(atlas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;

    const count = cols * rows;
    const geo = new THREE.PlaneGeometry(1, 1);
    const cell = new Float32Array(count * 2), seed = new Float32Array(count), rand = new Float32Array(count * 3);
    let s = 9;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      cell[i * 2] = i % cols; cell[i * 2 + 1] = Math.floor(i / cols);
      seed[i] = rnd();
      rand[i * 3] = rnd() * 2 - 1; rand[i * 3 + 1] = rnd() * 2 - 1; rand[i * 3 + 2] = rnd() * 2 - 1;
    }
    geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2));
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
    geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 3));
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {
        uAtlas: { value: this.texture }, uCols: { value: cols }, uRows: { value: rows },
        uAssemble: { value: 0 }, uScene: { value: 0 }, uBreak: { value: 0 },
        uArc: { value: this.arc }, uRadius: { value: this.radius }, uHeight: { value: this.height },
      },
    });
    this.mesh = new THREE.InstancedMesh(geo, this.material, count);
    // positions live in the shader: identity matrices, and no CPU frustum test against the unit plane
    for (let i = 0; i < count; i++) this.mesh.setMatrixAt(i, new THREE.Matrix4());
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  resize(w: number, h: number): void {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    // fit the chord of the panorama on narrow screens by stepping the camera back along the axis
    const halfChord = this.radius * Math.sin(this.arc / 2);
    const edgeZ = this.radius * Math.cos(this.arc / 2);
    const tanH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect;
    this.camera.position.set(0, 0, Math.max(0, (halfChord / tanH) * 1.1 - edgeZ));
    this.camera.updateProjectionMatrix();
  }

  render(s: WallState): void {
    const u = this.material.uniforms;
    u.uAssemble!.value = s.assemble;
    u.uScene!.value = s.scene;
    u.uBreak!.value = s.breakup;
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
