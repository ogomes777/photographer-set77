const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/heroui-D8-80Ty2.js","assets/rail-DPOyqdsw.js","assets/motion-BPh7FdTs.js","assets/face-C9P1gZe5.js","assets/mobile_intro-cga2vT_y.js"])))=>i.map(i=>d[i]);
import{_ as Tt}from"./preload-helper-BlTxHScW.js";import{W as ba}from"./three.module-cPR_ZFD8.js";import{h as xa,l as ka,m as Ma}from"./lite-BKznOPEY.js";import{S as bn,a as Ta,c as Ea,P as Ra,T as _a,L as xn,b as Sa,D as Pa,h as Wt,V as Aa,i as je,M as La}from"./three.core-DCtJyEzy.js";import{c as jn,a as Ia}from"./sound-RFRPSRG3.js";import{t as Ca}from"./touch_axis-D5Nr649C.js";const C={lift:.026,pivot:.2,contrast:1.14,white:1.14,shadowTint:[.96,.998,1.052],highTint:[1.062,1.006,.938],desaturate:.14,grain:[5.6,4.3,3.7],grainSize:1.45,grainFloor:.3,halation:.58,halationRadius:10,halationThreshold:.55,vignette:.17,soften:0},_e=(e,t,n)=>e<t?t:e>n?n:e,Yn=e=>e*e*(3-2*e),kn=e=>Yn(_e(e,0,1)),Vn=(e,t)=>{const n=document.createElement("canvas");return n.width=e,n.height=t,n};function Fa(e,t,n,a=Vn){const o=a(t,n),s=o.getContext("2d",/[?&]dzhalcpu=0(&|$)/.test(location.search)?void 0:{willReadFrequently:!0});return s.drawImage(e,0,0,t,n),{t:o,c:s,id:s.getImageData(0,0,t,n)}}function za(e,t,n,a){const{t:o,c:s,id:r}=e,i=r.data,c=C.halationThreshold*255;for(let l=0;l<i.length;l+=4){const u=.2126*i[l]+.7152*i[l+1]+.0722*i[l+2],f=u>c?(u-c)/(255-c):0,m=f*f*255;i[l]=m,i[l+1]=m*.34,i[l+2]=m*.08}const h="filter"in Object.getPrototypeOf(a);!h&&!/[?&]dzhalblur=0(&|$)/.test(location.search)&&Da(i,t,n,C.halationRadius),s.putImageData(r,0,0),a.save(),h&&(a.filter=`blur(${C.halationRadius}px)`),a.globalCompositeOperation="lighter",a.globalAlpha=C.halation,a.drawImage(o,0,0,t,n),a.restore()}function Da(e,t,n,a){const o=t*n,s=new Float32Array(o),r=new Float32Array(o);for(let l=0,u=0;u<o;l+=4,u++)s[u]=e[l];const i=Math.sqrt(12*a*a/3+1);let c=Math.floor(i);c%2===0&&c--;const h=Math.round((12*a*a-3*c*c-12*c-9)/(-4*c-4));for(let l=0;l<3;l++){const u=((l<h?c:c+2)-1)/2,f=1/(2*u+1);for(let m=0;m<n;m++){const d=m*t;let p=0;for(let w=0;w<=u&&w<t;w++)p+=s[d+w];for(let w=0;w<t;w++)r[d+w]=p*f,w+u+1<t&&(p+=s[d+w+u+1]),w-u>=0&&(p-=s[d+w-u])}for(let m=0;m<t;m++){let d=0;for(let p=0;p<=u&&p<n;p++)d+=r[p*t+m];for(let p=0;p<n;p++)s[p*t+m]=d*f,p+u+1<n&&(d+=r[(p+u+1)*t+m]),p-u>=0&&(d-=r[(p-u)*t+m])}}for(let l=0,u=0;u<o;l+=4,u++){const f=s[u];e[l]=f,e[l+1]=f*.34,e[l+2]=f*.08}}function Oa(){const{lift:e,pivot:t,contrast:n,white:a}=C,o=new Float32Array(256);for(let s=0;s<256;s++){let r=s/255;r=e+(1-e)*r,r=r<t?t*Math.pow(r/t,n):1-(1-t)*Math.pow((1-r)/(1-t),n),r=r*(1+r/(a*a))/(1+r/a),o[s]=_e(r,0,1)*255}return o}let ce=null,ne=0,ue=0,$e=0,$a=0,at=0,bt=null;const Kn=Math.sqrt(2/12),Ba=6,Mn=16,Xn=(e,t)=>{const n=Math.max(1,C.grainSize);return(Math.ceil(e/n)+1)*(Math.ceil(t/n)+1)*3};function Tn(e){let t=!1,n=0,a=0;const o=()=>{t||(t=!0,clearTimeout(n),a&&window.cancelIdleCallback&&window.cancelIdleCallback(a),e())},s=window.requestIdleCallback;a=s?s(o,{timeout:Mn}):0,n=setTimeout(o,Mn)}function Ua(e,t){if(!(e>0&&t>0))return;const n=Xn(e,t);if(ce&&ne===n&&($e||ue>=n))return;(!ce||ne!==n)&&(ce=new Float32Array(n),ne=n,ue=0,at=0);const a=++$a;$e=a;const o=()=>{if($e!==a||!ce||ne!==n)return;const s=performance.now();let r=ue;for(;r<n;){const i=Math.min(n,r+65536);for(;r<i;r++)ce[r]=(Math.random()+Math.random()-1)/Kn;if(performance.now()-s>Ba)break}ue=r,at++,r<n?Tn(o):$e=0};Tn(o)}function Zn(e){const t=!!ce&&ne===e,n=t?ce:new Float32Array(e),a=t?ue:0;bt={n:e,prefilled:a,slices:t?at:0,full:a>=e};for(let o=a;o<e;o++)n[o]=(Math.random()+Math.random()-1)/Kn;{let o=0;for(let s=0;s<Math.min(e,2e4);s++)o+=n[s];bt.sum=+o.toFixed(4),bt.head=Array.from(n.subarray(0,4)).map(s=>+s.toFixed(4))}return ce=null,ne=0,ue=0,$e=0,at=0,n}function Na(e,t){return Zn(Xn(e,t))}const Ha=()=>bt,qa=()=>({n:ne,prefilled:ue,slices:at,running:!!$e,full:ne>0&&ue>=ne}),Ga=2;function*Et(e,t,n,a={}){const o=a.mk||Vn,s=o(t,n),r=s.getContext("2d",{willReadFrequently:!0});r.filter=C.soften>0?`blur(${C.soften}px)`:"none",r.drawImage(e,0,0,t,n),r.filter="none",yield"soften";const i=Fa(s,t,n,o);yield"halation-read",za(i,t,n,r);const c=r.getImageData(0,0,t,n),h=c.data,l=Oa(),[u,f,m]=C.shadowTint,[d,p,w]=C.highTint,k=C.desaturate,[E,B,me]=C.grain,se=Math.max(1,C.grainSize),pe=C.grainFloor,Y=t/2,ge=n/2,Ce=Math.hypot(Y,ge),$t=Math.ceil(t/se)+1,vn=Math.ceil(n/se)+1,Bt=a.grain&&a.grain.length===$t*vn*3?a.grain:Zn($t*vn*3);yield"developer-ready";const va=Math.ceil(n/Ga);for(let we=0;we<n;we++){we&&we%va===0&&(yield"band");const ya=we/se|0,yn=(we-ge)/Ce;for(let We=0;We<t;We++){const Fe=(we*t+We)*4,Ut=(ya*$t+(We/se|0))*3;let ve=l[h[Fe]],ye=l[h[Fe+1]],be=l[h[Fe+2]];const ut=(.2126*ve+.7152*ye+.0722*be)/255,Nt=ut*255;ve+=(Nt-ve)*k,ye+=(Nt-ye)*k,be+=(Nt-be)*k;const Ht=Yn(ut);ve*=u+(d-u)*Ht,ye*=f+(p-f)*Ht,be*=m+(w-m)*Ht;const qt=pe+(1-pe)*4*ut*(1-ut);ve+=Bt[Ut]*E*qt,ye+=Bt[Ut+1]*B*qt,be+=Bt[Ut+2]*me*qt;const Gt=1-C.vignette*(((We-Y)/Ce)**2+yn*yn);ve*=Gt,ye*=Gt,be*=Gt,h[Fe]=_e(ve,0,255),h[Fe+1]=_e(ye,0,255),h[Fe+2]=_e(be,0,255)}}return r.putImageData(c,0,0),s}function Wa(e,t,n,a={}){const o=a.aspect??1.5,s=a.focusX??.5,r=a.focusY??.5,i=a.midScale??.66,c=a.endScale??.34,h=a.rise??.82,l=a.tilt??-3.4,u=kn(e/.55),f=kn((e-.45)/.55),m=t/n,d=m+(o-m)*u;let p=t,w=t/d;w>n&&(w=n,p=n*d);const k=_e(s*t-p/2,0,t-p),E=_e(r*n-w/2,0,n-w),B=a.wfrac??.86,me=a.hfrac??.66,se=Math.min(B*t,me*n*o),pe=a.midScale!==void 0?i:p>0?se/p:i,Y=1+(pe-1)*u+(c-pe)*f,ge=p*Y,Ce=w*Y;return{sx:k,sy:E,sw:p,sh:w,dw:ge,dh:Ce,cx:t/2,cy:n/2-n*h*f*f,rot:l*Math.PI/180*(.65*u+.35*f),border:Math.round(ge*.035*u),eA:u,eB:f}}const jt=e=>{const t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},V={albedo:[jt(186),jt(151),jt(112)],lamp:[1,.8,.47],lampDir:[-.55,.62,.56],ambient:.34,gloss:22,specular:1,fresnel:.16,toothAmp:.055,toothScale:620,lag:.55},En=`
  uniform float uCurl;      //  1 / R, in units of the sheet's own height
  uniform float uLag;
  uniform float uTilt;
  /*  THE CURSOR, pressing on the paper.
   *
   *  uPoke is (u, v, amplitude): where on the sheet, and how deep, signed.
   *  uPokeK is (radius, ripple wavenumber) and uPokePhase carries the wave
   *  outward, so a touch is a dent that rings and settles rather than a dent
   *  that appears and sits there.  uAspect is width/height, so the dent stays
   *  round on a sheet whose two scales differ.                              */
  uniform vec3 uPoke;     //  u, v, static depth
  uniform vec3 uRing;     //  amplitude, wavenumber, phase
  uniform vec2 uPokeK;    //  radius, (unused y)
  uniform float uAspect;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPos;

  void main() {
    vUv = uv;

    vec3 p = position;

    /*  A true circular arc, not a sine pushed along z.
     *
     *  s is the distance along the sheet from its middle.  Wrapping it onto a
     *  circle of radius R gives (R sin(s/R), R(1 - cos(s/R))) — the arc length
     *  is preserved by construction, so the sheet SHORTENS as it curls the way
     *  a real one does.  k = 1/R is what the uniform actually carries, so that
     *  k = 0 is flat and needs no special case: both terms fall back to (s, 0)
     *  in the limit, which is why they are written as sinc and versine rather
     *  than as a division that would blow up.
     */
    float s = p.y;
    //  the trailing edge — the one at the back of the travel — curls harder
    float k = uCurl * (1.0 + uLag * (0.5 - uv.y) * 2.0);
    float a = s * k;
    float sinc = abs(a) < 1e-4 ? 1.0 : sin(a) / a;
    float vers = abs(a) < 1e-4 ? 0.0 : (1.0 - cos(a)) / k;

    p.y = s * sinc;
    p.z += vers;

    /*  THE DENT, and its normal, both analytic.
     *
     *  A gaussian bell times a cosine ring: the bell keeps the touch local and
     *  the cosine is what makes it WOBBLE, since uPokePhase walks the wave out
     *  from the point.  Distance is measured in units of the sheet's height,
     *  with x scaled by the aspect, or a dent on a 3:2 sheet comes out oval.
     *
     *  The gradient is written out rather than differenced.  d/dd of
     *  A·exp(-d²/r²)·cos(d·f - φ) is A·g·(-2d/r²·cos - f·sin), and the
     *  direction is the unit vector back to the touch.  At low subdivision a
     *  finite difference on a 64x44 plane loses the ring entirely.
     */
    vec2 q = vec2((uv.x - uPoke.x) * uAspect, uv.y - uPoke.y);
    float dq = length(q);
    float rr = max(uPokeK.x, 1e-4);
    float g = exp(-(dq * dq) / (rr * rr));

    /*  THE DENT AND THE RING ARE TWO DIFFERENT THINGS, and conflating them is
     *  what made the sheet behave like water.  One bell times a travelling
     *  cosine means a cursor resting on the paper produces a wave that runs
     *  forever: the phase advances every frame whatever the amplitude is, so
     *  "held still" came out as a permanent shimmer.  Paper does not do that.
     *
     *  So the STATIC dent is a plain bell -- put a finger down and it stays
     *  down, put it away and it comes back -- and the RING is a separate
     *  amplitude that only exists while the sheet is actually ringing, and
     *  which the CPU drives to exactly zero and stops.
     *
     *  The ring is also held off the border.  A ripple that reaches the edge
     *  scallops the paper's outline, and a scalloped outline reads as liquid
     *  no matter how small it is.  The static dent is allowed there, because
     *  a sheet pressed near its edge really does lift.
     */
    float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float em = smoothstep(0.0, 0.16, edge);

    float ph = dq * uRing.y - uRing.z;
    float bump = uPoke.z * g + uRing.x * g * cos(ph) * em;
    p.z += bump;

    float dbdd = uPoke.z * g * (-2.0 * dq / (rr * rr))
               + uRing.x * em * g * (-2.0 * dq / (rr * rr) * cos(ph) - uRing.y * sin(ph));
    vec2 dir = dq > 1e-5 ? q / dq : vec2(0.0);
    vec2 grad = dbdd * dir * vec2(uAspect, 1.0);

    /*  The normal of the arc, analytically: the surface tangent along y turns
     *  by exactly the arc angle, so the normal turns with it.  Taking it from
     *  the geometry rather than from a finite difference keeps the sheen clean
     *  at low subdivision.  The dent rides in the SAME frame -- a heightfield
     *  normal in the flat sheet's plane, rotated by the arc -- which is why
     *  this reduces to (0, -sin a, cos a) when the dent is zero.
     */
    vec3 n0 = normalize(vec3(-grad.x, -grad.y, 1.0));
    float ca = cos(a), sa = sin(a);
    vec3 n = vec3(n0.x, n0.y * ca - n0.z * sa, n0.y * sa + n0.z * ca);

    //  a lazy twist about the vertical, so the sheet is never symmetric
    float tw = uTilt * (uv.x - 0.5);
    float ct = cos(tw), st = sin(tw);
    p = vec3(p.x * ct - p.z * st, p.y, p.x * st + p.z * ct);
    n = vec3(n.x * ct - n.z * st, n.y, n.x * st + n.z * ct);

    vN = normalize(normalMatrix * n);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vPos = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`,Rn=`
  precision highp float;

  uniform sampler2D uMap;      //  the photograph, already made to look like film
  uniform vec4 uRect;          //  sx, sy, sw, sh — the 3:2 crop out of the frame
  uniform float uBorder;       //  paper margin, as a fraction of the sheet
  uniform int uInsetOn;        //  1 = use uInset instead, one number per edge
  uniform int uToothImg;       //  0 = no tooth over the photograph
  /*  Declared HERE, with the code that uses it, not in paperMaterial's own
   *  prefix -- makeSheet builds its material from this same source and an
   *  identifier it cannot see is a compile error, which in GLSL means the
   *  hero print drew nothing at all and said nothing about it.            */
  uniform float uDefocus;      //  blur radius over the photograph, in its uv
  uniform vec4 uInset;         //  l, b, r, t
  uniform sampler2D uLabel;
  uniform int uHasLabel;
  uniform vec4 uLabelRect;     //  where the caption sits, in sheet uv
  uniform vec3 uAlbedo;
  uniform vec3 uLamp;
  uniform vec3 uLampDir;
  uniform float uAmbient, uGloss, uSpecular, uFresnel;
  uniform float uToothAmp, uToothScale;
  uniform float uForm;         //  0 = still the scene, 1 = a print
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPos;

  //  cheap value noise, smoothstep-interpolated: a lattice interpolated
  //  linearly leaves creases, and a crease becomes a ridge once it is
  //  differentiated into a normal
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    /*  The sheet is one piece of paper, so the border and the photograph are
     *  the same surface with two different albedos — same normal, same lamp,
     *  same sheen.  Lighting them separately is what made the 2D version read
     *  as a rectangle pasted onto a rectangle.                                */
    vec2 inner = (vUv - uBorder) / (1.0 - 2.0 * uBorder);
    if (uInsetOn == 1) {
      //  l,b,r,t -> the photograph's rectangle inside the sheet
      inner = (vUv - uInset.xy) / max(vec2(1e-4), vec2(1.0) - uInset.xy - uInset.zw);
    }
    bool onImage = inner.x > 0.0 && inner.x < 1.0 && inner.y > 0.0 && inner.y < 1.0;

    vec3 albedo = uAlbedo;
    if (onImage) {
      vec2 t = uRect.xy + vec2(inner.x, 1.0 - inner.y) * uRect.zw;
      if (uDefocus > 0.0005) {
        //  eight taps on a golden-angle disc: a circle, not a rosette
        vec3 sum = texture2D(uMap, t).rgb;
        for (int i = 1; i < 9; i++) {
          float f = float(i) / 9.0;
          float a = float(i) * 2.39996323;
          vec2 o = vec2(cos(a), sin(a)) * sqrt(f) * uDefocus;
          sum += texture2D(uMap, t + o * uRect.zw).rgb;
        }
        albedo = sum / 9.0;
      } else {
        albedo = texture2D(uMap, t).rgb;
      }
    }
    /*  The caption is INK ON THIS SHEET, not a layer above it: mixed into the
     *  albedo before a single lamp term is evaluated, so it takes the same
     *  tooth, the same sheen and the same reflection of the room as the paper
     *  it is printed on, and dims with the sheet when the sheet turns away. */
    if (uHasLabel == 1 && !onImage) {
      vec2 lu = (vUv - uLabelRect.xy) / uLabelRect.zw;
      if (lu.x > 0.0 && lu.x < 1.0 && lu.y > 0.0 && lu.y < 1.0) {
        vec4 lab = texture2D(uLabel, vec2(lu.x, 1.0 - lu.y));
        albedo = mix(albedo, lab.rgb, lab.a);
      }
    }
    //  before the border has grown in, the frame is still the whole frame
    if (!onImage && uForm < 0.5) {
      vec2 t = uRect.xy + vec2(vUv.x, 1.0 - vUv.y) * uRect.zw;
      albedo = mix(texture2D(uMap, t).rgb, uAlbedo, uForm * 2.0);
    }

    //  the tooth, as a normal perturbation only — it is far too fine to be
    //  seen as a value, and what it actually does is stop the sheen being glass
    vec2 tp = vUv * uToothScale;
    float e = 1.0;
    float h0 = vnoise(tp);
    float ta = (uToothImg == 0 && onImage) ? 0.0 : uToothAmp;
    vec3 n = normalize(vN + vec3(
      (vnoise(tp + vec2(e, 0.0)) - h0) * ta,
      (vnoise(tp + vec2(0.0, e)) - h0) * ta, 0.0));

    vec3 V = normalize(-vPos);
    //  a curled sheet shows you its back, and the back of a print is paper
    if (dot(n, V) < 0.0) { n = -n; albedo = uAlbedo * 1.06; }

    vec3 L = normalize(uLampDir);
    vec3 H = normalize(L + V);

    /*  Illumination as a RATIO, normalised so that a flat sheet square to the
     *  camera comes out at exactly 1.
     *
     *  This is the same contract as the Cycles shadow-catcher pass the rest of
     *  this build composites with, and it matters more here than anywhere: the
     *  photograph already CONTAINS its lighting — it is a picture of a lit
     *  room — so the sheet must not relight it, only modulate it by however
     *  much this particular part of the paper is turned away from the lamp.
     *  Un-normalised, a flat print came out a stop off the frame it was made
     *  from, which is a seam you can see in a single cut.
     */
    float diff = max(dot(n, L), 0.0);
    float flat0 = max(L.z, 0.0);
    vec3 illum = (uAmbient + diff * uLamp) / (uAmbient + flat0 * uLamp);

    /*  Schlick, and it is not a detail.
     *
     *  A constant specular strength is what a flat plastic shader does, and at
     *  any strength you can actually see on the curl it also lifts the
     *  photograph's blacks into milk, because a fixed 0.4 of the lamp added to
     *  a linear 0.005 shadow is not a sheen, it is fog.
     *
     *  Real reflectance is angle-dependent: about 5% of the light bounces off
     *  a resin coat head-on and essentially all of it at grazing.  That is
     *  precisely why you tilt a print to see the lamp in it — and it is the
     *  behaviour that lets the sheen flare on the curled edge while leaving the
     *  part of the sheet facing you almost untouched.
     */
    float F0 = 0.05;
    float F = F0 + (1.0 - F0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);
    float spec = pow(max(dot(n, H), 0.0), uGloss) * F * uSpecular;
    //  and the very rim, where a curling sheet turns its edge to the light
    float fres = uFresnel * pow(1.0 - max(dot(n, V), 0.0), 5.0);

    vec3 col = albedo * illum + (spec + fres) * uLamp;
    gl_FragColor = vec4(col, 1.0);

    /*  three does not inject the output transform into a ShaderMaterial's
     *  fragment stage — the same trap that rendered the plate a stop and a half
     *  dark in the three.js build.  The chunk has to be asked for.            */
    #include <colorspace_fragment>
  }
`;function ja(e,t,n,a){const o=(String(e)+`
`+String(t)).replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," "),r=[...new Set(o.match(/\bu[A-Z][A-Za-z0-9]*/g)||[])].filter(i=>!(i in n));if(r.length){const i=`[print_sheet] ${a}: shader uses ${r.join(", ")} but the material does not declare ${r.length>1?"them":"it"}`;throw console.error(i),new Error(i)}}function Qn(e){const t=new URLSearchParams(location.search).get("sheetbg")==="1",n=new ba({canvas:e,antialias:!0,alpha:!t,powerPreference:"high-performance",preserveDrawingBuffer:new URLSearchParams(location.search).get("dzpdb")==="1"});n.setClearColor(328710,t?1:0),n.outputColorSpace=bn,xa(n,"sheet");const a=new Ta,o=new Ea(43.6,1,.1,100);o.position.set(0,0,3.2);const s=new Ra(1,1,64,44),r=new _a;r.flipY=!1,r.colorSpace=bn,r.minFilter=xn,r.magFilter=xn,r.generateMipmaps=!1;const i={uMap:{value:r},uRect:{value:new Wt(0,0,1,1)},uBorder:{value:0},uAlbedo:{value:new je(...V.albedo)},uLamp:{value:new je(...V.lamp)},uLampDir:{value:new je(...V.lampDir)},uAmbient:{value:V.ambient},uGloss:{value:V.gloss},uSpecular:{value:V.specular},uFresnel:{value:V.fresnel},uToothAmp:{value:V.toothAmp},uToothScale:{value:V.toothScale},uForm:{value:0},uCurl:{value:0},uLag:{value:V.lag},uTilt:{value:0},uPoke:{value:new je(.5,.5,0)},uRing:{value:new je(0,24,0)},uPokeK:{value:new Aa(.3,0)},uAspect:{value:1.5},uDefocus:{value:0},uToothImg:{value:1},uInsetOn:{value:0},uInset:{value:new Wt(0,0,0,0)},uLabel:{value:null},uHasLabel:{value:0},uLabelRect:{value:new Wt(0,0,1,1)}};ja(Rn,En,i,"makeSheet");const c=new Sa({vertexShader:En,fragmentShader:Rn,uniforms:i,side:Pa}),h=new La(s,c);a.add(h);const l=new URLSearchParams(location.search).get("dzsheetidle")!=="0";let u=!1,f=[];e.addEventListener("webglcontextrestored",()=>{u=!1});function m(){h.updateMatrix(),o.updateMatrixWorld();const d=[e.width,e.height,r.version,c.version,n.toneMapping,n.toneMappingExposure,n.outputColorSpace],p=k=>{for(const E of k)d.push(Math.fround(E))};d.push(...h.matrix.elements,...o.matrixWorldInverse.elements,...o.projectionMatrix.elements);for(const k of Object.values(i)){const E=k.value;typeof E=="number"?d.push(Math.fround(E)):E?.isTexture?d.push(E,E.version):E?.toArray?p(E.toArray()):d.push(E)}const w=!u||d.length!==f.length||d.some((k,E)=>k!==f[E]);return f=d,w}return{renderer:n,scene:a,camera:o,mesh:h,uni:i,resize(d,p,w=1){u=!1,n.setPixelRatio(w),n.setSize(d,p,!1),o.aspect=d/p,o.updateProjectionMatrix()},setSource(d){r.image=d,r.needsUpdate=!0},setState({wUnits:d,hUnits:p,x:w,y:k,z:E,roll:B,pitch:me,curl:se,tilt:pe,rect:Y,border:ge,form:Ce}){h.scale.set(d,p,p),h.position.set(w,k,E),h.rotation.z=B,h.rotation.x=me||0,i.uCurl.value=se,i.uTilt.value=pe,i.uForm.value=Ce,i.uBorder.value=ge,i.uRect.value.set(Y[0],Y[1],Y[2],Y[3]),i.uAspect.value=p>1e-6?d/p:1},setPoke(d,p,w,k,E,B,me){i.uPoke.value.set(d,p,w),k!==void 0&&(i.uPokeK.value.x=k),i.uRing.value.set(E||0,B||i.uRing.value.y,me||0)},get poke(){return{u:i.uPoke.value.x,v:i.uPoke.value.y,amp:i.uPoke.value.z,r:i.uPokeK.value.x,ring:i.uRing.value.x,freq:i.uRing.value.y,phase:i.uRing.value.z,aspect:i.uAspect.value}},render(){l&&!m()||(n.render(a,o),u=!0)},invalidate(){u=!1},spanAt(d){const p=o.position.z-d,w=2*Math.tan(o.fov*Math.PI/360)*p;return{w:w*o.aspect,h:w}},dispose(){s.dispose(),c.dispose(),r.dispose(),n.dispose()}}}const Jn={},z=new URLSearchParams(location.search),Ya=+(z.get("roomcover")??1)>.5,ht=+(z.get("printsplit")??1)>.5,g=(e,t)=>z.has(e)?Number(z.get(e)):t,D=(e,t=!1)=>z.has(e)?z.get(e)!=="0":t,_=document.getElementById("herostage")||document.getElementById("stage"),X=document.getElementById("load"),Qt=document.getElementById("hud"),Va=document.getElementById("err"),Ie=e=>{Va.textContent=String(e&&e.stack?e.stack:e),console.error(e)};addEventListener("error",e=>Ie(e.error??e.message));addEventListener("unhandledrejection",e=>Ie(e.reason));let K=(z.get("pose")||"stand").toLowerCase();const ea=e=>e==="lay"?"/assets/hero/bake_lay":"/assets/hero/bake";let qe=ea(K);const Ka=D("platepng",!1)?"/assets/hero/plate/bench_v2b_3344.png":"/assets/hero/plate/bench_v2b_3344.webp";D("debug")&&Qt.classList.add("on");const v=document.createElement("canvas"),M=v.getContext("2d",{alpha:!1});_.appendChild(v);const Z=document.createElement("canvas");Z.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:none";_.appendChild(Z);const ae=Math.min(devicePixelRatio||1,g("dpr",ka("dzlitedpr")?1.5:2)),Q=e=>new Promise((t,n)=>{const a=new Image;a.onload=()=>t(a),a.onerror=()=>n(new Error(`could not load ${e}`)),a.src=e});async function Ct(e,t){const n=await fetch(`${e}/frames.json`,{cache:"no-store"});if(!n.ok)throw new Error(`the "${t}" bake is not on disk yet (${e}/frames.json -> ${n.status}).
run:  node tools/pack_bake.mjs   after Blender finishes writing it.`);return n.json()}let H;try{H=await Ct(qe,K)}catch(e){throw X.textContent="bake missing",Ie(e),e}const[O,q]=H.plate_px,_n=g("platew",0);let[Jt,en,xt,kt]=H.body_crop_px,Yt=0;const Sn=H.frames.length*2+1,ln=()=>{Yt++,X.textContent=`loading  ${Math.round(Yt/Sn*100)}%`,dispatchEvent(new CustomEvent("loop:progress",{detail:{done:Yt,total:Sn}}))},Ft=z.get("dzheroretry")!=="0",cn=async e=>{for(let t=0;;t++)try{return await Q(t?e+(e.includes("?")?"&":"?")+"r="+t:e)}catch(n){if(t>=2)throw n;await new Promise(a=>setTimeout(a,t?1800:600))}},Pn=(e,t)=>{const n=e.map((o,s)=>o?s:-1).filter(o=>o>=0);if(!n.length)throw new Error(`no ${t} frame loaded`);const a=e.length-n.length;return a&&console.warn(`[hero] ${a} ${t} frame(s) never came -- their neighbours stand in`),e.map((o,s)=>o||e[n.reduce((r,i)=>Math.abs(i-s)<Math.abs(r-s)?i:r,n[0])])},ee=await(Ft?cn:Q)(Ka).then(e=>(ln(),e));let Pe=await Promise.all(H.frames.map(e=>(Ft?cn(`${qe}/${e.obj}`).catch(()=>null):Q(`${qe}/${e.obj}`)).then(t=>(ln(),t)))),Ae=await Promise.all(H.frames.map(e=>(Ft?cn(`${qe}/${e.shadow}`).catch(()=>null):Q(`${qe}/${e.shadow}`)).then(t=>(ln(),t))));Ft&&(Pe=Pn(Pe,"body"),Ae=Pn(Ae,"shadow"));if(D("dzherodecode",!0))for(const e of new Set([ee,...Pe,...Ae]))try{e&&e.decode&&e.decode().catch(()=>{})}catch{}if(D("dzheropredecode",!0)&&D("dzherodecode",!0))try{await Promise.all([ee,Pe[0],Ae[0]].filter(e=>e&&e.decode).map(e=>e.decode().catch(()=>{})))}catch{}X.classList.add("gone");let ta={s:1,x:0,y:0},Se=1,Rt=1,un=1,Te=1,_t=0,Ke=0;const Xa=g("zoomsettle",.87);function ot(){const e=v.width,t=v.height,n=Math.max(e/O,t/q),a=_n>0?e/(O*_n):1/0,o=Math.min(n,Math.max(a,e/O))*Se;ta={s:o,x:(e-O*o)/2,y:(t-q*o)/2}}function ke(){const e=_.clientWidth,t=_.clientHeight;v.width=Math.round(e*ae),v.height=Math.round(t*ae),y&&!Xe&&y.resize(e,t,ae),ot()}addEventListener("resize",na);function Za(){const e=Math.round(_.clientWidth*ae),t=Math.round(_.clientHeight*ae);return e>0&&t>0&&(v.width!==e||v.height!==t)?(na(),!0):!1}let G=null,le=1;const Qa=g("reframesec",.3);function na(){const e=v.width>0&&v.height>0;e&&(G=G||document.createElement("canvas"),G.width=v.width,G.height=v.height,G.getContext("2d").drawImage(v,0,0));const t=Math.max(v.width/O,v.height/q);ke();const n=Math.max(v.width/O,v.height/q);t>0&&n>0&&Math.abs(t/n-1)>.002&&(Rt=Se=t/n*Se,un=1,Te=0,ot()),e&&(le=0)}function Ja(e){if(Ke<=.004){Ke=0;return}M.save(),M.globalCompositeOperation="lighter",M.fillStyle=`rgba(255, 212, 148, ${Ke})`,M.fillRect(0,0,v.width,v.height),M.restore(),Ke*=Math.pow(.02,e/.32)}function An(e){if(le>=1||!G)return;le=Math.min(1,le+e/Qa);const t=1-le*le*(3-2*le);if(t<=.002){le=1;return}const n=Math.max(v.width/G.width,v.height/G.height),a=G.width*n,o=G.height*n;M.save(),M.globalCompositeOperation="source-over",M.globalAlpha=t,M.drawImage(G,(v.width-a)/2,(v.height-o)/2,a,o),M.restore()}let hn=H.range_deg;const aa=Math.min(hn,g("throw",6.5)),eo=(e,t)=>({x:0,v:0,w:e,z:t}),U=eo(g("yaww",11),g("yawz",.58)),to=(e,t,n)=>{e.v+=(-e.w*e.w*(e.x-t)-2*e.z*e.w*e.v)*n,e.x+=e.v*n};let ct=0,dn=!1,tn=0,Vt=0,dt=null;addEventListener("pointermove",e=>{dt&&(tn+=Math.hypot(e.clientX-dt[0],e.clientY-dt[1])/Math.max(1,innerHeight)),dt=[e.clientX,e.clientY];const t=_.getBoundingClientRect();dn=!0,ct=Math.max(-1,Math.min(1,(e.clientX-t.left)/t.width*2-1))});addEventListener("pointerleave",()=>{dn=!1,ct=0});const no=g("live",1)>0,ao=g("branch",.78),Ln=g("branchblur",4),oo=g("swayhz",.62),ro=g("swaylag",.55),In=g("bendmax",.42),oa=[.35,.7,1.2,2];let ra=g("wind",oa[Math.max(0,Math.min(3,Math.round(g("sway",3))-1))]);const nn=(()=>{for(const e of[location.search,(()=>{try{const t=performance.getEntriesByType("navigation")[0];return t&&t.name?new URL(t.name).search:""}catch{return""}})()])try{const t=new URLSearchParams(e||"").get("dzkeygate");if(t!==null)return t!=="0"}catch{}return!0})(),fn=!nn||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||z.get("log")==="1";addEventListener("keydown",e=>{if(!fn)return;const t="1234".indexOf(e.key);t>=0&&(ra=oa[t])});const so=g("dust",1)>0,io=Math.round(g("dustn",260)),N=document.createElement("canvas");N.width=420;N.height=236;const x=N.getContext("2d",!("filter"in CanvasRenderingContext2D.prototype)&&!/[?&]dzsoftblur=0(&|$)/.test(location.search)?{willReadFrequently:!0}:void 0),lo=typeof CanvasRenderingContext2D<"u"&&"filter"in CanvasRenderingContext2D.prototype,Cn=!lo&&D("dzsoftblur",!0);function co(e){const n=Math.sqrt(12*e*e/3+1);let a=Math.floor(n);a%2===0&&a--;const o=Math.round((12*e*e-3*a*a-12*a-9)/(-4*a-4));return[0,1,2].map(s=>s<o?a:a+2)}function Fn(e,t,n,a,o,s){const r=s?n:a,i=s?a:n,c=s?1:n,h=s?n:1,l=1/(2*o+1);for(let u=0;u<i;u++){const f=u*h;let m=0;for(let d=-o;d<=o;d++)m+=e[f+Math.min(r-1,Math.max(0,d))*c];for(let d=0;d<r;d++)t[f+d*c]=m*l,m+=e[f+Math.min(r-1,d+o+1)*c]-e[f+Math.max(0,d-o)*c]}}const T={h:null,q:null,x:null,a:null,t:null};function uo(e,t){const n=e.width,a=e.height,o=Math.max(1,n>>1),s=Math.max(1,a>>1),r=Math.max(1,o>>1),i=Math.max(1,s>>1);T.h||(T.h=document.createElement("canvas"),T.q=document.createElement("canvas"),T.hx=T.h.getContext("2d",{willReadFrequently:!0})),(T.h.width!==o||T.h.height!==s)&&(T.h.width=o,T.h.height=s),(T.q.width!==r||T.q.height!==i)&&(T.q.width=r,T.q.height=i,T.x=null,T.a=null);const c=T.hx;c.globalCompositeOperation="copy",c.imageSmoothingEnabled=!0,c.imageSmoothingQuality="low",c.drawImage(e,0,0,o,s);const h=T.x||(T.x=T.q.getContext("2d",{willReadFrequently:!0}));h.globalCompositeOperation="copy",h.imageSmoothingEnabled=!0,h.imageSmoothingQuality="low",h.drawImage(T.h,0,0,r,i);const l=h.getImageData(0,0,r,i),u=l.data,f=r*i;(!T.a||T.a.length!==f)&&(T.a=new Float32Array(f),T.t=new Float32Array(f));const m=T.a,d=T.t;for(let k=0;k<f;k++)m[k]=u[k*4];const p=Math.sqrt(Math.max(.25,t*t-4))/4;for(const k of co(Math.max(.5,p))){const E=k-1>>1;E>0&&(Fn(m,d,r,i,E,!0),Fn(d,m,r,i,E,!1))}for(let k=0;k<f;k++){const E=m[k],B=k*4;u[B]=u[B+1]=u[B+2]=E,u[B+3]=255}h.putImageData(l,0,0),c.drawImage(T.q,0,0,o,s);const w=e.getContext("2d");w.save(),w.globalCompositeOperation="copy",w.imageSmoothingEnabled=!0,w.imageSmoothingQuality="low",w.drawImage(T.h,0,0,n,a),w.restore()}try{x.strokeStyle="#000",x.lineWidth=2,x.beginPath(),x.moveTo(1,1),x.lineTo(4,4),x.stroke(),x.filter="blur(2px)",x.globalCompositeOperation="copy",x.drawImage(N,0,0),x.filter="none",x.globalCompositeOperation="source-over",x.clearRect(0,0,N.width,N.height)}catch{}function ho(){const e=[];let t=20260817;const n=()=>(t=t*1103515245+12345&2147483647)/2147483647,a=(o,s,r,i,c,h,l)=>{const u=e.length;if(e.push({x:o,y:s,ang:r,len:i,w:c,depth:h,parent:l,leaf:h>=3&&n()>.35}),h>=5||i<5)return;const f=h<2||n()>.45?2:1,m=o+Math.cos(r)*i,d=s+Math.sin(r)*i;for(let p=0;p<f;p++){const w=(n()-.5)*1.15+(f>1?p?.42:-.42:0);a(m,d,r+w,i*(.62+n()*.22),c*.62,h+1,u)}};return a(-40,-30,.62,96,15,0,-1),a(-30,40,.3,84,12,0,-1),a(60,-46,.86,74,10,0,-1),e}const rt=ho(),zn=new Float32Array(rt.length),Dn=new Float32Array(rt.length),On=new Float32Array(rt.length);let ft=-1;const fo=30;function sa(e){if(Cn){if(ft>=0&&e>=ft&&e-ft<1/fo)return;ft=e}const t=N.width,n=N.height;x.setTransform(1,0,0,1,0,0),x.globalCompositeOperation="source-over",x.filter="none",x.fillStyle="#ffffff",x.fillRect(0,0,t,n);const a=.55,o="rgba(0,0,0,"+(ao*.42).toFixed(4)+")";x.strokeStyle=o,x.fillStyle=o,x.lineCap="round";for(let s=0;s<rt.length;s++){const r=rt[s],i=r.parent<0?r.x:Dn[r.parent],c=r.parent<0?r.y:On[r.parent],h=r.parent<0?0:zn[r.parent],l=r.depth+1,u=ra*a*.1*Math.sin(e*oo-l*ro),f=Math.max(-In,Math.min(In,h+u)),m=r.ang+f,d=i+Math.cos(m)*r.len,p=c+Math.sin(m)*r.len;if(zn[s]=f,Dn[s]=d,On[s]=p,x.lineWidth=r.w,x.beginPath(),x.moveTo(i,c),x.lineTo(d,p),x.stroke(),r.leaf){const w=5+r.w*1.9;x.beginPath(),x.ellipse(d,p,w,w*.62,m,0,6.283),x.fill()}}if(Cn){uo(N,Ln);return}x.filter="blur("+Ln+"px)",x.globalCompositeOperation="copy",x.drawImage(N,0,0),x.filter="none",x.globalCompositeOperation="source-over"}const he=64,Ee=36,De=new Float32Array(he*Ee);{const e=n=>{const a=document.createElement("canvas");a.width=he,a.height=Ee;const o=a.getContext("2d",{willReadFrequently:!0});o.drawImage(n,0,0,he,Ee);const s=o.getImageData(0,0,he,Ee).data;let r=1e-6;for(let i=0,c=0;i<s.length;i+=4,c++)De[c]=.2126*s[i]+.7152*s[i+1]+.0722*s[i+2],De[c]>r&&(r=De[c]);for(let i=0;i<De.length;i++)De[i]/=r},t={resizeWidth:he,resizeHeight:Ee,resizeQuality:"low"};g("dzlumsync",1)>0&&typeof createImageBitmap=="function"?(g("dzlumblob",1)>0?fetch(ee.currentSrc||ee.src,{cache:"force-cache"}).then(n=>n.ok?n.blob():Promise.reject(n.status)).then(n=>createImageBitmap(n,t)):createImageBitmap(ee,t)).then(n=>{e(n),n.close()},()=>e(ee)):e(ee)}const mo=(e,t)=>{const n=Math.max(0,Math.min(he-1,Math.round(e*(he-1)))),a=Math.max(0,Math.min(Ee-1,Math.round(t*(Ee-1))));return De[a*he+n]},ia=Array.from({length:io},(e,t)=>{const n=o=>{const s=Math.sin(t*12.9898+o*78.233)*43758.5453;return s-Math.floor(s)},a=.15+n(1)*.85;return{u:n(2),v:n(3),z:a,du:(.004+n(4)*.011)*(n(5)>.5?1:-1)*a,dv:(.002+n(6)*.006)*a,wob:.5+n(7)*2.2,ph:n(8)*6.283}});function la(e,t,n,a,o,s){e.globalCompositeOperation="lighter";for(const r of ia){let i=(r.u+r.du*t*.06)%1;i<0&&(i+=1);let c=(r.v+r.dv*t*.06)%1;c<0&&(c+=1),i+=Math.sin(t*r.wob*.35+r.ph)*.004;const h=mo(i,c);if(h<.1)continue;const l=(.7+r.z*2.6)*(s/900)*3.2,u=.34*h*h*(.35+r.z*.65),f=n+i*o,m=a+c*s,d=e.createRadialGradient(f,m,0,f,m,l);d.addColorStop(0,"rgba(255,236,208,"+u.toFixed(4)+")"),d.addColorStop(1,"rgba(255,236,208,0)"),e.fillStyle=d,e.beginPath(),e.arc(f,m,l,0,6.283),e.fill()}e.globalCompositeOperation="source-over"}let S=null,A=-1;const ca=g("gestfps",62),mn=(()=>{for(const e of[location.search,(()=>{try{const t=performance.getEntriesByType("navigation")[0];return t&&t.name?new URL(t.name).search:""}catch{return""}})()])try{const t=new URLSearchParams(e||"").get("dzgestpre");if(t!==null)return t!=="0"}catch{}return!0})(),po=Math.max(1,g("dzgestconc",4));let xe=null;function ua(){return xe||(xe=(async()=>{const e="/assets/hero/gesture",t=await Ct(e,"gesture"),n=t.frames.length,a={man:t,bodies:new Array(n).fill(null),shadows:new Array(n).fill(null),crop:t.body_crop_px,base:e,done:new Array(n).fill(!1),upTo:-1,all:!1,t0:performance.now(),tFirst:0,tAll:0};let o=0,s=0,r=null;const i=new Promise(l=>{r=l}),c=()=>{for(;a.upTo+1<n&&a.done[a.upTo+1];)a.upTo++;a.upTo>=0&&!a.tFirst&&(a.tFirst=performance.now(),r(a)),a.upTo===n-1&&!a.all&&(a.all=!0,a.tAll=performance.now())},h=()=>{for(;s<po&&o<n;){const l=o++,u=t.frames[l];s++,Promise.all([Q(`${e}/${u.obj}`),Q(`${e}/${u.shadow}`)]).then(([f,m])=>{a.bodies[l]=f,a.shadows[l]=m},f=>console.warn("[hero] gesture frame "+l+" failed -- the one before it stands in",f)).finally(()=>{a.done[l]=!0,s--,c(),h()})}};return h(),S=a,i})(),xe.catch(()=>{xe=null}),xe)}if(mn){let e=!1;const t=()=>{if(e)return;e=!0;const n=()=>{b<0&&!xe&&ua().catch(()=>{})};window.requestIdleCallback?requestIdleCallback(n,{timeout:1500}):setTimeout(n,400)};addEventListener("loop:entered",t),setTimeout(()=>{window.__intro||t()},2e3)}function go(e,t){if(!e.done)return t;for(let n=Math.min(t,e.upTo);n>=0;n--)if(e.bodies[n]&&e.shadows[n])return n;return-1}function $n(e,t){const n=A;A+=t*ca,e.done&&!e.all&&A>=e.upTo+1&&(A=Math.max(0,e.upTo)+.999);const a=e.man.beats&&e.man.beats.iris?e.man.beats.iris[0]:24;n<a&&A>=a&&Ia("main_shutter"),A>=e.man.frames.length&&(A=-1,zt(),xo&&At(!0))}async function wo(){if(mn)return ua();if(S)return S;const e="/assets/hero/gesture",t=await Ct(e,"gesture"),[n,a]=await Promise.all([Promise.all(t.frames.map(o=>Q(`${e}/${o.obj}`))),Promise.all(t.frames.map(o=>Q(`${e}/${o.shadow}`)))]);return S={man:t,bodies:n,shadows:a,crop:t.body_crop_px,base:e},S}const Bn=g("gestahead",20);let F=null;function an(e){if(!S||Bn<=0)return;const t=S.bodies.length;F||(F={b:new Array(t).fill(null),s:new Array(t).fill(null)});for(let n=Math.max(0,e-1);n<Math.min(t,e+Bn)&&!(S.done&&!(S.done[n]&&S.bodies[n]));n++)for(const[a,o]of[[F.b,"obj"],[F.s,"shadow"]]){if(a[n]!==null)continue;let s;try{s=fetch(`${S.base}/${S.man.frames[n][o]}`,{cache:"force-cache"}).then(r=>r.blob()).then(r=>createImageBitmap(r))}catch{a[n]=void 0;continue}a[n]=s,s.then(r=>{a[n]===s?a[n]=r:r.close()},()=>{a[n]===s&&(a[n]=void 0)})}for(let n=0;n<e-2;n++)for(const a of[F.b,F.s]){const o=a[n];o&&o.close&&o.close(),o!==void 0&&(a[n]=void 0)}}function zt(){if(F){for(const e of[F.b,F.s])for(let t=0;t<e.length;t++){const n=e[t];n&&n.close&&n.close(),e[t]=void 0}F=null}}const Un=(e,t,n)=>{const a=e&&e[n];return a&&a.close?a:t[n]};let St=!1,Kt=!1;const pn=(()=>{for(const e of[location.search,(()=>{try{const t=performance.getEntriesByType("navigation")[0];return t&&t.name?new URL(t.name).search:""}catch{return""}})()])try{const t=new URLSearchParams(e||"").get("dzshutterguard");if(t!==null)return t!=="0"}catch{}return!0})();function on(){if(!pn)return!1;if(b>=0||L>=0&&W>0)return!0;try{if(window.__seam&&window.__seam.landing)return!0}catch{}return document.documentElement.dataset.benchRoom==="1"}async function Dt(){if(!on()&&!(A>=0||St)){if(mn){if(Kt)return;Kt=!0}try{await vo()}finally{Kt=!1}}}async function vo(){if(X.textContent="loading",X.classList.remove("gone"),await wo(),X.classList.add("gone"),on())return;Ot(),St=!0,b<0&&an(0),ct=0;const e=U.x,t=Math.max(1,g("gestsettle",130)*Math.min(1,Math.abs(U.x)/2.5)),n=performance.now();for(;;){const a=Math.min(1,(performance.now()-n)/t);if(U.x=e*(.5+.5*Math.cos(Math.PI*a)),U.v=0,a>=1)break;await new Promise(o=>{let s=!1;const r=()=>{s||(s=!0,o())};requestAnimationFrame(r),setTimeout(r,24)})}U.x=0,U.v=0,St=!1,!on()&&(b<0&&an(0),A=0)}addEventListener("keydown",e=>{(e.key===" "||e.key==="Enter")&&(e.preventDefault(),Dt().catch(Ie))});addEventListener("pointerdown",()=>{Dt().catch(Ie)});let b=-1,Le=null,$=null,y=null;const yo=z.get("dzintrofree")!=="0";let Xe=!1,mt=0,st=0;const Xt=.55,bo=g("formsec",.85);g("dwell",.14);let Ge=0;const xo=D("printafter",!0);let re=!1,P=0;const ko=g("printease",5),Mo=g("dzprintpass",.8),To=D("dzprintfade",!0);let L=-1,W=1;const Eo=g("presec",.55),rn=()=>b>=0&&y?Z:v;function ha(){const e=v.width,t=v.height,n=document.createElement("canvas");return n.width=e,n.height=t,n.getContext("2d").drawImage(v,0,0),n}const Ro=(e,t=32)=>{let n=!1;const a=()=>{n||(n=!0,e())},o=window.requestIdleCallback;o&&o(a,{timeout:t}),setTimeout(a,t)};let Pt=!1,Mt=null;const Nn=()=>y&&y.renderer.info.programs?y.renderer.info.programs.length:-1;function Hn(){try{y&&rn()===Z&&y.invalidate&&(y.invalidate(),y.render())}catch(e){console.warn("[hero] capture sheet",e)}}function _o(){if(!y)try{y=Qn(Z),y.resize(_.clientWidth,_.clientHeight,ae);const e=y.renderer.compileAsync?.(y.scene,y.camera);if(e&&e.then){const t=Ma(y.renderer,"sheet");e.then(()=>t.kick(),()=>{})}Pt=!0}catch(e){console.warn("[hero] sheet warm",e),y=null,Pt=!1}}function Ot(){try{v.width>0&&v.height>0&&Ua(v.width,v.height),y||Ro(_o)}catch(e){console.warn("[hero] print warm",e)}}addEventListener("loop:entered",()=>Ot());setTimeout(()=>{window.__intro||Ot()},2e3);function At(e=!1){b>=0||L>=0&&W>0||(Ot(),L=Math.max(0,L),W=1,re=e)}let R=null;const So=g("dzprintworker",1)>0&&typeof Worker<"u"&&typeof OffscreenCanvas<"u"&&typeof createImageBitmap=="function";let Ye=null,Po=0,Zt=!1;function Ao(){if(Ye||Zt)return Ye;try{Ye=new Worker(new URL("/assets/print_worker-zdbnu0dF.js",import.meta.url),{type:"module"}),Ye.onerror=e=>{Zt=!0,console.warn("[loop] print worker failed; developing in place",e&&e.message)}}catch(e){Zt=!0,console.warn("[loop] no print worker; developing in place",e&&e.message)}return Ye}function da(e){const t=e.width,n=e.height,a={it:null,worker:!1,done:!1,value:null,t0:performance.now(),work:0,steps:0},o=So?Ao():null;if(!o)return a.it=Et(e,t,n),a;a.worker=!0;const s=++Po,r=l=>{a.done||R!==a||(console.warn("[loop] print worker: "+l+"; developing in place"),a.worker=!1,a.it=Et(e,t,n))},i=l=>{if(!l.data||l.data.id!==s)return;if(o.removeEventListener("message",i),l.data.error||!l.data.bitmap){r(l.data.error||"no bitmap");return}if(a.done||R!==a){try{l.data.bitmap.close()}catch{}return}const u=performance.now(),f=document.createElement("canvas");f.width=t,f.height=n,f.getContext("2d").drawImage(l.data.bitmap,0,0);try{l.data.bitmap.close()}catch{}a.value=f,a.done=!0,a.work+=performance.now()-u,a.steps++,a.grainUsed=l.data.usedGrain,a.grainLen=l.data.grainLen,a.grainExpect=l.data.expect};o.addEventListener("message",i);const c=performance.now(),h=Na(t,n);return createImageBitmap(e,{premultiplyAlpha:"none",colorSpaceConversion:"none"}).then(l=>{if(a.done||R!==a){l.close();return}o.postMessage({id:s,bitmap:l,w:t,h:n,grain:h},[l,h.buffer])}).catch(l=>{o.removeEventListener("message",i),r(String(l&&l.message||l))}),a.work+=performance.now()-c,a}function fa(e){!e||!e.worker||e.done||(e.worker=!1,e.it=Et($,$.width,$.height))}function Ze(e=!1,t=!1){if(!R&&($=ha(),R=e&&ht?da($):{it:Et($,$.width,$.height),worker:!1,done:!1,value:null,t0:performance.now(),work:0,steps:0},e&&ht))return;let n;if(R.worker){if(!(e&&ht))fa(R);else if(!R.done)return}if(R.worker)n={done:!0,value:R.value};else do{const r=performance.now();n=R.it.next(),R.work+=performance.now()-r,R.steps++}while(!n.done&&!(e&&ht));if(!n.done)return;const a=R;R=null;const o=performance.now()-a.work;Le=n.value,y||(y=Qn(Z),y.resize(_.clientWidth,_.clientHeight,ae)),y.setSource(Le);const s=Ha();a.worker&&console.log("[loop] print worker: grain used "+a.grainUsed+" ("+a.grainLen+"/"+a.grainExpect+")"),Mt={ms:+(performance.now()-o).toFixed(1),frames:a.steps,spanMs:+(performance.now()-a.t0).toFixed(1),sheetWarm:Pt,grain:s,programs:Nn(),programsAfter:null},console.log(`[loop] print made in ${Mt.ms.toFixed(0)}ms · grain ${s?s.full?`prefilled in ${s.slices} slices`:`${(100*s.prefilled/s.n).toFixed(0)}% prefilled`:"?"} · sheet ${Pt?"warm":"built in frame"}`),v.style.display="none",Z.style.display="";try{ma(performance.now(),0)}catch(r){console.warn("[hero] first sheet frame",r)}if(Mt.programsAfter=Nn(),t){fe=!1;return}b=0,P=0,st=0,pn&&A>=0&&(A=-1,zt()),j=0,oe=0,Ge=0}const Lo=(()=>{for(const e of[location.search,(()=>{try{const t=performance.getEntriesByType("navigation")[0];return t&&t.name?new URL(t.name).search:""}catch{return""}})()])try{const t=new URLSearchParams(e||"").get("dzlandslice");if(t!==null)return t!=="0"}catch{}return!0})();let fe=!1;function Io(e){if(!Lo||!(e>=0)){window.__baked.printT=e;return}!Le&&!R&&(L=1,W=1,$=ha(),R=da($),fe=!0,v.style.display="none",Z.style.display="none"),b=P=e,re=!1,st=e,j=0,oe=0,Ge=0}function Co(){let e=0;for(fa(R);R&&fe&&e++<1e3;)Ze(!0,!0)}function Ne(){pn&&A>=0&&(A=-1,zt()),(L>=0||b>=0)&&(L=1,W=-1),b=-1,P=-1,Le=null,$=null,R=null,re=!1,Ge=0,fe=!1,st=0,j=0,oe=0,v.style.display="",Z.style.display="none"}addEventListener("keydown",e=>{if((e.key==="p"||e.key==="P")&&At(!0),e.key==="Escape"&&fn){let t=!1;try{t=nn&&(it||!!window.__seam?.state?.released)}catch{t=nn}t||Ne()}});const gn={on:D("touchdrag",!0),gain:g("touchgain",.8)};let Qe=null,wn=!1,it=!1;addEventListener("pointerdown",e=>{!gn.on||e.pointerType!=="touch"||b<0||(Qe={y:e.clientY,id:e.pointerId})},{passive:!0});addEventListener("pointermove",e=>{if(!Qe||e.pointerId!==Qe.id)return;const t=Ca("print");if(Qe.y=e.clientY,!t||it&&t<0)return;const n=P;P=Math.max(0,Math.min(1,P+t/Math.max(1,innerHeight)*gn.gain)),P!==n&&(wn=!0,re=!1),P<=0&&t<0&&Ne()},{passive:!0});for(const e of["pointerup","pointercancel","pointerleave"])addEventListener(e,()=>{Qe=null,wn=!1},{passive:!0});let Ve=0,qn=0;const Fo=g("shuttergap",250);addEventListener("wheel",e=>{if(b<0){const t=performance.now();t-qn>Fo&&(Ve=0),qn=t,Ve=Math.max(0,Ve+e.deltaY),Ve>12&&(Ve=0,Dt().catch(Ie));return}it&&e.deltaY<0||(re=!1,P=Math.max(0,Math.min(1,P+e.deltaY*8e-4)),P<=0&&e.deltaY<0&&Ne())},{passive:!0});const pt={idle:g("curlidle",.1),vel:g("curlvel",.95),max:g("curlmax",1.15),ease:g("curlease",13)};let j=0,oe=0;const zo=g("tiltrate",2.2),Do=g("tiltvel",2.5);let Lt=g("tiltstart",.9);const Oo=D("tiltclock",!1),I={on:D("poke",!0),press:g("pokepress",.05),hover:g("pokehover",.018),radius:g("pokeradius",.85),rate:g("pokerate",9),back:g("pokeback",5),follow:g("pokefollow",9),max:g("pokemax",.09),floor:g("pokefloor",8e-4),bend:g("pokebend",.55),bendMax:g("pokebendmax",.3),bendRate:g("pokebendrate",7),bendBack:g("pokebendback",4)};let Be=.5,Ue=.5,J=0,Re=null,Me=0,Oe=!1,de=!1,sn=!1,Je=0,et=0,Gn=0,Wn=0,It=0,lt=!1;addEventListener("pointermove",e=>{const t=_.getBoundingClientRect();if(Je=e.clientX-t.left,et=e.clientY-t.top,lt){const n=Math.hypot(Je-Gn,et-Wn);It=Math.min(It+n/Math.max(1,t.height),3)}Gn=Je,Wn=et,lt=!0},{passive:!0});addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;de=!0;const t=_.getBoundingClientRect();Re={x:e.clientX-t.left,y:e.clientY-t.top,h:Math.max(1,t.height)}},{passive:!0});addEventListener("pointerup",()=>{de=!1,Re=null},{passive:!0});addEventListener("pointercancel",()=>{de=!1,Re=null},{passive:!0});addEventListener("pointerleave",()=>{lt=!1},{passive:!0});function $o(e,t,n,a,o){const s=e.dw+e.border*2,r=e.dh+e.border*2;if(s<1||r<1)return null;const i=a-e.cx,c=o-e.cy,h=Math.cos(e.rot),l=Math.sin(e.rot),u=i*h+c*l,f=-i*l+c*h,m=.5+u/s,d=.5-f/r;return{u:m,v:d,on:m>=0&&m<=1&&d>=0&&d<=1}}function Bo(e,t,n,a){if(!I.on||!y)return;const o=n/Math.max(1,_.clientWidth),s=sn?{u:Be,v:Ue,on:!0}:lt?$o(t,n,a,Je*o,et*o):null;if(Oe=!!(s&&s.on),Oe){const l=1-Math.exp(-I.follow*e);Be+=(s.u-Be)*l,Ue+=(s.v-Ue)*l}It*=Math.exp(-9*e);const r=Oe?-(de?I.press:I.hover):0,i=Math.abs(r)>Math.abs(J)?I.rate:I.back;J+=(r-J)*(1-Math.exp(-i*e)),J=Math.max(-I.max,Math.min(I.max,J)),!Oe&&Math.abs(J)<I.floor&&(J=0);let c=0;if(de&&Oe&&Re){const l=Math.hypot(Je-Re.x,et-Re.y)/Re.h;c=Math.min(I.bendMax,l*I.bend)}const h=c>Me?I.bendRate:I.bendBack;Me+=(c-Me)*(1-Math.exp(-h*e)),c===0&&Me<I.floor&&(Me=0),y.setPoke(Be,Ue,J*t.eA,I.radius,0,0,0)}function ma(e,t){if(!y||!Le)return;const n=v.width,a=v.height,o=Wa(b,n,a,{midScale:z.has("midscale")?Number(z.get("midscale")):void 0,endScale:g("endscale",.34),rise:g("rise",.82)}),s=Math.min(pt.max,pt.idle+Math.abs(j)*pt.vel);oe+=(s-oe)*Math.min(1,t*pt.ease),Lt+=t*(Oo?.385:zo*Math.min(1,Math.abs(j)*Do));const r=y.spanAt(0),i=(o.dw+o.border*2)/n,c=(o.dh+o.border*2)/a;y.setState({wUnits:r.w*i,hUnits:r.h*c,x:(o.cx-n/2)/n*r.w,y:-((o.cy-a/2)/a)*r.h,z:0,roll:-o.rot,pitch:-g("pitch",.2)*o.eB,curl:(oe+Me)*o.eA,tilt:.16*o.eA*Math.sin(Lt),rect:[o.sx/n,o.sy/a,o.sw/n,o.sh/a],border:o.border/(o.dw+o.border*2),form:o.eA}),Bo(t,o,n,a);const h=Ya&&document.documentElement.dataset.benchRoom==="1";Uo(h),h||y.render()}function Uo(e){if(!yo||!y)return;const t=performance.now();e?mt?!Xe&&t-mt>4e3&&(Xe=!0,y.resize(16,16,1)):mt=t:(mt=0,Xe&&(Xe=!1,y.resize(_.clientWidth,_.clientHeight,ae),y.invalidate?.()))}let tt=performance.now(),ze=0,ie=0,gt=0,pa=-1,He=!1;const wt=Math.max(0,Math.min(2,z.has("underat")?+z.get("underat"):2));let nt=null;const No=z.get("dzmarksafe")!=="0";let vt=0;function yt(e,t,n,a){if(nt)try{e.save(),nt(e,{s:t,x:n,y:a,w:v.width,h:v.height}),vt=0}catch(o){vt++,!No||vt>60?(nt=null,console.error("[hero] underBody threw, detached",o)):vt===1&&console.error("[hero] underBody threw, the frame skipped and the hook kept",o)}finally{e.restore()}}function Ho(e){const t=Math.round((e+hn)/H.step_deg);return Math.max(0,Math.min(H.frames.length-1,t))}function ga(e,t=performance.now()){fe&&P<.999&&Co();const n=st;if(re)Ge>0?Ge-=e:(P=Math.min(Xt,P+e/bo*Xt),P>=Xt&&(re=!1)),b=P;else if(P!==b){const s=1-Math.exp(-ko*e);b+=(P-b)*s,Math.abs(P-b)<1e-4&&(b=P)}const a=e>0?(b-n)/e:0;j+=(a-j)*Math.min(1,e*9),st=b;let o=Math.min(1,Math.abs(j)/Mo);if(To){const s=Math.max(0,Math.min(1,(b-.45)/.55)),r=s*s*(3-2*s),i=Math.max(0,Math.min(1,(r-.25)/.67));o*=1-i*i*(3-2*i)}jn("print_pass",o),ma(t,e)}function te(e){const t=Math.min((e-tt)/1e3,.05);if(tt=e,t>0){const c=1-Math.exp(-t/.12);Vt+=(tn/t-Vt)*c,tn=0,jn("mouse_air",b<0&&L<0&&A<0?Math.min(1,Vt/1.8):0)}if(R&&fe)if(b>=0){const c=window.__flow;(!c||c.warmSettled!==!1)&&Ze(!0,!0)}else R=null,$=null,fe=!1;else if(R){if(L>=1&&W>0&&b<0){Ze(!0),He||requestAnimationFrame(te);return}R=null,$=null}if(L>=0&&b<0&&(L+=W*t/Eo,L<=0&&W<0?L=-1:L>1&&(L=1)),Te<1&&(Te=Math.min(1,Te+t/Xa),Se=Rt+(un-Rt)*(1-(1-Te)**3),ot()),b>=0){F&&zt(),ga(t,e),ie+=t,ze++,ie>.5&&(gt=ze/ie,ze=0,ie=0),D("debug")&&(Qt.textContent=`fps ${gt.toFixed(0)}   print ${b.toFixed(3)}
wheel to scrub, esc to go back`),An(t),He||requestAnimationFrame(te);return}St||to(U,(A>=0?0:ct)*aa,t);const n=Ho(U.x),{s:a,x:o,y:s}=ta;M.globalCompositeOperation="source-over",M.drawImage(ee,o,s,O*a,q*a),wt===0&&yt(M,a,o,s),no&&(sa(e/1e3),M.globalCompositeOperation="multiply",M.drawImage(N,o,s,O*a,q*a),M.globalCompositeOperation="source-over");const r=A>=0&&S?S:null,i=r?go(r,Math.min(r.man.frames.length-1,Math.floor(A))):-1;if(wt===1&&yt(M,a,o,s),r&&i>=0){const c=i,[h,l,u,f]=r.crop;M.globalCompositeOperation="multiply",M.drawImage(Un(F&&F.s,r.shadows,c),o,s,O*a,q*a),M.globalCompositeOperation="source-over",wt===2&&yt(M,a,o,s),M.drawImage(Un(F&&F.b,r.bodies,c),o+h*a,s+l*a,u*a,f*a),an(c+1),$n(r,t)}else{r&&$n(r,t),M.globalCompositeOperation="multiply";{const m=1+_t,d=O*a*m,p=q*a*m,w=o+(O*a-d)*.5-(o+O*a*.5-v.width*.5)*(m-1),k=s+(q*a-p)*.5-(s+q*a*.5-v.height*.5)*(m-1);M.drawImage(Ae[n],w,k,d,p)}const c=1+_t,h=xt*a*c,l=kt*a*c,u=o+Jt*a+(xt*a-h)*.5-(o+Jt*a+xt*a*.5-v.width*.5)*(c-1),f=s+en*a+(kt*a-l)*.5-(s+en*a+kt*a*.5-v.height*.5)*(c-1);M.globalCompositeOperation="source-over",wt===2&&yt(M,a,o,s),M.drawImage(Pe[n],u,f,h,l)}so&&la(M,e/1e3,o,s,O*a,q*a),ie+=t,ze++,ie>.5&&(gt=ze/ie,ze=0,ie=0),D("debug")&&(Qt.textContent=`fps ${gt.toFixed(0)}   dpr ${ae}
frame ${n}/${H.frames.length-1}   yaw ${U.x.toFixed(2)}deg
${dn?"hover":"rest"}   ${A>=0?"gesture "+Math.floor(A):"click or space to fire"}`),pa=n,Ja(t),An(t),L>=1&&W>0&&b<0&&Ze(!0),He||requestAnimationFrame(te)}ke();requestAnimationFrame(te);async function wa(e){const t=e==="lay"?"lay":"stand";if(t===K)return K;X.classList.remove("gone"),X.textContent="loading";const n=ea(t),a=await Ct(n,t),o=await Promise.all(a.frames.map(r=>Q(`${n}/${r.obj}`))),s=await Promise.all(a.frames.map(r=>Q(`${n}/${r.shadow}`)));return K=t,qe=n,H=a,Pe=o,Ae=s,[Jt,en,xt,kt]=a.body_crop_px,hn=a.range_deg,X.classList.add("gone"),K}addEventListener("keydown",e=>{if(!fn||e.key!=="l"&&e.key!=="L")return;const t=K;wa(K==="lay"?"stand":"lay").catch(n=>{X.classList.add("gone"),K=t,Ie(n)})});window.__baked={setPose:wa,get pose(){return K},syncSize:Za,get zoom(){return Se},get parallax(){return _t},setZoom(e){Te=1,Se=e,ot()},setParallax(e){_t=e},flash(e){Ke=e},settleFrom(e){Rt=Se=e,un=1,Te=0,ot(),tt=performance.now(),te(performance.now())},becomePrint:At,unprint:Ne,get printT(){return b},get printWarm(){return Mt},get grainState(){return qa()},get preT(){return L},set preT(e){L=e,W=1},set underBody(e){nt=typeof e=="function"?e:null},get underBody(){return nt},get gestT(){return A},landPrint:Io,get landDeveloping(){return fe},get gestLoad(){return S&&S.done?{upTo:S.upTo,all:S.all,t0:S.t0,tFirst:S.tFirst,tAll:S.tAll}:null},get gestFrames(){return S?S.man.frames.length:0},get gestFps(){return ca},set printLock(e){it=!!e},get printLock(){return it},get printDragging(){return wn},TOUCH:gn,get printMotion(){return{curl:+oe.toFixed(4),vel:+j.toFixed(4),tiltPhase:+Lt.toFixed(4),tilt:+(.16*Math.sin(Lt)).toFixed(4)}},POKE:I,get pokeState(){return{on:Oe,down:de,u:+Be.toFixed(3),v:+Ue.toFixed(3),amp:+J.toFixed(4),bend:+Me.toFixed(4),speed:+It.toFixed(3),sheet:y?y.poke:null}},poke_(e,t,n){if(e===null){sn=!1,de=!1;return}Be=e,Ue=t,de=!!n,sn=!0,lt=!0},get printCurl(){return oe},get printVel(){return j},set printT(e){e>=0&&!Le&&(L=1,W=1,Ze()),b=P=e,re=!1},get printGoal(){return P},FILM:C,gobo:N,motes:ia,drawBranch:sa,drawDust:la,playGesture:Dt,get gestureFrame(){return A},canvas:v,ctx:M,man:H,bodies:Pe,shadows:Ae,plate:ee,get frame(){return pa},setYaw(e){ct=e/aa,U.x=e,U.v=0},springs:{yaw:U},resize:ke,glCanvas:Z,get sheet(){return y},async capture(e="baked",t=1920,n=1080){_.style.width=`${t}px`,_.style.height=`${n}px`,ke(),te(performance.now()),Hn();const a=await new Promise(o=>rn().toBlob(o,"image/png"));return await fetch(`/__loop/upload?name=${encodeURIComponent(e)}.png`,{method:"POST",body:a}),_.style.width="",_.style.height="",ke(),{name:e,w:t,h:n,bytes:a.size}},async capturePrint(e="pr",t=[0,.25,.5,.75,1],n=1920,a=1080,o=.85){_.style.width=`${n}px`,_.style.height=`${a}px`,ke(),Ne(),te(performance.now());const s=async u=>{Hn();const f=await new Promise(m=>rn().toBlob(m,"image/png"));return await fetch(`/__loop/upload?name=${encodeURIComponent(u)}.png`,{method:"POST",body:f}),f.size},r=[{t:"scene",bytes:await s(`${e}_scene`)}];At(!0),Ge=0;const i=[...t].sort((u,f)=>u-f),c=1/60;let h=0,l=0;for(;h<i.length&&l++<3e3;){if(b>=i[h]-1e-6){const u=i[h++];r.push({t:u,curl:+oe.toFixed(3),vel:+j.toFixed(3),bytes:await s(`${e}_${String(u).replace(".","p")}`)});continue}re||(b=Math.min(1,b+c*o)),ga(c)}return Ne(),_.style.width="",_.style.height="",ke(),{name:e,w:n,h:a,shots:r}},get printImg(){return Le},tick(e=1/60){He=!0,tt=performance.now()-e*1e3,te(performance.now())},resume(){He&&(He=!1,tt=performance.now(),requestAnimationFrame(te))}};dispatchEvent(new CustomEvent("loop:ready",{detail:window.__baked}));D("heroblink")&&(Jn?Tt(()=>import("./heroblink-CpKXNyom.js"),[]):Tt(()=>import(`./heroblink.js?v=${Date.now()}`),[])).then(e=>e.startHeroBlink()).catch(e=>console.error("[heroblink] 못 걸었다",e));D("ui",!0)&&(Jn?Tt(()=>import("./heroui-D8-80Ty2.js"),__vite__mapDeps([0,1,2,3,4])):Tt(()=>import(`./heroui.js?v=${Date.now()}`),[])).then(e=>{const t=e.makeHeroUI(window.__baked);if(window.__heroui=t,!window.__intro){t.start();return}const n=setInterval(()=>{window.__intro.phase==="done"&&(clearInterval(n),t.start())},80)}).catch(e=>console.error("[hero] ui failed",e));
