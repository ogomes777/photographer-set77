import*as THREE from"../FILM/vendor/three.module.js";function makeWater({w=.29,d=.24,seg=48,level=.028,chem=null}={}){const geo=new THREE.PlaneGeometry(w,d,seg,seg);geo.rotateX(-Math.PI/2);const mat=new THREE.MeshPhysicalMaterial({color:new THREE.Color(chem?chem.color:3949630),roughness:.07,metalness:0,transmission:chem?chem.transmission:.86,thickness:chem?chem.thickness:.045,attenuationColor:new THREE.Color(chem?chem.attenuationColor:7035452),attenuationDistance:chem?chem.attenuationDistance:.115,ior:1.34,transparent:true,opacity:chem?chem.opacity:.94,envMapIntensity:2.4,side:THREE.FrontSide});mat.onBeforeCompile=shader=>{shader.uniforms.uTime={value:0};shader.uniforms.uAmp={value:chem?chem.amp:.0042};shader.uniforms.uRipples={value:[new THREE.Vector4(0,0,-99,0),new THREE.Vector4(0,0,-99,0),new THREE.Vector4(0,0,-99,0),new THREE.Vector4(0,0,-99,0)]};shader.uniforms.uCling={value:new THREE.Vector4(0,0,.001,0)};shader.uniforms.uDetail={value:chem?chem.detail??42e-5:42e-5};shader.uniforms.uCursor={value:new THREE.Vector4(0,0,.05,0)};shader.uniforms.uTrail={value:Array.from({length:12},()=>new THREE.Vector4(0,0,-99,0))};shader.vertexShader=shader.vertexShader.replace("#include <common>",`#include <common>
         uniform float uTime;
         uniform float uAmp;
         uniform vec4 uRipples[4];
         uniform vec4 uCling;
         uniform vec4 uCursor;
         uniform vec4 uTrail[12];

         float wave(vec2 p, float t) {
           return sin(p.x * 46.0 + t * 1.7) * 0.55
                + sin(p.y * 38.0 - t * 1.3) * 0.45
                + sin((p.x + p.y) * 71.0 + t * 2.6) * 0.22;
         }

         /* An expanding ring, born where a print broke the surface. It travels
            outward, decays with age and with distance, and is windowed so it
            does not wrap around the tray. */
         float ripple(vec2 p, vec4 r, float t) {
           float age = t - r.z;
           if (age < 0.0 || age > 2.4) return 0.0;
           float d = distance(p, r.xy);
           float speed = 0.55;
           float front = age * speed;
           float band = exp(-pow((d - front) / 0.022, 2.0));
           float decay = exp(-age * 1.6) * exp(-d * 3.2);
           return sin((d - front) * 220.0) * band * decay * r.w;
         }

         /* Surface tension: the water is pulled up where a sheet is lifting out
            of it, and lets go as the sheet clears. */
         float cling(vec2 p, vec4 c) {
           if (c.w <= 0.0) return 0.0;
           float d = distance(p, c.xy);
           return exp(-pow(d / max(c.z, 0.0005), 2.0)) * c.w;
         }

         /* A bow dimple, and only a bow dimple.
            The first version was a dip with a raised rim that translated with the
            cursor, and that reads as a floating object being dragged, because
            nothing is LEFT BEHIND. This keeps only a small depression at the
            cursor itself -- the thing pushing through -- and the trail below does
            the rest. */
         float wake(vec2 p, vec4 c) {
           if (c.w <= 0.0) return 0.0;
           float r = max(c.z, 0.002);
           float d = distance(p, c.xy);
           return -exp(-pow(d / r, 2.0)) * c.w;
         }

         /* THE WAKE.
            A swimmer does not carry a dent around; they leave rings behind them,
            and the rings from successive moments overlap into the V everyone
            recognises. That V is not drawn here -- it is what superposition does
            on its own, which is also what actually happens in water. So all this
            has to do is drop a ring wherever the cursor was, and let them add up.

            Each entry is (x, z, birthTime, strength). Rings expand, decay with
            age and with distance, and are windowed so the far side of the tray
            stays flat. */
         float trailRing(vec2 p, vec4 r, float t) {
           if (r.w <= 0.0) return 0.0;
           float age = t - r.z;
           if (age < 0.0 || age > 1.9) return 0.0;
           float d = distance(p, r.xy);
           float front = age * 0.16;                    // slow: this is a tray
           float band = exp(-pow((d - front) / 0.020, 2.0));
           float decay = exp(-age * 1.5) * exp(-d * 5.0);
           return sin((d - front) * 150.0) * band * decay * r.w;
         }

         /* Everything on top of the base swell. This MUST live at file scope:
            GLSL ES has no nested functions, and declaring it next to its use
            inside main() fails to compile -- which takes the whole vertex
            program down and the water stops rendering entirely. */
         float extra(vec2 q, float t) {
           float s = 0.0;
           for (int i = 0; i < 4; i++) s += ripple(q, uRipples[i], t);
           for (int i = 0; i < 12; i++) s += trailRing(q, uTrail[i], t);
           return s + cling(q, uCling) + wake(q, uCursor);
         }`).replace("#include <common>",`#include <common>
         varying vec2 vSurf;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vSurf = position.xz;
         float h = wave(position.xz, uTime) * uAmp + extra(position.xz, uTime);
         transformed.y += h;
         float e = 0.004;
         float hx = wave(position.xz + vec2(e, 0.0), uTime) * uAmp + extra(position.xz + vec2(e, 0.0), uTime);
         float hz = wave(position.xz + vec2(0.0, e), uTime) * uAmp + extra(position.xz + vec2(0.0, e), uTime);
         objectNormal = normalize(vec3(-(hx - h) / e, 1.0, -(hz - h) / e));
         vNormal = normalize(normalMatrix * objectNormal);`);shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
         varying vec2 vSurf;
         uniform float uTime;
         uniform float uDetail;

         float ripples(vec2 p, float t) {
           float s  = sin(p.x * 178.0 + p.y *  61.0 + t * 2.30) * 0.42;
                 s += sin(p.x * -96.0 + p.y * 205.0 - t * 1.85) * 0.34;
                 s += sin(p.x * 268.0 + p.y * 231.0 + t * 3.10) * 0.16;
                 s += sin(p.x * 421.0 - p.y * 389.0 - t * 4.40) * 0.08;
           return s;
         }`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
         {
           float e = 0.0022;
           float n0 = ripples(vSurf, uTime);
           float nx = ripples(vSurf + vec2(e, 0.0), uTime);
           float nz = ripples(vSurf + vec2(0.0, e), uTime);
           vec3 rip = normalize(vec3(
             -(nx - n0) * uDetail / e, 1.0, -(nz - n0) * uDetail / e));
           // blend rather than replace: the swell still has to show through
           normal = normalize(mix(normal, normalize(normal + rip - vec3(0.0, 1.0, 0.0)), 0.85));
         }`);mat.userData.shader=shader};const mesh=new THREE.Mesh(geo,mat);mesh.position.y=level;mesh.name="water";let ripplePtr=0;mesh.userData.update=t=>{const s=mat.userData.shader;if(s)s.uniforms.uTime.value=t};mesh.userData.splash=(localX,localZ,amp,now)=>{const s=mat.userData.shader;if(!s)return;s.uniforms.uRipples.value[ripplePtr].set(localX,localZ,now,amp);ripplePtr=(ripplePtr+1)%4};mesh.userData.setCling=(localX,localZ,radius,amount)=>{const s=mat.userData.shader;if(!s)return;s.uniforms.uCling.value.set(localX,localZ,radius,amount)};let trailPtr=0;mesh.userData.trail=(localX,localZ,strength,now)=>{const s=mat.userData.shader;if(!s)return;s.uniforms.uTrail.value[trailPtr].set(localX,localZ,now,strength);trailPtr=(trailPtr+1)%s.uniforms.uTrail.value.length};mesh.userData.setCursor=(localX,localZ,radius,amount)=>{const s=mat.userData.shader;if(!s)return;s.uniforms.uCursor.value.set(localX,localZ,radius,amount)};return mesh}function makeCausticTexture(size=256){const c=document.createElement("canvas");c.width=c.height=size;const ctx=c.getContext("2d");const img=ctx.createImageData(size,size);for(let y=0;y<size;y++){for(let x=0;x<size;x++){const u=x/size*Math.PI*2;const v=y/size*Math.PI*2;let a=Math.sin(u*3+Math.sin(v*2)*1.4)+Math.sin(v*4-Math.sin(u*3)*1.1)+Math.sin((u+v)*2.5);a=Math.pow(Math.max(0,a/3),2.2);const k=Math.min(255,40+a*320);const i=(y*size+x)*4;img.data[i]=k;img.data[i+1]=k;img.data[i+2]=k*.92;img.data[i+3]=255}}ctx.putImageData(img,0,0);const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;return tex}export{makeCausticTexture,makeWater};
