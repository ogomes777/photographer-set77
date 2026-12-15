const fsFilm=GRADE=>`#version 300 es
precision highp float;
in vec2 uv; out vec4 frag;
uniform sampler2D uSrc;
uniform vec4 uFilm;    // ev, temp, contrast delta, sat
uniform vec3 uGrain;   // amount, cell px, seed
uniform float uChroma; // how much of the grain is colour; 0 on a monochrome stock
${GRADE}
vec3 toLin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 toEnc(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
void main(){
  vec3 g = toEnc(filmGrade(toLin(texture(uSrc, uv).rgb), uFilm.x, uFilm.y, 1.0 + uFilm.z, uFilm.w));
  g = filmGrain(clamp(g, 0.0, 1.0), gl_FragCoord.xy / max(uGrain.y, 0.5), uGrain.x, uChroma, uGrain.z);
  frag = vec4(clamp(g, 0.0, 1.0), 1.0);
}`;const fsSharp=`#version 300 es
precision highp float;
in vec2 uv; out vec4 frag;
uniform sampler2D uSrc;
uniform vec2 uPx;      // one texel
uniform float uAmt;    // 0 = the crop as it was
void main(){
  vec3 c = texture(uSrc, uv).rgb;
  vec3 n = texture(uSrc, uv + vec2(0.0, uPx.y)).rgb, s = texture(uSrc, uv - vec2(0.0, uPx.y)).rgb;
  vec3 e = texture(uSrc, uv + vec2(uPx.x, 0.0)).rgb, w = texture(uSrc, uv - vec2(uPx.x, 0.0)).rgb;
  vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w)));
  frag = vec4(clamp(c + uAmt * (c - 0.25 * (n + s + e + w)), lo, hi), 1.0);
}`;export{fsFilm,fsSharp};
