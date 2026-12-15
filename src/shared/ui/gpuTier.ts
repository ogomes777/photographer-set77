/**
 * Render tier (pattern from SimFly v28: capability detection + URL override, docs/audit/kinoria/audit.md).
 * A software rasteriser (SwiftShader, llvmpipe, Microsoft Basic Render) gets the "lite" tier: chapters with
 * a second WebGL scene show their static version, because compiling another context there freezes frames
 * for seconds (measured: docs/audit/kinoria/performance.md, R-KIN-2). `?quality=high|lite` overrides.
 */
let cached: boolean | null = null;
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function rendererName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
}

/** Called by the first scene that owns a context (LensScene), so detection never opens a probe context:
 *  on a software rasteriser a new context after heavy frames is itself what stalls. */
export function noteRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): void {
  // a lost context answers null: an empty name proves nothing and must not cache "hardware"
  try { const name = rendererName(gl); if (name) cached = SOFTWARE.test(name); } catch { /* keep previous */ }
}

export function softwareRenderer(): boolean {
  if (cached !== null) return cached;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    if (gl) {
      const name = rendererName(gl);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (name) cached = SOFTWARE.test(name);
    }
  } catch { /* no WebGL: callers check webglAvailable() separately */ }
  // Undetermined (no probe context, or a renderer that will not say its name): stay lite. Not cached, so a
  // later scene that does own a context can still prove hardware through noteRenderer().
  return cached ?? true;
}

export function qualityOverride(): 'high' | 'lite' | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get('quality');
  return q === 'high' || q === 'lite' ? q : null;
}

export function liteTier(): boolean {
  const q = qualityOverride();
  return q ? q === 'lite' : softwareRenderer();
}
