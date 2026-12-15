import{S as he,B as ie,A as Ve}from"./details_copy-DDBNU1j6.js";import{r as pt}from"./motion-BPh7FdTs.js";import{e as ft,f as mt}from"./face-C9P1gZe5.js";const gt=`
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`,xt=`
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMap;
  uniform float uDev;          //  1 developed, 0 gone
  uniform float uAspect;       //  card w/h, so grain is round and not oval
  uniform float uTexAspect;    //  and the picture's own, which is not the same
  uniform float uGrain;        //  crystals across the card, coarsest layer
  uniform float uMix;          //  how much of a grain's threshold is its own draw
  uniform float uPatch;        //  and how much is the tray it is lying in
  uniform float uEdge;         //  the front's width, in threshold units
  uniform float uWarp;         //  how far the crystal lattice is bent
  uniform float uLo;           //  where in the threshold the front starts
  uniform float uHi;           //  and where it ends
  uniform float uKey;          //  the picture's own mean luminance
  uniform float uBurn;         //  how hard the front flares
  uniform float uHold;         //  and how much of the flare is opaque
  uniform float uHeat;         //  how far AHEAD of the front the paper warms
  uniform float uWarm;         //  and how much
  uniform vec3 uEmber;
  uniform float uBandTop[5];   //  each band's top, in card space, 1 = the foot
  uniform float uBandN;

  /*  NOT fract(sin(...)).  The sine hash loses precision as its argument
   *  grows and the picture came apart along straight horizontal and vertical
   *  seams -- visible in the frame, not a subtlety.  This is Hoskins' hash12,
   *  which is integer-ish arithmetic and has no such structure.          */
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  /*  AND EACH LAYER SITS AT ITS OWN ANGLE.  Three lattices on the same axes
   *  agree at every corner and the erosion reads as square tiles; turned
   *  against each other they read as grain.                              */
  vec2 rot(vec2 p, float a) {
    float c = cos(a), s = sin(a);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  }

  /*  A GRAIN IS A CELL, NOT A PIXEL.  floor() before hashing, so every point
   *  inside one cell gets the same draw and the crystal flips as a unit.  */
  float cells(vec2 uv, float n) {
    return hash(floor(uv * n));
  }

  /*  THE TRAY IS NOT A CELL.  The patch field has to be SMOOTH -- quantised
   *  it is a chequerboard of big squares and the picture leaves in tiles.  */
  float vnoise(vec2 uv, float n) {
    vec2 p = uv * n, i = floor(p), f = p - i;
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    /*  THE BANDS.  Each owns a fixed strip one pitch tall and grows upward
     *  inside it; above where it has reached there is no paper yet.
     *
     *  BAND NOUGHT IS THE LOWEST.  Their bottoms are pinned at ruleY - i*
     *  pitch and ruleY is the card's foot, so the index runs UP the card --
     *  which is the opposite of the way a fragment's y runs, and slicing on
     *  y instead of on v hands each band the neighbour's top.            */
    float v = vUv.y;                       //  gl uv is bottom-up: 0 = foot
    float y = 1.0 - v;                     //  card space, 0 = top
    int bi = int(clamp(floor(v * uBandN), 0.0, uBandN - 1.0));
    float top = uBandTop[0];
    for (int i = 0; i < 5; i++) { if (i == bi) top = uBandTop[i]; }
    if (y < top) discard;

    /*  COVER, NOT STRETCH.  The card is 1.88:1 and the photograph is 1.78:1,
     *  so mapping the whole texture onto the whole card squashes it -- which
     *  is what the five band <img>s were saying with object-fit:cover and
     *  what a straight uv fetch forgot.  Centred: the overflowing axis is
     *  cropped evenly, the other one is left alone.                      */
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    vec2 fitS = uAspect > uTexAspect
              ? vec2(1.0, uTexAspect / uAspect)
              : vec2(uAspect / uTexAspect, 1.0);
    uv = (uv - 0.5) * fitS + 0.5;

    vec4 tex = texture2D(uMap, uv);

    /*  THE EMULSION.  Three layers, each a different crystal size, weighted
     *  the way a real one is -- the big crystals are rarer and carry more of
     *  the swing, the fine ones fill in between.  A single octave is a
     *  chequerboard; three is a grain field.                              */
    vec2 g0 = vec2(vUv.x * uAspect, vUv.y);

    /*  AND THE LATTICE IS BENT BEFORE IT IS CUT.  floor() on a straight grid
     *  gives square crystals, and a picture coming apart in aligned squares
     *  is the exact thing this page has already been told looks like broken
     *  game graphics.  Warping the space first -- a smooth field at twice
     *  the crystal frequency -- leaves the cells irregular blobs, which is
     *  what silver halide is.  Cheap: two extra noise lookups.           */
    vec2 g = g0 + (vec2(vnoise(g0, uGrain * 2.0),
                        vnoise(g0 + 3.7, uGrain * 2.0)) - 0.5) * (uWarp / uGrain);

    float grain = cells(g, uGrain) * 0.50
                + cells(rot(g, 0.91) + 17.0, uGrain * 2.4) * 0.32
                + cells(rot(g, 2.13) + 41.0, uGrain * 5.0) * 0.18;

    /*  AND THE TRAY IT IS LYING IN.  Development is not even across a sheet:
     *  the chemistry exhausts in patches, and a corner that has had less of
     *  it lets go before its neighbour.  A slow smooth field, four cells
     *  across the whole print, so what moves is a REGION -- which is the
     *  thing a tone curve could never have, and the reason the last attempt
     *  read as a fade.  Not a ramp: a ramp is a wipe.                    */
    float tray = vnoise(g0, 4.0) * 0.65 + vnoise(g0 + 7.0, 9.0) * 0.35;

    float lum = dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722));

    /*  AND THE TONE IS READ AGAINST THIS PICTURE, not against white.
     *
     *  This is a photograph of black cameras on dark wood in one lamp: its
     *  mean luminance is a few percent, so sqrt(lum) puts almost the whole
     *  frame into a narrow band of threshold and almost the whole frame
     *  crosses the front AT ONCE -- which came back as a screenful of static
     *  in the middle of the fade, measured at 33% of pixels mid-flip.
     *
     *  lum/(lum+key) is the Reinhard map, and it sends the picture's own
     *  mean to 0.5 whatever that mean is: the tones spread over the whole
     *  range and the erosion has somewhere to travel.  A brighter photograph
     *  dropped in here needs no new number.                              */
    float tone = lum / (lum + max(1e-4, uKey));

    /*  A GRAIN'S OWN THRESHOLD.  Mostly what it is carrying -- so the picture
     *  comes apart in the order a print develops in, highlights letting go of
     *  the paper first and the shadows holding longest -- partly its own
     *  draw, and shifted bodily by the tray underneath it.               */
    float thr = mix(tone, grain, uMix) + (tray - 0.5) * uPatch;

    /*  THE FRONT, AND THE ONLY PART OF THE THRESHOLD THAT IS OCCUPIED.
     *
     *  A sum of three uniform draws is nearly Gaussian: it clusters round
     *  0.5 and almost never reaches either end, so a front swept over the
     *  whole 0..1 spends most of its travel in empty threshold.  Measured on
     *  this picture, nothing had moved at 0.86 and everything was gone by
     *  0.16 -- a third of the develop doing nothing at each end, on a value
     *  that is eased over about a second.
     *
     *  So uDev is stretched onto the occupied part instead.  uLo and uHi are
     *  read off that measurement and belong to the noise, not to the
     *  photograph -- the tone is normalised before it gets here.         */
    float span = uEdge + uPatch * 0.5;
    float d = clamp(uDev, 0.0, 1.0);
    float front = (uLo + d * (uHi - uLo)) * (1.0 + 2.0 * span) - span;

    /*  A HARD FLIP, not a ramp.  The edge is narrow on purpose: a wide one
     *  puts half the picture at half alpha, which is a fade wearing a grain
     *  costume.  Measured, 0.13 left 52% of the frame in between; what makes
     *  the transition VISIBLE is the flare below, not a soft step.       */
    float on = 1.0 - smoothstep(front - uEdge, front + uEdge, thr);

    /*  AND IT IGNITES ON THE WAY OUT.
     *
     *  Every dissolve worth looking at gives the band between gone and
     *  still-here an emissive edge, and this is the part that makes it read
     *  as a process rather than as an erase.  Here it is doing a second job:
     *  the alternative was the picture dying down to a latent grey, and grey
     *  is the destination of somebody else's scene.  A grain does not dim.
     *  It flares -- in this room's own tungsten, not a game's orange -- and
     *  then it is not there.
     *
     *  The flare carries its OWN alpha.  Left to 'on' it would be brightest
     *  exactly where alpha is half, which is a warm smudge; held up by uHold
     *  the rim stays solid while it burns and only then lets go.         */
    /*  AND NEITHER OF THEM EXISTS AT REST.
     *
     *  The front does not stop at the edge of the picture -- at develop 1 it
     *  sits just past the highest threshold, which is close enough that the
     *  brightest grains were still being warmed while the photograph was
     *  meant to be sitting still.  A photograph at rest has to be the
     *  photograph.  Smooth, not a step: the develop passes through here on
     *  the way up as well, and a step is a pop.                          */
    float gate = smoothstep(0.998, 0.95, d) * smoothstep(0.0, 0.02, d);

    float flare = 1.0 - clamp(abs(thr - front) / max(1e-4, uEdge * 2.2), 0.0, 1.0);
    flare = flare * flare * gate;

    /*  AND THE PAPER WARMS BEFORE IT GOES.
     *
     *  The flare alone is a shower of sparks with no direction -- every
     *  grain lights for an instant somewhere in the frame and the eye reads
     *  sparkle, not a front.  This lights the grains that are ABOUT to go:
     *  still fully present, still carrying the picture, but already warming.
     *  It is the band ahead of the edge, so what travels is a glow with the
     *  crumbling at its trailing side, which is what a front looks like. */
    float heat = smoothstep(front - uHeat, front, thr) * on * gate;

    float a = max(on, flare * uHold);
    if (a <= 0.004) discard;

    /*  MIXED TOWARD THE EMBER, NOT ADDED TO THE PICTURE.  Added, a strong
     *  enough flare to read on a dark photograph clips all three channels
     *  and the grain burns WHITE, which is a spark and not a lamp.  Mixed,
     *  the colour at full flare is exactly uEmber however hard it is driven
     *  -- so the front can be as bright as it needs to be and still be the
     *  warm this room is lit by.                                         */
    vec3 col = mix(tex.rgb, uEmber, clamp(heat * uWarm, 0.0, 1.0));
    gl_FragColor = vec4(mix(col, uEmber, clamp(flare * uBurn, 0.0, 1.0)), a);
  }`;function wt(w){const y=document.createElement("canvas");y.style.cssText="position:absolute;display:block;pointer-events:none";const u={alpha:!0,premultipliedAlpha:!1,antialias:!1},t=y.getContext("webgl",u);if(!t)return null;const v=new Image;let p=!1,F=!1,x=-1,b=1,B=1,L=0,M=0,k=0,K=-1,X=[],f=!0,T=null,Y=null,U=null,h={};const V=/[?&]dzcoverasync=0(&|$)/.test(location.search)?null:t.getExtension("KHR_parallel_shader_compile"),j=!!V;let z=!1,ee=[];const ce=(e,l)=>{const c=t.createShader(e);if(t.shaderSource(c,l),t.compileShader(c),j)return ee.push(c),c;if(!t.getShaderParameter(c,t.COMPILE_STATUS))throw new Error("[cover] "+t.getShaderInfoLog(c));return c};function te(){if(z)return!0;if(!T||t.isContextLost()||!t.getProgramParameter(T,V.COMPLETION_STATUS_KHR))return!1;if(!t.getProgramParameter(T,t.LINK_STATUS)){for(const e of ee)t.getShaderParameter(e,t.COMPILE_STATUS)||console.warn("[cover] "+t.getShaderInfoLog(e));return console.warn("[cover] "+t.getProgramInfoLog(T)),z=!0,!0}return z=!0,f=!0,ne(),!0}function J(){if(ee=[],z=!1,Y=null,T=t.createProgram(),t.attachShader(T,ce(t.VERTEX_SHADER,gt)),t.attachShader(T,ce(t.FRAGMENT_SHADER,xt)),t.linkProgram(T),!j){if(!t.getProgramParameter(T,t.LINK_STATUS))throw new Error("[cover] "+t.getProgramInfoLog(T));z=!0,ne()}U=t.createTexture(),t.bindTexture(t.TEXTURE_2D,U),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),v.complete&&v.naturalWidth&&n(),t.enable(t.BLEND),t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA),t.clearColor(0,0,0,0),F=!0,f=!0}function ne(){t.useProgram(T),Y=t.createBuffer(),t.bindBuffer(t.ARRAY_BUFFER,Y),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const e=t.getAttribLocation(T,"aPos");t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),h={};for(const l of["uMap","uDev","uAspect","uTexAspect","uGrain","uMix","uPatch","uWarp","uLo","uHi","uEdge","uKey","uBurn","uHold","uHeat","uWarm","uEmber","uBandN"])h[l]=t.getUniformLocation(T,l);h.uBandTop=t.getUniformLocation(T,"uBandTop[0]")}let s=null,i=!1;function n(){if(j&&s===null&&!i){i=!0,createImageBitmap(v,{imageOrientation:"none",premultiplyAlpha:"none",colorSpaceConversion:"none"}).then(l=>{s=l,i=!1,F?n():p=!0},()=>{s=!1,i=!1,F?n():p=!0});return}if(i)return;const e=s||v;t.bindTexture(t.TEXTURE_2D,U),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),x<0&&(x=O(e)),b=v.naturalWidth/Math.max(1,v.naturalHeight),p=!0,f=!0}function O(e){const c=document.createElement("canvas");c.width=c.height=64;const R=c.getContext("2d",{willReadFrequently:!0});R.drawImage(e,0,0,64,64);const d=R.getImageData(0,0,64,64).data;let I=0;for(let m=0;m<d.length;m+=4)I+=(.2126*d[m]+.7152*d[m+1]+.0722*d[m+2])/255;return I/4096}return v.crossOrigin="anonymous",v.onload=()=>{F?n():p=!0},v.onerror=e=>console.warn("[cover] texture",e),v.src=w,y.addEventListener("webglcontextlost",e=>{e.preventDefault(),F=!1},!1),y.addEventListener("webglcontextrestored",()=>{J()},!1),J(),{el:y,get ready(){return p},get scale(){return{dpr:B,px:L,grain:k,crystal:L/Math.max(1,k)}},draw({w:e,h:l,bandTop:c,develop:R,K:d}){if(!p||!F||t.isContextLost()||e<2||l<2||j&&!te())return;const I=window.devicePixelRatio||1;let m=I;e*l*m*m>d.maxPx&&(m=Math.max(1,Math.sqrt(d.maxPx/(e*l)))),m=Math.min(I,m);const $=Math.round(e*m),W=Math.round(l*m),C=Math.min(d.grain,$/(d.octaves*d.minPx));if(!(C>0))throw new Error(`[cover] grain came out ${C} -- K.grain=${d.grain}, K.octaves=${d.octaves}, K.minPx=${d.minPx}, K.maxPx=${d.maxPx}`);let D=!f&&$===L&&W===M&&R===K&&C===k&&c.length===X.length;if(D){for(let H=0;H<c.length;H++)if(c[H]!==X[H]){D=!1;break}}if(!D){f=!1,K=R,k=C,X.length=0;for(const H of c)X.push(H);($!==L||W!==M||m!==B)&&(L=y.width=$,M=y.height=W,B=m),y.style.width=`${e.toFixed(1)}px`,y.style.height=`${l.toFixed(1)}px`,t.viewport(0,0,L,M),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(T),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,U),t.uniform1i(h.uMap,0),t.uniform1f(h.uDev,R),t.uniform1f(h.uAspect,e/Math.max(1,l)),t.uniform1f(h.uTexAspect,b),t.uniform1f(h.uGrain,k),t.uniform1f(h.uMix,d.mix),t.uniform1f(h.uPatch,d.patch),t.uniform1f(h.uWarp,d.warp),t.uniform1f(h.uLo,d.lo),t.uniform1f(h.uHi,d.hi),t.uniform1f(h.uEdge,d.edge),t.uniform1f(h.uKey,x>0?x:.5),t.uniform1f(h.uBurn,d.burn),t.uniform1f(h.uHold,d.hold),t.uniform1f(h.uHeat,d.heat),t.uniform1f(h.uWarm,d.warm),t.uniform3f(h.uEmber,d.ember[0],d.ember[1],d.ember[2]),t.uniform1f(h.uBandN,c.length),t.uniform1fv(h.uBandTop,c),t.drawArrays(t.TRIANGLES,0,3)}}}}const je=he.map(w=>w.title[0]).join("");if(je!==Ve)throw new Error(`[details] the titles spell "${je}", not "${Ve}"`);const Ne=new URLSearchParams(location.search),a=(w,y)=>Ne.has(w)?Number(Ne.get(w)):y,N=w=>w<0?0:w>1?1:w,P=w=>w*w*(3-2*w),r={headH:a("dheadh",134.5/1339),openH:a("dopenh",610/1339),colTop:a("dcoltop",46/1341),dotX:a("ddotx",78/2560),numX:a("dnumx",150/2560),perfMM:a("dperfmm",19),perfPitch:a("dperfpitch",4.75),perfW:a("dperfw",1.98),perfH:a("dperfh",2.79),perfR:a("dperfr",.51),perfDim:a("dperfdim",.09),index:Ne.get("dindex")||"num",textX:a("dtextx",160/1920),imgX0:a("dimgx0",1928/2560),imgX1:a("dimgx1",2484/2560),imgRound:a("dimground",8/2560),imgTop:a("dimgtop",39/134.5),imgDim:a("dimgdim",.7),szTitle:a("dsztitle",101/1341),szBody:a("dszbody",30/1341),bodyLead:a("dblead",35/30),szNum:a("dsznum",21/1341),numWdth:a("dnumwdth",84),numWght:a("dnumwght",560),numTrack:a("dnumtrack",.16),bodyW:a("dbodyw",604/2560),bodyBottom:a("dbodybot",.113),imgPar:a("dimgpar",.22),enter:a("denter",1),headDrop:a("dheaddrop",.215),headGap:a("dheadgap",.089),headSize:a("dheadsize",.052),headW:a("dheadw",.85),headLead:a("dheadlead",.912),headFrom:a("dheadfrom",.78),headTo:a("dheadto",.16),headDim:a("dheaddim",.2),headBlur:a("dheadblur",.085),tail:a("dtail",2),diss0:a("ddiss0",0),diss1:a("ddiss1",.22),word0:a("dword0",.17),word1:a("dword1",.36),cov0:a("dcov0",.34),cov1:a("dcov1",.62),out0:a("dout0",.84),slitW:a("dslitw",.055),slitFrom:a("dslitfrom",1.18),slitTo:a("dslitto",-.42),dissW:a("ddissw",.3),dissBlur:a("ddissblur",.115),dissHold:a("ddisshold",.14),glowNear:a("dglownear",.13),glowFar:a("dglowfar",.46),litUp:a("dlitup",.85),kFlash:a("dkflash",1),bigTop:a("dbigtop",.774),bigGap:a("dbiggap",.012),bigBlur:a("dbigblur",.075),wHead:a("dwhead",900),wTitle:a("dwtitle",500),wTitleHi:a("dwtitlehi",800),wBody:a("dwbody",430),covGap:a("dcovgap",.006),covNarrow:a("dcovnarrow",760),covInset:a("dcovinset",.05),covTop:a("dcovtop",.026),covRound:a("dcovround",4/2560),covBorder:a("dcovborder",0),bands:a("dbands",5),bandStag:a("dbandstag",.139),covLift:a("dcovlift",.02),grain:a("dgrain",260),grainMix:a("dgrainmix",.28),grainPatch:a("dgrainpatch",.3),grainWarp:a("dgrainwarp",.75),grainEdge:a("dgrainedge",.025),grainLo:a("dgrainlo",.03),grainHi:a("dgrainhi",.86),covMaxPx:a("dcovmaxpx",45e5),grainMinPx:a("dgrainminpx",1.2),grainOct:a("dgrainoct",5),burn:a("dburn",.9),burnHold:a("dburnhold",.85),grainHeat:a("dgrainheat",.06),grainWarm:a("dgrainwarm",.3)},yt={grain:r.grain,mix:r.grainMix,patch:r.grainPatch,warp:r.grainWarp,lo:r.grainLo,hi:r.grainHi,edge:r.grainEdge,maxPx:r.covMaxPx,minPx:r.grainMinPx,octaves:r.grainOct,burn:r.burn,hold:r.burnHold,heat:r.grainHeat,warm:r.grainWarm,ember:[1,.86,.66]},_="Archivo",vt=`
${mt(_)}

.dx{position:fixed;inset:0;z-index:6;pointer-events:none;overflow:hidden;
  font-family:"${_}",ui-sans-serif,system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;contain:strict}
.dx[hidden]{display:none}

/*  A row is one box whose HEIGHT is the whole state.  Everything inside is
 *  positioned from its top, so folding it is one number.                  */
.dx-row{position:absolute;left:0;right:0;top:0;overflow:hidden;
  will-change:transform,height}
/*  The rules run the full width and are taken away by SHORTENING, both ends
 *  toward the middle, as the photograph opens over them -- so the line does
 *  not sit there in two stubs either side of the picture.  scaleX from the
 *  centre is the whole of it; the origin is the default.                   */
/*  AND THEY START AFTER THE RAIL.  left:0 ran them under the navigation,
 *  which has no background of its own -- so a full-bleed hairline came
 *  through it and read as a stray underline beneath DETAILS.  The rail is
 *  40px of chrome that every scene is asked to keep clear, and this section
 *  is a scene like the others.  scaleX from the centre is untouched: the
 *  line is shorter, so it shortens from a different start.               */
.dx-rule{position:absolute;left:40px;right:0;top:0;height:1px;background:#fff;opacity:.30;
  will-change:transform}

/*  ONE element, not eight: a single perforation as an SVG tile repeated down
 *  the row.  The tile is one PITCH tall with the hole centred in it, so the
 *  run is continuous by construction and the phase is the only thing that has
 *  to be set -- off the row's position on the page, so the strip does not
 *  restart at every row while the stack is still moving.                  */
.dx-perf{position:absolute;background-repeat:repeat-y;pointer-events:none}
/*  NOT A MONO.  ui-monospace resolves to Consolas on Windows, which is a code
 *  editor's face -- it says "terminal", and the thing it is labelling is a
 *  frame counter.  Archivo carries a width axis, so the counter is the SAME
 *  family narrowed and tracked out, which is what an engraved scale looks
 *  like; and tabular figures so 01 and 07 are the same width.            */
.dx-num{position:absolute;white-space:nowrap;color:#CFC7BC;opacity:.62;
  line-height:1;font-variant-numeric:tabular-nums}

/*  The head.  One span per word so each can be lit on its own; inline-block
 *  so the line breaks fall where the width says and not where a word is.   */
.dx-head{position:absolute;letter-spacing:-.03em;
  color:#E4DCD0;will-change:transform}
.dx-head i{font-style:normal;display:inline-block;white-space:pre}

/*  One span per CHARACTER, because the tail takes them away one at a time.
 *  Each is its own little window with the glyph inside it, so "masked out"
 *  is the glyph sliding up behind the top edge of a box the width of itself
 *  -- no clip-path, no per-frame path string, and it survives a resize.
 *  The box is 1.3em so a descender is not clipped while it is still there,
 *  and the title is lifted by the difference so the baseline does not move. */
/*  portrait: the headline sits on the photograph, so it carries its own
    ground the way type over an image has to.                            */
/*  and it has to be IN FRONT of the photograph: .dx-win is appended after
    .dx-title, so without this the card simply paints over the words --
    measured, the headlines were cut at x 164, which is imgX0.        */
.dx-over .dx-title{z-index:3}
.dx-over .dx-body{z-index:3}
.dx-over .dx-win{z-index:1}
.dx-over .dx-title b{text-shadow:0 1px 10px rgba(0,0,0,.85),0 0 30px rgba(0,0,0,.7)}
.dx-over .dx-body{text-shadow:0 1px 8px rgba(0,0,0,.8)}
.dx-title{position:absolute;white-space:nowrap;
  letter-spacing:-.012em;line-height:1;color:#E4DCD0;opacity:.86}
/*  overflow VISIBLE now.  The box used to clip so a glyph could be slid up
 *  behind its own top edge; nothing slides any more, and a clipped box eats
 *  the blur that replaced it.  The 1.3em height stays, because the title's
 *  top offset is worked back from it.                                    */
.dx-title i{font-style:normal;display:inline-block;overflow:visible;
  vertical-align:top;height:1.3em;line-height:1;white-space:pre}
.dx-title i b{display:block;font-weight:inherit;will-change:filter,opacity}

/*  THERE IS NO BAR ANY MORE.
 *
 *  It was a gradient div with plus-lighter over it, and on a near-black page
 *  that is just a grey slab: nothing to add to, so the blend has nothing to
 *  do and what lands is paint.  Which is what it looked like -- a white
 *  rectangle laid across the words with edges you could point at.
 *
 *  Light does not work like that.  It falls on the INK.  So the slit is not
 *  drawn at all now: each glyph brightens and blooms as the light reaches it,
 *  and the pass IS the sequence of letters catching it.  text-shadow follows
 *  the glyph's own shape, so the bloom is the letter's silhouette rather than
 *  a box around it -- which is the difference between a filter and a decal. */
.dx-title i.k b{color:#F2EDE4}

.dx-body{position:absolute;color:#CFC7BC;letter-spacing:.004em}

.dx-win{position:absolute;overflow:hidden;border-radius:var(--r,6px)}
.dx-win img{position:absolute;left:0;top:0;display:block;will-change:transform}
.dx-scrim{position:absolute;inset:0;background:#000;pointer-events:none}

/*  The line under the last rule.  Nothing moves it -- it arrives in focus and
 *  leaves out of it, which is the only exit the user asked for by name.    */
.dx-big{position:absolute;white-space:nowrap;
  letter-spacing:-.03em;line-height:1;color:#F2EDE4;will-change:filter,opacity}

/*  The photograph.  The card carries the print margin as its own background,
 *  so a band that has only opened a sliver still shows paper at its edges. */
/*  THE PHOTOGRAPH LEAVES LIKE A THING WITH MASS.
 *
 *  It used to be translate3d and nothing else -- a rectangle changing its y,
 *  which is the one thing that reads as an animation rather than as a move.
 *  Three things are added and each is either the site's own vocabulary or a
 *  technique with a name:
 *
 *  DIRECTIONAL BLUR.  CSS blur is isotropic and a round blur on a thing
 *  travelling straight up reads as defocus, not as speed.  An SVG
 *  feGaussianBlur takes stdDeviation PER AXIS, so "0 sigma" is a smear along
 *  the direction of travel and nothing across it.  Same idea as sampling
 *  along the velocity vector in a shader; this is the DOM's version of it,
 *  and it costs one filter instead of a WebGL pass.
 *
 *  A BEND AGAINST THE PULL.  print_sheet already models this and the reason
 *  is written there: a sheet lying still is flat, a sheet being pulled
 *  through the air bends against it, and the bend LAGS the speed -- which is
 *  what makes it read as a physical answer rather than as an animation.
 *  Same low-pass, same chase, the same idle-plus-velocity shape.
 *
 *  AND THE PICTURE LAGS THE CARD.  The hero's own note: uniform motion of a
 *  flat picture reads as a zoom, two rates read as depth.  The image inside
 *  travels a fraction slower than the frame around it, so the card becomes a
 *  window over something further away instead of a sticker.
 */
.dx-cov{position:absolute;overflow:hidden;will-change:transform,filter;
  transform-style:flat}

@media (max-width:760px){
  .dx-title{white-space:normal}
}
`,Je=new Map;function Re(w,y,u){const t=`${w}|${y}|${u.toFixed(2)}`;let v=Je.get(t);if(v)return v;const p=Re._c||(Re._c=document.createElement("canvas").getContext("2d"));p.letterSpacing="0px",p.font=`${y} ${u.toFixed(2)}px "${w}"`;const F=p.measureText("H"),x=F.fontBoundingBoxAscent,b=F.fontBoundingBoxDescent,B=(u-(x+b))/2;return v={cap:F.actualBoundingBoxAscent,top:B+x-F.actualBoundingBoxAscent},Je.set(t,v),v}const Qe=(w,y,u,t)=>{const v=Re(w,y,u);return(t-v.cap)/2-v.top};function bt(w,y,u,t){return`url("data:image/svg+xml,${`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${u}"><rect x="0" y="${((u-y)/2).toFixed(3)}" width="${w}" height="${y}" rx="${t}" ry="${t}" fill="%23CFC7BC"/></svg>`.replace(/#/g,"%23").replace(/"/g,"'")}")`}function St(w){ft(_);const y=document.createElement("style");y.textContent=vt,document.head.appendChild(y);const u=document.createElement("div");u.className="dx",u.hidden=!0,document.body.appendChild(u);const t=he.map((s,i)=>{const n=document.createElement("div");n.className="dx-row";const O=document.createElement("div");O.className="dx-rule",n.appendChild(O);const e=i===he.length-1?document.createElement("div"):null;e&&(e.className="dx-rule",n.appendChild(e));const l=document.createElement("div");l.className="dx-perf",n.appendChild(l);const c=document.createElement("div");c.className="dx-num",c.textContent=r.index==="part"?s.mark:r.index==="both"?`${String(i+1).padStart(2,"0")}·${s.mark}`:String(i+1).padStart(2,"0"),n.appendChild(c);const R=document.createElement("div");R.className="dx-title",R.style.fontWeight=String(r.wTitle);const d=Array.from(s.title).map((C,D)=>{const H=document.createElement("i");D===0&&(H.className="k");const q=document.createElement("b");return q.textContent=C,H.appendChild(q),R.appendChild(H),{box:H,g:q,c:C,j:D}});n.appendChild(R);const I=document.createElement("div");I.className="dx-body",I.style.fontWeight=String(r.wBody),I.textContent=s.accent+s.body,n.appendChild(I);const m=document.createElement("div");m.className="dx-win";const $=document.createElement("img");$.src=`/assets/details2/${s.key}.webp`,$.alt="",$.decoding="async",m.appendChild($);const W=document.createElement("div");return W.className="dx-scrim",m.appendChild(W),n.appendChild(m),u.appendChild(n),{el:n,rule:O,rule2:e,dot:l,numEl:c,title:R,chars:d,body:I,win:m,img:$,scrim:W,perfFor:-1,i,s}}),v=["A camera is not a list of features.","It is seven decisions you live with,","and not one can be undone."].join(" "),p=document.createElement("div");p.className="dx-head",p.style.fontWeight=String(r.wHead);const F=v.split(" ").map((s,i,n)=>{const O=document.createElement("i");return O.textContent=i===n.length-1?s:s+" ",p.appendChild(O),O});u.appendChild(p);const x=document.createElement("div");x.className="dx-big",x.style.fontWeight=String(r.wHead),x.textContent=ie,x.style.visibility="hidden",u.appendChild(x);const b=document.createElement("div");b.className="dx-cov",b.style.visibility="hidden";const B=wt("/assets/details2/cover.webp");B&&b.appendChild(B.el),typeof window<"u"&&(window.__cov=B),u.appendChild(b);const L=t.length;let M=-1,k=-1,K=0,X=0,f=1,T=0,Y=0,U=1,h=0,V="",j=0,z=0,ee=null;const ce=()=>ee||(ee=document.createElement("canvas").getContext("2d"));let te=!1;Promise.all([document.fonts.load(`${r.wTitle} 100px "${_}"`),document.fonts.load(`${r.wHead} 100px "${_}"`)]).then(()=>{te=!0,V="",M>=0&&J(M)}).catch(()=>{te=!0});function J(s){if(s=Math.max(0,Math.min(1,s)),M=s,s<=5e-4)return u.hidden||(u.hidden=!0),K=0,X=0,{t:s,lead:-1,leadV:0,cover:0};u.hidden&&(u.hidden=!1);const i=innerWidth,n=innerHeight,e=n>i&&i<620?Object.assign({},r,{textX:52/i,bodyW:(i-76)/i,imgX0:.42,imgX1:(i-16)/i,szTitle:Math.min(r.szTitle,(i-76)/21/.55/n),titleOver:!0,szBody:Math.max(r.szBody,15/n),covInset:52/i}):r;u.classList.toggle("dx-over",!!e.titleOver);const l=n*e.headH,c=n*e.openH;p.style.left=`${(i*e.textX).toFixed(1)}px`,p.style.width=`${(i*e.headW).toFixed(1)}px`;const R=i*e.headSize;p.style.fontSize=`${R.toFixed(1)}px`,p.style.lineHeight=String(e.headLead);const d=p.offsetHeight||n*.31,I=n*e.headDrop+d+n*e.headGap,m=I+L*(c-l)+n*e.enter,$=m+n*e.tail,W=s*$-n*e.enter,C=N((s*$-m)/Math.max(1,n*e.tail));K=C,U=m/$;const D=o=>n*e.colTop+o*l,H=o=>n*e.colTop+I+o*c-W,q=n*e.colTop-W;p.style.transform=`translate3d(0,${(q+n*e.headDrop).toFixed(1)}px,0)`;const Ie=q<n&&q+I>0,Me=Ie?"":"hidden";if(p.style.visibility!==Me&&(p.style.visibility=Me),Ie){const o=(n*e.headFrom-q)/Math.max(1,n*(e.headFrom-e.headTo)),g=N(o)*F.length;for(let E=0;E<F.length;E++){const G=N(g-E);F[E].style.opacity=(e.headDim+(1-e.headDim)*G).toFixed(3);const A=(1-G)*R*e.headBlur;F[E].style.filter=A>.05?`blur(${A.toFixed(2)}px)`:""}}const Ze=o=>Math.max(H(o),D(o));let ye=L-1,Ke=1;for(let o=0;o<L;o++)if(H(o)>D(o)+1){ye=o;break}k=ye;const $e=N((C-e.diss0)/Math.max(1e-4,e.diss1-e.diss0)),ve=N((C-e.word0)/Math.max(1e-4,e.word1-e.word0)),Q=N((C-e.cov0)/Math.max(1e-4,e.cov1-e.cov0)),Ce=N((C-e.out0)/Math.max(1e-4,1-e.out0)),Le=N((C-e.cov1)/Math.max(1e-4,e.out0-e.cov1));X=Le;const oe=D(L-1)+l;let ue=n*e.szTitle*.78;for(const o of t)ue=Math.max(ue,o.chars[0].box.offsetWidth||0);const pe=i<e.covNarrow?i*e.covInset:i*e.textX+ue+i*e.covGap,Pe=Math.max(1,i-2*pe),be=n*e.covTop,fe=Math.max(1,oe-be),me=e.bands,se=fe/me,et=Math.max(1e-4,1-(me-1)*e.bandStag),tt=0;{const o=performance.now(),g=Math.min(.05,Math.max(.001,(o-T)/1e3));T=o;const E=Ce>0?0:1;if(pt())f=1-P(Ce);else{const G=E>f?3.6:1.9,A=f+(E-f)*(1-Math.exp(-g*G));Math.abs(A-f)>5e-4&&(f=A),E===0&&f<.12?f=0:E===1&&f>.95&&(f=1),Math.abs(E-f)>5e-4&&(Y||(Y=requestAnimationFrame(()=>{Y=0,M>=0&&J(M)})))}}const Be=o=>oe-o*se-se*P(N((Q-o*e.bandStag)/et)),De=o=>{if(Q<=0)return 0;if(o>oe)return 1;const g=Math.min(me-1,Math.max(0,Math.floor((oe-o)/se))),E=oe-g*se;return N((E-Be(g))/Math.max(se*.5,E-o))};for(const o of t){const g=Ze(o.i),E=D(o.i+1),G=Math.max(H(o.i)+c,E,g+l),A=Math.max(l,G-g),re=N((A-l)/Math.max(1,c-l)),de=g-tt;o.el.style.transform=`translate3d(0,${de.toFixed(1)}px,0)`,o.el.style.height=`${A.toFixed(1)}px`;const ge=de<n&&de+A>0,Te=ge?"":"hidden";o.el.style.visibility!==Te&&(o.el.style.visibility=Te);const xe=P(De(g)),Ee=l/e.perfMM,it=e.perfPitch*Ee,we=e.perfW*Ee;e.perfH*Ee,o.dot.style.left=`${(i*e.dotX).toFixed(1)}px`,o.dot.style.top="0px",o.dot.style.width=`${we.toFixed(2)}px`,o.dot.style.height=`${A.toFixed(1)}px`,o.dot.style.backgroundSize=`${we.toFixed(2)}px ${it.toFixed(2)}px`,o.dot.style.backgroundPositionY="0px",o.perfFor!==Math.round(we*100)&&(o.perfFor=Math.round(we*100),o.dot.style.backgroundImage=bt(e.perfW,e.perfH,e.perfPitch,e.perfR));const Ae=n*e.szNum;if(o.numEl.style.left=`${(i*e.numX).toFixed(1)}px`,o.numEl.style.top=`${Qe(_,e.numWght,Ae,l).toFixed(1)}px`,o.numEl.style.fontSize=`${Ae.toFixed(1)}px`,o.numEl.style.letterSpacing=`${(Ae*e.numTrack).toFixed(2)}px`,o.numEl.style.fontVariationSettings=`"wdth" ${e.numWdth}, "wght" ${e.numWght}`,o.el.style.opacity=f<.999?f.toFixed(3):"",o.dot.style.opacity=(e.perfDim*(1-xe)).toFixed(3),o.numEl.style.opacity=(.62*(1-xe)).toFixed(3),o.rule.style.transform=xe>0?`scaleX(${(1-xe).toFixed(4)})`:"",o.rule2){o.rule2.style.top=`${(A-1).toFixed(1)}px`;const S=P(De(g+A));o.rule2.style.transform=S>0?`scaleX(${(1-S).toFixed(4)})`:""}const ae=n*e.szTitle,Oe=o.chars[0].box.offsetWidth||0,nt=Oe?P(Q)*(ue-Oe)*.5:0;o.title.style.left=`${(i*e.textX+nt).toFixed(1)}px`,o.title.style.width="",o.title.style.top=`${Qe(_,e.wTitle,ae,l).toFixed(1)}px`;const We=e.wTitle+P(Q)*(e.wTitleHi-e.wTitle);o.chars[0].g.style.fontVariationSettings=We>e.wTitle+.5?`"wght" ${We.toFixed(0)}`:"",o.title.style.fontSize=`${ae.toFixed(1)}px`;const st=i<e.covNarrow?1-P(Q):1;o.title.style.opacity=((.86+.14*$e)*st).toFixed(3);const _e=o.title.offsetWidth||1,Ue=e.slitFrom+(e.slitTo-e.slitFrom)*$e,rt=o.title.offsetHeight>ae*1.6,dt=Math.max(1,o.chars.length-1);for(const S of o.chars){const ze=rt?S.j/dt:_e>1?(S.box.offsetLeft+S.box.offsetWidth*.5)/_e:0,Fe=N((ze-Ue)/e.dissW),Z=Math.exp(-Math.pow((ze-Ue)/Math.max(1e-4,e.slitW*1.6),2)),qe=le=>{if(le<.02)return"";const ct=(ae*e.glowNear*le).toFixed(1),ut=(ae*e.glowFar*le).toFixed(1);return`0 0 ${ct}px rgba(255,237,215,${(.85*le).toFixed(3)}),0 0 ${ut}px rgba(255,233,205,${(.45*le).toFixed(3)})`};if(S.j===0){S.g.style.textShadow=qe(e.kFlash*Z),S.g.style.filter=Z>.02?`brightness(${(1+e.litUp*Z).toFixed(3)})`:"",S.g.style.opacity="";continue}if(Fe<=0&&Z<.02){(S.g.style.filter||S.g.style.textShadow)&&(S.g.style.filter="",S.g.style.opacity="",S.g.style.textShadow="");continue}const Ye=P(Fe)*ae*e.dissBlur,He=1-P(N((Fe-e.dissHold)/Math.max(1e-4,1-e.dissHold)));S.g.style.textShadow=qe(Z*He),S.g.style.filter=(Ye>.05?`blur(${Ye.toFixed(2)}px)`:"")+(Z>.02?` brightness(${(1+e.litUp*Z*He).toFixed(3)})`:""),S.g.style.opacity=He.toFixed(3)}if(!ge)continue;const Ge=g-H(o.i);o.body.style.left=`${(i*e.textX).toFixed(1)}px`;const lt=o.body.offsetHeight||0;o.body.style.top=`${(c*(1-e.bodyBottom)-lt-Ge).toFixed(1)}px`,o.body.style.width=`${(i*e.bodyW).toFixed(1)}px`,o.body.style.fontSize=`${(n*e.szBody).toFixed(1)}px`,o.body.style.lineHeight=String(e.bodyLead),o.body.style.opacity=(.72*N(re*2-.4)).toFixed(3);const Se=i*(e.imgX1-e.imgX0),Xe=l*e.imgTop;o.win.style.left=`${(i*e.imgX0).toFixed(1)}px`,o.win.style.top=`${Xe.toFixed(1)}px`,o.win.style.width=`${Se.toFixed(1)}px`,o.win.style.height=`${Math.max(1,A-Xe).toFixed(1)}px`,o.win.style.setProperty("--r",`${(i*e.imgRound).toFixed(1)}px`),o.win.style.opacity=(1-P(Q)).toFixed(3);const ht=o.img.naturalWidth?o.img.naturalWidth/o.img.naturalHeight:.8;o.img.style.width=`${Se.toFixed(1)}px`,o.img.style.height=`${(Se/ht).toFixed(1)}px`,o.img.style.transform=`translate3d(0,${(-Ge*e.imgPar).toFixed(1)}px,0)`,o.scrim.style.opacity=(e.imgDim*(1-re)).toFixed(3)}const ke=`${i}|${Math.round(pe)}`,ot=Math.max(1,i-pe-i*e.textX);if(V!==ke){const o=ce(),g=400;o.letterSpacing="0px",o.font=`${e.wHead} ${g}px "${_}"`;const E=o.measureText(ie[0]),G=o.measureText(ie[ie.length-1]),A=o.measureText(ie),re=-E.actualBoundingBoxLeft/g,de=(G.width-G.actualBoundingBoxRight)/g;x.style.fontSize=`${g}px`;const ge=(x.getBoundingClientRect().width||1)/g;h=ot/Math.max(.01,ge+.03-de-re),z=re*h,j=((g-(A.fontBoundingBoxAscent+A.fontBoundingBoxDescent))/2+A.fontBoundingBoxAscent-A.actualBoundingBoxAscent)*h/g,V=ke}x.style.fontSize=`${h.toFixed(1)}px`,x.style.left=`${(i*e.textX-z).toFixed(1)}px`;const at=e.bigGap>=0?oe+n*e.bigGap:n*e.bigTop;if(x.style.top=`${(at-j).toFixed(1)}px`,ve<=0)x.style.visibility!=="hidden"&&(x.style.visibility="hidden");else{x.style.visibility==="hidden"&&(x.style.visibility="");const o=(1-P(ve))*e.bigBlur+(1-f)*e.bigBlur*2.2;x.style.opacity=(P(ve)*f).toFixed(3),x.style.filter=o*h>.05?`blur(${(o*h).toFixed(2)}px)`:""}if(Q<=0||f<=0)b.style.visibility!=="hidden"&&(b.style.visibility="hidden");else if(b.style.visibility==="hidden"&&(b.style.visibility=""),b.style.left=`${pe.toFixed(1)}px`,b.style.top=`${be.toFixed(1)}px`,b.style.width=`${Pe.toFixed(1)}px`,b.style.height=`${fe.toFixed(1)}px`,b.style.borderRadius=`${(i*e.covRound).toFixed(1)}px`,B){const o=[];for(let g=0;g<me;g++)o.push(N((Be(g)-be)/Math.max(1,fe)));B.draw({w:Pe,h:fe,bandTop:o,develop:f,K:yt})}return{t:s,lead:ye,leadV:+Ke.toFixed(3),cover:+Le.toFixed(4),develop:+f.toFixed(4)}}const ne=()=>{V="",M>=0&&J(M)};return addEventListener("resize",ne),{SECTIONS:he,L:r,set:J,get t(){return M},get screens(){const s=innerHeight||1;return(s*r.headDrop+(p.offsetHeight||s*.31)+s*r.headGap+L*(s*r.openH-s*r.headH))/s+r.enter+r.tail},get tStack(){return U},tOfP(s){return U+N(s)*(1-U)},get ready(){return te&&t.every(s=>s.img.complete)},get face(){return _},hide(){u.hidden=!0},state(){return{t:+M.toFixed(3),lead:k,rows:L,p:+K.toFixed(3),cover:+X.toFixed(3),develop:+f.toFixed(4),acrostic:t.map(s=>s.chars[0].c).join(""),big:ie,lit:k>=0?he[k].label:null,heights:t.map(s=>Math.round(parseFloat(s.el.style.height||0))),loaded:t.filter(s=>s.img.complete).length,fonts:te,face:_,headLines:Math.round((p.offsetHeight||0)/Math.max(1,(innerWidth||1)*r.headSize*r.headLead))}},dispose(){removeEventListener("resize",ne),u.remove(),y.remove()}}}export{yt as DEV,St as makeDetails};
