import{REF,T,TABLE,EXIT,MODE,FILL,SCENES,STOPS,WORDS,GLYPHS,setGlyphs,stateAt,layout,colourAt,sceneFor,paletteFor,spread}from"./who.js";const LETTERS=["W","H","O"];const GL={BEND:85,BEND_OUT:80,DEPTH:0,DEPTH_OUT:0,LETTER_LAG:.16};const VERT=`#version 300 es
in vec2 aPos;                 // rest position, reference units
uniform float uV, uSX, uK, uTX, uBend, uUnit, uSpread, uDepthAmt;
uniform vec2  uC;             // reference centre (679, 290)
uniform vec2  uPx;            // where that centre lands, in px
uniform vec2  uRes;
uniform float uInkC;          // this letter's ink centre x
uniform float uGlyphX;        // where this letter's ink starts
uniform sampler2D uDepth;
out vec2 vScreen;
void main() {
  float dy = aPos.y - uC.y;
  float ax = aPos.x + uGlyphX;
  float x  = uInkC + uSX * (ax - uInkC)
           + uK * dy
           + uBend * ((dy * dy) / (211.0 * 211.0) - 0.34);  // bow, centred so it does not shift the letter

  // speed per vertex, read off the depth map at the letter's rest place
  vec2 duv = vec2(ax / 1340.0, 1.0 - aPos.y / 635.0);
  float d  = textureLod(uDepth, clamp(duv, 0.001, 0.999), 0.0).r;   // vertex shader: explicit LOD
  // the split has to be damped as the word grows: at V=14 a 25% speed
  // difference is thousands of px and just throws the letter off screen
  float damp = clamp(2.0 / uV, 0.0, 1.0);
  float v  = uV * (1.0 + uSpread * (d - 0.5) * uDepthAmt * damp);

  vec2 ref = uC + v * (vec2(x, aPos.y) - uC);
  ref.x += uTX;                 // after the scale — inside it, V multiplies the nudge
  vec2 px  = uPx + (ref - uC) * uUnit;
  vScreen  = px;
  vec2 ndc = px / uRes * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
}`;const FRAG=`#version 300 es
precision highp float;
in vec2 vScreen;
uniform vec4 uBox;        // x0 y0 x1 y1, px
uniform vec4 uVidRect;    // dx dy dw dh, px
uniform sampler2D uVid;
uniform float uMaskOnly;
uniform float uFill;      // 0 = the clip, 1 = the colour
uniform int   uMode;      // 0 flat, 1 gradient across the word, 2 flowing field
uniform vec3  uS0, uS1, uS2, uS3;
uniform vec4  uWord;      // the word's box in px
uniform float uAngle, uTime, uSpeed, uScale, uDrift;
out vec4 frag;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {          // 4 octaves: crz has big soft masses, not marble
  float a = 0.55, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.07; a *= 0.48; }
  return s;
}

/* two fbm passes warping the domain of a third: the field folds into
   itself instead of sliding past, which is what reads as movement       */
vec3 flow(vec2 uv) {
  float tm = uTime * uSpeed;
  vec2 p = uv * uScale;
  vec2 q = vec2(fbm(p + tm * 0.10), fbm(p + vec2(3.1, 4.7) - tm * 0.08));
  vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + tm * 0.13),
                fbm(p + 2.2 * q + vec2(8.3, 2.8) - tm * 0.11));
  float f = fbm(p + 2.4 * r);

  // The scene's own colour is the base and owns most of the range.  The
  // next scene's colour is a drift laid over it, not a stop equal to it —
  // chained as equals, ivory and sky average out to grey and you get
  // neither.  Hot edge on top.
  vec3 c = mix(uS0, uS2, smoothstep(0.04, 0.44, f));
  c = mix(c, uS1, smoothstep(0.34, 0.74, f) * uDrift);
  c = mix(c, uS3, pow(smoothstep(0.66, 0.96, f), 2.0));
  return c;
}

void main() {
  if (vScreen.x < uBox.x || vScreen.x > uBox.z ||
      vScreen.y < uBox.y || vScreen.y > uBox.w) discard;
  if (uMaskOnly > 0.5) { frag = vec4(1.0); return; }

  // Nothing below is visible until uFill lifts off zero, and for the whole
  // dwell it is zero.  flow() is five fbm calls — twenty noise samples a
  // pixel — so leaving it running full screen costs about 2.5 billion
  // samples a second to be multiplied out.  The branch is on a uniform,
  // so it is the same decision for every pixel in the draw.
  if (uFill <= 0.001) {
    frag = vec4(texture(uVid, (vScreen - uVidRect.xy) / uVidRect.zw).rgb, 1.0);
    return;
  }

  vec2 wuv = (vScreen - uWord.xy) / max(uWord.zw - uWord.xy, vec2(1.0));
  vec3 col;
  if (uMode == 0) {
    col = uS2;
  } else if (uMode == 1) {
    float g = clamp(wuv.x * (1.0 - uAngle) + wuv.y * uAngle, 0.0, 1.0);
    col = g < 0.3333 ? mix(uS0, uS1, g / 0.3333)
        : g < 0.6667 ? mix(uS1, uS2, (g - 0.3333) / 0.3333)
                     : mix(uS2, uS3, (g - 0.6667) / 0.3333);
  } else {
    col = flow(vec2(wuv.x * 1.9, wuv.y));
  }

  vec2 uv = (vScreen - uVidRect.xy) / uVidRect.zw;
  vec3 c = texture(uVid, uv).rgb;
  frag = vec4(mix(c, col, uFill), 1.0);
}`;function compile(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}function buildMesh(raw){setGlyphs(raw);const out={};const fontPx=REF.capH*REF.font.sizeOverCap;for(const ch of Object.keys(raw)){const m=raw[ch],s=fontPx/m.upem;const v=new Float32Array(m.v.length);for(let i=0;i<m.v.length;i+=2){v[i]=(m.v[i]-m.xmin)*s;v[i+1]=REF.baseline-m.v[i+1]*s}out[ch]={verts:v,count:v.length/2}}return out}async function loadMesh(url="./assets/who_mesh.json"){return buildMesh(await(await fetch(url)).json())}class GLTransition{constructor(canvas,videoA,videoB,mesh,opts={}){const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw new Error("WebGL2 unavailable");this.gl=gl;this.canvas=canvas;this.videoA=videoA;this.videoB=videoB;this.maskOnly=!!opts.maskOnly;this.dpr=opts.dpr||Math.min(window.devicePixelRatio||1,2);const p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,VERT));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));this.prog=p;gl.useProgram(p);this.u={};for(const n of["uV","uSX","uK","uTX","uBend","uUnit","uSpread","uDepthAmt","uC","uPx","uRes","uInkC","uDepth","uBox","uVidRect","uVid","uMaskOnly","uFill","uMode","uS0","uS1","uS2","uS3","uWord","uAngle","uTime","uSpeed","uScale","uDrift","uGlyphX"])this.u[n]=gl.getUniformLocation(p,n);this.buf={};for(const ch of Object.keys(mesh)){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,mesh[ch].verts,gl.STATIC_DRAW);this.buf[ch]={b,n:mesh[ch].count}}this.word="WHO";this.loc=gl.getAttribLocation(p,"aPos");const R=6e3;this.quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-R,-R,R,-R,R,R,-R,-R,R,R,-R,R]),gl.STATIC_DRAW);this.vidTex=this.makeTex();this.depthTex=this.makeTex();this.setDepth(null);this.resize()}makeTex(){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}setDepth(img){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.depthTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);this.hasDepth=true}else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));this.hasDepth=false}}resize(){const r=this.canvas.getBoundingClientRect();const W=Math.max(1,Math.round(r.width||this.canvas.width));const H=Math.max(1,Math.round(r.height||this.canvas.height));this.W=W;this.H=H;this.canvas.width=Math.round(W*this.dpr);this.canvas.height=Math.round(H*this.dpr);this.L=layout(W,H,this.word||"WHO");this.gl.viewport(0,0,this.canvas.width,this.canvas.height)}renderPlain(video,zoom=1,fillAmt=0,scene=null){const gl=this.gl,L=this.L,dpr=this.dpr;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(this.prog);gl.uniform4f(this.u.uBox,0,0,this.canvas.width,this.canvas.height);let vr=[0,0,this.canvas.width,this.canvas.height];const ok=video&&video.videoWidth;if(ok){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.vidTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);const s=Math.max(this.canvas.width/video.videoWidth,this.canvas.height/video.videoHeight)*zoom;const w=video.videoWidth*s,h=video.videoHeight*s;vr=[(this.canvas.width-w)/2,(this.canvas.height-h)/2,w,h]}gl.uniform4f(this.u.uVidRect,vr[0],vr[1],vr[2],vr[3]);gl.uniform1i(this.u.uVid,0);gl.uniform1f(this.u.uMaskOnly,ok?0:1);const pal=paletteFor(scene||sceneFor("A"));["uS0","uS1","uS2","uS3"].forEach((n,i)=>gl.uniform3f(this.u[n],pal[i][0],pal[i][1],pal[i][2]));gl.uniform1f(this.u.uFill,fillAmt);gl.uniform1i(this.u.uMode,FILL.mode==="flow"?2:FILL.mode==="gradient"?1:0);gl.uniform1f(this.u.uAngle,FILL.angle);gl.uniform1f(this.u.uSpeed,FILL.speed);gl.uniform1f(this.u.uScale,FILL.scale);gl.uniform1f(this.u.uDrift,FILL.drift);gl.uniform1f(this.u.uTime,this.clock||0);gl.uniform4f(this.u.uWord,0,0,this.canvas.width,this.canvas.height);gl.uniform2f(this.u.uRes,this.canvas.width,this.canvas.height);gl.uniform2f(this.u.uC,679,290);gl.uniform2f(this.u.uPx,L.cx*dpr,L.cy*dpr);gl.uniform1f(this.u.uUnit,L.u*dpr);gl.uniform1f(this.u.uV,1);gl.uniform1f(this.u.uSX,1);gl.uniform1f(this.u.uK,0);gl.uniform1f(this.u.uTX,0);gl.uniform1f(this.u.uBend,0);gl.uniform1f(this.u.uSpread,0);gl.uniform1f(this.u.uDepthAmt,0);gl.uniform1f(this.u.uInkC,679);gl.bindBuffer(gl.ARRAY_BUFFER,this.quad);gl.enableVertexAttribArray(this.loc);gl.vertexAttribPointer(this.loc,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6)}setWord(w){if(w&&w!==this.word){this.word=w;this.L=layout(this.W,this.H,w)}}render(t){const gl=this.gl,dpr=this.dpr;const st=stateAt(t);const out=st.phase==="out"||st.phase==="done";this.setWord(WORDS[sceneFor("A")]||this.word);const L=this.L;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(this.prog);const bx=(L.cx-L.halfW*st.V)*dpr,by=(L.cy-L.halfH*st.V)*dpr;const bw=L.halfW*2*st.V*dpr,bh=L.halfH*2*st.V*dpr;gl.uniform4f(this.u.uBox,bx,by,bx+bw,by+bh);const amt=colourAt(t)*(this.colour===false?0:1)*FILL.amount;const hidden=amt>=.999;const v=st.clip==="A"?this.videoA:this.videoB;let vr=this.lastVidRect||[0,0,this.canvas.width,this.canvas.height];if(!this.maskOnly&&v&&v.videoWidth){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.vidTex);if(!hidden){gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)}const s=Math.max(this.canvas.width/v.videoWidth,this.canvas.height/v.videoHeight)*st.zoom;const w=v.videoWidth*s,h=v.videoHeight*s;vr=[(this.canvas.width-w)/2,(this.canvas.height-h)/2,w,h];this.lastVidRect=vr}gl.uniform4f(this.u.uVidRect,vr[0],vr[1],vr[2],vr[3]);gl.uniform1i(this.u.uVid,0);gl.uniform1f(this.u.uMaskOnly,this.maskOnly||!(v&&v.videoWidth)?1:0);const scene=sceneFor(st.clip);const pal=FILL.mode==="gradient"?STOPS[scene]||STOPS["01_WAKE"]:paletteFor(scene);gl.uniform1f(this.u.uFill,amt);gl.uniform1i(this.u.uMode,FILL.mode==="flow"?2:FILL.mode==="gradient"?1:0);["uS0","uS1","uS2","uS3"].forEach((n2,i)=>gl.uniform3f(this.u[n2],pal[i][0],pal[i][1],pal[i][2]));gl.uniform1f(this.u.uAngle,FILL.angle);gl.uniform1f(this.u.uSpeed,FILL.speed);gl.uniform1f(this.u.uScale,FILL.scale);gl.uniform1f(this.u.uDrift,FILL.drift);gl.uniform1f(this.u.uTime,this.clock!==void 0?this.clock:t);gl.uniform4f(this.u.uWord,(L.cx-L.halfW*st.V)*dpr,(L.cy-L.halfH*st.V)*dpr,(L.cx+L.halfW*st.V)*dpr,(L.cy+L.halfH*st.V)*dpr);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.depthTex);gl.uniform1i(this.u.uDepth,1);gl.uniform1f(this.u.uDepthAmt,this.hasDepth?1:0);gl.uniform2f(this.u.uRes,this.canvas.width,this.canvas.height);gl.uniform2f(this.u.uC,679,290);gl.uniform2f(this.u.uPx,L.cx*dpr,L.cy*dpr);gl.uniform1f(this.u.uUnit,L.u*dpr);gl.uniform1f(this.u.uV,st.V);const shear=Math.min(1,Math.abs(st.k[1])/1);const bend=(out?GL.BEND_OUT:GL.BEND)*shear;const splitAmt=(out?GL.DEPTH_OUT:GL.DEPTH)*shear;gl.enableVertexAttribArray(this.loc);const letters=L.letters,n=letters.length;letters.forEach((g,i)=>{const b=this.buf[g.ch];if(!b)return;const lag=out?GL.LETTER_LAG*i/24:0;const si=lag?stateAt(Math.max(T.HOLD_END,t-lag)):st;const p=i/Math.max(1,n-1);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(this.loc,2,gl.FLOAT,false,0,0);gl.uniform1f(this.u.uSX,spread(si.sx,i,n));gl.uniform1f(this.u.uK,spread(si.k,i,n));gl.uniform1f(this.u.uTX,spread(si.tx,i,n));const flip=Math.cos(p*Math.PI*2)*.5+.5;gl.uniform1f(this.u.uBend,bend*(1-2.25*(1-flip)));gl.uniform1f(this.u.uSpread,splitAmt);gl.uniform1f(this.u.uGlyphX,g.refL);gl.uniform1f(this.u.uInkC,g.refC);gl.drawArrays(gl.TRIANGLES,0,b.n)});return st}}export{GL,GLTransition,buildMesh,loadMesh};
