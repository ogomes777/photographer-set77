/**
 * Lazy three.js scene for "A câmera": Poly Haven "Camera 01" (CC0, public/models/CAMERA-01-LICENSE.txt),
 * lit by a procedural room environment (no HDR download) plus a warm key light.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CameraState } from './cameraTimeline.ts';

export class CameraScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  private pivot = new THREE.Group();
  private env: THREE.Texture;
  private pointer = new THREE.Vector2();
  private size = new THREE.Vector2();

  private constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.env;
    this.scene.environmentIntensity = 0.55;
    const key = new THREE.DirectionalLight(0xffd2a8, 2.4);
    key.position.set(-2, 3, 2.5);
    const rim = new THREE.DirectionalLight(0xb61f2c, 1.6);
    rim.position.set(2.5, 0.5, -2);
    this.scene.add(key, rim, this.pivot);
  }

  static async load(canvas: HTMLCanvasElement, url: string, onProgress?: (f: number) => void): Promise<CameraScene> {
    const s = new CameraScene(canvas);
    const gltf = await new GLTFLoader().loadAsync(url, (e) => { if (e.total) onProgress?.(e.loaded / e.total); });
    const model = gltf.scene;
    // centre the body on the pivot and scale to ~1.5 units wide; lens axis is +Z
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
    const k = 1.5 / Math.max(size.x, 1e-6);
    model.scale.setScalar(k);
    model.position.copy(centre).multiplyScalar(-k);
    s.pivot.add(model);
    return s;
  }

  resize(w: number, h: number): void {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    // landscape: fixed 30° vertical; portrait: hold a 40° horizontal field so the whole body fits the width
    const a = this.camera.aspect;
    this.camera.fov = a >= 1 ? 30 : Math.max(30, (2 * Math.atan(Math.tan((20 * Math.PI) / 180) / a) * 180) / Math.PI);
    this.camera.updateProjectionMatrix();
  }

  setPointer(x: number, y: number): void { this.pointer.set(x, y); }

  render(s: CameraState): void {
    this.pivot.rotation.set(s.rotX + this.pointer.y * 0.06, s.rotY + this.pointer.x * 0.1, 0);
    this.pivot.position.set(0, 0, s.modelZ);
    this.camera.position.set(0, s.camY, s.camZ);
    this.camera.lookAt(0, 0, s.modelZ);
    // make room for the detail rows without moving the model: shift the frame (right column on landscape,
    // bottom block on portrait), then give the centre back before the dive
    const { width: w, height: h } = this.renderer.getSize(this.size);
    if (s.side > 0.001 && w > 0 && h > 0) {
      const landscape = w >= h;
      this.camera.setViewOffset(w, h, landscape ? w * 0.19 * s.side : 0, landscape ? 0 : h * 0.13 * s.side, w, h);
    } else this.camera.clearViewOffset();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.pivot.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const mat of ([] as THREE.Material[]).concat(m.material)) {
        for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
        mat.dispose();
      }
    });
    this.env.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
