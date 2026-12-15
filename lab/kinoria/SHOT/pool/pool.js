import*as THREE from"three";import{GLTFLoader}from"/FILM/vendor/GLTFLoader.js";import{buildMetalTray,TRAY as TRAY_SPEC}from"../tray/tray_metal.js";import{makePhotoSheet}from"../tray/print.js";import{CAUSTIC_CHUNK,CAUSTIC_UNIFORMS,CAUSTIC_DEFAULTS}from"./caustics.js";import{makeWaterField}from"./dz-water-field.js";import{EXITCOPY,readSwitch}from"../exitcopy.js";const SHEET_W=.19,SHEET_D=SHEET_W/1.5;const CAM=new THREE.Vector3(0,.7,.075);const AIM=new THREE.Vector3(0,0,0);const FOV=40;const HOVER=[{x:-.185,z:-.102,rot:-.16},{x:.15,z:-.132,rot:.21},{x:.175,z:.112,rot:-.08},{x:-.12,z:.142,rot:.13}];const HOVER_DESK=HOVER.map(h=>({...h}));const HOVER_NARROW=[{x:-.072,z:-.135,rot:-.07},{x:.073,z:-.14,rot:.09},{x:.074,z:.13,rot:-.05},{x:-.071,z:.138,rot:.06}];const NARROW_K=.68;const HOVER_Y=.115;const SUB_Y=-.011;const FLOOR_Y=-.034;const STACK=new THREE.Vector3(0,.415,.045);const STACK_STEP=.0045;const STACK_OFF=[{x:0,z:0},{x:.006,z:-.0042},{x:-.0048,z:.0062},{x:.0026,z:.0034}];const clamp01=x=>x<0?0:x>1?1:x;const ease=x=>{const t=clamp01(x);return t*t*(3-2*t)};const inWater=mo=>mo==="float"||mo==="settling";const qs=(k,d)=>{const m=new RegExp("[?&]"+k+"=([^&]+)").exec(location.search);return m?m[1]:d};function bendSheet(mesh,{curl=0,bow=0,bowDir=1,flutter=0,phase=0,sag=0,sx=0,sz=0,droop=0}){const g=mesh.geometry,pos=g.attributes.position,base=mesh.userData.base;const hw=SHEET_W/2,hd=SHEET_D/2;const fx=Math.max(Math.abs(hw-sx),Math.abs(hw+sx));const fz=Math.max(Math.abs(hd-sz),Math.abs(hd+sz));const span=Math.max(1e-9,fx*fx+fz*fz);for(let i=0;i<pos.count;i++){const x=base[i*3],z=base[i*3+2];const u=x/hw,v=z/hd;let y=0;y+=curl*.0022*(u*u*.6+v*v);y+=bow*bowDir*Math.cos(u*1.35);if(flutter)y+=flutter*Math.sin(u*3.1+phase)*Math.cos(v*2.3-phase*.7);if(sag){const dx=x-sx,dz=z-sz;y-=sag*((dx*dx+dz*dz)/span)}if(droop){const v2=(z+hd)/(2*hd);y-=droop*v2*v2}pos.setXYZ(i,x,y,z)}pos.needsUpdate=true;g.computeVertexNormals()}function healCompileAsync(renderer){const cv=renderer.domElement,orig=renderer.compileAsync&&renderer.compileAsync.bind(renderer);if(!orig)return;renderer.compileAsync=(s,c,t)=>new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;cv.removeEventListener("webglcontextlost",fin);res(s)};cv.addEventListener("webglcontextlost",fin);if(renderer.getContext().isContextLost())return fin();try{orig(s,c,t).then(fin,fin)}catch(e){fin()}})}function makePool(canvas,options={}){const CAM2=new THREE.Vector3(0,.7,options.topView?1e-5:.075);let archiveBridge=null,bridgeTakeover=null,bridgeFrame=-9,wideArchive=null,wideArchiveActive=false,compilePending=false,queuedPhotos=null;const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});if(options.ctxHeal!==false)healCompileAsync(renderer);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;let W=2,H=2;let sheetK=1,narrow=false;const scene=new THREE.Scene;const camera=new THREE.PerspectiveCamera(FOV,1,.01,20);camera.position.copy(CAM2);camera.lookAt(AIM);const key=new THREE.DirectionalLight(16769988,1.35);key.position.set(.26,.86,.46);key.target.position.set(0,0,0);scene.add(key,key.target);const rim=new THREE.DirectionalLight(9679048,.32);rim.position.set(-.42,.5,-.72);scene.add(rim);const fill=new THREE.HemisphereLight(2765370,395018,.26);scene.add(fill);const SAFE_Q=(()=>{try{return new URLSearchParams(location.search).get("dzsafelight")}catch(e){return null}})();const LAMP_ON=SAFE_Q!=="0"&&SAFE_Q!=="css";const LAMP_POS=new THREE.Vector3(-.35,.6,-.4),LAMP_AIM=new THREE.Vector3(.02,0,.03);const LAMP_I=1.7,KEY_DIM=.55;const WATER_K=(()=>{try{const v=parseFloat(new URLSearchParams(location.search).get("dzlampw"));return Number.isFinite(v)&&v>=0?v:1}catch(e){return 1}})();const LAMP_K=(()=>{try{const v=parseFloat(new URLSearchParams(location.search).get("dzlampk"));return Number.isFinite(v)&&v>=0?v:LAMP_SOFT?.26:.4}catch(e){return .26}})();const LAMP_SOFT=(()=>{try{return new URLSearchParams(location.search).get("dzlampsoft")!=="0"}catch(e){return true}})();const LAMP_RGB=LAMP_SOFT?{bw:new THREE.Color(12861484),color:new THREE.Color(14192959)}:{bw:new THREE.Color(16722452),color:new THREE.Color(16747046)};const LAMP_WATER=LAMP_ON&&(()=>{try{return new URLSearchParams(location.search).get("dzlampwater")!=="0"}catch(e){return true}})();const LAMP_V=(()=>{const v=readSwitch("dzlamp").v;return v==="1"?1:v==="2"?2:3})();const slopeTex=!(LAMP_WATER&&LAMP_V>=2)?null:(()=>{const N=128,data=new Uint8Array(N*N*4);let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};const waves=[];for(let i=0;i<24;i++){const ang=rnd()*Math.PI*2,kr=4+rnd()*10;const kx=Math.round(Math.cos(ang)*kr*1.15),ky=Math.round(Math.sin(ang)*kr*.85);const k=Math.hypot(kx,ky)||1;waves.push([kx,ky,1/Math.pow(k,1.5),rnd()*Math.PI*2])}const film=[];for(let i=0;i<6;i++)film.push([Math.round(1+rnd()*3)*(rnd()<.5?-1:1),Math.round(rnd()*3),rnd()*Math.PI*2]);const gx=new Float32Array(N*N),gy=new Float32Array(N*N),fm=new Float32Array(N*N);let gmax=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let sx=0,sy=0,f=0;for(const[kx,ky,a,ph]of waves){const c=Math.cos(2*Math.PI*(kx*u+ky*v)+ph)*a*2*Math.PI;sx+=c*kx;sy+=c*ky}for(const[kx,ky,ph]of film)f+=Math.sin(2*Math.PI*(kx*u+ky*v)+ph);const i=y*N+x;gx[i]=sx;gy[i]=sy;fm[i]=f;gmax=Math.max(gmax,Math.abs(sx),Math.abs(sy))}for(let i=0;i<N*N;i++){data[i*4]=Math.round((gx[i]/gmax*.5+.5)*255);data[i*4+1]=Math.round((gy[i]/gmax*.5+.5)*255);data[i*4+2]=Math.round(Math.max(0,Math.min(1,fm[i]/6*.5+.5))*255);data[i*4+3]=255}const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();const LAMP_LITE=(()=>{try{const f=readSwitch("dzlamplite").v;if(f!==null)return f==="1";return matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<600}catch(e){return false}})();const CEIL=!(LAMP_WATER&&LAMP_V===3)?null:(()=>{const n=(()=>{const v=parseInt(readSwitch("dzceil").v,10);return v>=0&&v<=3?v:0})();const L=[[.336,.387,1672/941,3],[.352,.468,2172/724,4.2],[.336,.424,2172/724,4.2],[.338,.443,2172/724,4.2]][n];const H2=(()=>{const v=parseFloat(readSwitch("dzceilh").v);return v>.3&&v<6?v:1.6})();const gain=(()=>{const v=parseFloat(readSwitch("dzceilgain").v);return v>=0&&v<20?v:1.1})();const black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;return{n,ul:L[0],vl:L[1],asp:L[2],W:L[3],H:H2,gain,black,url:`/findertray/ceiling_${n}${LAMP_LITE?"_s":""}.jpg`}})();const LAMP_V3_FRAG=(chunk,lite)=>`varying vec3 vWP;
          ${chunk}
          uniform vec3 uLampCol, uCamP; uniform float uAmt, uCeilH, uCeilGain;
          uniform sampler2D uSlope, uCeil; uniform vec2 uCeilO, uCeilS;
          uniform vec4 uSheetA[4]; uniform vec2 uSheetH;
          //  over a print: the same surface reflects there too, but on white paper it read as red stains on the photograph
          float overPrint(vec2 p) {
            float m = 0.0;
            for (int i = 0; i < 4; i++) {
              vec2 d = p - uSheetA[i].xy, ax = uSheetA[i].zw, az = vec2(-ax.y, ax.x);
              vec2 l = abs(vec2(dot(d, ax), dot(d, az)));
              m = max(m, (1.0 - smoothstep(uSheetH.x - 0.004, uSheetH.x + 0.004, l.x)) * (1.0 - smoothstep(uSheetH.y - 0.004, uSheetH.y + 0.004, l.y)));
            }
            return m;
          }
          ${lite?"#define LAMP_LITE":""}
          vec2 lHash22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
          float lHash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
          //  the swell: two long waves, the whole room sways on them
          vec2 swell(vec2 p, float t) {
            vec2 g = vec2(0.8, 0.6) * 0.0055 * cos(dot(p, vec2(0.8, 0.6)) * 17.0 + t * 0.7);
            g += vec2(-0.55, 0.835) * 0.0042 * cos(dot(p, vec2(-0.55, 0.835)) * 27.0 - t * 0.95);
            return g;
          }
          //  the tray rocked: a packet of steeper water every 4.2 s, each a little different (v2g)
          float gustAt(vec2 p, float t) {
            float cyc = t / 4.2 - dot(p, vec2(0.62, 0.78)) * 2.2;
            return pow(max(0.0, sin(fract(cyc) * 6.2832)), 3.0) * (0.45 + 0.55 * lHash12(vec2(floor(cyc), 3.7)));
          }
          //  the tear: two ripple trains 19 deg apart, beating; short cross ripples fray the ends (v2g)
          vec2 trains(vec2 p, float t, float g) {
            vec2 d1 = vec2(0.14, 0.990), d2 = vec2(-0.19, 0.982);
            vec2 s = d1 * cos(dot(p, d1) * 280.0 - t * 1.6) + d2 * cos(dot(p, d2) * 333.0 - t * 1.81 + 1.7);
            float a = 0.03 * (0.015 + 0.985 * g);
          #ifdef LAMP_LITE
            return s * a;
          #else
            vec2 f = vec2(0.93, 0.37) * cos(dot(p, vec2(0.93, 0.37)) * 700.0 - t * 3.0)
                   + vec2(-0.6, 0.8) * cos(dot(p, vec2(-0.6, 0.8)) * 581.0 + t * 2.7 + 2.3);
            return s * a + f * 0.0015 * (0.3 + 0.7 * g);
          #endif
          }
          vec2 skin(vec2 p, float t, float g) {
            return (texture2D(uSlope, p * 9.0 + vec2(t * 0.045, -t * 0.019)).rg * 2.0 - 1.0) * 0.0012 * (0.35 + 0.65 * g);
          }
          //  drips (Rain Puddle): a ring now and then, gone before it leaves the cells searched
          vec2 drips(vec2 p, float t) {
          #ifdef LAMP_LITE
            return vec2(0.0);
          #else
            vec2 q = p * 14.0, i0 = floor(q), g = vec2(0.0);
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
              vec2 c = i0 + vec2(float(i), float(j));
              float h = lHash12(c);
              if (h > 0.12) continue;
              float period = 4.0 + 5.0 * lHash12(c + 7.31);
              float k = t / period + h * 11.7, n = floor(k), age = fract(k) * period;
              if (age > 1.5) continue;
              vec2 at = c + 0.15 + 0.7 * lHash22(c * 1.37 + n);
              vec2 v = q - at; float r = length(v) + 1e-4;
              float x = r - age * 2.8;
              float env = exp(-x * x * 9.0) * exp(-age * 2.1) * smoothstep(0.0, 0.12, age);
              env *= 1.0 - smoothstep(0.62, 0.98, r);
              g += (v / r) * cos(x * 24.0) * env;
            }
            return g * 0.09;
          #endif
          }
          void main() {
            if (uAmt <= 0.0005) discard;
            vec3 V = normalize(uCamP - vWP);
            //  the still water's own read first: off the photograph, or where its coarsest mip is black, no ripple here
            //  can bring anything (they move a read a few per cent of the picture; a print's ring more, and its far
            //  glints are let go) -- the ripples are worked out only where the room can show.  About half the frame.
            vec3 R0 = vec3(-V.x, V.y, -V.z);
            vec2 uv0 = ((vWP + R0 * (uCeilH / max(R0.y, 0.05))).xz - uCeilO) / uCeilS;
            if (any(lessThan(uv0, vec2(-0.08))) || any(greaterThan(uv0, vec2(1.08)))) discard;
            if (textureLod(uCeil, clamp(uv0, 0.0, 1.0), 6.0).r * uCeilGain < 0.0025) discard;
            vec2 rd; float crest = ringField(vWP.xz, uCTime, rd);
            //  the pointer: ringField's shove for the caustic net out, a finger's dimple in (1.8 mm deep, 4.5 cm wide)
            vec2 ptr = vec2(0.0);
            if (uCursor.z > 0.001) {
              vec2 d = vWP.xz - uCursor.xy; float r = length(d) + 1e-4;
              rd += (d / r) * exp(-(r * r) / (0.058 * 0.058)) * uCursor.z * 0.035;
              ptr = (d / r) * (2.0 * 0.0018 * r / 0.002025) * exp(-(r * r) / 0.002025) * uCursor.z;
            }
            float gu = gustAt(vWP.xz, uCTime);
            vec2 G = swell(vWP.xz, uCTime) + trains(vWP.xz, uCTime, gu) + skin(vWP.xz, uCTime, gu) + drips(vWP.xz, uCTime) + rd * 18.0 + ptr;
            vec3 N = normalize(vec3(-G.x, 1.0, -G.y));
            vec3 R = reflect(-V, N);
            if (R.y <= 0.05) discard;
            //  up to the ceiling; where it lands, in the photograph
            vec2 uv = ((vWP + R * (uCeilH / R.y)).xz - uCeilO) / uCeilS;
            float inside = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x) * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
            float lum = textureLod(uCeil, uv, 1.2).r;                     //  soft: a bath is not a mirror
            float hot = smoothstep(0.55, 1.0, lum);                       //  the lamp's glass
            float glow = max(textureLod(uCeil, uv, 5.0).r - 0.02, 0.0);    //  the photograph's coarse mip: the lamp, spread
            float film = 0.6 + 0.4 * smoothstep(0.3, 0.75, texture2D(uSlope, vWP.xz * 2.2 + vec2(uCTime * 0.011, -uCTime * 0.007)).b);
            float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
            float k = film * (F / 0.02) * inside * (1.0 - 0.7 * overPrint(vWP.xz));
            vec3 col = 1.0 - exp(-uLampCol * (lum * uCeilGain + hot * 5.0) * k) + uLampCol * glow * k;
            col += uLampCol * crest * glow * 0.9;                         //  and the prints' rings catch it
            gl_FragColor = vec4(col * uAmt * uOn, 1.0);
            #include <colorspace_fragment>
          }`;const LAMP_V2_FRAG=(chunk,lite)=>`varying vec3 vWP;
          ${chunk}
          uniform vec3 uLampPos, uLampCol, uCamP; uniform float uAmt; uniform vec2 uLampHalf; uniform vec2 uMirror;
          uniform sampler2D uSlope;
          ${lite?"#define LAMP_LITE":""}
          vec2 lHash22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
          float lHash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
          //  the gradient of one octave of drifting value noise, central differences (quintic: smooth, no spikes)
          vec2 nGrad(vec2 a, float e) {
            return vec2(cNoise(a + vec2(e, 0.0)) - cNoise(a - vec2(e, 0.0)), cNoise(a + vec2(0.0, e)) - cNoise(a - vec2(0.0, e))) / (2.0 * e);
          }
          //  the swell: two long waves, the whole image sways on them (slopes of half a percent)
          vec2 swell(vec2 p, float t) {
            vec2 g = vec2(0.8, 0.6) * 0.0055 * cos(dot(p, vec2(0.8, 0.6)) * 17.0 + t * 0.7);
            g += vec2(-0.55, 0.835) * 0.0042 * cos(dot(p, vec2(-0.55, 0.835)) * 27.0 - t * 0.95);
            return g;
          }
          //  THE TRAY IS ROCKED: a packet of steeper water crosses every 4.2 s, each one a little stronger or weaker
          //  (0.45..1 by a hash of its number -- it is 0 where one packet hands to the next, so the step never shows)
          float gustAt(vec2 p, float t) {
            float cyc = t / 4.2 - dot(p, vec2(0.62, 0.78)) * 2.2;
            return pow(max(0.0, sin(fract(cyc) * 6.2832)), 3.0) * (0.45 + 0.55 * lHash12(vec2(floor(cyc), 3.7)));
          }
          //  the tear: two ripple trains 19 deg apart, crests 2.2 cm and 1.9 cm, beating -- at 3 % the lamp is cut into
          //  slivers across the crests; between packets a 60th of that, the lamp whole.  Short cross ripples fray the ends.
          vec2 trains(vec2 p, float t, float g) {
            vec2 d1 = vec2(0.14, 0.990), d2 = vec2(-0.19, 0.982);
            vec2 s = d1 * cos(dot(p, d1) * 280.0 - t * 1.6) + d2 * cos(dot(p, d2) * 333.0 - t * 1.81 + 1.7);
            float a = 0.03 * (0.015 + 0.985 * g);
          #ifdef LAMP_LITE
            return s * a;
          #else
            vec2 f = vec2(0.93, 0.37) * cos(dot(p, vec2(0.93, 0.37)) * 700.0 - t * 3.0)
                   + vec2(-0.6, 0.8) * cos(dot(p, vec2(-0.6, 0.8)) * 581.0 + t * 2.7 + 2.3);
            return s * a + f * 0.0015 * (0.3 + 0.7 * g);
          #endif
          }
          //  a faint skin: the slope texture, drifting (Water2's normal map) -- the rim is never quite still
          vec2 skin(vec2 p, float t, float g) {
            return (texture2D(uSlope, p * 9.0 + vec2(t * 0.045, -t * 0.019)).rg * 2.0 - 1.0) * 0.0012 * (0.35 + 0.65 * g);
          }
          //  drips: a sparse hashed grid of 7 cm cells, a cell here and there dropping every few seconds at a spot of its
          //  own; each drop is a ring running out at 0.2 m/s, a windowed sine whose radial slope is taken as it goes
          vec2 drips(vec2 p, float t) {
          #ifdef LAMP_LITE
            return vec2(0.0);
          #else
            vec2 q = p * 14.0, i0 = floor(q), g = vec2(0.0);
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
              vec2 c = i0 + vec2(float(i), float(j));
              float h = lHash12(c);
              if (h > 0.12) continue;                                   //  one cell in fourteen ever drips: about a drop a second near the image
              float period = 4.0 + 5.0 * lHash12(c + 7.31);
              float k = t / period + h * 11.7, n = floor(k), age = fract(k) * period;
              if (age > 1.5) continue;
              vec2 at = c + 0.15 + 0.7 * lHash22(c * 1.37 + n);
              vec2 v = q - at; float r = length(v) + 1e-4;
              float x = r - age * 2.8;                                  //  2.8 cells a second = 0.2 m/s
              float env = exp(-x * x * 9.0) * exp(-age * 2.1) * smoothstep(0.0, 0.12, age);
              env *= 1.0 - smoothstep(0.62, 0.98, r);                    //  gone before the next cell but one: no straight cut
              g += (v / r) * cos(x * 24.0) * env;
            }
            return g * 0.14;
          #endif
          }
          void main() {
            if (uAmt <= 0.0005) discard;
            //  where the lamp could not show: its image is ~4 cm about the mirror point, a slope s moves it ~0.95 s (a
            //  drip crest 0.11 -> 10 cm, a print's ring 0.16 -> 15 cm), its glow a few cm more; faded over the last 4 cm
            float reach = length(vWP.xz - uMirror);
            if (reach > 0.26) discard;
            float edge = 1.0 - smoothstep(0.22, 0.26, reach);
            vec2 rd; float crest = ringField(vWP.xz, uCTime, rd);
            float gu = gustAt(vWP.xz, uCTime);
            vec2 G = swell(vWP.xz, uCTime) + trains(vWP.xz, uCTime, gu) + skin(vWP.xz, uCTime, gu) + drips(vWP.xz, uCTime) + rd * 18.0;
            vec3 N = normalize(vec3(-G.x, 1.0, -G.y));
            vec3 V = normalize(uCamP - vWP);
            vec3 R = reflect(-V, N);
            float E = 0.0, halo = 0.0;
            if (R.y > 0.02) {
              //  where the reflected ray meets the lamp's plane, metres from its middle
              float r = length((vWP + R * ((uLampPos.y - vWP.y) / R.y)).xz - uLampPos.xz);
              //  the safelight: a crisp 10 cm disc (the water frays it, the shader does not blur it), the glass brightest
              //  in the middle, the bulb behind it a small hot core
              float disc = 1.0 - smoothstep(0.0485, 0.0515, r);
              float glass = 0.35 + 0.65 * exp(-r * r / 0.0009);
              E = disc * (glass * 1.3 + exp(-r * r / 0.000081) * 10.0);
              //  the only glow: round the hot core, read at the same torn point, weak
              halo = exp(-r / 0.02) * 0.25;
            }
            //  a film on the water: the image reads in parts, not as a mirror (the slope texture's slow field)
            float film = 0.55 + 0.45 * smoothstep(0.3, 0.75, texture2D(uSlope, vWP.xz * 2.2 + vec2(uCTime * 0.011, -uCTime * 0.007)).b);
            float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
            float k = film * (F / 0.02);
            //  the roll-off: the bulb goes to peach-white, the glass stays the lamp's own colour
            vec3 col = 1.0 - exp(-uLampCol * E * k) + uLampCol * halo * k;
            //  and where the prints' rings run through the image, their crests catch it
            col += uLampCol * crest * halo * 0.9;
            gl_FragColor = vec4(col * uAmt * uOn * edge, 1.0);
            #include <colorspace_fragment>
          }`;let lamp=null,lampSheen=null,lampBeam=null,lampWater=null;const FLICKER="009984999973000000009999999999999999999999930000000000000000000990000999999999999999999990000000999999999999999999999999999999999999999999999992";let flickT0=-1,lampA=0;const flickNow=()=>{if(flickT0<0)return 1;const i=Math.floor((performance.now()-flickT0)/20);if(i>=FLICKER.length){flickT0=-1;return 1}return(FLICKER.charCodeAt(i)-48)/9};if(LAMP_ON&&LAMP_WATER){lamp=new THREE.SpotLight(LAMP_RGB.bw,0,3.4,1.2,1,2);lamp.position.copy(LAMP_POS);lamp.target.position.copy(LAMP_AIM);lamp.castShadow=false;scene.add(lamp,lamp.target)}if(LAMP_ON&&!LAMP_WATER){lamp=new THREE.SpotLight(LAMP_RGB.bw,0,3,.62,.9,2);lamp.position.copy(LAMP_POS);lamp.target.position.copy(LAMP_AIM);lamp.castShadow=false;scene.add(lamp,lamp.target);const refl=new THREE.Vector3((CAM2.x*LAMP_POS.y+LAMP_POS.x*CAM2.y)/(LAMP_POS.y+CAM2.y),4e-4,(CAM2.z*LAMP_POS.y+LAMP_POS.z*CAM2.y)/(LAMP_POS.y+CAM2.y));const SHEEN_HALF=new THREE.Vector2(.62,.42);const sheenU={uLampPos:{value:LAMP_POS.clone()},uLampCol:{value:LAMP_RGB.bw.clone()},uLampAmt:{value:0},uCam:{value:CAM2.clone()},uT:{value:0},uMid:{value:new THREE.Vector2(refl.x,refl.z)},uHalf:{value:SHEEN_HALF}};lampSheen=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(SHEEN_HALF.x*2,SHEEN_HALF.y*2,1,1);g.rotateX(-Math.PI/2);return g})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:sheenU,vertexShader:`varying vec3 vWP;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`varying vec3 vWP;
          uniform vec3 uLampPos, uLampCol, uCam; uniform float uLampAmt, uT; uniform vec2 uMid, uHalf;
          float lwave(vec2 p, float t) {
            return sin(p.x * 46.0 + t * 1.7) * 0.55 + sin(p.y * 38.0 - t * 1.3) * 0.45 + sin((p.x + p.y) * 71.0 + t * 2.6) * 0.22;
          }
          void main() {
            if (uLampAmt <= 0.001) discard;
            const float e = 0.0015;
            float h = lwave(vWP.xz, uT);
            vec2 g = vec2(lwave(vWP.xz + vec2(e, 0.0), uT) - h, lwave(vWP.xz + vec2(0.0, e), uT) - h) / e;
            vec3 n = normalize(vec3(-g.x * 0.0042, 1.0, -g.y * 0.0042));
            vec3 L = normalize(uLampPos - vWP), V = normalize(uCam - vWP);
            float d = max(dot(V, reflect(-L, n)), 0.0);
            float glint = pow(d, 180.0), sheen = pow(d, 12.0);
            float dl = length(uLampPos - vWP);
            vec2 q = (vWP.xz - uMid) / uHalf;
            float win = 1.0 - smoothstep(0.35, 1.0, length(q));                //  a soft oval, nothing at the plate's edge
            vec3 col = uLampCol * (glint * 1.25 + sheen * 0.18) * win / (1.0 + 2.2 * dl * dl) * uLampAmt;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`}));lampSheen.position.copy(refl);lampSheen.renderOrder=40;lampSheen.frustumCulled=false;scene.add(lampSheen);const len=LAMP_POS.distanceTo(LAMP_AIM);const beamU={uLampPos:{value:LAMP_POS.clone()},uLampCol:{value:LAMP_RGB.bw.clone()},uAmt:{value:0},uAtten:{value:len*1.05},uAnglePow:{value:5}};const cg=new THREE.ConeGeometry(Math.tan(.62)*len*.62,len,40,1,true);cg.translate(0,-len/2,0);cg.rotateX(-Math.PI/2);lampBeam=new THREE.Mesh(cg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:beamU,vertexShader:`varying vec3 vN; varying vec3 vWP;
        void main() { vN = normalize(normalMatrix * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`varying vec3 vN; varying vec3 vWP;
        uniform vec3 uLampPos, uLampCol; uniform float uAmt, uAtten, uAnglePow;
        void main() {
          if (uAmt <= 0.001) discard;
          float k = 1.0 - clamp(distance(vWP, uLampPos) / uAtten, 0.0, 1.0);
          vec3 n = vec3(vN.x, vN.y, abs(vN.z));
          k *= pow(max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), uAnglePow);
          gl_FragColor = vec4(uLampCol * k * uAmt, 1.0);
          #include <colorspace_fragment>
        }`}));lampBeam.position.copy(LAMP_POS);lampBeam.lookAt(LAMP_AIM);lampBeam.renderOrder=41;lampBeam.frustumCulled=false;scene.add(lampBeam)}const P=Object.assign({},CAUSTIC_DEFAULTS,{exposure:.95,key:1.35,floor:qs("floor","none")});const shared={waterY:0,rings:Array.from({length:8},()=>new THREE.Vector4(0,0,-99,0)),cursor:new THREE.Vector3(0,0,0)};let ringNext=0,ptrNext=4;const snd={touches:0,speed:0};function ring(x,z,t,strength){shared.rings[ringNext].set(x,z,t,strength);ringNext=(ringNext+1)%4}function ptrRing(x,z,t,strength){shared.rings[ptrNext].set(x,z,t,strength);ptrNext=4+(ptrNext-3)%2}function splash(x,z,t,strength){shared.rings[6].set(x,z,t,1.7*strength);shared.rings[7].set(x,z,t+.055,1.05*strength);ptr.flash=Math.max(ptr.flash,1.25*strength)}const blocks=[];if(LAMP_WATER){const wu=Object.assign(CAUSTIC_UNIFORMS(shared),{uLampPos:{value:new THREE.Vector3(-.62,.62,-.46)},uLampCol:{value:LAMP_RGB.bw.clone()},uAmt:{value:0},uCamP:{value:CAM2.clone()},uLampHalf:{value:new THREE.Vector2(.075,.055)},uMirror:{value:new THREE.Vector2(-.33,-.21)},uSlope:{value:slopeTex},uCeil:{value:CEIL?CEIL.black:null},uCeilO:{value:new THREE.Vector2},uCeilS:{value:new THREE.Vector2(1,1)},uCeilH:{value:CEIL?CEIL.H:1},uCeilGain:{value:CEIL?CEIL.gain:1},uSheetA:{value:[0,1,2,3].map(()=>new THREE.Vector4(1e3,1e3,1,0))},uSheetH:{value:new THREE.Vector2(SHEET_W/2,SHEET_D/2)}});blocks.push(wu);lampWater=new THREE.Mesh((()=>{const d=LAMP_V===2?.54:2.4;const g=new THREE.PlaneGeometry(d,d,1,1);g.rotateX(-Math.PI/2);return g})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,uniforms:wu,vertexShader:`varying vec3 vWP;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:LAMP_V===3?LAMP_V3_FRAG(CAUSTIC_CHUNK,LAMP_LITE):LAMP_V===2?LAMP_V2_FRAG(CAUSTIC_CHUNK,LAMP_LITE):`varying vec3 vWP;
          ${CAUSTIC_CHUNK}
          uniform vec3 uLampPos, uLampCol, uCamP; uniform float uAmt; uniform vec2 uLampHalf; uniform vec2 uMirror;
          /*  the bath is never still: three long low waves, slopes of 1-2 percent, drifting (height gradient, analytic)  */
          vec2 agitate(vec2 p, float t) {
            vec2 g = vec2(0.8, 0.6) * 0.008 * cos(dot(p, vec2(0.8, 0.6)) * 19.0 + t * 0.85);
            g += vec2(-0.5, 0.866) * 0.006 * cos(dot(p, vec2(-0.5, 0.866)) * 31.0 - t * 1.05);
            g += vec2(0.97, -0.243) * 0.004 * cos(dot(p, vec2(0.97, -0.243)) * 53.0 + t * 1.6);
            //  and the skin on top: two octaves of drifting value noise, their gradient by central differences (quintic
            //  noise, so the difference is smooth -- no single-pixel spikes).  Irregular, not periodic: it is what breaks
            //  the lamp's image into the wobbling pieces a reflection on liquid is made of.
            const float e = 0.004;
            vec2 a = p * 42.0 + vec2(t * 0.35, -t * 0.22), b = p * 97.0 + vec2(-t * 0.61, t * 0.47);
            g += 0.005 * vec2(cNoise(a + vec2(e * 42.0, 0.0)) - cNoise(a - vec2(e * 42.0, 0.0)),
                              cNoise(a + vec2(0.0, e * 42.0)) - cNoise(a - vec2(0.0, e * 42.0))) / (2.0 * e * 42.0) * 1.0;
            g += 0.003 * vec2(cNoise(b + vec2(e * 97.0, 0.0)) - cNoise(b - vec2(e * 97.0, 0.0)),
                              cNoise(b + vec2(0.0, e * 97.0)) - cNoise(b - vec2(0.0, e * 97.0))) / (2.0 * e * 97.0) * 1.0;
            return g;
          }
          void main() {
            if (uAmt <= 0.0005) discard;
            vec2 rd; float crest = ringField(vWP.xz, uCTime, rd);
            //  the rings' own slope (disp is the gradient of their height, 0.009 at a crest -> a ~20 % slope)
            vec2 G = agitate(vWP.xz, uCTime) + rd * 22.0;
            vec3 N = normalize(vec3(-G.x, 1.0, -G.y));
            vec3 V = normalize(uCamP - vWP);
            vec3 R = reflect(-V, N);
            vec3 pane = vec3(0.0); float glow = 0.0;
            if (R.y > 0.02) {
              //  the reflected ray meets the safelight's pane (horizontal, facing down, at the lamp's height)
              vec2 h = (vWP + R * ((uLampPos.y - vWP.y) / R.y)).xz - uLampPos.xz;
              const float rc = 0.022;
              vec2 q = abs(h) - uLampHalf + rc;
              float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rc;      //  metres outside the pane
              float inside = 1.0 - smoothstep(-0.004, 0.004, sd);          //  a crisp edge: the liquid breaks it, not a blur
              //  a lamp, not a sticker: the bulb behind the filter is a hot middle, the filter's edge the darker rim
              float c = clamp(1.0 - length(h / (uLampHalf * 1.15)), 0.0, 1.0);
              pane = mix(uLampCol, vec3(1.0, 0.72, 0.58), c * c * 0.22) * inside * (0.62 + 0.85 * c * c);
              glow = exp(-max(sd, 0.0) / 0.018) * 0.16 + exp(-max(sd, 0.0) / 0.07) * 0.02;    //  its halo, tight
            }
            vec3 L = normalize(uLampPos - vWP);
            float room = pow(max(dot(R, L), 0.0), 18.0);                           //  the lamp-lit room: near the image only
            //  the rings running through the lamp's image and its halo light up along their crests
            float lit = glow * 5.0;                                              //  only where the lamp's image is
            vec3 col = pane * 1.35 + uLampCol * (glow + room * 0.004 + crest * lit * 0.8);
            gl_FragColor = vec4(col * uAmt * uOn, 1.0);
            #include <colorspace_fragment>
          }`}));lampWater.position.y=6e-4;lampWater.renderOrder=40;lampWater.frustumCulled=false;scene.add(lampWater);if(CEIL){CEIL.place=aspect=>{const th=Math.tan(FOV*Math.PI/360),hw=CAM2.y*th*aspect,hh=CAM2.y*th;const mx=-.74*hw,mz=-.67*hh,k=(CEIL.H+CAM2.y)/CAM2.y;const cx=CAM2.x+(mx-CAM2.x)*k,cz=CAM2.z+(mz-CAM2.z)*k;const sx=CEIL.W,sz=CEIL.W/CEIL.asp;wu.uCeilO.value.set(cx-CEIL.ul*sx,cz-CEIL.vl*sz);wu.uCeilS.value.set(sx,sz);CEIL.aspect=aspect};CEIL.place(Math.max(.3,innerWidth/Math.max(1,innerHeight)));fetch(CEIL.url,{cache:"force-cache"}).then(r=>r.ok?r.blob():Promise.reject(new Error("ceiling "+r.status))).then(b=>createImageBitmap(b)).then(bmp=>{const t=new THREE.Texture(bmp);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;const up=()=>{try{if(!renderer.getContext().isContextLost())renderer.initTexture(t)}catch(e){}wu.uCeil.value=t;CEIL.tex=t};requestAnimationFrame(()=>window.requestIdleCallback?requestIdleCallback(up,{timeout:600}):setTimeout(up,0))}).catch(e=>{CEIL.err=String(e&&e.message||e)})}}function dropBlocks(mat){const own=mat&&mat.userData&&mat.userData.blocks;if(!own)return;for(const u of own){const i=blocks.indexOf(u);if(i>=0)blocks.splice(i,1)}mat.userData.blocks=null}function causeUniforms(sh){const cu=CAUSTIC_UNIFORMS(shared);Object.assign(sh.uniforms,cu);blocks.push(sh.uniforms);for(const k of Object.keys(CAUSTIC_DEFAULTS))if(sh.uniforms[k])sh.uniforms[k].value=P[k]}function worldPos(sh){sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\n varying vec3 vWP;").replace("#include <begin_vertex>","#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;")}const floors={tray:new THREE.Group,desk:new THREE.Group};scene.add(floors.tray,floors.desk);{const g=new THREE.PlaneGeometry(2.4,2.4,1,1);g.rotateX(-Math.PI/2);const m=new THREE.MeshStandardMaterial({color:1512208,roughness:.78,metalness:0});m.onBeforeCompile=sh=>{causeUniforms(sh);worldPos(sh);sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n varying vec3 vWP;\n"+CAUSTIC_CHUNK).replace("#include <map_fragment>",`#include <map_fragment>
          //  the grain of a board, barely: only so the light has something
          //  with a direction in it to sit on
          float wg = cNoise(vWP.xz * vec2(3.0, 160.0)) * 0.5 + cNoise(vWP.xz * vec2(7.0, 61.0)) * 0.5;
          diffuseColor.rgb *= 0.80 + 0.40 * wg;`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
          gl_FragColor.rgb = underWater(gl_FragColor.rgb, vWP) * uOn;`);m.userData.shader=sh};const mesh=new THREE.Mesh(g,m);mesh.position.y=FLOOR_Y;floors.desk.add(mesh)}let trayAsked=false;function loadTray(){if(trayAsked)return;trayAsked=true;new GLTFLoader().loadAsync("/models/metal_tray_2048.glb").then(glb=>{const t=buildMetalTray(glb,TRAY_SPEC.footprint);t.position.y=FLOOR_Y-t.userData.innerFloor;t.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material;m.roughness=.94;m.metalness=.06;m.envMapIntensity=.12;if(m.normalScale)m.normalScale.multiplyScalar(.35);m.onBeforeCompile=sh=>{causeUniforms(sh);worldPos(sh);sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n varying vec3 vWP;\n"+CAUSTIC_CHUNK).replace("#include <dithering_fragment>",`#include <dithering_fragment>
            gl_FragColor.rgb = underWater(gl_FragColor.rgb, vWP) * uOn;`);m.userData.shader=sh};m.needsUpdate=true});floors.tray.add(t)}).catch(e=>console.warn("[pool] tray",e))}if(P.floor==="tray"||options.trayGlb)loadTray();const DEV_CLOCK=(()=>{try{return new URLSearchParams(location.search).get("dzdevclock")!=="0"}catch(e){return true}})();const DEV_SEC=1.6;const DEV2=(()=>{try{return new URLSearchParams(location.search).get("dzdev2")!=="0"}catch(e){return true}})();const DEV2_DUR=2;const DEV3=(()=>{try{return new URLSearchParams(location.search).get("dzdev3")!=="0"}catch(e){return true}})();const smoother=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);const devAt=(nd,t)=>nd.devAt>=0?Math.max(0,t-nd.devAt):-1;function devWrite(sh,nd,t,fallback){if(!DEV_CLOCK){nd.develop=fallback;if(sh)sh.uniforms.uDevelop.value=fallback;return}if(DEV3&&nd.soak>=0){const P2=nd.mode==="rise"?1:smoother(nd.soak);nd.develop=P2;if(sh){if(sh.uniforms.uProg)sh.uniforms.uProg.value=P2;sh.uniforms.uDevelop.value=P2;if(sh.uniforms.uFlash)sh.uniforms.uFlash.value=0;if(sh.uniforms.uTint)sh.uniforms.uTint.value=0}return}const a=devAt(nd,t)<0&&fallback>=1&&nd.mode==="rise"?DEV2?DEV2_DUR*1.4:DEV_SEC:devAt(nd,t);if(DEV2){nd.develop=a<0?0:Math.min(1,a/DEV2_DUR);if(sh){if(sh.uniforms.uAge)sh.uniforms.uAge.value=a;sh.uniforms.uDevelop.value=nd.develop;if(sh.uniforms.uFlash)sh.uniforms.uFlash.value=0;if(sh.uniforms.uTint)sh.uniforms.uTint.value=0}return}const dev=a<0?0:Math.min(1,Math.max(0,(a-.08)/1.22));const flash=a<0||a>.22?0:Math.pow(1-a/.22,2);const tint=a<0?0:Math.sin(Math.PI*Math.min(1,Math.max(0,(a-.05)/(DEV_SEC-.05))))*.85;nd.develop=dev;if(sh){sh.uniforms.uDevelop.value=dev*dev*(3-2*dev);if(sh.uniforms.uFlash)sh.uniforms.uFlash.value=flash;if(sh.uniforms.uTint)sh.uniforms.uTint.value=tint}}const DEV2_CHUNK=`
    float dvHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float dvNoise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(dvHash(i), dvHash(i + vec2(1.0, 0.0)), f.x), mix(dvHash(i + vec2(0.0, 1.0)), dvHash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    vec3 devPrint(vec3 c, vec2 uv, float age, float dur) {
      const vec3 Paper = vec3(0.93, 0.92, 0.89);
      if (age < 0.0) return Paper;                                           //  latent: blank paper
      float k = dur / 2.0;
      vec3 Dt = clamp(-log(max(c, vec3(1e-3)) / Paper) * 0.4342945, 0.0, 2.1);
      #ifdef USE_MAP
        vec3 cb = texture2D(map, uv, 3.0).rgb;                               //  the picture, blurred: for the Mackie edge
        vec3 Db = clamp(-log(max(cb, vec3(1e-3)) / Paper) * 0.4342945, 0.0, 2.1);
      #else
        vec3 Db = Dt;
      #endif
      float H = dot(Dt, vec3(0.2126, 0.7152, 0.0722)) / 2.1;                //  how much light it had
      float e = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));         //  0 at the border, .5 in the middle
      float tWet = k * max(0.0, 0.5 * e + 0.07 * (dvNoise(uv * 3.0) - 0.5) + 0.04 * (dvNoise(uv * 11.0) - 0.5));
      float t = age - tWet;
      float S = 1.0 - exp(-pow(max(t - 0.25 * k, 0.0) / (k * 0.45 * mix(1.35, 0.75, H)), 1.6));
      S = max(S, smoothstep(1.1 * dur, 1.3 * dur, age));
      vec3 D = max(Dt * S + 0.6 * S * (1.0 - S) * (Dt - Db), 0.0);           //  the edge, only while it develops
      D += 0.05 * sqrt(D) * (dvHash(floor(uv * 900.0)) - 0.5);               //  grain, with the image, fixed to the sheet
      vec3 col = Paper * pow(vec3(10.0), -D);
      //  the wet front: a thin sheen where the developer is just arriving
      col += 0.18 * exp(-pow(t / (0.035 * k), 2.0));
      return mix(col, c, smoothstep(1.2 * dur, 1.3 * dur, age));            //  and at the end, exactly the photograph
    }
    //  (DEV3) fbm of the value noise above: four octaves, the organic edge of the reveal
    float dvFbm(vec2 p) {
      float s = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) { s += a * dvNoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= 0.5; }
      return s / 0.9375;
    }
    vec3 devPrint3(vec3 c, vec2 uv, float P, float time) {
      const vec3 Paper = vec3(0.93, 0.92, 0.89);
      if (P <= 0.0) return Paper;                                            //  latent: white paper
      vec3 Dt = clamp(-log(max(c, vec3(1e-3)) / Paper) * 0.4342945, 0.0, 2.1);
      #ifdef USE_MAP
        vec3 cb = texture2D(map, uv, 3.0).rgb;
        vec3 Db = clamp(-log(max(cb, vec3(1e-3)) / Paper) * 0.4342945, 0.0, 2.1);
      #else
        vec3 Db = Dt;
      #endif
      float H = dot(Dt, vec3(0.2126, 0.7152, 0.0722)) / 2.1;                //  0 a highlight .. 1 the deepest shadow
      //  the order: the densest first, and the noise moves the edge between like tones (the Codrops mask, luminance for radius)
      float n = dvFbm(uv * vec2(3.4, 2.6) + vec2(time * 0.018, -time * 0.011));
      float order = clamp(H * 0.80 + (n - 0.5) * 0.46 + 0.10, 0.0, 1.0);
      float start = (1.0 - order) * 0.62;
      float x = clamp((P - start) / 0.38, 0.0, 1.0);
      float S = x * x * (3.0 - 2.0 * x);
      vec3 D = max(Dt * S + 0.6 * S * (1.0 - S) * (Dt - Db), 0.0);         //  the Mackie edge, only while it comes up
      D += 0.05 * sqrt(D) * (dvHash(floor(uv * 900.0)) - 0.5);               //  grain, with the image
      vec3 col = Paper * pow(vec3(10.0), -D);
      //  the front: a thin wet sheen where a patch is just starting, on the noise's own shape
      float f = exp(-pow((P - start) / 0.028, 2.0)) * (1.0 - P);
      col += 0.10 * f;
      return mix(col, c, smoothstep(0.93, 1.0, P));                          //  and at the end, exactly the photograph
    }
  `;const group=new THREE.Group;scene.add(group);const sheets=[];function makeSheet(i,img,options2={}){const geo=new THREE.PlaneGeometry(SHEET_W,SHEET_D,12,10);geo.rotateX(-Math.PI/2);const base=geo.attributes.position.array.slice();const mat=new THREE.MeshPhysicalMaterial({map:options2.texture||makePhotoSheet(img,{aspect:SHEET_W/SHEET_D,size:options2.size||1024}),roughness:.34,metalness:0,clearcoat:.3,clearcoatRoughness:.28,side:THREE.DoubleSide});mat.userData.ownMap=!options2.texture;mat.onBeforeCompile=sh=>{causeUniforms(sh);worldPos(sh);(mat.userData.blocks||(mat.userData.blocks=[])).push(sh.uniforms);sh.uniforms.uDevelop={value:0};sh.uniforms.uFlash={value:0};sh.uniforms.uTint={value:0};sh.uniforms.uAge={value:-1};sh.uniforms.uDur={value:DEV2_DUR};sh.uniforms.uDev2={value:DEV2&&DEV_CLOCK?1:0};sh.uniforms.uProg={value:0};sh.uniforms.uDev3={value:DEV3&&DEV_CLOCK?1:0};{const a=SHEET_W/SHEET_D,cw=Math.max(1,a),ch=Math.max(1,1/a);const mrg=Math.min(cw,ch)*.065;sh.uniforms.uWin={value:new THREE.Vector2(mrg/cw,mrg/ch)}}sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n varying vec3 vWP;\n uniform float uDevelop;\n uniform float uFlash;\n uniform float uTint;\n uniform vec2 uWin;\n uniform float uAge, uDur, uDev2, uProg, uDev3;\n"+CAUSTIC_CHUNK).replace("#include <map_pars_fragment>","#include <map_pars_fragment>\n"+DEV2_CHUNK).replace("#include <map_fragment>",`#include <map_fragment>
          if (uDev2 > 0.5) {
            //  (DEV2) the print develops by density, from blank paper, wet from its border in
            vec2 w2 = step(uWin, vMapUv) * step(vMapUv, vec2(1.0) - uWin);
            float win = w2.x * w2.y;
            diffuseColor.rgb = mix(diffuseColor.rgb, uDev3 > 0.5 ? devPrint3(diffuseColor.rgb, vMapUv, uProg, uCTime)
                                                                 : devPrint(diffuseColor.rgb, vMapUv, uAge, uDur), win);
          } else {
            //  the picture comes up out of blank paper, shadows first
            vec2 w2 = step(uWin, vMapUv) * step(vMapUv, vec2(1.0) - uWin);
            float win = w2.x * w2.y;
            float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
            float td = clamp(uDevelop, 0.0, 1.0);
            float up = smoothstep(0.0, 1.0, clamp((pow(td, 0.55) - lum) * 2.4 + td * 0.85, 0.0, 1.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.72, 0.68, 0.60), diffuseColor.rgb, up), win);
            //  (DEV_CLOCK) the safelight's red on the picture while it comes up
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 0.74, 0.62), clamp(uTint, 0.0, 1.0) * win);
          }`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
          //  the back of a print is paper
          if (!gl_FrontFacing) gl_FragColor.rgb = vec3(0.62, 0.60, 0.55);
          gl_FragColor.rgb = underWater(gl_FragColor.rgb, vWP);
          //  (DEV_CLOCK) the exposure: the enlarger's light on the sheet, over the water's tint
          if (gl_FrontFacing) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.97, 0.9), clamp(uFlash, 0.0, 1.0) * 0.82);`);mat.userData.shader=sh};const mesh=new THREE.Mesh(geo,mat);mesh.name="print_"+i;mesh.userData={base,index:i,develop:0,mode:"hang",fx:0,fz:0,vx:0,vz:0,frot:0,vrot:0,wasIn:false,wakeT:-9,ringT:-9,fl:0,lift:0};bendSheet(mesh,{curl:.4});return mesh}const surfUniforms=Object.assign(CAUSTIC_UNIFORMS(shared),{uCam:{value:new THREE.Vector3}});blocks.push(surfUniforms);const surface=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(2.4,2.4,1,1);g.rotateX(-Math.PI/2);return g})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:surfUniforms,vertexShader:`varying vec3 vWP;
        void main() {
          /*  THE NET, ON THE WATER ITSELF.  Until now the caustic existed
              only on things UNDER the surface, so with no floor in the scene
              the pointer had nothing to light and could only fog the frame.
              This plane carries the net inside the pointer's own patch --
              moving the mouse lights the water, which is what was asked for
              -- and the rings everywhere.
              It draws no specular sheen: its normal is a finite difference
              of a ridge field, so it spikes on single pixels, and any tight
              lobe on it scattered white flecks over the whole frame.     */
          vec2 rd; float crest = ringField(vWP.xz, uCTime, rd);
          float m = ptrPatch(vWP.xz);
          if (crest <= 0.0006 && m <= 0.004) discard;
          vec3 col = vec3(0.74, 0.82, 0.90) * crest * 0.72 * uSurfAmt;
          if (m > 0.004) {
            vec3 k = causRGB(vWP.xz + rd, uCTime * uCausSpeed);
            col += uCausTint * k * m * uCausAmt * 1.15;
          }
          gl_FragColor = vec4(col * uOn, 1.0);
          #include <colorspace_fragment>
        }`}));surface.visible=false;surface.renderOrder=30;scene.add(surface);const LINE2={text:"THE OTHER 32 ARE OUT THERE.",weight:800,px:120,ls:6,y:282};const LINE_FIT=readSwitch("dzmlinefit").v!=="0";const lineRoom=canvasW=>{const base=940*canvasW/2560;if(!LINE_FIT||!(camera.aspect>0))return base;const across=2*camera.position.length()*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*camera.aspect;return Math.max(200*canvasW/2560,Math.min(base,.92*across/.7*canvasW))};const line2=(()=>{const c=document.createElement("canvas");c.width=2560;c.height=560;const x=c.getContext("2d");const font=(w2,s)=>`${w2} ${s}px Archivo, system-ui, sans-serif`;let two=false;const draw=()=>{x.clearRect(0,0,c.width,c.height);x.textAlign="center";x.textBaseline="middle";x.fillStyle=window.__kwOld?"#e9e3d7":"#F2EDE4";if(two&&EXITCOPY!=="0"){try{x.letterSpacing="5px"}catch(e){}let px=104;x.font=font(LINE2.weight,px);const wide=Math.max(x.measureText("THE OTHER 32").width,x.measureText("ARE OUT THERE.").width);const room=lineRoom(c.width);if(wide>room){px=Math.floor(px*room/wide);x.font=font(LINE2.weight,px)}x.shadowColor="rgba(0,0,0,0.55)";x.shadowBlur=22;x.fillText("THE OTHER 32",c.width/2+2.5,LINE2.y-px*.56);x.fillText("ARE OUT THERE.",c.width/2+2.5,LINE2.y+px*.56);return}if(EXITCOPY==="0"){try{x.letterSpacing="20px"}catch(e){}x.font="500 96px Archivo, system-ui, sans-serif";x.shadowColor="rgba(0,0,0,0.55)";x.shadowBlur=26;x.fillText("FOUR MINUTES IN THE DARK.",c.width/2+10,230);try{x.letterSpacing="16px"}catch(e){}x.font="400 40px Archivo, system-ui, sans-serif";x.fillStyle="#b79a6c";x.fillText("and the picture decides what it was",c.width/2+8,346);return}try{x.letterSpacing=LINE2.ls+"px"}catch(e){}x.font=font(LINE2.weight,LINE2.px);x.shadowColor="rgba(0,0,0,0.55)";x.shadowBlur=26;x.fillText(LINE2.text,c.width/2+LINE2.ls/2,LINE2.y)};draw();const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;const redraw=()=>{draw();tex.needsUpdate=true};if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redraw);try{if(document.fonts&&document.fonts.load)document.fonts.load(EXITCOPY==="0"?font(500,96):font(LINE2.weight,LINE2.px)).then(redraw,()=>{})}catch(e){}const w=.7,h=w*c.height/c.width;const g=new THREE.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:0}));m.renderOrder=-10;m.userData.setTwo=on=>{if(two===!!on)return;two=!!on;redraw()};m.userData.isTwo=()=>two;m.userData.refit=()=>{if(two)redraw()};scene.add(m);return m})();const COUNTDOWN=EXITCOPY!=="0"&&readSwitch("dzcountdown").v!=="0";const PHONE_CD=COUNTDOWN&&readSwitch("dzmcountdown").v!=="0";const cd=(()=>{if(!COUNTDOWN)return null;const W2=2048,K=W2/2560,LS=LINE2.ls*K;const TOP=["FOUR","FOU","FO","F"];const BOT=["MINUTES IN THE DARK.","THE OTHER 36 ARE OUT THERE.","THE OTHER 35 ARE OUT THERE.","THE OTHER 34 ARE OUT THERE.","THE OTHER 33 ARE OUT THERE.","THE OTHER 32 ARE OUT THERE."];const BOT2=[["MINUTES IN","THE DARK."],["THE OTHER 36","ARE OUT THERE."],["THE OTHER 35","ARE OUT THERE."],["THE OTHER 34","ARE OUT THERE."],["THE OTHER 33","ARE OUT THERE."],["THE OTHER 32","ARE OUT THERE."]];const cTop=document.createElement("canvas"),cBot=document.createElement("canvas");cTop.width=W2;cBot.width=W2;const L={two:false,px:Math.round(LINE2.px*K),ls:LS,rh:176,rhb:176,pitch:0};const fontOf=px=>`${LINE2.weight} ${px}px Archivo, system-ui, sans-serif`;const shape=two=>{L.two=two;if(!two){L.px=Math.round(LINE2.px*K);L.ls=LS;L.rh=176;L.rhb=176;L.pitch=Math.round(1.12*L.px)}else{const x=cTop.getContext("2d");L.ls=5*K;try{x.letterSpacing=L.ls+"px"}catch(e){}let px=Math.round(104*K);x.font=fontOf(px);const wide=Math.max(...[...TOP,...BOT2.flat()].map(t=>x.measureText(t).width));const room=lineRoom(W2);if(wide>room)px=Math.floor(px*room/wide);L.px=px;L.pitch=Math.round(1.12*px);L.rh=Math.round(1.5*px);L.rhb=L.pitch+L.rh}cTop.height=L.rh*TOP.length;cBot.height=L.rhb*BOT.length};shape(false);const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.anisotropy=8;return t};let tTop=tex(cTop),tBot=tex(cBot);const draw=()=>{for(const[c,anchored]of[[cTop,true],[cBot,false]]){const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);try{x.letterSpacing=L.ls+"px"}catch(e){}x.font=fontOf(L.px);x.fillStyle=window.__kwOld?"#e9e3d7":"#F2EDE4";x.textBaseline="middle";x.shadowColor="rgba(0,0,0,0.55)";x.shadowBlur=(L.two?22:26)*K;if(anchored){x.textAlign="left";const x0=W2/2-(x.measureText(TOP[0]).width-L.ls)/2;TOP.forEach((t,r)=>x.fillText(t,x0,L.rh*r+L.rh/2))}else{x.textAlign="center";if(!L.two)BOT.forEach((t,r)=>x.fillText(t,W2/2+L.ls/2,L.rhb*r+L.rhb/2));else BOT2.forEach(([a,b],r)=>{const cy=L.rhb*r+L.rhb/2;x.fillText(a,W2/2+L.ls/2,cy-L.pitch/2);x.fillText(b,W2/2+L.ls/2,cy+L.pitch/2)})}}tTop.needsUpdate=true;tBot.needsUpdate=true};draw();try{if(document.fonts&&document.fonts.load)document.fonts.load(fontOf(L.px)).then(draw,()=>{});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw)}catch(e){}const planeW=.7,M=planeW/W2;const mat=(t,rows)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:t},uRows:{value:rows},uA:{value:0},uB:{value:0},uMix:{value:0},uOpacity:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform sampler2D map; uniform float uRows, uA, uB, uMix, uOpacity; varying vec2 vUv;
        vec4 rowAt(float r) { return r < 0.0 ? vec4(0.0) : texture2D(map, vec2(vUv.x, (uRows - 1.0 - r + vUv.y) / uRows)); }
        void main() {
          vec4 c = mix(rowAt(uA), rowAt(uB), uMix);
          gl_FragColor = vec4(c.rgb, c.a * uOpacity);
          #include <colorspace_fragment>
        }`});const g=new THREE.Group;const plane=m=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.renderOrder=-10;me.frustumCulled=false;g.add(me);return me};const bot=plane(mat(tBot,BOT.length)),top2=plane(mat(tTop,TOP.length));const place=()=>{for(const[me,rh]of[[bot,L.rhb],[top2,L.rh]]){me.geometry.dispose();const geo=new THREE.PlaneGeometry(planeW,planeW*rh/W2);geo.rotateX(-Math.PI/2);me.geometry=geo}bot.position.z=5e-4;top2.position.z=5e-4-(L.two?(L.pitch/2+L.pitch)*M:.0367)};place();scene.add(g);const setTwo=on=>{on=!!on&&PHONE_CD;if(on===L.two)return;shape(on);tTop.dispose();tBot.dispose();tTop=tex(cTop);tBot=tex(cBot);top2.material.uniforms.map.value=tTop;bot.material.uniforms.map.value=tBot;draw();place()};const refit=()=>{if(!L.two)return;const was=L.px;L.two=false;shape(true);if(L.px===was)return;tTop.dispose();tBot.dispose();tTop=tex(cTop);tBot=tex(cBot);top2.material.uniforms.map.value=tTop;bot.material.uniforms.map.value=tBot;draw();place()};return{g,top:top2,bot,setTwo,refit,get two(){return L.two}}})();const state={e:0,slot:{x:0,y:0},per:[],on:0,line2:0,sink:0};const ptr={x:-1,y:-1,has:false,wx:0,wz:0,on:0,lx:0,lz:0,t:-9,flash:0};let lastT=0;const _ndc=new THREE.Vector2,_ray=new THREE.Raycaster;const _w=new THREE.Vector3,_v=new THREE.Vector3,_e3=new THREE.Vector3;const _p0=new THREE.Vector2,_p3=new THREE.Vector2,_pt=new THREE.Vector2;const billboard=new THREE.Quaternion,flatQ=new THREE.Quaternion;const _axis=new THREE.Vector3,_spin=new THREE.Quaternion;const _qh=new THREE.Quaternion,_qa=new THREE.Quaternion,_qb=new THREE.Quaternion;const _UY=new THREE.Vector3(0,1,0),_UX=new THREE.Vector3(1,0,0);function hangQuat(k,t,w,out){const ph0=k*2.11;out.copy(billboard);_qa.setFromAxisAngle(_UY,.02*Math.sin(t*.13+ph0)*w);_qb.setFromAxisAngle(_UX,.015*Math.sin(t*.19+ph0*.8)*w);return out.multiply(_qa).multiply(_qb)}function hangBow(k,t){return .004+.0012*Math.sin(t*.4+k*2.11)}const HANG_DEPTH=.66;const hangH=()=>sheetK*SHEET_D/(2*CAM2.distanceTo(AIM)*HANG_DEPTH*Math.tan(FOV*Math.PI/360))*H;function onWater(px,py,out){_ndc.set(px/W*2-1,-(py/H)*2+1);_ray.setFromCamera(_ndc,camera);const t=(0-_ray.ray.origin.y)/_ray.ray.direction.y;return out.copy(_ray.ray.origin).addScaledVector(_ray.ray.direction,t)}function pick(px,py){_ndc.set(px/W*2-1,-(py/H)*2+1);_ray.setFromCamera(_ndc,camera);const hits=_ray.intersectObjects(sheets.filter(m=>m.visible&&inWater(m.userData.mode)),false);return hits.length?hits[0].object:null}const GRAB_DIP=.62;let dragging=null;const BOUND={x:.3,z:.19};let fitAspect=0;function frameCam(){camera.aspect=W/H;camera.updateProjectionMatrix();camera.updateMatrixWorld();if(LINE_FIT&&Math.abs(camera.aspect-fitAspect)>.01){fitAspect=camera.aspect;try{if(line2.userData.refit)line2.userData.refit();if(cd&&cd.refit)cd.refit()}catch(e){}}}function atDepth(px,py,frac,out){_ndc.set(px/W*2-1,-(py/H)*2+1);_ray.setFromCamera(_ndc,camera);return out.copy(_ray.ray.origin).addScaledVector(_ray.ray.direction,CAM2.distanceTo(AIM)*frac)}const FOOT=.1;const leanOf=(k,ps)=>{if(ps.appY===void 0)return 0;const h=hangH();const edge=state.slot.ys!==void 0?state.slot.ys:state.slot.y;return clamp01((ps.appY+FOOT*h-edge)/h)};const fanOf=k=>(k-1.5)/1.5;const hangDepth=k=>HANG_DEPTH-k*.018;const LEAN_X=52;const LEAN_ROLL=.2;const LEAN_SAG=.024;function restPx(k,ps,t,out){const ph0=k*2.11;const base=ps.appY!==void 0?ps.appY:state.slot.y;const L=ease(leanOf(k,ps));return out.set(state.slot.x+(k-1.5)*4+fanOf(k)*LEAN_X*L+5*Math.sin(t*.21+ph0),base-hangH()*(.5-FOOT)+4*Math.cos(t*.17+ph0*1.4))}const _qL=new THREE.Quaternion,_UZ=new THREE.Vector3(0,0,1);const leanQuat=(k,amount,out)=>out.multiply(_qL.setFromAxisAngle(_UZ,fanOf(k)*LEAN_ROLL*amount));const _hp=new THREE.Vector3;const hoverFrac=k=>CAM2.distanceTo(_hp.set(HOVER[k].x,HOVER_Y,HOVER[k].z))/CAM2.distanceTo(AIM);function driftPose(k,d,ps,t,m){const side=HOVER[k].x<0?-1:1;restPx(k,ps,t,_p0);_e3.set(HOVER[k].x,HOVER_Y,HOVER[k].z).project(camera);_p3.set((_e3.x*.5+.5)*W,(-_e3.y*.5+.5)*H);const c1x=_p0.x+side*.46*W,c1y=_p0.y+.34*H;const c2x=_p3.x+side*.26*W,c2y=_p3.y-.4*H;const s=d*d*(3-2*d),u=1-s;_pt.set(u*u*u*_p0.x+3*u*u*s*c1x+3*u*s*s*c2x+s*s*s*_p3.x,u*u*u*_p0.y+3*u*u*s*c1y+3*u*s*s*c2y+s*s*s*_p3.y);const land=hoverFrac(k),d0=hangDepth(k);atDepth(_pt.x,_pt.y,d0+(land-d0)*s+.45*Math.sin(Math.PI*s),_w);m.position.copy(_w);_axis.set(1,.15,.45*side).normalize();_spin.setFromAxisAngle(_axis,Math.PI*2*s);leanQuat(k,ease(leanOf(k,ps))*(1-s),m.quaternion.copy(hangQuat(k,t,1-s,_qh)));m.quaternion.multiply(_spin);const sp=Math.sin(Math.PI*s);bendSheet(m,{curl:.3+.15*sp,bow:hangBow(k,t)*(1-s)+.0028*sp,bowDir:1,flutter:.0012*sp,phase:7*d+k,droop:LEAN_SAG*ease(leanOf(k,ps))*(1-s)})}async function compileSides(sc,cam){if(typeof renderer.compileAsync!=="function"){try{renderer.compile(sc,cam)}catch(e){}return}await renderer.compileAsync(sc,cam);await compileSplitSides(renderer,sc,cam)}async function compileSplitSides(renderer2,scene2,camera2){if(typeof renderer2.compileAsync!=="function")return 0;const split=new Map;scene2.traverse(o=>{if(!o.material||!o.geometry)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!(m.side===THREE.DoubleSide&&m.forceSinglePass===false&&(m.transparent===true||m.transmission>0)))continue;const k=m.isShaderMaterial?m.type+"|"+(m.vertexShader||"").length+"|"+(m.fragmentShader||"").length+"|"+JSON.stringify(m.defines||{})+"|"+Object.keys(o.geometry.attributes).sort().join(",")+(o.isInstancedMesh?"|i":""):m.uuid;if(!split.has(k))split.set(k,{m,o})}});if(!split.size)return 0;const keep=new Set([...split.values()].map(v=>v.o));const run=side=>{const hidden=[],shown=[];scene2.traverse(o=>{if(o.material&&o.visible&&!keep.has(o)){o.visible=false;hidden.push(o)}});for(const o of keep)if(!o.visible){o.visible=true;shown.push(o)}for(const{m}of split.values()){m.side=side;m.needsUpdate=true}let pr=null;try{pr=renderer2.compileAsync(scene2,camera2)}finally{for(const{m}of split.values()){m.side=THREE.DoubleSide;m.needsUpdate=true}for(const o of shown)o.visible=false;for(const o of hidden)o.visible=true}return pr};await run(THREE.BackSide);await run(THREE.FrontSide);return split.size}const guestTex=new WeakMap;const texIn=(root,out)=>{const add=v=>{if(v&&v.isTexture)out.add(v)};root.traverse(o=>{const ms=o.material?Array.isArray(o.material)?o.material:[o.material]:[];for(const m of ms){for(const k of Object.keys(m))add(m[k]);if(m.uniforms)for(const k of Object.keys(m.uniforms))add(m.uniforms[k]&&m.uniforms[k].value)}});return out};function guestDrop(obj){try{const now=texIn(obj,new Set),was=guestTex.get(obj);guestTex.set(obj,now);if(!was)return;let held=null;for(const t of was){if(now.has(t))continue;if(!held){held=texIn(scene,new Set);held.add(scene.background);held.add(scene.environment)}if(held.has(t))continue;t.dispose();api._dbg.guestFreed=(api._dbg.guestFreed||0)+1}}catch(e){}}const api={_dbg:{frames:0},scene,camera,params:P,warmTexture(texture){if(!renderer.getContext().isContextLost())renderer.initTexture(texture)},get sheets(){return sheets},get renderer(){return renderer},lampFlicker(){if(lampWater)flickT0=performance.now()},get flicker(){return flickT0<0?null:Math.floor((performance.now()-flickT0)/20)},get ceil(){return CEIL?{n:CEIL.n,url:CEIL.url,up:!!CEIL.tex,err:CEIL.err||null,H:CEIL.H,O:CEIL&&lampWater?lampWater.material.uniforms.uCeilO.value.toArray().map(v=>+v.toFixed(3)):null}:null},get countdown(){return!!cd&&(cd.two||!(line2.userData.isTwo&&line2.userData.isTwo()))},get sound(){return snd},get time(){return lastT},get archiveBridgeActive(){return!!archiveBridge||!!wideArchive&&wideArchiveActive},get waterField(){return wideArchive},setWaterFieldActive(active){wideArchiveActive=!!active},beginWaterField(data){wideArchiveActive=true;if(wideArchive)return wideArchive;dragging=null;archiveBridge=null;wideArchive=makeWaterField({THREE,renderer,scene,camera,sheets,shared,blocks,params:P,makeSheet,bendSheet,ring,line2,floors,data});return wideArchive},setArchiveBridge(s){if(!s&&archiveBridge&&archiveBridge.sheets&&api._dbg.frames-bridgeFrame<=2)bridgeTakeover=sheets.map(m=>({x:m.position.x,z:m.position.z,yaw:new THREE.Euler().setFromQuaternion(m.quaternion,"YXZ").y}));archiveBridge=s;if(!s){if(wideArchive){wideArchive.dispose();wideArchive=null;wideArchiveActive=false}camera.position.copy(CAM2);camera.lookAt(AIM);camera.fov=FOV;camera.updateProjectionMatrix();for(const m of sheets){m.scale.setScalar(sheetK);m.material.opacity=1}}},resize(w,h){if(w<8||h<8||W===w&&H===h)return;W=w;H=h;renderer.setSize(w,h,false);frameCam()},setNarrow(on){on=!!on;if(on===narrow)return false;narrow=on;HOVER.forEach((h,i)=>Object.assign(h,(on?HOVER_NARROW:HOVER_DESK)[i]));BOUND.x=on?.1:.3;BOUND.z=on?.21:.19;sheetK=on?NARROW_K:1;for(const m of sheets)m.scale.setScalar(sheetK);if(line2.userData.setTwo)line2.userData.setTwo(on);if(cd)cd.setTwo(on);return true},get narrow(){return narrow},setLineTwo(on){on=!!on||narrow;if(line2.userData.setTwo)line2.userData.setTwo(on);if(cd)cd.setTwo(on)},redraw(){if(wideArchive&&wideArchiveActive)return;if(sheets.length)renderer.render(scene,camera)},setPhotos(imgs){if(compilePending){queuedPhotos=imgs;return}for(const m of sheets){group.remove(m);m.geometry.dispose();if(m.material.userData.ownMap&&m.material.map)m.material.map.dispose();dropBlocks(m.material);m.material.dispose()}sheets.length=0;imgs.forEach((img,i)=>{if(!img)return;const m=makeSheet(i,img);m.scale.setScalar(sheetK);sheets.push(m);group.add(m)});const compiling=sheets.slice();const was=compiling.map(m=>m.visible);compilePending=true;for(const m of sheets)m.visible=true;const done=()=>{compiling.forEach((m,i)=>{m.visible=was[i]});compilePending=false;if(queuedPhotos){const next=queuedPhotos;queuedPhotos=null;api.setPhotos(next)}};compileSides(scene,camera).then(done,done);if(options.printUpload){const pending=compiling.slice();const next=()=>{const m=pending.shift();if(!m)return;try{if(sheets.includes(m)&&(!(state.on>.002)||!m.visible))api.warmTexture(m.material.map)}catch(_){}if(pending.length)schedule()};const schedule=()=>requestAnimationFrame(()=>{if(window.requestIdleCallback)requestIdleCallback(next,{timeout:100});else setTimeout(next,0)});schedule()}},setExit(s){Object.assign(state,s)},setSafelight(amt,kind){if(!lamp)return false;const a=Math.max(0,Math.min(1,+amt||0)),c=LAMP_RGB[kind==="color"?"color":"bw"];if(lampWater){lampA=a;lamp.intensity=LAMP_I*LAMP_K*a*.9;if(!lamp.color.equals(c)){lamp.color.copy(c);lampWater.material.uniforms.uLampCol.value.copy(c)}lampWater.material.uniforms.uAmt.value=a*WATER_K;key.intensity=P.key*(1-KEY_DIM*LAMP_K*a);return true}lamp.intensity=LAMP_I*LAMP_K*a;if(!lamp.color.equals(c)){lamp.color.copy(c);lampSheen.material.uniforms.uLampCol.value.copy(c);lampBeam.material.uniforms.uLampCol.value.copy(c)}lampSheen.material.uniforms.uLampAmt.value=LAMP_K*a*(LAMP_SOFT?.55:1);lampBeam.material.uniforms.uAmt.value=LAMP_SOFT?0:.06*LAMP_K*a;key.intensity=P.key*(1-KEY_DIM*LAMP_K*a);return true},programs(){return renderer.info.programs.map(q=>(q.name||"?")+":"+String(q.cacheKey||"").slice(-24))},warmState(){return api._warm||"none"},warm(obj){if(!obj)return null;if(options.labelFree)guestDrop(obj);const was=obj.visible;obj.visible=true;let pr=null;try{pr=renderer.compileAsync?renderer.compileAsync(obj,camera,scene):(renderer.compile(obj,camera,scene),null)}catch(e){pr=null}obj.visible=was;return pr},setPointer(px,py){ptr.x=px;ptr.y=py;ptr.has=px>=0&&py>=0},get ok(){return sheets.length>0},setPan(){},setTorch(){},setParallax(){},get liftedIndex(){return-1},grabPoint(){if(!dragging)return null;return{k:dragging.m.userData.index,x:+(dragging.gx*1e3).toFixed(1),z:+(dragging.gz*1e3).toFixed(1),halfW:+(SHEET_W/2*1e3).toFixed(1),halfD:+(SHEET_D/2*1e3).toFixed(1)}},releaseLift(){},hitsPrint(px,py){return!!pick(px,py)},pointerDown(px,py){const p0=onWater(px,py,_v);splash(p0.x,p0.z,lastT,1);const m=pick(px,py);if(!m)return false;const p=onWater(px,py,_w);const nd=m.userData;const loc=m.worldToLocal(p.clone());dragging={m,tx:nd.fx+(p.x-(HOVER[nd.index].x+nd.fx)),tz:nd.fz+(p.z-(HOVER[nd.index].z+nd.fz)),ox:HOVER[nd.index].x+nd.fx-p.x,oz:HOVER[nd.index].z+nd.fz-p.z};dragging.tx=p.x+dragging.ox;dragging.tz=p.z+dragging.oz;dragging.gx=THREE.MathUtils.clamp(loc.x,-SHEET_W/2,SHEET_W/2);dragging.gz=THREE.MathUtils.clamp(loc.z,-SHEET_D/2,SHEET_D/2);return true},pointerMove(px,py){api.setPointer(px,py);if(dragging){const p=onWater(px,py,_w);dragging.tx=p.x+dragging.ox;dragging.tz=p.z+dragging.oz;return true}return!!pick(px,py)},pointerUp(){const was=!!dragging;dragging=null;return was},pointerLeave(){ptr.has=false;dragging=null},get hovering(){return!!dragging},get pictureInGL(){return false},parallaxPx(){return[0,0]},project(v3){const p=v3.clone().project(camera);return[(p.x*.5+.5)*W,(-p.y*.5+.5)*H]},sheetBox(k){const m=sheets[k];if(!m)return null;const g=m.geometry.attributes.position,v=new THREE.Vector3;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<g.count;i++){v.fromBufferAttribute(g,i);m.localToWorld(v);v.project(camera);const px=(v.x*.5+.5)*W,py=(-v.y*.5+.5)*H;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}let d0=1e9,d1=-1e9;for(let i=0;i<g.count;i++){v.fromBufferAttribute(g,i);m.localToWorld(v);const d=v.distanceTo(camera.position);if(d<d0)d0=d;if(d>d1)d1=d}return{x0:+x0.toFixed(1),x1:+x1.toFixed(1),y0:+y0.toFixed(1),y1:+y1.toFixed(1),w:+(x1-x0).toFixed(1),h:+(y1-y0).toFixed(1),d0:+(d0*1e3).toFixed(1),d1:+(d1*1e3).toFixed(1)}},crossings(){const out=[],vv=new THREE.Vector3;for(let p=0;p<sheets.length;p++)for(let q=p+1;q<sheets.length;q++){const A=sheets[p],B=sheets[q];if(!A.visible||!B.visible)continue;const g=A.geometry.attributes.position;let near=0,far=0,worst=0;for(let i=0;i<g.count;i++){vv.fromBufferAttribute(g,i);A.localToWorld(vv);_v.copy(vv).project(camera);_ndc.set(_v.x,_v.y);_ray.setFromCamera(_ndc,camera);const hit=_ray.intersectObject(B,false);if(!hit.length)continue;const d=vv.distanceTo(camera.position)-hit[0].distance;if(d<-4e-4)near++;else if(d>4e-4)far++;if(Math.abs(d)>Math.abs(worst))worst=d}if(near&&far)out.push({p,q,near,far,worst:+(worst*1e3).toFixed(1)})}return out},sheetPx(k){const m=sheets[k];if(!m)return null;const p=m.getWorldPosition(new THREE.Vector3).project(camera);return[(p.x*.5+.5)*W,(-p.y*.5+.5)*H]},set(k,v){P[k]=v;if(k==="floor"){if(v==="tray")loadTray();return}if(k==="exposure"){renderer.toneMappingExposure=v;return}if(k==="key"){key.intensity=v;return}for(const u of blocks)if(u[k])u[k].value=v},debug(){return{W,H,on:+(state.on||0).toFixed(3),floor:P.floor,blocks:blocks.length,sheets:sheets.map(m=>({mode:m.userData.mode,vis:m.visible,p:m.position.toArray().map(v=>+v.toFixed(4)),q:m.quaternion.toArray().map(v=>+v.toFixed(8)),r:(()=>{const a=m.geometry.attributes.position.array;let lo=1e9,hi=-1e9;for(let i=1;i<a.length;i+=3){if(a[i]<lo)lo=a[i];if(a[i]>hi)hi=a[i]}return[+(lo*1e3).toFixed(2),+(hi*1e3).toFixed(2)]})(),dev:+m.userData.develop.toFixed(2)})),line2:+line2.material.opacity.toFixed(3)}},frame(t){snd.speed=0;if(wideArchive&&wideArchiveActive){lastT=t;wideArchive.frame(t);return}if(!sheets.length)return;api._dbg.frames++;const dt=Math.min(.05,Math.max(.001,t-lastT));lastT=t;if(lampSheen)lampSheen.material.uniforms.uT.value=t;const on=state.on||0;for(const u of blocks){if(u.uCTime)u.uCTime.value=t;if(u.uCausAmt)u.uCausAmt.value=P.uCausAmt*on}for(const u of blocks)if(u.uOn)u.uOn.value=on;if(ptr.has&&on>.01){onWater(ptr.x,ptr.y,_w);ptr.wx+=(_w.x-ptr.wx)*Math.min(1,dt*11);ptr.wz+=(_w.z-ptr.wz)*Math.min(1,dt*11);const moved=Math.hypot(ptr.wx-ptr.lx,ptr.wz-ptr.lz);if(moved>.05&&t-ptr.t>.26){ptr.t=t;ptr.lx=ptr.wx;ptr.lz=ptr.wz;ptrRing(ptr.wx,ptr.wz,t,Math.min(.16,.05+moved*1.4))}}ptr.on+=((ptr.has?1:0)*on-ptr.on)*Math.min(1,dt*4);ptr.flash*=Math.exp(-2.1*dt);shared.cursor.set(ptr.wx,ptr.wz,ptr.on*(1+ptr.flash));surfUniforms.uCam.value.copy(camera.position);if(lampWater&&flickT0>=0){const fk=flickNow();lamp.intensity=LAMP_I*LAMP_K*lampA*.9*fk;lampWater.material.uniforms.uAmt.value=lampA*WATER_K*fk}if(lampWater){const wu=lampWater.material.uniforms,cp=camera.position,lp=wu.uLampPos.value;wu.uCamP.value.copy(cp);const k=cp.y+lp.y;wu.uMirror.value.set((cp.x*lp.y+lp.x*cp.y)/k,(cp.z*lp.y+lp.z*cp.y)/k);if(LAMP_V===2){lampWater.position.x=wu.uMirror.value.x;lampWater.position.z=wu.uMirror.value.y}if(CEIL&&!archiveBridge&&Math.abs(camera.aspect-CEIL.aspect)>.01)CEIL.place(camera.aspect);if(CEIL){const A=wu.uSheetA.value;for(let i=0;i<4;i++){const m=sheets[i];if(!m||!m.visible){A[i].set(1e3,1e3,1,0);continue}const e=m.matrixWorld.elements,l=Math.hypot(e[0],e[2])||1;A[i].set(e[12],e[14],e[0]/l,e[2]/l);if(i===0)wu.uSheetH.value.set(SHEET_W/2*Math.hypot(e[0],e[1],e[2]),SHEET_D/2*Math.hypot(e[8],e[9],e[10]))}}}floors.tray.visible=P.floor==="tray"&&on>.002;floors.desk.visible=P.floor==="desk"&&on>.002;if(dragging){const ps=state.per[dragging.m.userData.index];if(!ps||(ps.dip||0)<GRAB_DIP||(ps.rise||0)>0)dragging=null}{const toCam=_w.copy(camera.position).sub(AIM).normalize();const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);const up=new THREE.Vector3().crossVectors(toCam,right).normalize();right.crossVectors(up,toCam).normalize();billboard.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,toCam,up.clone().negate()))}for(let k=0;k<sheets.length;k++){const m=sheets[k],nd=m.userData,ps=state.per[k];if(!ps){m.visible=false;continue}const hang=ps.hang||0,drift=ps.drift||0,dip=ps.dip||0,rise=ps.rise||0;nd.soak=typeof ps.soak==="number"?ps.soak:-1;m.visible=hang>.02||drift>0||dip>0||rise>0;if(!m.visible){nd.mode="hang";continue}const sh=m.material.userData.shader;if(rise>0){nd.mode="rise";const s=ease(rise);const fade=1-s;nd.lift=clamp01(nd.lift-dt*3.4);const ph=k*1.73,q=nd.fl;const swayX=.01*q*Math.sin(t*.37+ph);const swayZ=.0086*q*Math.cos(t*.29+ph*1.3);const bob=.0022*q*Math.sin(t*.61+ph*.7);const from=_v.set(HOVER[k].x+(nd.fx+swayX)*fade,SUB_Y-k*.006+(bob+ease(nd.lift)*.036)*fade,HOVER[k].z+(nd.fz+swayZ)*fade);const to=_w.copy(STACK).setY(STACK.y+k*STACK_STEP);to.x+=STACK_OFF[k].x;to.z+=STACK_OFF[k].z;m.position.lerpVectors(from,to,s);m.position.y+=Math.sin(Math.PI*ease(Math.min(1,rise*1.6)))*.055*(1-s*.4);flatQ.setFromEuler(new THREE.Euler(0,HOVER[k].rot+(nd.frot+.035*q*Math.sin(t*.23+ph))*fade,0));m.quaternion.copy(flatQ).slerp(billboard,ease(clamp01(rise*1.25)));m.rotateX(.008*q*fade*Math.sin(t*.44+ph*1.6));m.rotateZ(.006*q*fade*Math.cos(t*.51+ph));bendSheet(m,{curl:.45+.55*Math.sin(Math.PI*s),bow:.001*fade+.004*Math.sin(Math.PI*s),bowDir:1,flutter:5e-4*fade,phase:t*.9+k,sag:ease(nd.lift)*.01,sx:nd.gx||0,sz:nd.gz||0});devWrite(sh,nd,t,1);if(nd.wasIn&&rise>.02){nd.wasIn=false;ring(HOVER[k].x,HOVER[k].z,t,.8)}if(rise>=1){nd.fx=nd.fz=nd.vx=nd.vz=nd.frot=nd.vrot=0;nd.fl=0}continue}const held=dragging&&dragging.m===m;if(dip>=1||held&&dip>GRAB_DIP){nd.mode="float";nd.lift=clamp01(nd.lift+(held?dt*3:-dt*3.4));if(held){nd.gx=dragging.gx;nd.gz=dragging.gz}const liftE=ease(nd.lift);const rest=SUB_Y-k*.006+liftE*.036;const ph=k*1.73;if(!(dragging&&dragging.m===m)){const f=Math.exp(-2.4*dt);nd.vx*=f;nd.vz*=f;nd.vrot*=Math.exp(-2.9*dt);nd.fx+=nd.vx*dt;nd.fz+=nd.vz*dt;nd.frot+=nd.vrot*dt;const g=Math.exp(-.7*dt);nd.fx*=g;nd.fz*=g;nd.frot*=g}else{const chase=1-Math.exp(-9*dt);const tx=dragging.tx-HOVER[k].x,tz=dragging.tz-HOVER[k].z;const nx=nd.fx+(tx-nd.fx)*chase,nz=nd.fz+(tz-nd.fz)*chase;nd.vx=(nx-nd.fx)/dt;nd.vz=(nz-nd.fz)/dt;nd.fx=nx;nd.fz=nz;const sp2=Math.hypot(nd.vx,nd.vz);if(sp2>.055&&t-nd.wakeT>.22){nd.wakeT=t;ring(HOVER[k].x+nd.fx,HOVER[k].z+nd.fz,t,Math.min(.5,sp2*1.1))}}snd.speed+=Math.hypot(nd.vx||0,nd.vz||0);nd.fx=THREE.MathUtils.clamp(nd.fx,-BOUND.x-HOVER[k].x,BOUND.x-HOVER[k].x);nd.fz=THREE.MathUtils.clamp(nd.fz,-BOUND.z-HOVER[k].z,BOUND.z-HOVER[k].z);nd.fl=Math.min(1,nd.fl+dt*1.7);const q=nd.fl;const swayX=.01*q*Math.sin(t*.37+ph);const swayZ=.0086*q*Math.cos(t*.29+ph*1.3);const bob=.0022*q*Math.sin(t*.61+ph*.7);if(bridgeTakeover&&bridgeTakeover[k]&&!held){const r=bridgeTakeover[k];nd.fx=r.x-HOVER[k].x-swayX;nd.fz=r.z-HOVER[k].z-swayZ;nd.frot=r.yaw-HOVER[k].rot-.035*q*Math.sin(t*.23+ph);nd.vx=nd.vz=nd.vrot=0}m.position.set(HOVER[k].x+nd.fx+swayX,rest+bob,HOVER[k].z+nd.fz+swayZ);flatQ.setFromEuler(new THREE.Euler(0,HOVER[k].rot+nd.frot+.035*q*Math.sin(t*.23+ph),0));m.quaternion.copy(flatQ);m.rotateX(.008*q*Math.sin(t*.44+ph*1.6));m.rotateZ(.006*q*Math.cos(t*.51+ph));bendSheet(m,{curl:.45,bow:.001,bowDir:1,flutter:5e-4,phase:t*.9+k,sag:liftE*.01,sx:nd.gx||0,sz:nd.gz||0});if(DEV_CLOCK&&!(nd.devAt>=0))nd.devAt=t;devWrite(sh,nd,t,1);nd.wasIn=true;continue}if(dip>0){nd.mode=dip>GRAB_DIP?"settling":"dip";const AIR=.55,rest=SUB_Y-k*.006;let y,wob=0;if(dip<AIR){const a=dip/AIR;y=HOVER_Y*(1-a*a)}else{const w=(dip-AIR)/(1-AIR);y=rest*(1-Math.exp(-4.4*w))/(1-Math.exp(-4.4));wob=Math.exp(-4.6*w)*Math.sin(w*19)}const fd=clamp01(dip/GRAB_DIP);const fade=fd*fd;const f=Math.exp(-2.4*dt);nd.vx*=f;nd.vz*=f;nd.vrot*=Math.exp(-2.9*dt);nd.fx+=nd.vx*dt;nd.fz+=nd.vz*dt;nd.frot+=nd.vrot*dt;const g=Math.exp(-.7*dt);nd.fx*=g;nd.fz*=g;nd.frot*=g;nd.fx=THREE.MathUtils.clamp(nd.fx,-BOUND.x-HOVER[k].x,BOUND.x-HOVER[k].x);nd.fz=THREE.MathUtils.clamp(nd.fz,-BOUND.z-HOVER[k].z,BOUND.z-HOVER[k].z);nd.lift=clamp01(nd.lift-dt*3.4);nd.fl=Math.max(0,nd.fl-dt*1.7);const ph=k*1.73,q=nd.fl;const swayX=.01*q*Math.sin(t*.37+ph);const swayZ=.0086*q*Math.cos(t*.29+ph*1.3);const bob=.0022*q*Math.sin(t*.61+ph*.7);const liftE=ease(nd.lift);m.position.set(HOVER[k].x+(nd.fx+swayX)*fade,y+(liftE*.036+bob)*fade,HOVER[k].z+(nd.fz+swayZ)*fade);flatQ.setFromEuler(new THREE.Euler(0,HOVER[k].rot+(nd.frot+.035*q*Math.sin(t*.23+ph))*fade,0));m.quaternion.copy(billboard).slerp(flatQ,ease(clamp01(dip*1.5)));m.rotateX(.11*wob);m.rotateZ(.05*wob);const sp=Math.sin(Math.PI*dip);bendSheet(m,{curl:.35+.65*dip,bow:.007*sp+.004*wob,bowDir:1,flutter:.0022*Math.abs(wob),phase:9*dip+k,sag:liftE*.01*fade,sx:nd.gx||0,sz:nd.gz||0});devWrite(sh,nd,t,.2+.8*ease(clamp01((dip-.1)/.9)));const inNow=nd.wasIn?y<.004:y<-.002;if(inNow!==nd.wasIn&&t-nd.ringT>.33){nd.wasIn=inNow;nd.ringT=t;if(DEV_CLOCK)nd.devAt=inNow?nd.devAt>=0?nd.devAt:t:-1;ring(HOVER[k].x,HOVER[k].z,t,inNow?1:.55);if(inNow)snd.touches++}else if(inNow!==nd.wasIn)nd.wasIn=inNow;continue}nd.fx=nd.fz=nd.vx=nd.vz=nd.frot=nd.vrot=0;nd.fl=0;nd.lift=0;if(drift>0){nd.mode="drift";driftPose(k,drift,ps,t,m);nd.devAt=-1;devWrite(sh,nd,t,.14*ease(drift));continue}nd.mode="hang";const L=ease(leanOf(k,ps));restPx(k,ps,t,_pt);atDepth(_pt.x,_pt.y,hangDepth(k),_w);m.position.copy(_w);leanQuat(k,L,m.quaternion.copy(hangQuat(k,t,1,_qh)));bendSheet(m,{curl:.3,bow:hangBow(k,t),bowDir:1,droop:LEAN_SAG*L});nd.devAt=-1;devWrite(sh,nd,t,0)}bridgeTakeover=null;const SEP=.105*sheetK;for(let pass=0;pass<2;pass++){for(let a=0;a<sheets.length;a++){const A=sheets[a];if(!inWater(A.userData.mode))continue;for(let b=a+1;b<sheets.length;b++){const B=sheets[b];if(!inWater(B.userData.mode))continue;let dx=B.position.x-A.position.x,dz=B.position.z-A.position.z;const d=Math.hypot(dx,dz);if(d>SEP||d<1e-5)continue;const push=(SEP-d)*.5;dx/=d;dz/=d;const aHeld=dragging&&dragging.m===A,bHeld=dragging&&dragging.m===B;const wa=aHeld?0:bHeld?2:1,wb=bHeld?0:aHeld?2:1;A.userData.fx-=dx*push*wa;A.userData.fz-=dz*push*wa;B.userData.fx+=dx*push*wb;B.userData.fz+=dz*push*wb;A.position.x-=dx*push*wa;A.position.z-=dz*push*wa;B.position.x+=dx*push*wb;B.position.z+=dz*push*wb}}}for(const m of sheets){if(!inWater(m.userData.mode))continue;const kk=m.userData.index;m.userData.fx=THREE.MathUtils.clamp(m.userData.fx,-BOUND.x-HOVER[kk].x,BOUND.x-HOVER[kk].x);m.userData.fz=THREE.MathUtils.clamp(m.userData.fz,-BOUND.z-HOVER[kk].z,BOUND.z-HOVER[kk].z)}const li=state.line2||0,sink=state.sink||0;line2.material.opacity=li;line2.visible=li>.002;line2.position.set(0,-.016-.34*sink,.01-.03*sink);const sc=1-.42*sink;line2.scale.set(sc,1,sc);if(cd){const two=!!(line2.userData.isTwo&&line2.userData.isTwo());const per=state.per||[];const dev=per.length===4&&per.every(p=>p&&p.soak!==-1);const active=(!two||cd.two)&&dev;const four=+state.four||0,first=+state.first||0;cd.g.visible=active&&(four>.002||first>.002||li>.002);if(active){line2.visible=false;let d=0;for(const p of per){const s=Math.max(0,Math.min(1,((+p.soak||0)-.85)/.15));d+=s*s*(3-2*s)}const fl=Math.min(4,Math.floor(d+1e-6)),fr=fl>=4?0:d-fl;const ca=archiveBridge?archiveBridge.copyAlpha:1;const tu=cd.top.material.uniforms,bu=cd.bot.material.uniforms;tu.uA.value=fl<=3?fl:-1;tu.uB.value=fl+1<=3?fl+1:-1;tu.uMix.value=fr;tu.uOpacity.value=four*ca;if(li>.001){bu.uA.value=1+fl;bu.uB.value=Math.min(5,2+fl);bu.uMix.value=fr;bu.uOpacity.value=li*ca}else{bu.uA.value=0;bu.uB.value=0;bu.uMix.value=0;bu.uOpacity.value=first*ca}cd.g.position.copy(line2.position);cd.g.scale.copy(line2.scale)}}if(archiveBridge){const b=archiveBridge;camera.position.fromArray(b.camera);camera.quaternion.fromArray(b.quaternion);camera.fov=b.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();line2.material.opacity*=b.copyAlpha;if(b.sheets){bridgeFrame=api._dbg.frames;for(let i=0;i<sheets.length;i++){const m=sheets[i],p=b.sheets[i];if(!p)continue;m.position.fromArray(p.position);m.quaternion.fromArray(p.quaternion);m.scale.setScalar(p.scale*sheetK);m.material.opacity=b.sheetAlpha;m.visible=b.sheetAlpha>.002}}}renderer.render(scene,camera)}};if(qs("water","0")==="1")buildPanel(api,P);{let probe=null;try{const c=document.createElement("canvas");c.width=c.height=8;c.getContext("2d").fillRect(0,0,8,8);probe=makeSheet(0,c);probe.name="print_probe";scene.add(probe)}catch(e){probe=null}const drop=()=>{if(!probe)return;scene.remove(probe);try{probe.material.map&&probe.material.map.dispose();dropBlocks(probe.material);probe.material.dispose();probe.geometry.dispose()}catch(e){}probe=null};const warmDraw=()=>{try{const was=renderer.getRenderTarget();renderer.setRenderTarget(null);renderer.render(scene,camera);renderer.setRenderTarget(was)}catch(e){}};api._warm="compiling";const TRAY_WARM_STEPS=(()=>{const re=/[?&]dztraywarm=0(&|$)/;try{if(re.test(location.search))return false}catch(e){}try{if(parent!==window&&re.test(parent.location.search))return false}catch(e){}try{if(top!==window&&re.test(top.location.search))return false}catch(e){}return true})();const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const lost=()=>{try{return renderer.getContext().isContextLost()}catch(e){return true}};const warmSteps=async()=>{const texs=new Set;scene.traverse(o=>{const ms=o.material?Array.isArray(o.material)?o.material:[o.material]:[];for(const m of ms){for(const k of Object.keys(m)){const v=m[k];if(v&&v.isTexture)texs.add(v)}if(m.uniforms)for(const k of Object.keys(m.uniforms)){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture)texs.add(v)}}});for(const t of texs){await nextFrame();if(lost())return;try{renderer.initTexture(t)}catch(e){}}const meshes=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.visible&&o.material)meshes.push(o)});for(const keep of meshes){await nextFrame();if(lost())return;const hidden=[];for(const o of meshes)if(o!==keep&&o.visible){o.visible=false;hidden.push(o)}try{warmDraw()}finally{for(const o of hidden)o.visible=true}}await nextFrame();if(!lost())warmDraw();api._warmSteps={textures:texs.size,meshes:meshes.length}};const compileSteps=async()=>{const meshes=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isLine)&&o.visible&&o.material)meshes.push(o)});for(const keep of meshes){await nextFrame();if(lost())return;let pr=null;try{pr=typeof renderer.compileAsync==="function"?renderer.compileAsync(keep,camera,scene):(renderer.compile(keep,camera,scene),null)}catch(e){pr=null}if(pr)await pr}await nextFrame();if(!lost())await compileSplitSides(renderer,scene,camera)};(TRAY_WARM_STEPS?compileSteps():compileSides(scene,camera)).then(()=>TRAY_WARM_STEPS?warmSteps():warmDraw()).then(()=>{api._warm="drawn "+renderer.info.programs.length;drop()},e=>{api._warm="failed "+String(e&&e.message||e);drop()})}return api}function buildPanel(api,P){if(document.getElementById("waterui"))return;const css=document.createElement("style");css.textContent=`
  #waterui{position:fixed;right:14px;bottom:14px;z-index:55;font:500 10px/1.5 ui-monospace,Consolas,monospace;
    letter-spacing:.06em;color:#cfc6b4;user-select:none}
  #waterui button.t{background:rgba(18,16,14,.72);color:#cfc6b4;border:1px solid rgba(207,198,180,.28);
    border-radius:14px;padding:6px 12px;cursor:pointer;font:inherit;letter-spacing:.12em}
  #waterui button.t:hover{background:rgba(207,198,180,.16)}
  #waterui .p{display:none;margin-top:8px;width:238px;padding:12px 13px 13px;border-radius:10px;
    background:rgba(14,13,12,.90);border:1px solid rgba(207,198,180,.20)}
  #waterui.open .p{display:block}
  #waterui .r{display:flex;align-items:center;gap:8px;margin:7px 0}
  #waterui .r label{flex:0 0 74px;color:#9b9382}
  #waterui .r input[type=range]{flex:1;height:2px;accent-color:#c9a86a}
  #waterui .r b{flex:0 0 36px;text-align:right;font-weight:500;color:#e6dcc6}
  #waterui .f{display:flex;gap:6px;margin:2px 0 10px}
  #waterui .f button{flex:1;background:rgba(30,27,24,.9);color:#9b9382;border:1px solid rgba(207,198,180,.18);
    border-radius:6px;padding:5px 0;cursor:pointer;font:inherit;letter-spacing:.08em}
  #waterui .f button[data-on="1"]{background:rgba(201,168,106,.22);color:#f0e6cf;border-color:rgba(201,168,106,.5)}
  #waterui .c{margin-top:9px;color:#6f6959;cursor:pointer}`;document.head.appendChild(css);const rows=[["uCausAmt","light",0,3,.01],["uCausScale","scale",4,40,.5],["uCausSpeed","speed",0,3,.01],["uCausSharp","thin",2,20,.1],["uCausChroma","colour",0,4,.05],["uDepthK","depth",2,60,.5],["uSurfAmt","sheen",0,2,.01],["uCentre","centre",0,4,.05],["uPtrLight","cursor",0,3,.05],["key","lamp",0,6,.05],["exposure","expose",.4,1.8,.01]];const root=document.createElement("div");root.id="waterui";root.innerHTML='<button class="t">WATER</button><div class="p"><div class="f">'+["tray","desk","none"].map(f=>`<button data-f="${f}" data-on="${P.floor===f?1:0}">${f}</button>`).join("")+"</div>"+rows.map(([k,lab,lo,hi,st])=>`<div class="r"><label>${lab}</label><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${st}" value="${P[k]}"><b>${(+P[k]).toFixed(2)}</b></div>`).join("")+'<div class="c">copy values</div></div>';document.body.appendChild(root);root.querySelector("button.t").addEventListener("click",()=>root.classList.toggle("open"));root.querySelectorAll("input[type=range]").forEach(inp=>{inp.addEventListener("input",()=>{const v=+inp.value;api.set(inp.dataset.k,v);inp.parentNode.querySelector("b").textContent=v.toFixed(2)})});root.querySelectorAll("button[data-f]").forEach(b=>{b.addEventListener("click",()=>{api.set("floor",b.dataset.f);root.querySelectorAll("button[data-f]").forEach(o=>o.dataset.on=o===b?1:0)})});root.querySelector(".c").addEventListener("click",()=>{const el=root.querySelector(".c");if(navigator.clipboard)navigator.clipboard.writeText(JSON.stringify(api.params,null,1));el.textContent="copied";setTimeout(()=>{el.textContent="copy values"},1400)})}export{makePool};
