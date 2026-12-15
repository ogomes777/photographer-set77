import*as THREE from"three";const CAUSTIC_CHUNK=`
  uniform float uCausAmt, uCausScale, uCausSpeed, uCausChroma, uCausSharp;
  uniform float uWaterY, uDepthK, uSurfAmt;
  uniform vec3  uCausTint, uDeepTint;
  uniform float uCTime;
  /*  how much of the water has arrived, 0..1.  The floor multiplies its whole
      output by it, so the pool comes UP out of the black instead of being
      switched on -- it was a visible one-frame pop before.            */
  uniform float uOn;
  /*  RINGS.  x, z, the time it started, and how hard.  Eight: four for the
      prints going in and out, two for the trace the pointer drags behind
      it, and two for a splash -- which is a pair, a fast small one inside a
      slower big one, because a single expanding circle is a diagram.
      A start time in the FUTURE simply has not begun (age <= 0 is skipped),
      which is how the second half of a splash is delayed.              */
  uniform vec4 uRing[8];
  /*  THE POINTER, IN THE WATER.  x, z, and how much.  It is not a light: it
      is a dimple.  The surface is pushed down where the cursor is, so the
      net is shoved aside around it and gathers at its rim -- which is what
      a finger dragged through a bath actually does.  A light that only
      brightened things read as a smear and interacted with nothing.   */
  uniform vec3 uCursor;
  uniform float uCentre, uPtrLight;

  float cHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float cNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);      //  quintic: no lattice
    return mix(mix(cHash(i), cHash(i + vec2(1.0, 0.0)), f.x),
               mix(cHash(i + vec2(0.0, 1.0)), cHash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  mat2 cRot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  //  bounded drift: the lookup never wanders far enough to lose precision
  vec2 cOrb(float t, float w, float r, float ph) { return r * vec2(cos(w * t + ph), sin(w * t + ph)); }

  /*  one sheet of caustic: a ridge through a smooth field, which is where a
      wavefront folds.  Two of them at different scales, added, so the net
      has knots without filling in.                                      */
  float cVeil(vec2 p, float t, float sd, float k) {
    float s = 0.0, a = 0.5;
    s += a * cNoise(cRot(0.4) * p        + cOrb(t, 0.101, 3.0, sd));       a *= 0.52;
    s += a * cNoise(cRot(1.7) * p * 2.07 + cOrb(t, 0.137, 4.0, sd * 1.7)); a *= 0.52;
    s += a * cNoise(cRot(3.1) * p * 4.19 + cOrb(t, 0.179, 5.0, sd * 2.3));
    s /= 0.887;
    return pow(clamp(1.0 - abs(s * 2.0 - 1.0), 0.0, 1.0), k);
  }
  /*  ── WHERE THERE IS ANY LIGHT AT ALL ────────────────────────────────
   *
   *  Two masks, and the caustic is multiplied by their sum.  The first is
   *  the room's own pool, brightest in the middle and gone by the edges --
   *  asked for as "fewer the further from the centre".  The second is the
   *  POINTER, which is a lamp you cannot see: the water lights up around it
   *  and follows it.  Before this the cursor only pushed the surface, so it
   *  moved things without ever lighting them, which read as nothing.    */
  //  how much of the pointer's own light reaches this point
  float ptrPatch(vec2 p) {
    if (uCursor.z <= 0.002) return 0.0;
    return smoothstep(0.150, 0.035, length(p - uCursor.xy)) * uCursor.z * uPtrLight;
  }
  float lightAt(vec2 p) {
    vec2 q = p / vec2(0.30, 0.235);
    float pool = exp(-pow(dot(q, q), 1.25) * uCentre);
    /*  A PATCH, NOT A HALO.  A broad gaussian around the cursor multiplies
        the net by a soft ramp, and a soft ramp on a dark field is fog --
        reported as a Lumos spell, which is what it looked like.  A disc
        with a defined rim instead: inside it the net is lit hard enough to
        read as light on water, outside it is not lit at all.          */
    return clamp(pool * 0.42 + ptrPatch(p) * 2.4, 0.0, 3.2);
  }

  float causAt(vec2 p, float t) {
    float A = cVeil(p * uCausScale,                     t, 0.0, uCausSharp);
    float B = cVeil(p * uCausScale * 1.73 + vec2(17.3), t, 2.1, uCausSharp * 1.2);
    /*  HALF AS MANY.  The second sheet is what filled the frame, and the
        live gate was letting nearly all of it through; asked for, and it is
        the right instinct -- a caustic is mostly dark.                  */
    float live = smoothstep(0.38, 0.90, cNoise(cRot(0.4) * p * (uCausScale * 0.26) + cOrb(t, 0.043, 2.2, 1.1)));
    return (A + B * 0.28) * (0.06 + 0.94 * live);
  }
  /*  and the colour splits, because the surface disperses: the three
      channels are read a little apart along the net's own drift.       */
  vec3 causRGB(vec2 p, float t) {
    vec2 o = vec2(0.0035, -0.0024) * uCausChroma;
    return vec3(causAt(p + o, t), causAt(p, t), causAt(p - o, t));
  }

  /*  A RING is two things at once, and it needs to be both or it reads as a
      decal: it BENDS the caustic net it passes through -- the surface really
      is steeper there, so the light it throws swings -- and it carries its
      own bright crest.  Front at 0.26 m/s, which crosses this 0.91 m frame
      in about three and a half seconds; 3 cm between crests; gone in 2.6 s.
      The displacement is returned so the net is sampled ONCE, not once per
      colour channel.                                                    */
  float ringField(vec2 p, float t, out vec2 disp) {
    disp = vec2(0.0);
    float crest = 0.0;
    if (uCursor.z > 0.001) {
      /*  THE PARTING.  At 14 mm of shove the net barely bent and the cursor
          did not read as being IN the water.  35 mm is a hand's worth: the
          net opens under it and piles at the rim, and the rim itself is a
          bright ring that travels with the pointer.                    */
      vec2 d = p - uCursor.xy;
      float r = length(d) + 1e-4;
      float g = exp(-(r * r) / (0.058 * 0.058)) * uCursor.z;
      float rim = exp(-pow((r - 0.052) / 0.017, 2.0)) * uCursor.z;
      /*  MINUS.  Sampling the net at p + delta shows the pattern that lives
          further out, which reads as the net being pulled IN toward the
          cursor -- reported as the light sucking the water in rather than
          parting it.  To push the surface away you read from CLOSER in. */
      disp -= (d / r) * g * 0.035;          //  parted, not drawn in
      crest += g * 0.16 + rim * 0.55;       //  and gathered into a rim
    }
    for (int i = 0; i < 8; i++) {
      float s = uRing[i].w;
      if (s <= 0.001) continue;
      float age = t - uRing[i].z;
      if (age <= 0.0 || age > 2.6) continue;
      vec2 d = p - uRing[i].xy;
      float r = length(d) + 1e-4;
      float front = age * 0.26;
      /*  A NARROW band, not a wide one.  At 15 per metre the ring was 13 cm
          of a 91 cm frame and four of them from one centre stacked into the
          groove of a record.  At 55 it is a 3.6 cm crest -- a ripple.   */
      float env = exp(-abs(r - front) * 55.0) * exp(-age * 1.5) * s;
      float w = cos((r - front) * 205.0);
      disp += (d / r) * env * w * 0.009;
      crest += env * max(w, 0.0);
    }
    return crest;
  }

  /*  what a submerged surface looks like: the light net on it, the colour
      pulled toward the bath, and less of it the deeper it sits.        */
  vec3 underWater(vec3 col, vec3 wpos) {
    float sub = clamp((uWaterY - wpos.y) / 0.030, 0.0, 1.0);
    if (sub <= 0.001) return col;
    float depth = clamp((uWaterY - wpos.y) * uDepthK, 0.0, 1.0);
    float tt = uCTime * uCausSpeed;
    vec2 rd; float crest = ringField(wpos.xz, uCTime, rd);
    float lit = lightAt(wpos.xz);
    vec3 c = mix(col, col * uDeepTint, sub * (0.35 + 0.65 * depth));
    vec3 k = causRGB(wpos.xz + rd, tt);
    c += uCausTint * (k * uCausAmt * lit + crest * 0.42 * uCausAmt) * sub * (1.0 - 0.55 * depth);
    return c;
  }
`;const CAUSTIC_DEFAULTS={uCausAmt:.6,uCausScale:12,uCausSpeed:.75,uCausChroma:.3,uCausSharp:12,uDepthK:26,uSurfAmt:.35,uCentre:1.35,uPtrLight:1.15};function CAUSTIC_UNIFORMS(shared){const u={uCTime:{value:0},uOn:{value:0},uCursor:{value:shared.cursor},uCentre:{value:CAUSTIC_DEFAULTS.uCentre},uPtrLight:{value:CAUSTIC_DEFAULTS.uPtrLight},uWaterY:{value:shared.waterY},uRing:{value:shared.rings},uCausTint:{value:new THREE.Color(14674674)},uDeepTint:{value:new THREE.Color(9414317)}};for(const k of Object.keys(CAUSTIC_DEFAULTS))u[k]={value:CAUSTIC_DEFAULTS[k]};return u}const CAUSTIC_KEYS=Object.keys(CAUSTIC_DEFAULTS);export{CAUSTIC_CHUNK,CAUSTIC_DEFAULTS,CAUSTIC_KEYS,CAUSTIC_UNIFORMS};
