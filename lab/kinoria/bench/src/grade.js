const GRADE_GLSL=`
// Warm the light without brightening it.  Raising red and dropping blue by the
// same amount is not neutral — the eye weights green 0.71 and blue 0.07 — so
// the gain is divided by what it did to white's luminance.  Without this,
// warming is also an exposure change.
vec3 grade_temp(vec3 c, float t) {
  vec3 g = vec3(1.0 + t * 0.34, 1.0 - abs(t) * 0.04, 1.0 - t * 0.30);
  float k = dot(g, vec3(0.2126, 0.7152, 0.0722));
  return c * (g / max(k, 0.001));
}

vec3 filmGrade(vec3 col, float ev, float temp, float contrast, float sat) {
  vec3 g = col * exp2(ev);
  g = grade_temp(g, temp);
  // Pivoted on middle grey rather than on black: pivot on zero and a contrast
  // change is an exposure change wearing a different name.
  g = (g - 0.18) * contrast + 0.18;
  float lum = dot(g, vec3(0.2126, 0.7152, 0.0722));
  g = mix(vec3(lum), g, sat);
  return max(g, 0.0);
}

// Silver, not colour.  Three fully independent channel noises are three
// coloured noises, and at a fast stock's amplitude that is rainbow confetti —
// a noisy sensor, not film.  Real grain is one silver clump seen through three
// layers, so the layers agree far more than they differ.
float hash21(vec2 p) {
  p = fract(p * vec2(233.34, 851.73));
  p += dot(p, p + 23.45);
  return fract(p.x * p.y);
}

vec3 filmGrain(vec3 col, vec2 pix, float amount, float chroma, float seed) {
  vec2 c = floor(pix) + seed;
  float s = hash21(c) - 0.5;
  vec3 n = vec3(s);
  n.r = mix(s, hash21(c + 17.0) - 0.5, chroma);
  n.b = mix(s, hash21(c + 71.0) - 0.5, chroma);
  // Grain lives in the mid-densities.  Clear film has no silver in it and
  // maximum density has no gaps, so an envelope that peaks in the middle is
  // the honest shape — flat noise makes the highlights look like dirt.
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float env = 4.0 * lum * (1.0 - lum);
  return col + n * amount * env;
}
`;function gradeCPU([r,g,b],f){const W=[.2126,.7152,.0722];const e=Math.pow(2,f.ev);let c=[r*e,g*e,b*e];const t=f.temp;const gain=[1+t*.34,1-Math.abs(t)*.04,1-t*.3];const k=gain[0]*W[0]+gain[1]*W[1]+gain[2]*W[2];c=c.map((v,i)=>v*(gain[i]/Math.max(k,.001)));const ct=1+f.contrast;c=c.map(v=>(v-.18)*ct+.18);const lum=c[0]*W[0]+c[1]*W[1]+c[2]*W[2];c=c.map(v=>lum+(v-lum)*f.sat);return c.map(v=>Math.max(v,0))}export{GRADE_GLSL,gradeCPU};
