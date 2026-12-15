const VS=`#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0, 1); }`;const FS=`#version 300 es
precision highp float;
in vec2 uv; out vec4 frag;
uniform sampler2D uTex;
uniform vec2 uRes, uVid;
/*  ── THE STACK, AND WHY THERE ARE TWO OF THESE ─────────────────────────
 *
 *  Scenes are cards in a vertical scroll now, not a timed turn.  While one
 *  is sliding past the next, BOTH are on screen: the outgoing above the
 *  boundary and the incoming below it, and the boundary is the only thing
 *  that moves.
 *
 *  The first cut cover-fitted each to the WHOLE canvas, not to its visible
 *  band, and called that the entire effect: the picture stayed exactly
 *  where it was on screen while its frame travelled over it, read as what
 *  "the photograph is later than its frame" is.  That was an earlier
 *  reading of the reference: across thirty frames the card moved a long
 *  way and the image inside it moved SEVEN PIXELS -- a pin, not a lag.
 *  Measured live it travels 1:1 with its card, so each is cover-fitted
 *  into its OWN rectangle instead -- see coverIn below, which records that
 *  measurement.
 *
 *  There is no split uniform: the boundary is carried by the card
 *  rectangles below (uCardA..D), and when nothing is sliding uTex/uCardA
 *  is the whole picture.                                                 */
uniform sampler2D uTexB;
uniform vec2 uVidB;
/*  Each card's TOP and BOTTOM in canvas pixels, top-down.  A card whose top
 *  is above its bottom is not on screen.  When nothing is sliding, A is the
 *  whole picture and B is off, which is the state the page spends almost
 *  all its time in and costs one comparison.                            */
uniform vec2 uCardA, uCardB, uCardC, uCardD;
uniform sampler2D uTexC, uTexD;
uniform vec2 uVidC, uVidD;
/*  Left and right, in px, shared by both cards.  Measured off the reference
 *  at 1200x619: the card runs x 48..1150, so a margin of about 4% a side
 *  and a card 92% of the viewport wide.  It is not full bleed and that is
 *  visible -- the page shows down both edges, which is what says these are
 *  objects on a surface rather than the screen itself.                 */
uniform vec2 uCardX;
uniform vec4 uVF;
uniform float uEv, uWb, uCt, uGr, uVg, uSa, uTime;
uniform float uAimLine, uAimBloom, uAimShadow, uAimFocus, uS;
uniform float uOutDark, uOutBlur;
uniform float uEdgeInset, uEdgeSoft, uEdgeCorner, uEdgeBleed, uEdgeFoot;
/*  ── ONE ROUND HOLE, NOT A ROUNDED BOX PER CARD ────────────────────────
 *
 *  The mask was normalised to whichever CARD the pixel was in, so a stack
 *  of cards was a stack of windows: scroll and you saw the bottom of the
 *  one leaving and the top of the one arriving, two lit rectangles at once.
 *
 *  A viewfinder has ONE hole and it does not move.  uIris switches the mask
 *  to a circle in SCREEN space, centred, its diameter the card's short side
 *  -- so the cards go on sliding behind it and only what is inside the hole
 *  is ever lit.  The neighbours are outside it and are simply not there.
 *
 *  uIrisR scales that diameter.  uIris 0 leaves the old per-card box, which
 *  is what the print crop and the bake still use.                       */
uniform float uIris, uIrisR, uIrisMix;
uniform float uBoreThru;   //  1 = the barrel is behind this canvas
/*  the hole in px, and how far the picture is panned across it.  See
    holeD() and coverIn() below.                                        */
uniform float uPanX, uHoleM;
uniform float uEdgeDim;
/*  px of stack travel THIS FRAME, signed, and how much colour the streak
    keeps.  See srcMoving.                                              */
uniform float uScrollVel, uScrollSat;
uniform float uParallax;
uniform float uThrowMax;
/*  the width the cover fit is computed at, which is NOT the width the card
    shows once ?cardw= narrows it -- see CARDW.                          */
uniform float uFitW;
uniform float uBgT;        //  seconds, for the field's drift
uniform float uBgAmt;      //  0 = the old black
uniform sampler2D uField;  //  the hero's own baked ground
uniform float uFieldOn;
uniform float uFieldZoom;   //  >1 samples less of the field, so it reads bigger
uniform vec2 uImgShift, uEdgeShift;
uniform float uEdgeGlow, uEdgeGlowReach;
uniform vec3 uAimCol;
uniform vec2 uVel;
uniform int uCropOnly, uHolding;

vec3 grade(vec3 c, vec2 p){
  c *= pow(2.0, uEv);
  c.r *= 1.0 + uWb * 0.16;  c.b *= 1.0 - uWb * 0.16;
  c = (c - 0.5) * (1.0 + uCt) + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSa);
  float d = distance(p, vec2(0.5));
  c *= 1.0 - uVg * smoothstep(0.35, 0.95, d) * 0.9;
  float n = fract(sin(dot(p * uRes + uTime, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) * uGr * 0.16;
  return clamp(c, 0.0, 1.0);
}

vec2 coverFit(vec2 px, vec2 vid){
  float s = max(uRes.x / vid.x, uRes.y / vid.y);
  vec2 sz = vid * s, o = (uRes - sz) * 0.5;
  return (px - o) / sz;
}
vec2 coverUV(vec2 px){ return coverFit(px, uVid); }
/*  ── THE PICTURE TRAVELS WITH ITS CARD ──────────────────────────────────
 *
 *  coverFit above fits a clip to the whole CANVAS, and everything sampled
 *  through it is therefore pinned to the screen: the card is a window that
 *  slides over a photograph which does not move.  That is what this file
 *  did, and it is not what the reference does.
 *
 *  Measured on the reference, live, over a real scroll: the card moved -4 px
 *  and the picture inside it moved -4 px.  Ratio 1.000.  The media is
 *  object-fit: cover ON THE CARD'S OWN BOX -- 1280x720 source into a
 *  1158x516 frame -- and it goes up with the frame.
 *
 *  That difference is the whole feel of it.  A window sliding over a still
 *  picture reads as a mask; a picture that rises reads as a thing moving,
 *  and the edge of it arriving is an event.  So each card cover-fits its
 *  own clip into its OWN rectangle and is sampled there.               */
/*  the round hole's diameter, in screen px.  The same expression the mask
    uses, so the two cannot drift apart.                                */
float holeD(){
  return min(uCardX.y - uCardX.x, uRes.y) * uIrisR * (1.0 - uEdgeInset);
}
vec2 coverIn(vec2 px, vec2 vid, vec2 cy){
  vec2 box = vec2(uCardX.y - uCardX.x, cy.y - cy.x);
  if (box.x < 1.0 || box.y < 1.0) return coverFit(px, vid);
  /*  ── THE PICTURE HAS TO COVER THE HOLE, NOT THE CARD ────────────────
   *
   *  The fit was to the card box and the hole was sized from something
   *  else, so whether the one covered the other was an accident of the
   *  window's shape.  Measured: at 1920x1080 the picture stood 7 px proud
   *  of the hole; at 1512x982 the HOLE was 54 px bigger than the picture,
   *  and the arcs at the top and bottom sampled off the end of the clip --
   *  which, the texture being CLAMP_TO_EDGE, smears the last row of
   *  pixels around the rim.
   *
   *  So the vertical term takes the hole plus a margin.  uHoleM is that
   *  margin: the mask sways +-swayMax px with the pointer while the
   *  picture sways only swayImg of it, so the hole can reach that far past
   *  where it sits at rest and the picture has to still be under it.   */
  float need = uIris > 0.5 ? holeD() + 2.0 * uHoleM : 0.0;
  float s = max(max(box.x, uFitW) / vid.x, max(box.y, need) / vid.y);
  vec2 sz = vid * s;
  vec2 o = vec2(uCardX.x, cy.x) + (box - sz) * 0.5;
  vec2 t = (px - o) / sz;
  /*  ── AND YOU CAN LOOK LEFT AND RIGHT ─────────────────────────────────
   *
   *  A circle over a 16:9 frame shows 44% of it and no arrangement of the
   *  two shows more -- pi/4 divided by 16/9 is the whole story, and what
   *  it cuts is almost entirely at the sides.  So the rest is reached by
   *  looking: the pointer near the left or right edge slides the picture
   *  across the hole, and 88% of the frame becomes reachable without the
   *  picture getting any smaller.
   *
   *  Sideways only.  Up and down would cost 44% down to 35% of the frame
   *  in one view to buy 88% up to 90% reachable -- and it would fight the
   *  parallax below, which is vertical.  Sideways fights nothing.     */
  t.x += uPanX / sz.x;
  /*  ── AND THE PICTURE LAGS INSIDE ITS OWN FRAME ──────────────────────
   *
   *  Travelling with the card was right and it was not the whole of it.
   *  The reference offsets the TEXTURE separately from the mesh: the quad
   *  is placed normally and the sampling uv is pushed along y by the
   *  card's own parallax value, so the frame moves one amount and the
   *  picture inside it moves another.  Both move; the difference between
   *  them is the thing you can feel.
   *
   *  Positional, not velocity: the value is how far this card is from the
   *  middle of the strip, so a card shows its true crop when it is the one
   *  you are looking at and drifts as it leaves.  A lag while moving would
   *  snap back when you stopped; this does not, which is why it reads as
   *  depth rather than as a delay.                                      */
  float pc = ((cy.x + cy.y) * 0.5 - uRes.y * 0.5) / max(1.0, uRes.y);
  /*  ── AND IT MAY NOT SLIDE OFF THE END OF THE CLIP ────────────────────
   *
   *  The travel is a fraction of the fitted image, so it does not know how
   *  much image there is: measured at 1920x1080, a card halfway through a
   *  slide asked for 103 px past the top of a picture with 7 px to give,
   *  and the rim wore the clip's first row of pixels smeared around it.
   *
   *  Clamped to the room that is actually there.  Small slides keep the
   *  whole travel; only the extreme loses any, and losing the last of it
   *  is not something you can see -- the smear was.                   */
  float head = uIris > 0.5 ? max(0.0, (sz.y - holeD()) * 0.5 - uHoleM) : sz.y;
  t.y += clamp(pc * uParallax * sz.y, -head, head) / sz.y;
  return t;
}
/*  -1 in the gap, 0 in the card that stays, 1 in the other, 2 and 3 in the
 *  slivers C (above) and D (below).  The slivers are tested first, then B,
 *  then A -- B before A because when both are on screen it is the one
 *  arriving and the one the eye is going to.                            */
/*  Three slots, because the stack has to be legible before it is touched:
 *  the card you came from above, the one you are on, the one you are going
 *  to below.  Two of them are usually only a sliver, and the sliver is the
 *  whole point -- it says the page goes on.                            */
int cardAt(vec2 p){
  if (p.x < uCardX.x || p.x > uCardX.y) return -1;
  if (uCardC.y > uCardC.x && p.y >= uCardC.x && p.y <= uCardC.y) return 2;
  if (uCardD.y > uCardD.x && p.y >= uCardD.x && p.y <= uCardD.y) return 3;
  if (uCardB.y > uCardB.x && p.y >= uCardB.x && p.y <= uCardB.y) return 1;
  if (p.y >= uCardA.x && p.y <= uCardA.y) return 0;
  return -1;
}
/*  ── THE STRIP BLURS BECAUSE IT IS MOVING ───────────────────────────────
 *
 *  The reference's own case study names this: a directional blur and a
 *  saturation shift, both driven by the SLIDER'S SPEED, and vertical on the
 *  home roll because that is the way the strip runs.  It is the difference
 *  between a stack that changes position and a strip being pulled through
 *  a gate.
 *
 *  The length is one frame of travel, which is not a look but a shutter: a
 *  60th of a second of movement smeared across a 60th of a second of
 *  exposure is what a camera would have recorded.  One tap every two
 *  pixels of throw, five to thirty-two of them (see srcMoving), along y
 *  only -- on the base sample, and outside the frame carried by the defocus
 *  taps themselves; the rim's own smear already has twenty taps and does
 *  not need these as well.                                            */
/*  ── THE GROUND BETWEEN THE CARDS ───────────────────────────────────────
 *
 *  It was black, and black is what you fall back to when there is nothing
 *  to say.  The detail scene already answered this: its ground is a warm
 *  near-black with a slow amber bloom in it, and that is the room this
 *  camera was handed over from.
 *
 *  Sampled off that scene rather than invented -- the field reads mean
 *  rgb(13,7,5), sits at rgb(1..5, 0..1, 0) across most of its area, and
 *  its bloom peaks at rgb(42,11,0).  It is drawn from that scene's own
 *  baked atlas (next note), not built as blooms -- and it is OFF by
 *  default: uBgAmt is 0 unless ?bg= names an amount (?bg=1 is the field at
 *  full; BGAMT in camera.html).
 */
/*  ── THE SAME GROUND, NOT ONE THAT LOOKS LIKE IT ────────────────────────
 *
 *  The detail scene's ground is not procedural: its own note says a
 *  procedural field cannot reproduce a particular noise realisation, so the
 *  twenty seconds were baked to an atlas -- 244 frames at 256x80, 16 by 16,
 *  4096x1280 in all -- and sampled with the frames interpolated.  Position,
 *  movement and timing are then identical by construction.
 *
 *  This reads that same file with the same arithmetic, so what is on the
 *  ground here is on the ground there, at the same second.  The atlas is
 *  luminance; the colour after it is the measured output of that scene --
 *  rgb(1..5, 0..1, 0) across most of the area, rgb(42,11,0) at the bloom.
 */
const float FLD_COLS = 16.0, FLD_ROWS = 16.0, FLD_FRAMES = 244.0, FLD_FPS = 12.0;
vec3 fldTile(vec2 uv, float idx){
  float i = mod(idx, FLD_FRAMES);
  float col = mod(i, FLD_COLS), row = floor(i / FLD_COLS);
  //  half a texel in, or the bilinear tap reaches the neighbouring frame
  vec2 inset = vec2(0.5 / 256.0, 0.5 / 80.0);
  vec2 t = clamp(uv, inset, 1.0 - inset);
  return texture(uField, vec2((col + t.x) / FLD_COLS,
                              1.0 - (row + 1.0 - t.y) / FLD_ROWS)).rgb;
}
vec3 fieldAt(vec2 px){
  if (uFieldOn < 0.5) return vec3(0.0);
  /*  the field is a fixed 20 seconds of a particular shape, so the only way
      to make its masses BIGGER is to show less of it -- take a smaller
      window out of the middle and stretch that over the screen.       */
  vec2 u = (px / uRes - 0.5) / max(0.05, uFieldZoom) + 0.5;
  float f = uBgT * FLD_FPS;
  float a = floor(f);
  vec3 lum = mix(fldTile(u, a), fldTile(u, a + 1.0), f - a);
  //  luminance -> that scene's own warm ground
  float L = clamp(lum.r, 0.0, 1.0);
  return vec3(0.004, 0.001, 0.0) + vec3(0.185, 0.050, 0.004) * L;
}

vec3 srcMoving(vec2 px);
/*  Each into its own rectangle -- see coverIn.  A blur tap that lands
 *  outside a card still reads that card's film, which is what a bleed off
 *  the edge of a photograph does; the gap belongs to A.                */
vec3 srcTex(vec2 px){
  /*  ── ONE HOLE MEANS ONE CLIP ────────────────────────────────────────
   *
   *  With the cards masked one by one, a scroll showed the outgoing card
   *  above the incoming and the boundary between them WAS the transition.
   *  Behind a single fixed hole that boundary just runs across the middle
   *  of the picture: two clips inside one eyepiece, cut by a hard line.
   *
   *  So behind the hole the two cards CROSS-FADE instead.  Each is still
   *  cover-fitted to its own card box, so neither jumps as it takes over;
   *  what changes is which one you are looking at, not where it is.
   *
   *  uIrisMix is the slide's own progress, and it is 0 whenever nothing is
   *  sliding -- which is almost always, and costs one texture fetch.    */
  if (uIris > 0.5 && uIrisMix > 0.001) {
    vec3 a = texture(uTex,  coverIn(px, uVid,  uCardA)).rgb;
    vec3 b = texture(uTexB, coverIn(px, uVidB, uCardB)).rgb;
    return mix(a, b, uIrisMix);
  }
  if (uIris > 0.5) return texture(uTex, coverIn(px, uVid, uCardA)).rgb;
  int c = cardAt(px);
  if (c == 1) return texture(uTexB, coverIn(px, uVidB, uCardB)).rgb;
  if (c == 2) return texture(uTexC, coverIn(px, uVidC, uCardC)).rgb;
  if (c == 3) return texture(uTexD, coverIn(px, uVidD, uCardD)).rgb;
  return texture(uTex, coverIn(px, uVid, uCardA)).rgb;
}

/*  THE TAP COUNT FOLLOWS THE DISTANCE.
 *
 *  Seven taps was a fixed number, and a fixed number is a blur only while
 *  the throw is short.  Measured across mblur 1 / 3 / 6 / 10 it went -18% /
 *  -21% / -20% / -18% -- flat, because at a long throw seven taps are seven
 *  GHOSTS with gaps between them, not a smear.  Turning the control up did
 *  nothing, which is the definition of a dead knob.
 *
 *  So the count is the throw: about one tap every two pixels, floored at 5
 *  and capped at 32 so a hard flick cannot cost the frame.             */
vec3 srcMoving(vec2 px){
  float v = uScrollVel;
  if (abs(v) < 0.6) return srcTex(px);
  /*  ── THE THROW CANNOT OUTRUN THE TAPS ───────────────────────────────
   *
   *  Thirty-two taps is the ceiling a frame can afford, so past a certain
   *  distance more smear is not more blur -- it is the same thirty-two
   *  copies of the picture, further apart, and you can read the gaps.  At
   *  a hard flick the text in the scene was legible twice over.  That is
   *  the combing in the picture you circled.
   *
   *  So the distance is capped where the spacing would go coarse: 32 taps
   *  at 2 px is 64.  Past that the strip is already unreadable and the
   *  extra length buys nothing but the artefact.                       */
  v = sign(v) * min(abs(v), uThrowMax);
  float n = clamp(abs(v) * 0.5, 5.0, 32.0);
  vec3 s = vec3(0.0);
  float w = 0.0;
  for (int i = 0; i < 32; i++) {
    if (float(i) >= n) break;
    float f = (float(i) + 0.5) / n - 0.5;
    /*  GAUSSIAN, NOT A BOX.  Equal weights across the throw is an average,
        and an average has ends: the smear stopped dead at its edges and
        the structure of the taps showed as combing.  The reference uses a
        blur13 -- weighted -- and a weighted smear has no edge, which is
        what makes it read as light rather than as copies.             */
    float g = exp(-5.5 * f * f);
    s += srcTex(px + vec2(0.0, v * f)) * g;
    w += g;
  }
  return s / max(w, 1e-4);
}

/* 점에서 선분까지의 거리. 선을 "그리는" 대신 거리를 재면 부드러운 가장자리,
   번짐, 그림자, 방향 블러를 전부 같은 값 하나에서 만들 수 있다. */
float sdSeg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

/* 모서리 브래킷 4개 + 가운데 측광 브래킷 한 쌍.
   가운데 것은 장식이 아니라 노출계가 재는 영역 표시다. */
float marks(vec2 p, vec4 vf){
  float x = vf.x, y = vf.y, w = vf.z, h = vf.w;
  float L = min(w, h) * 0.10;
  float d = 1e9;
  d = min(d, sdSeg(p, vec2(x, y),         vec2(x + L, y)));
  d = min(d, sdSeg(p, vec2(x, y),         vec2(x, y + L)));
  d = min(d, sdSeg(p, vec2(x + w, y),     vec2(x + w - L, y)));
  d = min(d, sdSeg(p, vec2(x + w, y),     vec2(x + w, y + L)));
  d = min(d, sdSeg(p, vec2(x, y + h),     vec2(x + L, y + h)));
  d = min(d, sdSeg(p, vec2(x, y + h),     vec2(x, y + h - L)));
  d = min(d, sdSeg(p, vec2(x + w, y + h), vec2(x + w - L, y + h)));
  d = min(d, sdSeg(p, vec2(x + w, y + h), vec2(x + w, y + h - L)));
  vec2 c = vec2(x + w * 0.5, y + h * 0.5);
  float s = min(w, h) * 0.05, g = s * 0.75, t = s * 0.45;
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1.0 : 1.0;
    float bx = c.x + sg * g;
    d = min(d, sdSeg(p, vec2(bx, c.y - s), vec2(bx + sg * t, c.y - s)));
    d = min(d, sdSeg(p, vec2(bx, c.y - s), vec2(bx, c.y + s)));
    d = min(d, sdSeg(p, vec2(bx, c.y + s), vec2(bx + sg * t, c.y + s)));
  }
  return d;
}

/* 카메라가 움직이면 뷰파인더 선도 같이 흐른다. 거리장을 속도 방향으로
   여러 번 훑어 최소값을 취하면 방향 블러가 된다. */
float marksMoving(vec2 p, vec4 vf, vec2 vel){
  float d = marks(p, vf);
  if (dot(vel, vel) < 1.0) return d;
  for (int i = 0; i < 6; i++) {
    float f = float(i) / 5.0 - 0.5;
    d = min(d, marks(p + vel * f, vf));
  }
  return d;
}

void main(){
  if (uCropOnly == 1) {
    vec2 q = vec2(uv.x, 1.0 - uv.y);
    vec2 src = uVF.xy + q * uVF.zw;
    vec3 c = srcTex(src);
    frag = vec4(grade(c, q), 1.0);
    return;
  }
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uRes + uImgShift;

  /* 뷰파인더 밖은 초점이 나간 것처럼 흐려진다. 어둡게 덮는 것보다 광학에 가깝고,
     영상을 지우지 않으면서도 프레임 안이 또렷해 보이게 만든다. */
  float inVF = (px.x > uVF.x && px.x < uVF.x + uVF.z &&
                px.y > uVF.y && px.y < uVF.y + uVF.w) ? 1.0 : 0.0;
  /*  ── ONE srcMoving, NOT TWO ────────────────────────────────────────
   *
   *  The two arms of this branch both called srcMoving(px) with the same
   *  px, so the value is the same either way -- but srcMoving is a
   *  32-iteration loop around srcTex, and srcTex is six branches over six
   *  textures, so the translator wrote that whole thing out twice.  Hoisted,
   *  measured on cold profiles with two runs each: 9.07 s to link becomes
   *  5.90 s, 1.54x, and nothing about the picture or the per-frame cost
   *  changes -- it was always computed on both paths.
   *
   *  (Making the loop bounds uniforms so they cannot be unrolled at all was
   *  measured too and is not worth having: 8.37 s, 1.08x, for four more
   *  uniforms and a real loop at runtime.)                              */
  vec3 src = srcMoving(px);
  if (!(inVF > 0.5 || uOutBlur < 0.01)) {
    /*  ── THE STRIP MOVES OUTSIDE THE FRAME TOO ─────────────────────────
     *
     *  This branch is the defocus outside the viewfinder, and it took its
     *  sixteen taps through srcTex -- so the motion smear was one sample
     *  in seventeen out here and the whole of it inside.  Pinned at 20, 45
     *  and 90 px a frame the picture showed a smeared rectangle in the
     *  middle of a sharp photograph.  The frame is a place you are LOOKING,
     *  not a place the film is moving.
     *
     *  Rather than pay for a motion blur inside a defocus blur, the taps
     *  carry the motion themselves: each is offset along the throw as well
     *  as around the disc, so the two kernels combine at the cost of the
     *  one that was already here.                                       */
    float r = uOutBlur * 9.0 * uS;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7853982;
      vec2 mo = vec2(0.0, uScrollVel * (float(i) / 7.0 - 0.5));
      src += srcTex(px + vec2(cos(a), sin(a)) * r + mo);
      src += srcTex(px + vec2(cos(a), sin(a)) * r * 0.55 - mo);
    }
    src /= 17.0;
  }
  vec3 g = grade(src, px / uRes);
  /*  ...and the colour holds through the streak.  Averaging the smear's
      taps washes a moving picture toward grey; pushing saturation back up
      by the same speed keeps the strip vivid while it runs, which is the
      other half of what the case study describes.                     */
  {
    float sp = clamp(abs(uScrollVel) / max(1.0, uRes.y * 0.055), 0.0, 1.0);
    if (sp > 0.002) {
      float y = dot(g, vec3(0.2126, 0.7152, 0.0722));
      g = mix(vec3(y), g, 1.0 + sp * uScrollSat);
    }
  }
  g *= mix(1.0 - uOutDark, 1.0, inVF);

  float d = marksMoving(px, uVF, uVel) / uS;
  float edge   = mix(4.2, 0.9, uAimFocus);        // 낮을수록 선이 흐리다
  float core   = 1.0 - smoothstep(0.0, edge, d);
  float bloom  = exp(-d / 7.0) * uAimBloom;
  float shade  = (1.0 - smoothstep(0.0, 5.0, d)) * uAimShadow;
  vec3 tint = uHolding == 1 ? mix(uAimCol, vec3(1.0, 0.62, 0.45), 0.5) : uAimCol;
  g *= (1.0 - shade);
  g += vec3(bloom) * 0.85 * tint;
  g = mix(g, tint, clamp(core * uAimLine, 0.0, 1.0));

  /* 접안부. 검정으로 곱하기만 하면 그냥 어두워질 뿐이라, 가장자리로 갈수록
     영상을 번지게 한 뒤 죽인다 — 빛이 퍼지다 사라지는 쪽이 실제 뷰파인더에 가깝다.
     테두리는 영상보다 더 크게 밀린다(uEdgeShift). 눈을 접안부에 대고 움직일 때
     생기는 시차이고, 그 어긋남이 이 화면을 유리 뒤로 보내준다. */
  float outside = 0.0;
  if (uEdgeSoft > 0.001) {
    /*  ---- CARD SPACE ------------------------------------------------
     *  The rounded window used to be the canvas.  It is a CARD now, and
     *  there can be two of them with the page showing between -- which is
     *  the thing the reference does and the seam I first built did not: you
     *  see the bottom of the card leaving and the top of the one arriving
     *  at the same time, as two objects.
     *
     *  So the mask's q is normalised to the card the pixel is in, not to
     *  the screen, and a pixel in the gap is simply all edge.          */
    vec2 pe = vec2(uv.x, 1.0 - uv.y) * uRes + uEdgeShift;
    int cw = cardAt(pe);
    float cTop = cw == 1 ? uCardB.x : cw == 2 ? uCardC.x : cw == 3 ? uCardD.x : uCardA.x;
    float cBot = cw == 1 ? uCardB.y : cw == 2 ? uCardC.y : cw == 3 ? uCardD.y : uCardA.y;
    vec2 q = vec2((pe.x - uCardX.x) / max(1.0, uCardX.y - uCardX.x),
                  (pe.y - cTop) / max(1.0, cBot - cTop));
    vec2 a = abs(q - 0.5) * 2.0;
    /*  the fascia's black strip belongs to the SCREEN, not to a card, so it
     *  only shortens the card that actually reaches the bottom edge     */
    bool atFoot = cBot >= uRes.y - 1.0;
    /*  THE FOOT.  The eyepiece was symmetric, so the picture ran to the
        bottom of the window and there was nowhere for the readout to be
        except on top of the picture — which is the one thing a viewfinder
        does not do.  Polaroid's I-2 puts the lit panel BELOW the picture on
        black, its own rectangle: measured off 뷰포인트 레퍼.mp4 at
        1100x619, picture 227x225 and strip 210 wide, a gap of 23 under it.
        So the bottom edge alone comes up, and the black it leaves is where
        the strip lives.  q.y is 0 at the top, so the bottom is q.y > 0.5. */
    if (atFoot && q.y > 0.5) a.y *= (1.0 - uEdgeInset) / max(0.05, 1.0 - uEdgeInset - uEdgeFoot);
    float d;
    if (uIris > 0.5) {
      /*  A CIRCLE, IN SCREEN PIXELS.
       *
       *  Built in px and then normalised by the radius, so d keeps the same
       *  units the box version had -- 0 at the rim, 1 a radius outside --
       *  and every falloff, hairline and halo below reads it unchanged.
       *
       *  Centred on the CARD's x span but on the SCREEN's y, because the
       *  hole belongs to the eyepiece and the eyepiece does not scroll. */
      vec2 cc = uRes * 0.5;
      float R = min(uCardX.y - uCardX.x, uRes.y) * 0.5 * uIrisR
                * (1.0 - uEdgeInset);
      d = (length(pe - cc) - R) / max(1.0, R);
    } else {
      float cr = uEdgeCorner;
      vec2 e = max(a - (1.0 - uEdgeInset - cr), vec2(0.0));
      d = length(e) - cr;
      d = max(d, max(a.x - (1.0 - uEdgeInset), a.y - (1.0 - uEdgeInset)));
    }
    /*  ── TWO EDGES, NOT ONE ────────────────────────────────────────────
     *
     *  ONE number used to do both jobs: it blurred the picture toward the rim
     *  AND multiplied it to black, so the soft look and the size of
     *  the picture were the same control -- and at a falloff wide enough to
     *  read as an eyepiece it ate about 75 px off each side and 28 off the
     *  top.  The card measured the same as the reference's and looked
     *  visibly smaller, because a third of it was under the rim.
     *
     *  So they are separated.  The soft ramp still runs its full width and
     *  still runs the smear and the halo -- the look is untouched.  The cut is
     *  the card's own boundary, one pixel wide, and the only thing that
     *  goes to black.  In between, the rim only DIMS, by uEdgeDim.
     *
     *  And no per-card fade: the shape belongs to the card, not to how much
     *  of it you can see.  Scaling the mask by visibility took the rounded
     *  corners off the two slivers, so the stack was one rounded card
     *  between two square ones and they swapped as you scrolled.       */
    float t = smoothstep(0.0, 1.0, clamp((d + uEdgeSoft) / uEdgeSoft, 0.0, 1.0));
    /*  ── THE HAIRLINE AT THE CARD'S OWN EDGE ──────────────────────────
     *
     *  fwidth reads the neighbouring pixel.  At the card's x boundary that
     *  neighbour is OUTSIDE every card, so cardAt gives -1 and the cTop /
     *  cBot ternaries fall back to card A -- and while the roll is moving
     *  there is more than one card, so a pixel in B sits next to a pixel
     *  measured against A.  d jumps, fwidth explodes by three orders, and
     *  the widened smoothstep never lets cut reach 1.  What leaks through
     *  is the rim's own smear: a two-pixel bright line standing alone in
     *  the black, ten pixels outside the picture, at exactly uCardX.
     *
     *  Measured in a 60fps capture of a throw at 2560: 21.7 and 21.2
     *  against 0.2 either side, on 115 of 235 frames.
     *
     *  d is normalised to the card, so one pixel of it is 2/width across
     *  and 2/height down.  Antialiasing needs about one; anything past a
     *  few is not a gradient being resolved, it is the discontinuity, so
     *  it is bounded.  Both axes, because a card sliding to a sliver
     *  genuinely does need a wide aa down its short side.              */
    float aaMax = max(2.0 / max(1.0, uCardX.y - uCardX.x),
                      2.0 / max(1.0, cBot - cTop)) * 3.0;
    float aa = clamp(fwidth(d) * 1.2, 1e-4, aaMax);
    float cut = smoothstep(-aa, aa, d);
    outside = cut;              //  read at the end, for the alpha
    /*  the gap between the cards is all edge -- but only when the mask
        BELONGS to a card.  With one hole the gap is just more of the
        picture behind the eyepiece, and blacking it out put a bar across
        the middle of the hole every time the stack moved.             */
    if (cw < 0 && uIris < 0.5) { t = 1.0; cut = 1.0; }

    /*  ── EVERY TAP STAYS IN ITS OWN CARD ─────────────────────────────
     *
     *  srcTex asks cardAt which card a point is in, and cardAt returns -1
     *  outside the x range -- where srcTex then falls through to card A.
     *  Every tap that leaves the card therefore samples WHATEVER CLIP IS
     *  CURRENTLY A, and on a scroll that changes under it: the rim takes
     *  the colour of a different scene for a frame and hands it back.
     *  That is the border seen switching between two clips while the
     *  picture inside it had not moved.
     *
     *  Both the smear and the halo are clamped to this card's own box, so
     *  there is no other clip within reach of either.                  */
    float aT = cw == 1 ? uCardB.x : cw == 2 ? uCardC.x : cw == 3 ? uCardD.x : uCardA.x;
    float aB = cw == 1 ? uCardB.y : cw == 2 ? uCardC.y : cw == 3 ? uCardD.y : uCardA.y;
    vec2 aLo = min(vec2(uCardX.x + 1.0, aT + 1.0), vec2(uCardX.y - 1.0, aB - 1.0));
    vec2 aHi = max(vec2(uCardX.x + 1.0, aT + 1.0), vec2(uCardX.y - 1.0, aB - 1.0));

    if (t > 0.002) {
      float r = t * uEdgeBleed * 26.0 * uS;      // 가장자리일수록 크게 번진다
      vec3 sm = vec3(0.0);
      for (int i = 0; i < 10; i++) {
        float an = float(i) * 0.6283185;
        vec2 dir = vec2(cos(an), sin(an));
        sm += grade(srcTex(clamp(px + dir * r,       aLo, aHi)), q);
        sm += grade(srcTex(clamp(px + dir * r * 0.5, aLo, aHi)), q);
      }
      sm /= 20.0;
      g = mix(g, sm, t);
      g *= (1.0 - t * uEdgeDim);         //  the rim dims...

      /* 검정이 그냥 검정이 아니라 그 장면의 색을 머금는다.
         화면 안쪽을 넓게 훑어 평균 색을 얻고, 그것을 바깥으로 갈수록 옅게 깐다.
         POSE 는 푸르게, NOON 은 초록으로, NEON 은 네온 색으로 물든다. */
      /*  ── THE HALO HAS TO STAY INSIDE ITS OWN CARD ────────────────────
       *
       *  These six taps sit a fifth of the SCREEN's height away, and they
       *  were clamped to the screen.  With one card that is harmless; with
       *  a stack it is not, because srcTex asks cardAt which card it has
       *  landed in -- so on a scroll a tap crosses a card boundary and the
       *  glow switches to a different clip between one frame and the next.
       *  The rim then changes colour on its own while the picture inside
       *  it has not moved, which is what the border was seen doing.
       *
       *  Measured over a throw: 18 frames in 112 where the rim jumped and
       *  the picture inside it did not, the worst by 29.17 of 255.
       *
       *  Clamped to THIS card's box instead, all six always land in the
       *  clip the pixel belongs to and there is nothing to switch to.  */
      vec3 amb = vec3(0.0);
      for (int i = 0; i < 6; i++) {
        float an = float(i) * 1.0471976;
        vec2 o = vec2(cos(an), sin(an)) * uRes.y * 0.20;
        amb += grade(srcTex(clamp(px + o, aLo, aHi)), q);
      }
      amb /= 6.0;
      /* 발광이 어디까지 가느냐. 이전에는 t 하나로만 정해서 발광을 올리면
         검정이 통째로 사라졌다. reach 를 따로 두면 세기와 거리를 나눠 정할 수 있다. */
      float halo = t * exp(-max(t - 0.12, 0.0) / max(uEdgeGlowReach, 0.03) * 2.4);
      g += amb * halo * uEdgeGlow * 0.75;
      /*  ...and outside the card is the room, not nothing            */
      g = mix(g, fieldAt(px) * uBgAmt, cut);
    }
  }
  /*  ── AND WHAT IS OUTSIDE THE FINDER IS THE BARREL, NOT BLACK ────────
   *
   *  uBoreThru turns it on: the picture keeps its own falloff to black at
   *  the rim -- that is the eyepiece and not a cutout -- and the alpha
   *  goes with it, so the ribbed barrel on the canvas behind shows in the
   *  same places the black used to be.  Premultiplied, which is what a
   *  WebGL canvas composites with.                                     */
  float a = 1.0 - outside * uBoreThru;
  frag = vec4(g * a, a);
}`;const FS_ACC=`#version 300 es
precision highp float;
in vec2 uv; out vec4 frag;
uniform sampler2D uPrev, uNew; uniform float uW;
void main(){ frag = vec4(mix(texture(uPrev, uv).rgb, texture(uNew, uv).rgb, uW), 1.0); }`;export{FS,FS_ACC,VS};
