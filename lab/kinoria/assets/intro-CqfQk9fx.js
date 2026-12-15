const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/hero_baked-3OG4LY35.js","assets/preload-helper-BlTxHScW.js","assets/three.module-cPR_ZFD8.js","assets/three.core-DCtJyEzy.js","assets/lite-BKznOPEY.js","assets/sound-RFRPSRG3.js","assets/touch_axis-D5Nr649C.js"])))=>i.map(i=>d[i]);
import{_ as at}from"./preload-helper-BlTxHScW.js";import{W as Nt}from"./three.module-cPR_ZFD8.js";import{h as Gt,p as Ht,l as qt}from"./lite-BKznOPEY.js";import{S as me,a as Oe,C as wt,W as We,H as jt,M as Ne,P as Ge,b as oe,V as He,c as Vt,d as $t,L as fe,T as Ae,e as Qe,f as _e,N as Kt,g as Xt,h as Yt}from"./three.core-DCtJyEzy.js";import{s as Zt,a as Qt}from"./sound-RFRPSRG3.js";const Jt=new URLSearchParams(location.search).get("dzmarksfit")!=="0",d={barrelSrc:"/assets/hero/finder/barrel.webp",barrelGeo:"/assets/hero/finder/barrel.json",bulge:0,bulge2:0,chroma:.006,blur:.042,blurEdge:.5,taps:24,marksFit:.8,subject:[.46,.63],flow:.35,relief:160,flowRate:1,cocScreen:.1,goneAt:1.6,goneOver:1.4,bloomT:.72,bloomTGlow:.03,bloomS:0,bloomSGlow:18,wideFloor:.8,apFeather:.0114,apPadK:1.35,apSoft:.014},ea=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,ta=`
  precision highp float;

  uniform sampler2D uMap;      //  the picture behind the glass
  uniform vec2 uRes;
  uniform vec2 uSrcPx;
  uniform vec4 uAp;            //  the aperture in the barrel's uv: x0 y0 x1 y1
  uniform float uBarrelAspect;
  uniform float uSrcAspect;
  uniform float uOpen;         //  the PICTURE: 0 = in the aperture, 1 = the screen
  uniform float uFocus;        //  0 = wide open, 1 = sharp
  uniform float uBulge, uBulge2, uChroma, uBlur, uBlurEdge, uPicA;
  uniform float uWarpN;        //  the warp where the subject is, divided out
  uniform float uApGrow;       //  how far the barrel's hole has magnified
  uniform float uApPad;        //  how far past it the barrel is already opaque
  uniform float uApSoft;       //  the width of the picture's own release
  varying vec2 vUv;

  const int TAPS = ${d.taps};

  void main() {
    float sa = uRes.x / uRes.y;
    float ba = uBarrelAspect;

    /*  The aperture, carried back into screen uv so it can grow to the
     *  viewport.  Cover-fitted the same way the planes are, which is what
     *  makes this rectangle and the barrel's actual hole the same rectangle
     *  on any window shape.
     */
    vec2 a0 = uAp.xy, a1 = uAp.zw;
    if (sa > ba) { a0.y = 0.5 + (a0.y - 0.5) * (sa / ba); a1.y = 0.5 + (a1.y - 0.5) * (sa / ba); }
    else         { a0.x = 0.5 + (a0.x - 0.5) * (ba / sa); a1.x = 0.5 + (a1.x - 0.5) * (ba / sa); }
    vec2 o0 = mix(a0, vec2(0.0), uOpen);
    vec2 o1 = mix(a1, vec2(1.0), uOpen);

    vec2 ac = (o0 + o1) * 0.5, ah = (o1 - o0) * 0.5;
    vec2 q = (vUv - ac) / ah;                //  -1..1 across the aperture
    float r2 = dot(q, q);

    /*  Where the barrel's hole ACTUALLY is, which is not the same rectangle.
     *
     *  The hole travels: the wall it is cut in is a plane in front of a camera
     *  that is moving toward it, so it magnifies about the screen's centre.  It
     *  is also soft — the alpha was feathered when the layer was cut, and the
     *  plane is defocused on top of that — so it does not become opaque until
     *  some way outside its own edge.  uApGrow carries the first, uApPad the
     *  second, and both are measured in dolly() rather than assumed here.
     */
    vec2 h0 = mix(0.5 + (a0 - 0.5) * uApGrow, vec2(0.0), uOpen);
    vec2 h1 = mix(0.5 + (a1 - 0.5) * uApGrow, vec2(1.0), uOpen);
    vec2 hc = (h0 + h1) * 0.5, hx = (h1 - h0) * 0.5;

    /*  The aperture is a MASK, not a frame the picture is fitted into.
     *
     *  Fitting the picture INTO the aperture meant the fit had to change as the
     *  aperture opened — and because the aperture is 1.53:1 while the viewport
     *  is 2.00:1, only the vertical term moved: 0.762 up to 1.000 while the
     *  horizontal sat at 1.  A scale that moves on one axis is a SQUASH, and it
     *  ran through the whole entrance.
     *
     *  A hole does not resize what is behind it.  So the picture is drawn at
     *  screen scale from the first frame to the last and the aperture only
     *  decides how much of it can be seen, which leaves no axis for anything to
     *  stretch along.  It also unhooks the picture from uSrcAspect, which is
     *  what made a warm reload look different from a cold one: that number was
     *  latched at whatever moment the hero happened to become ready.
     *
     *  The bulge stays, because that IS the glass: an eyepiece is a magnifier,
     *  so what you see through it swells toward you and the edges pull in.
     *  Weighted to the fourth power — spread evenly it stops reading as glass
     *  and reads as a photograph someone distorted.
     */
    /*  NORMALISED AT THE SUBJECT, so releasing the glass changes its SHAPE and
     *  not its SIZE.
     *
     *  A radial warp does two things at once and they are not the same thing.
     *  It magnifies — the same everywhere along a circle — and it magnifies
     *  DIFFERENTLY along the radius than across it, which squashes anything
     *  sitting off-centre.  Computed at the camera's own position, the release
     *  used to hand back 11.2% of size and 30% of squash together, and the
     *  squash is the part that reads as a shape springing into place, because
     *  it is happening to something recognisable.
     *
     *  Dividing the whole warp by its value at the subject pins the subject's
     *  size at exactly one, at every moment, while leaving the radial-to-
     *  tangential ratio untouched — that ratio is a ratio and a common divisor
     *  cancels out of it.  So the straightening survives in full and the
     *  growing is gone.
     *
     *  What is left over has to go somewhere and it goes to the middle of the
     *  aperture, which at this framing is bare wood rather than the object.  A
     *  few per cent on a wood grain is not a thing anyone can see; the same few
     *  per cent on a camera is the whole complaint.
     */
    float warp = (1.0 + uBulge * r2 + uBulge2 * r2 * r2) / uWarpN;
    float ca = uChroma * r2 * r2;
    vec3 warpRGB = warp * vec3(1.0 + ca, 1.0, 1.0 - ca);

    /*  The only fit left is between the SOURCE and the viewport, and it is
     *  static: the 27 KB proxy is 1.78:1 and gets cover-fitted once, the hero
     *  canvas is the viewport's own shape and needs nothing.  Nothing here
     *  animates, so nothing here can squash.                                  */
    float va = uRes.x / uRes.y;
    vec2 cover = va > uSrcAspect ? vec2(1.0, uSrcAspect / va) : vec2(va / uSrcAspect, 1.0);

    /*  The disc.  Unweighted taps on a golden-angle spiral, reading a mip level
     *  whose texels are as wide as the spacing between them — so each tap
     *  covers its share of the disc instead of point-sampling a hole in it.
     *  Jittering the spiral instead only converts the holes into noise, and
     *  noise is exactly what a dissolve looks like.
     */
    float blur = uBlur * (1.0 - uFocus) * (1.0 + uBlurEdge * r2);
    float lod = max(0.0, log2(max(2.0 * blur * uSrcPx.x / sqrt(float(TAPS)), 1.0)));

    vec3 col = vec3(0.0);
    const float GA = 2.39996323;
    for (int i = 0; i < TAPS; i++) {
      float fi = float(i);
      float t = sqrt((fi + 0.5) / float(TAPS));
      float ang = fi * GA;
      vec2 off = vec2(cos(ang), sin(ang)) * t * blur * vec2(1.0, va);
      //  magnified about the APERTURE's centre, because that is where the eye is
      /*  Clamped to the texture, not INSIDE it.  Insetting by two thousandths
       *  put the outer two pixels of the frame on a different texel from the
       *  hero's, which is the only place the handover was not exact — 307
       *  channels out of six million, all of them on the border hairline.
       *  The source already wraps ClampToEdge, so the inset bought nothing. */
      vec2 br = 0.5 + (ac + (vUv - ac) * warpRGB.r - 0.5) * cover + off;
      vec2 bg = 0.5 + (ac + (vUv - ac) * warpRGB.g - 0.5) * cover + off;
      vec2 bb = 0.5 + (ac + (vUv - ac) * warpRGB.b - 0.5) * cover + off;
      col.r += texture2DLodEXT(uMap, clamp(br, 0.0, 1.0), lod).r;
      col.g += texture2DLodEXT(uMap, clamp(bg, 0.0, 1.0), lod).g;
      col.b += texture2DLodEXT(uMap, clamp(bb, 0.0, 1.0), lod).b;
    }
    col /= float(TAPS);

    /*  The etchings are NOT drawn here any more.  See matMarks: they have to
     *  land on top of the glow rather than inside it, or a frame with the glare
     *  wide open takes the frame lines and the load readout with it — measured,
     *  they were an unreadable white smear at any strength worth calling
     *  overflowing.  Crisp marks over a blown picture is what a finder pointed
     *  at something bright actually looks like.
     */

    /*  The picture does not stop at the aperture.  It stops UNDER THE BARREL.
     *
     *  It used to be cut with step(), and the cut landed exactly on the
     *  rectangle the aperture was measured as — which is the one place it must
     *  never land, because that is where the barrel's own alpha is passing
     *  through fifty per cent.  So the frame had, on the left and right edges,
     *  a one-pixel wall: measured off the recording, +26.07/255 in a single
     *  pixel, against a background gradient of 0.3/255 per pixel either side.
     *  Both halves were soft and they were butted against each other with a
     *  knife.  (Not top and bottom — there the mask is cover-fitted and the
     *  hole is not, so the mask was accidentally the larger of the two and the
     *  picture ended safely out of sight.  Which is exactly why only the
     *  vertical edges showed it.)
     *
     *  A soft edge cannot be built by softening the cut alone: a ramp centred
     *  on the same rectangle still shows, because the barrel above it is
     *  half-transparent for the whole width of the ramp.  The picture has to
     *  keep going until the barrel is FULLY opaque, and only then release.  So
     *  the mask is the hole, pushed outward by however far the feather and the
     *  defocus reach, and it releases over a width no sharper than the
     *  picture's own blur.  Nothing about that edge is ever visible; the only
     *  edge left in the frame is the barrel's, which is a photograph of one.
     *
     *  Distances are measured in pixels, not in uv — the y term is divided by
     *  the viewport aspect so a pad of a given size is the same number of
     *  pixels on every side.
     */
    vec2 pd = abs(vUv - hc) - hx;
    pd.y /= va;
    float sd = max(pd.x, pd.y);
    float insideAp = 1.0 - smoothstep(uApPad, uApPad + max(uApSoft, blur * 0.6), sd);
    vec3 out_ = col * insideAp;

    /*  The light coming in as the eye leaves the eyepiece.
     *
     *  A rubber cup against the face is a light seal; the instant it goes, the
     *  room gets in.  So this is not a transition effect bolted on, it is the
     *  one thing that physically HAS to happen at that moment — which is why it
     *  reads rather than decorates.  Warm, strongest around the rim where the
     *  cup was, and over almost as fast as it arrives.
     */

    /*  The flood contributes alpha in PROPORTION to itself.  Forcing the layer
     *  fully opaque whenever any leak existed meant the finder never became
     *  transparent at all — the picture could not be handed back, and the last
     *  drawn frame measured 100% opaque with the barrel already gone.        */
    float outA = mix(1.0, uPicA, insideAp);

    gl_FragColor = vec4(out_, outA);
    #include <colorspace_fragment>
  }
`;function aa(e,t,a,n){if(e.clearRect(0,0,t,a),n.probe){e.strokeStyle="rgba(120,230,255,0.95)",e.lineWidth=4,e.beginPath(),e.moveTo(t/2,0),e.lineTo(t/2,a),e.moveTo(0,a/2),e.lineTo(t,a/2),e.stroke(),e.strokeRect(2,2,t-4,a-4);return}const m="rgba(236, 214, 168, ",p="rgba(232, 86, 62, ",u=g=>g*a;e.lineWidth=Math.max(2,u(.0055)),e.lineCap="butt";const h=u(.075),S=u(.095);e.strokeStyle=m+"0.55)";for(const[g,T]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const U=t/2+g*(t/2-h),w=a/2+T*(a/2-h);e.beginPath(),e.moveTo(U-g*S,w),e.lineTo(U,w),e.lineTo(U,w-T*S),e.stroke()}const M=u(.115),E=u(.155);e.strokeStyle=m+"0.62)";for(const g of[-1,1]){const T=t/2+g*M;e.beginPath(),e.moveTo(T-g*u(.022),a/2-E),e.lineTo(T,a/2-E),e.lineTo(T,a/2+E),e.lineTo(T-g*u(.022),a/2+E),e.stroke()}const _=12,k=t*.34,$=t/2-k/2,P=a-u(.215),D=n.progress*_;for(let g=0;g<_;g++){const T=$+g/(_-1)*k,U=g<D,w=g%3===0,H=U?g>=_-2?.95:.85:.13;e.strokeStyle=(U&&g>=_-2?p:m)+H+")",e.beginPath(),e.moveTo(T,P),e.lineTo(T,P-u(w?.055:.032)),e.stroke()}const K=u(.058);e.font=`600 ${K}px ui-monospace, Consolas, monospace`,e.textBaseline="alphabetic",e.fillStyle=p+"0.92)",e.textAlign="center",e.fillText(n.label,t/2,a-u(.135)),e.font=`500 ${K*.86}px ui-monospace, Consolas, monospace`,e.fillStyle=m+"0.5)",e.textAlign="left",e.fillText("f 2.0",$-u(.12),a-u(.135)),e.textAlign="right",e.fillText("1/60",$+k+u(.12),a-u(.135)),e.font=`600 ${K*.72}px ui-monospace, Consolas, monospace`,e.fillStyle=m+"0.48)",e.textAlign="left",e.letterSpacing=`${u(.016)}px`,e.fillText("KINORIA",u(.085),u(.255)),e.letterSpacing="0px"}const kt=e=>e<0?0:e>1?1:e,oa=e=>{const t=kt(e);return t*t*(3-2*t)};function ra(e){const t=new Nt({canvas:e,antialias:!1,alpha:!0,premultipliedAlpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:new URLSearchParams(location.search).get("dzpdb")==="1"});t.setClearColor(0,0),t.outputColorSpace=me,Gt(t,"finder",()=>{De=!0});const a=new Oe,n=new wt,m={depthBuffer:!1,stencilBuffer:!1,type:jt};let p=new We(2,2,m);const u=5,h=Array.from({length:u},()=>({a:new We(2,2,m),b:new We(2,2,m)})),S=[6,10,14,18,22],M=new Ne(new Ge(2,2),null),E=new Oe().add(M),_=new wt,k="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }",$=new oe({uniforms:{tSrc:{value:null},uT:{value:.72}},vertexShader:k,fragmentShader:`precision highp float; varying vec2 vUv;
      uniform sampler2D tSrc; uniform float uT;
      void main(){ vec4 c = texture2D(tSrc, vUv);
        float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor = vec4(c.rgb * smoothstep(uT, uT + 0.06, l), 1.0); }`}),P=S.map(r=>{const o=[];for(let i=0;i<r;i++)o.push(.39894*Math.exp(-.5*i*i/(r/3)**2)/(r/3));return new oe({defines:{R:r},uniforms:{tSrc:{value:null},uInv:{value:new He},uDir:{value:new He(1,0)},uCo:{value:o}},vertexShader:k,fragmentShader:`precision highp float; varying vec2 vUv;
        uniform sampler2D tSrc; uniform vec2 uInv, uDir; uniform float uCo[R];
        void main(){ vec3 s = texture2D(tSrc, vUv).rgb * uCo[0]; float w = uCo[0];
          for (int i = 1; i < R; i++) { float c = uCo[i]; vec2 o = uDir * uInv * float(i);
            s += (texture2D(tSrc, vUv + o).rgb + texture2D(tSrc, vUv - o).rgb) * c; w += 2.0 * c; }
          gl_FragColor = vec4(s / w, 1.0); }`})}),D=new oe({transparent:!0,uniforms:{tSrc:{value:null},t0:{value:null},t1:{value:null},t2:{value:null},t3:{value:null},t4:{value:null},uStr:{value:0},uWide:{value:.8}},vertexShader:k,fragmentShader:`precision highp float; varying vec2 vUv;
      uniform sampler2D tSrc, t0, t1, t2, t3, t4; uniform float uStr, uWide;
      /*  uWide shifts the WEIGHTING between the levels, it is not a radius.
       *  At 0 the fine level dominates and the glow follows edges; at 1 the
       *  coarse ones do and it is a wash the width of the frame.  Same shape
       *  three's own bloom uses, and for the same reason.                    */
      float lev(float f) { return mix(f, 1.2 - f, uWide); }
      void main(){ vec4 c = texture2D(tSrc, vUv);
        vec3 b = lev(1.0) * texture2D(t0, vUv).rgb
               + lev(0.8) * texture2D(t1, vUv).rgb
               + lev(0.6) * texture2D(t2, vUv).rgb
               + lev(0.4) * texture2D(t3, vUv).rgb
               + lev(0.2) * texture2D(t4, vUv).rgb;
        b *= uStr;
        /*  Bloom carries its own alpha, so a glow can appear over a part of
         *  the layer that is otherwise transparent — which is the whole point
         *  during the handover, when the picture has already been given back. */
        gl_FragColor = vec4(c.rgb + b, clamp(c.a + max(b.r, max(b.g, b.b)), 0.0, 1.0));
        #include <colorspace_fragment> }`}),K=new oe({transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{uMarks:{value:null},uRes:{value:null},uAp:{value:null},uBarrelAspect:{value:null},uOpen:{value:null},uMarks0:{value:null},uMarksFit:{value:null},uBlur:{value:null},uBlurEdge:{value:null},uFocus:{value:null},uMarksNarrow:{value:Jt?1:0}},vertexShader:k,fragmentShader:`precision highp float; varying vec2 vUv;
      uniform sampler2D uMarks;
      uniform vec2 uRes; uniform vec4 uAp;
      uniform float uBarrelAspect, uOpen, uMarks0, uMarksFit, uBlur, uBlurEdge, uFocus, uMarksNarrow;
      void main() {
        if (uMarks0 <= 0.002) discard;
        float sa = uRes.x / uRes.y, ba = uBarrelAspect;
        vec2 a0 = uAp.xy, a1 = uAp.zw;
        if (sa > ba) { a0.y = 0.5 + (a0.y - 0.5) * (sa / ba); a1.y = 0.5 + (a1.y - 0.5) * (sa / ba); }
        else         { a0.x = 0.5 + (a0.x - 0.5) * (ba / sa); a1.x = 0.5 + (a1.x - 0.5) * (ba / sa); }
        vec2 o0 = mix(a0, vec2(0.0), uOpen), o1 = mix(a1, vec2(1.0), uOpen);
        vec2 ac = (o0 + o1) * 0.5, ah = (o1 - o0) * 0.5;
        vec2 q = (vUv - ac) / ah;
        /*  On a window narrower than the aperture -- a phone held upright, where the barrel is fitted by its height and
         *  the aperture runs 1.27 screens wide -- the marks at 0.8 of it ran off the right edge and sat 13 px right of
         *  the middle (the aperture is right of the photograph's centre).  There they are held inside 0.88 of the width
         *  and centred on it, both axes scaled alike so they keep their shape (2026-09-26, the owner's S23: "the aim
         *  leans right").  The closed aperture decides it and the correction runs out as the finder opens, so the
         *  marks never jump.  ?dzmarksfit=0 = as before.                                                         */
        vec2 mh = ah * uMarksFit, mc = ac;
        float h0 = (a1.x - a0.x) * 0.5 * uMarksFit;
        if (uMarksNarrow > 0.5 && h0 > 0.44) { mh *= mix(0.44 / h0, 1.0, uOpen); mc.x = mix(0.5, ac.x, uOpen); }
        vec2 muv = 0.5 + 0.5 * (vUv - mc) / mh;
        if (muv.x <= 0.0 || muv.x >= 1.0 || muv.y <= 0.0 || muv.y >= 1.0) discard;
        /*  A fifth of the picture's blur.  They do not take the taking lens's
         *  defocus, but pin-sharp against a picture this soft they stop being
         *  glass and start being a HUD.                                       */
        float mb = uBlur * (1.0 - uFocus) * (1.0 + uBlurEdge * dot(q, q)) * 0.20;
        vec4 m = texture2D(uMarks, muv) * 0.40;
        m += texture2D(uMarks, muv + vec2( mb, 0.0)) * 0.15;
        m += texture2D(uMarks, muv + vec2(-mb, 0.0)) * 0.15;
        m += texture2D(uMarks, muv + vec2(0.0,  mb)) * 0.15;
        m += texture2D(uMarks, muv + vec2(0.0, -mb)) * 0.15;
        gl_FragColor = vec4(m.rgb / max(m.a, 1e-4), m.a * uMarks0);
        #include <colorspace_fragment>
      }`});function g(r,o,i,b){return new oe({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uMap:{value:r},uCoC:{value:0},uFade:{value:1},uPx:{value:o},uAspect:{value:o/i},uFlowT:{value:0},uFlowAmp:{value:d.flow},uRelief:{value:d.relief},uFlowRate:{value:d.flowRate},uFlowSeed:{value:b}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fragmentShader:`
        precision highp float;
        uniform sampler2D uMap;
        uniform float uCoC, uFade, uPx, uAspect, uFlowT, uFlowAmp, uRelief, uFlowSeed, uFlowRate;
        varying vec2 vUv;
        float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
        void main() {
          vec4 c = vec4(0.0);
          float lodC = max(0.0, log2(max(uCoC * uPx / 3.0, 1.0)));
          if (uCoC < 0.0015) { c = texture2D(uMap, vUv); }
          else {
            float lod = lodC;
            const float GA = 2.39996323;
            for (int i = 0; i < 12; i++) {
              float fi = float(i);
              float t = sqrt((fi + 0.5) / 12.0);
              float a = fi * GA;
              vec2 o = vec2(cos(a), sin(a) * uAspect) * t * uCoC;
              c += texture2DLodEXT(uMap, vUv + o, lod);
            }
            c /= 12.0;
          }
          /*  ── THE LIGHT MOVING ON THE WALLS ──────────────────────────
           *
           *  This used to be rgb *= 1 + flow: a number added to every pixel
           *  of the barrel at once.  A whole wall getting brighter together
           *  is not light moving across a surface, it is a lamp being turned
           *  up, and that is exactly how it read — nothing in the frame
           *  looked like it had a shape.
           *
           *  What makes a surface look alive under a moving light is that
           *  the two sides of every ridge do OPPOSITE things: the side
           *  facing the light gains and the side away from it loses, and the
           *  boundary between them travels.  So the normal has to be in it.
           *  There is no normal map here and there does not need to be — the
           *  photograph's own luminance is the relief, and its gradient is
           *  the slope.  Four taps, at the same mip the colour came from, so
           *  the relief softens with the defocus instead of crawling
           *  underneath it.
           *
           *  Normalised by the flat response, so a surface with no gradient
           *  is multiplied by exactly one and nothing drifts.  The same
           *  construction the print sheet uses, for the same reason.
           */
          if (uFlowAmp > 0.0001 && c.a > 0.004) {
            vec2 e = vec2(1.5, 1.5 * uAspect) / uPx;
            float lx0 = lum(texture2DLodEXT(uMap, vUv - vec2(e.x, 0.0), lodC).rgb);
            float lx1 = lum(texture2DLodEXT(uMap, vUv + vec2(e.x, 0.0), lodC).rgb);
            float ly0 = lum(texture2DLodEXT(uMap, vUv - vec2(0.0, e.y), lodC).rgb);
            float ly1 = lum(texture2DLodEXT(uMap, vUv + vec2(0.0, e.y), lodC).rgb);
            vec3 n = normalize(vec3((lx0 - lx1) * uRelief, (ly0 - ly1) * uRelief, 1.0));
            /*  One sweep of the light per 6.3 seconds at rate 1, so the
             *  entrance sees most of a single pass rather than a loop.  The
             *  first version ran at 0.31 rad/s and moved the walls by
             *  0.01/255 between frames — measured, not guessed, and exactly
             *  the same nothing the brightness version produced.          */
            float t = uFlowT * uFlowRate + uFlowSeed;
            vec3 L = normalize(vec3(0.62 * sin(t), 0.52 * sin(t * 0.74 + 1.3), 0.80));
            c.rgb *= 1.0 + uFlowAmp * (dot(n, L) / max(L.z, 1e-3) - 1.0);
          }
          gl_FragColor = vec4(c.rgb, c.a * uFade);
          #include <colorspace_fragment>
        }`})}const T=new Oe,U=.62,w=new Vt(43.6,1,.01,12);w.position.set(0,0,U);const H=[];let Pe=null;const dt=1024,mt=672,Le=document.createElement("canvas");Le.width=dt,Le.height=mt;const Ot=Le.getContext("2d"),ie=new $t(Le);ie.colorSpace=me,ie.minFilter=fe,ie.generateMipmaps=!1;const I=new Ae;I.colorSpace=me,I.minFilter=Qe,I.magFilter=fe,I.generateMipmaps=!0,I.wrapS=I.wrapT=_e;const Be=new URLSearchParams(location.search).get("dzsrcfast")!=="0";let q=null,De=!1;const z=new Ae;z.colorSpace=Kt,z.minFilter=z.magFilter=Xt,z.generateMipmaps=!1,z.wrapS=z.wrapT=_e;const te=new We(2,2,{depthBuffer:!1,stencilBuffer:!1,colorSpace:me,minFilter:Qe,magFilter:fe,generateMipmaps:!0,wrapS:_e,wrapT:_e}),Xe=new oe({uniforms:{uRaw:{value:z}},vertexShader:"void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`precision highp float; uniform highp sampler2D uRaw;
      vec3 dec(vec3 s) { return mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), s)); }
      void main(){ vec4 c = texelFetch(uRaw, ivec2(gl_FragCoord.xy), 0); gl_FragColor = vec4(dec(c.rgb), c.a); }`,depthTest:!1,depthWrite:!1});function ft(r){if(q=r,!Be){I.image=r,I.needsUpdate=!0;return}z.image=r,z.needsUpdate=!0,De=!0}const O=new Ae;O.colorSpace=me,O.minFilter=fe,O.magFilter=fe,O.generateMipmaps=!1,O.wrapS=O.wrapT=_e;const c={uMap:{value:Be?te.texture:I},uBarrel:{value:O},uMarks:{value:ie},uRes:{value:new He(1,1)},uSrcPx:{value:new He(900,507)},uAp:{value:new Yt(.312,.302,.712,.768)},uBarrelAspect:{value:1672/941},uSrcAspect:{value:16/9},uOpen:{value:0},uExit:{value:0},uPicA:{value:1},uMarksFit:{value:d.marksFit},uFlow:{value:0},uFlowAmp:{value:d.flow},uFocus:{value:0},uMarks0:{value:1},uBulge:{value:d.bulge},uBulge2:{value:d.bulge2},uChroma:{value:d.chroma},uBlur:{value:d.blur},uBlurEdge:{value:d.blurEdge},uWarpN:{value:1},uApGrow:{value:1},uApPad:{value:.03},uApSoft:{value:d.apSoft}},pt=new oe({vertexShader:ea,fragmentShader:ta,uniforms:c});for(const r of["uMarks","uRes","uAp","uBarrelAspect","uOpen","uMarks0","uMarksFit","uBlur","uBlurEdge","uFocus"])K.uniforms[r]=c[r];a.add(new Ne(new Ge(2,2),pt));const Wt=new URLSearchParams(location.search).get("markquant")!=="0";let ye={tick:-1,progress:-1,label:""};return{renderer:t,uni:c,FINDER:d,uploadEarly:!1,progs(){try{return(t.info.programs||[]).map(r=>[r.name,r.usedTimes,r.cacheKey])}catch{return[]}},prime(){return Ht(t)},warm(r={}){const o=t.getRenderTarget(),i=[],b=(l,s,A)=>{t.setRenderTarget(A),i.push(typeof t.compileAsync=="function"?t.compileAsync(l,s):(t.compile(l,s),Promise.resolve()))};try{if(b(a,n,p),H.length)b(T,w,p);else if(r.planes){const s=new Oe;s.add(new Ne(new Ge(1,1),g(new Ae,1,1,0))),b(s,w,p)}const l=M.material;for(const s of[$,...P,D,K])M.material=s,b(E,_,s===D||s===K?null:h[0].a);Be&&(M.material=Xe,b(E,_,te)),M.material=l}catch(l){console.warn("[finder] warm failed",l)}finally{t.setRenderTarget(o)}return Promise.all(i).then(()=>i.length,()=>i.length)},resize(r,o,i=1){t.setPixelRatio(i),t.setSize(r,o,!1),c.uRes.value.set(r*i,o*i)},addPlane(r,o){const i=new Ae(r);if(i.colorSpace=me,i.minFilter=Qe,i.magFilter=fe,i.generateMipmaps=!0,i.needsUpdate=!0,this.uploadEarly)try{t.initTexture(i)}catch{}const b=g(i,r.width,r.height,H.length*2.7),l=new Ne(new Ge(1,1),b);l.position.z=o,l.renderOrder=o*1e3,T.add(l);const s={mesh:l,mat:b,z:o};return H.push(s),(!Pe||o<Pe.z)&&(Pe=s),l},setBarrel(r,o){O.image=r,O.needsUpdate=!0,c.uBarrelAspect.value=o.W/o.H,c.uAp.value.set(o.aperture.x0,1-o.aperture.y1,o.aperture.x1,1-o.aperture.y0)},setSource(r,o){ft(r),c.uSrcAspect.value=o||r.width/r.height,c.uSrcPx.value.set(r.width,r.height)},touchSource(r=!0){const o=q;o&&o.width&&(c.uSrcPx.value.x!==o.width||c.uSrcPx.value.y!==o.height)&&(c.uSrcPx.value.set(o.width,o.height),c.uSrcAspect.value=o.width/o.height),r&&o&&ft(o)},setState({open:r=0,exit:o=0,focus:i=0,progress:b=0,label:l="",marks:s=1,pic:A=1,probe:L=!1,time:X=0,focusK:Ue=0}){const Y=d;c.uOpen.value=r,c.uExit.value=o,c.uPicA.value=A,c.uFlow.value=X;for(const de of H)de.mat.uniforms.uFlowT.value=X,de.mat.uniforms.uFlowAmp.value=d.flow,de.mat.uniforms.uRelief.value=d.relief,de.mat.uniforms.uFlowRate.value=d.flowRate;c.uFocus.value=i,c.uMarks0.value=s;const ae=1-oa(Ue);c.uBulge.value=Y.bulge*ae,c.uBulge2.value=Y.bulge2*ae,c.uChroma.value=Y.chroma*ae;const Ie=c.uAp.value,xe=c.uRes.value.x/c.uRes.value.y,Se=c.uBarrelAspect.value;let le=Ie.x,ue=Ie.y,ce=Ie.z,he=Ie.w;xe>Se?(ue=.5+(ue-.5)*(xe/Se),he=.5+(he-.5)*(xe/Se)):(le=.5+(le-.5)*(Se/xe),ce=.5+(ce-.5)*(Se/xe)),le+=(0-le)*r,ue+=(0-ue)*r,ce+=(1-ce)*r,he+=(1-he)*r;const vt=(Y.subject[0]-(le+ce)*.5)/((ce-le)*.5),gt=(Y.subject[1]-(ue+he)*.5)/((he-ue)*.5),Ye=vt*vt+gt*gt;c.uWarpN.value=1+c.uBulge.value*Ye+c.uBulge2.value*Ye*Ye;let ze=b;if(Wt){const de=b*12;ze=0;for(let Ze=0;Ze<12;Ze++)Ze<de&&ze++}(ze!==ye.tick||l!==ye.label||L!==ye.probe)&&(ye={tick:ze,progress:b,label:l,probe:L},aa(Ot,dt,mt,ye),ie.needsUpdate=!0)},render(){const r=c.uRes.value.x,o=c.uRes.value.y;if(p.width!==r||p.height!==o){p.setSize(r,o);let s=Math.max(2,r>>1),A=Math.max(2,o>>1);for(let L=0;L<u;L++)h[L].a.setSize(s,A),h[L].b.setSize(s,A),P[L].uniforms.uInv.value.set(1/s,1/A),s=Math.max(2,s>>1),A=Math.max(2,A>>1)}Be&&De&&q&&q.width>0&&q.height>0&&((te.width!==q.width||te.height!==q.height)&&te.setSize(q.width,q.height),M.material=Xe,t.setRenderTarget(te),t.render(E,_),De=!1),t.setRenderTarget(p),t.autoClear=!0,t.render(a,n),H.length&&(t.autoClear=!1,t.render(T,w)),t.autoClear=!0;const i=(s,A)=>{M.material=s,t.setRenderTarget(A),t.render(E,_)},b=D.uniforms.uStr.value>.001;$.uniforms.tSrc.value=p.texture,b&&i($,h[0].a);let l=h[0].a.texture;for(let s=0;b&&s<u;s++)P[s].uniforms.tSrc.value=l,P[s].uniforms.uDir.value.set(1,0),i(P[s],h[s].b),P[s].uniforms.tSrc.value=h[s].b.texture,P[s].uniforms.uDir.value.set(0,1),i(P[s],h[s].a),l=h[s].a.texture;D.uniforms.tSrc.value=p.texture;for(let s=0;s<u;s++)D.uniforms["t"+s].value=h[s].a.texture;i(D,null),t.autoClear=!1,i(K,null),t.autoClear=!0},setGlow(r){const o=r<0?0:r>1?1:r;$.uniforms.uT.value=d.bloomT+(d.bloomTGlow-d.bloomT)*o,D.uniforms.uStr.value=d.bloomS+(d.bloomSGlow-d.bloomS)*Math.pow(o,1.8),D.uniforms.uWide.value=d.wideFloor+(1-d.wideFloor)*o},dolly(r,o){w.aspect=o,w.updateProjectionMatrix(),w.position.z=U-r;const i=c.uBarrelAspect.value,b=Math.tan(w.fov*Math.PI/360);for(const l of H){const s=w.position.z-l.z;if(s<=.004){l.mesh.visible=!1;continue}if(l.mesh.visible=!0,!l.base||l.baseAspect!==o){const X=U-l.z,Ue=2*b*X,Y=Ue*o,ae=o>i?Y:Ue*i;l.base={w:ae,h:ae/i,d0:X,sx:ae/Y},l.baseAspect=o}l.mesh.scale.set(l.base.w,l.base.h,1);const A=l.base.d0/s,L=Math.min(d.cocScreen/A,Math.max(0,1/s-1/l.base.d0)*.055);if(l.mat.uniforms.uCoC.value=L,l.mat.uniforms.uFade.value=1-kt((A-d.goneAt)/d.goneOver),l===Pe){const X=l.base.d0/s;c.uApGrow.value=X,c.uApPad.value=Math.min(.06,(d.apFeather+L)*d.apPadK*l.base.sx*X)}}},planeSpan(){const r=Math.tan(w.fov*Math.PI/360);return H.map(o=>{const i=w.position.z-o.z;return{z:o.z,d:+i.toFixed(3),visible:o.mesh.visible,d0:o.base?+o.base.d0.toFixed(3):null,scaleX:+o.mesh.scale.x.toFixed(4),aspect:+w.aspect.toFixed(4),span:i>0?+(o.mesh.scale.x/(2*r*i*w.aspect)).toFixed(3):null,coc:+o.mat.uniforms.uCoC.value.toFixed(4),fade:+o.mat.uniforms.uFade.value.toFixed(3)}})},dispose(){pt.dispose(),I.dispose(),z.dispose(),te.dispose(),Xe.dispose(),O.dispose(),ie.dispose(),t.dispose()}}}const na={};Zt("intro");const B=new URLSearchParams(window.__kaddr?window.__kaddr.search:location.search),y=(e,t)=>B.has(e)?Number(B.get(e)):t,sa=(e,t=!1)=>B.has(e)?B.get(e)!=="0":t,Ft="/assets/hero/plate/hero_frame1_proxy.webp",Mt=B.get("resume")==="exposed",Me=B.get("resume")==="hero",J=B.get("resume")==="details",Ve=Mt||Me||J,re={minHold:y("minhold",1.15),settle:y("settle",.18),pull:y("pull",1.05),overlap:y("overlap",.82),open:y("open",.72),openEnd:y("openend",1)},R=document.getElementById("stage"),bt=document.getElementById("load");bt&&(bt.style.display="none");const Te=Mt?document.createElement("div"):null;if(Te){Te.style.cssText="position:fixed;inset:0;z-index:8;background:#e0d1bd;pointer-events:none;opacity:1;transition:opacity .45s ease",document.body.appendChild(Te);let e=!1;const t=()=>{e||(e=!0,Te.style.opacity="0",setTimeout(()=>Te.remove(),1e3))};addEventListener("loop:resumed",()=>{let a=3;const n=()=>--a<=0?t():requestAnimationFrame(n);requestAnimationFrame(n)},{once:!0}),setTimeout(t,/[?&]dzresumedress=0(&|$)/.test(location.search)?4e3:8e3)}const Ct=Me&&B.get("dzhomerail")!=="0",ia=J&&B.get("dzdetailsrail")!=="0",la=J&&B.get("dzdetailsstart")!=="0",Pt=Ct?document.getElementById("home-entry-proxy"):null;(Ct||ia)&&at(async()=>{const{makeRail:e}=await import("./rail-DPOyqdsw.js");return{makeRail:e}},[]).then(({makeRail:e})=>{const t=e();if(t.pin(!0),t.at(0,0),la&&typeof t.wait=="function"&&!window.__detailsLanded){const a=window.__krHandover;a&&a.i===0?t.wait(0,{now:!0,base:a.base,fin:a.fin}):t.wait(0,{soon:!0}),addEventListener("loop:resumed",()=>t.drawn(0),{once:!0})}for(const a of["kr-handover","kr-handover-css"]){const n=document.getElementById(a);n&&n.remove()}}).catch(e=>console.error("[intro] resume rail",e));const G=Me?Pt||document.createElement("img"):J?document.getElementById("details-entry-dark")||document.getElementById("details-entry-proxy"):null;G&&Me&&!Pt&&(G.src=Ft,G.alt="",G.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;z-index:3;pointer-events:none",R.appendChild(G));const Je=J?y("dzcovercap",12):0,ua=25,yt=y("dzcoverfade",1)>0,Lt=performance.now();let ot=!1;function rt(e,t,a){if(!e||ot)return;if(ot=!0,a&&console.log("[intro] cover lifted ("+a+") at +"+Math.round(performance.now()-Lt)+" ms"),!t){let p=3;const u=()=>--p<=0?e.remove():requestAnimationFrame(u);requestAnimationFrame(u);return}let n=2;const m=()=>{if(--n>0){requestAnimationFrame(m);return}e.style.transition="opacity 320ms linear",e.style.opacity="0",setTimeout(()=>e.remove(),380)};requestAnimationFrame(m)}if(J&&G){const e=()=>rt(G,yt,"landed");window.__detailsLanded?e():addEventListener("loop:resumed",e,{once:!0}),Je>0&&setTimeout(function t(){if(ot)return;let a=!1,n=!1;try{a=!!(window.__seam&&window.__seam.state&&window.__seam.state.flow),n=window.__seam&&window.__seam.landing===!0}catch{a=!1}if(!a||n&&performance.now()-Lt<ua*1e3){setTimeout(t,250);return}try{window.__seam?.startDetails?.()}catch{}rt(G,yt,"cap "+Je+" s, landed "+!!window.__detailsLanded)},Je*1e3)}const ee=document.createElement("canvas");ee.style.cssText="position:absolute;inset:0;width:100%;height:100%;z-index:3"+(Ve?";display:none":"");R.appendChild(ee);const f=ra(ee);window.__finderProgs=()=>f.progs?f.progs():[];const ct=y("dzfinderwarm",1)>0;f.uploadEarly=ct;const Ce=Ve&&y("dzfinderidle",1)>0,Bt=Ce?Promise.resolve(0):f.warm?f.warm({planes:ct}):Promise.resolve(0);Ce||Bt.then(e=>console.log("[finder] warmed "+e+" passes"));const Fe=Math.min(devicePixelRatio||1,y("dpr",qt("dzlitedpr")?1.5:2)),be=()=>f.resize(R.clientWidth,R.clientHeight,Fe);be();addEventListener("resize",be);if(B.get("dzresizewatch")!=="0"){let e=innerWidth,t=innerHeight,a=!1,n=0;const m=()=>innerWidth>0&&innerHeight>0&&(innerWidth!==e||innerHeight!==t),p=()=>{if(m()){a=!0,n++,console.log("[intro] the window settled at "+innerWidth+"x"+innerHeight+" after "+e+"x"+t+" -- resize again");try{dispatchEvent(new Event("resize"))}finally{a=!1}}},u=()=>{for(const h of[120,450,1e3])setTimeout(p,h)};addEventListener("resize",()=>{e=innerWidth,t=innerHeight,a||u()}),addEventListener("orientationchange",u),setInterval(()=>{!document.hidden&&!document.documentElement.dataset.benchRoom&&p()},1e3),window.__resizeWatch={get sent(){return n},get seen(){return[e,t]}}}const et=e=>new Promise((t,a)=>{const n=new Image;n.onload=()=>t(n),n.onerror=()=>a(new Error(`could not load ${e}`)),n.src=e}),F=document.createElement("canvas"),qe=F.getContext("2d",{alpha:!1});let pe=0;const ca=y("srcfade",.45);let Z=null;function Dt(){const e=v?v.width:Math.round(R.clientWidth*Fe),t=v?v.height:Math.round(R.clientHeight*Fe);return e>0&&t>0&&(F.width!==e||F.height!==t)?(F.width=e,F.height=t,!0):!1}let nt=!0;const ha=y("dzsrcup",1)>0;function da(e){const t=Dt(),a=F.width,n=F.height;if(!(!a||!n||pe>=1&&v||!(v&&v.width>0&&v.height>0)&&!t&&!nt)){if(nt=!1,Z){const p=Math.max(a/Z.width,n/Z.height),u=Z.width*p,h=Z.height*p;qe.drawImage(Z,(a-u)/2,(n-h)/2,u,h)}return v&&v.width>0&&v.height>0&&(pe=Math.min(1,pe+e/ca),qe.globalAlpha=pe,qe.drawImage(v,0,0),qe.globalAlpha=1,pe>=1&&f.setSource(v,v.width/v.height)),(t||pe<1)&&f.setSource(F,a/n),!0}}let Ke=0,N=0,ge=!1,v=null,x="load",xt=!1;function ma(){if(xt||(xt=!0,new URLSearchParams(location.search).get("dzdetearly")==="0"))return;const e=new URLSearchParams(location.search).get("dzhandscan"),t=(e===null?1:+e)>.5?"/assets/models/loop_hand_scan_ktx2.glb":"/assets/models/loop_hand_arm_ktx2.glb";try{for(const a of["/assets/models/loop_camera_premwhite_eye_ktx2_2048.glb",t,"/basis/basis_transcoder.js","/basis/basis_transcoder.wasm"]){const n=document.createElement("link");n.rel="preload",n.as="fetch",n.crossOrigin="anonymous",n.href=a;try{n.fetchPriority="low"}catch{}document.head.appendChild(n)}}catch{}}let V=0,C=0,Q=0,ne=0,se=1,W=0,Ee=0,je=0,st=1;const St=y("zoomin",1),it=y("zoomout",1),Ut=y("dolly",.95),fa=y("parallax",.055),At=y("glowfloor",.28);performance.now();addEventListener("loop:progress",e=>{const{done:t,total:a}=e.detail;Ke=Math.min(1,t/a)});function pa(e,t){const a=1-t*.55;return(Math.sin(e*1.7)*.055+Math.sin(e*.63+1.1)*.085)*a}const ve=e=>e*e*(3-2*e);let lt=0;const _t=e=>(lt+(1-lt)*ve(e))*(1+Math.sin(e*Math.PI)*.16),j=e=>e<0?0:e>1?1:e;let ut=performance.now(),we=!1,Re=0,$e=1;function It(e){if(Ce){Re+=e,V+=e,x!=="done"&&ge&&v&&Rt();return}Re+=e;const t=Re;window.__baked?.syncSize?.();const a=da(e),n=R.clientWidth,m=R.clientHeight;if(n>0&&m>0&&(ee.width!==Math.round(n*Fe)||ee.height!==Math.round(m*Fe))&&be(),N+=(Ke-N)*Math.min(1,e*4.5),V+=e,Ve&&x!=="done"&&ge&&v){Rt();return}if(x==="load")C=j(.1+N*.26+pa(t,N)),ge&&N>.995&&t>re.minHold&&(x="settle",V=0);else if(x==="settle")V>=re.settle&&(x="pull",V=0,lt=C,ma());else if(x==="pull"){W=j(W+e/re.pull);const h=W;C=_t(h),se=1-ve(h),h>=re.overlap&&(x="open",V=0)}else if(x==="open"){W=j(W+e/re.pull),C=_t(W),se=1-ve(W);const h=j(V/re.open);if(je=h,Q=ve(j(h/.78)),ne=Ut*(.2*h+.8*h*h),st=St+(it-St)*h,window.__baked?.setZoom?.(st),h>=re.openEnd){x="done",Ve||Qt("hero_settle"),ht();return}}window.__baked?.setParallax?.(fa*(x==="open"?1-ve(j(je/.92)):1));const p=x==="open"?ve(j(je/.72)):0;Ee=(At+(1-At)*Math.pow(j(1-C),.8))*(1-p),$e=Math.max(1-C,j((1-Q)*4),Ee)>.002?1:0,f.dolly(ne,(R.clientWidth||1)/(R.clientHeight||1)),f.setGlow(Ee),f.setState({open:Q,exit:ne,focus:C,marks:se,focusK:W,time:Re,pic:$e,progress:N,label:`${Math.round(N*100)}%`}),v&&window.__baked.tick(e),f.touchSource(!ha||!!v||!!a),f.render()}let Tt=!1;function va(){Tt||(Tt=!0,document.documentElement.classList.add("intro-drawn"),setTimeout(()=>{const e=document.getElementById("boot");e&&e.remove()},700))}function ke(e){va();const t=Math.min((e-ut)/1e3,.05);ut=e,It(t),!we&&x!=="done"&&requestAnimationFrame(ke)}function Rt(){x="done",V=0,C=1,W=1,Q=1,je=1,se=0,Ee=0,ne=Ut,st=it,$e=0,window.__baked?.setZoom?.(it),window.__baked?.setParallax?.(0),ht(),G&&!J&&rt(G,!1),console.log(Me?"[intro] home -- the entrance did not run":J?"[intro] details -- the entrance did not run":"[intro] resumed -- the entrance did not run")}function ht(){ee.style.display="none",window.__baked?.resume?.(),dispatchEvent(new CustomEvent("loop:entered")),ga&&!we&&setTimeout(wa,1e3)}const ga=y("dzfinderfree",1)>0;let Et=!1;function wa(){if(!(Et||we||x!=="done"||ee.style.display!=="none")){Et=!0,removeEventListener("resize",be),f.renderer.__released=!0;try{f.renderer.forceContextLoss()}catch{}try{f.dispose()}catch{}F.width=1,F.height=1,Z=null,console.log("[intro] the eyepiece's context given back")}}const tt="/assets/hero/finder/";if(!Ce){const[e,t,a,n]=await Promise.all([et(d.barrelSrc),fetch(d.barrelGeo).then(S=>S.json()),fetch(tt+"barrel_layers.json").then(S=>S.json()),et(Ft)]);if(new URLSearchParams(location.search).get("dzfinderdecode")!=="0")try{await Promise.all([n,e].filter(S=>S&&S.decode).map(S=>S.decode().catch(()=>{})))}catch{}f.setBarrel(e,t);const m=a.z,p=[["b3_wall",m.wall],["b2_bars",m.bars],["b1_pillars",m.pillars],["b0_rim",m.rim]],u=new URLSearchParams(location.search).get("dzlayerbmp")!=="0"&&typeof createImageBitmap=="function",h=u&&new URLSearchParams(location.search).get("dzlayerblob")!=="0";await Promise.all(p.map(async([S,M])=>{if(h)try{const k=await fetch(tt+S+".webp");if(k.ok){f.addPlane(await createImageBitmap(await k.blob(),{imageOrientation:"flipY",premultiplyAlpha:"none"}),M);return}}catch{}const E=await et(tt+S+".webp");let _=E;if(u)try{_=await createImageBitmap(E,{imageOrientation:"flipY",premultiplyAlpha:"none"})}catch{_=E}f.addPlane(_,M)})),Z=n,nt=!0,Dt(),f.setSource(F,F.width/F.height)}if(Ce)requestAnimationFrame(ke);else if(ct){let e=!1;const t=()=>{e||(e=!0,requestAnimationFrame(ke))};Bt.then(()=>{try{const a=f.prime?f.prime():null;a&&console.log("[finder] primed "+a.primed+" programs in "+a.ms+" ms")}catch{}t()},t),setTimeout(t,4e3)}else requestAnimationFrame(ke);function zt(){ge||(v=window.__baked?.canvas??null,ge=!0)}addEventListener("loop:ready",zt);window.__intro={finder:f,get phase(){return x},get state(){return{focus:C,open:Q,marks:se,progress:Ke,shown:N,phase:x,exit:ne,glow:Ee,pic:$e}},set state(e){Object.assign({focus:C,open:Q},e)},setPhase(e,t,a,n=1,m=0){x=e,V=0,C=t,Q=a,se=n,ne=m,W=t},handover:ht,step(e=1/60){we=!0,It(e)},resetClock(){Re=0},resume(){we&&(we=!1,ut=performance.now(),requestAnimationFrame(ke))},async capture(e,t=1920,a=1080){R.style.width=`${t}px`,R.style.height=`${a}px`,be(),f.setState({open:Q,exit:ne,focus:C,marks:se,progress:N,label:`${Math.round(N*100)}%`}),v&&f.touchSource(),f.render();const n=await new Promise(m=>ee.toBlob(m,"image/png"));return await fetch(`/__loop/upload?name=${encodeURIComponent(e)}.png`,{method:"POST",body:n}),R.style.width="",R.style.height="",be(),n.size}};await(na?at(()=>import("./hero_baked-3OG4LY35.js"),__vite__mapDeps([0,1,2,3,4,5,6])):at(()=>import(`./hero_baked.js?v=${Date.now()}`),[]));zt();sa("nointro")&&(Ke=1,ge=!0);const ba="/SHOT/warm.js";import(ba).then(e=>e.warmWhenIdle(4e3)).catch(()=>{});
