import{W as Lt}from"./three.module-cPR_ZFD8.js";import{M as Oe,a6 as Ye,_ as pt,b7 as rt,b as ye,b8 as $e,V as ie,W as Re,H as ke,b9 as Ot,ba as It,p as Se,i as we,aW as mt,Y as gt,bb as Ut,ag as vt,bc as xt,bd as Ht,be as Gt,bf as Wt,bg as Vt,bh as $t,b2 as qt,bi as Qt,bj as De,P as bt,a as We,c as jt,bk as Kt,a3 as Xt,B as Yt,aP as Zt,w as Jt,bl as nt,L as Ae,N as ea}from"./three.core-DCtJyEzy.js";import{B as ta,l as aa}from"./bitmaptex-BdE4AoRQ.js";import{R as sa,a as oa}from"./mobile_intro-cga2vT_y.js";const je=(s,e,a,i,o)=>{if(e===a)return s<e?i:o;const t=Math.min(1,Math.max(0,(s-e)/(a-e)));return i+(o-i)*t},Ke=(s,e,a)=>s+(e-s)*a,Ue=s=>Math.min(1,Math.max(0,s)),ia=[{sigma:4,amp:21.91},{sigma:11,amp:16.07},{sigma:27,amp:58.96},{sigma:65,amp:50.06},{sigma:160,amp:196.75,split:2}],ra=[1.56,3.88,4.08],na=1799,la=[1,.8972,.7715],ua=[1,.9294,.8431];class ha{constructor(e,a={}){if(this.root=e,this.core=e.querySelector(".glow-core"),!this.core)throw new Error("[glow] no .glow-core inside the root element");this.opts=Object.assign({levels:ia,ambient:ra,pulseRadius:na,tint:la,coreTint:ua,tStart:1.4,tEnd:2.6},a),this._t=this.opts.tStart,this._raf=0,this.ensureFilters(),this.build(),this.apply()}ensureFilters(){if(document.getElementById("glow-tint"))return;const e="http://www.w3.org/2000/svg",a=document.createElementNS(e,"svg");a.setAttribute("width","0"),a.setAttribute("height","0"),a.setAttribute("aria-hidden","true"),a.style.cssText="position:absolute;width:0;height:0;overflow:hidden";for(const[i,o]of[["glow-tint",this.opts.tint],["glow-tint-core",this.opts.coreTint]]){const t=document.createElementNS(e,"filter");t.setAttribute("id",i),t.setAttribute("color-interpolation-filters","sRGB"),t.setAttribute("x","-50%"),t.setAttribute("y","-50%"),t.setAttribute("width","200%"),t.setAttribute("height","200%");const r=document.createElementNS(e,"feColorMatrix");r.setAttribute("type","matrix"),r.setAttribute("values",`0 0 0 0 ${o[0]}  0 0 0 0 ${o[1]}  0 0 0 0 ${o[2]}  0 0 0 1 0`),t.appendChild(r),a.appendChild(t)}document.body.appendChild(a)}build(){this.root.querySelector(".glow-bloom")?.remove();const e=document.createElement("div");e.className="glow-bloom",e.setAttribute("aria-hidden","true");const a=document.createElement("div");a.className="glow-ambient",a.style.background=`rgb(${this.opts.ambient.map(i=>i*2).join(" ")})`,e.appendChild(a),this.ambientEl=a,this.levelEls=[];for(const i of this.opts.levels){const o=i.split||1;for(let t=0;t<o;t++){const r=document.createElement("div");r.className="glow-lv",r.style.setProperty("--b",`calc(${i.sigma} * var(--unit))`),r.style.setProperty("--w",String(i.amp/255/o));const f=document.createElement("div");f.className="glow-mask";const c=this.core.cloneNode(!0);c.classList.remove("glow-core"),c.removeAttribute("aria-label"),c.setAttribute("aria-hidden","true"),c.removeAttribute("id");for(const A of c.querySelectorAll("[id]"))A.removeAttribute("id");f.appendChild(c),r.appendChild(f),e.appendChild(r),this.levelEls.push(r)}}return this.core.after(e),this.bloom=e,this}get t(){return this._t}set t(e){this._t=e,this.apply()}get progress(){const{tStart:e,tEnd:a}=this.opts;return(this._t-e)/(a-e)}set progress(e){const{tStart:a,tEnd:i}=this.opts;this.t=Ke(a,i,Ue(e))}get pulse(){return je(this._t,1.55,2,0,1)}get amount(){return Ke(1,2,je(this._t,1.5,1.7,0,1)*je(this._t,1.8,2.5,1,0))}apply(){this.setState(this.pulse,this.amount)}setState(e,a){const i=this.root.style;i.setProperty("--pulse",e.toFixed(5)),i.setProperty("--amount",a.toFixed(5)),i.setProperty("--ambient",Ue(Ue(e)*a/2).toFixed(5)),i.setProperty("--pulse-mask",this.maskFor(e));for(const o of this.levelEls)o.style.display=e<=0?"none":"";return this}maskFor(e){if(e<=0)return"linear-gradient(rgb(255 255 255 / 0), rgb(255 255 255 / 0))";const a=this.opts.pulseRadius,i=2*e*a,o=Math.max(0,2*e-1)*a,t=Math.min(1,2*e),r=c=>`calc(${c.toFixed(3)} * var(--unit))`,f=`rgb(255 255 255 / ${t.toFixed(5)})`;return`radial-gradient(circle ${r(i)} at var(--pulse-cx) var(--pulse-cy), ${f} 0px, ${f} ${r(o)}, rgb(255 255 255 / 0) ${r(i)})`}play({duration:e=2900,delay:a=0,loop:i=!1,holdEnd:o=1200}={}){this.pause();const{tStart:t,tEnd:r}=this.opts,f=a+e+(i?o:0),c=performance.now(),A=E=>{let P=E-c;i&&(P%=f),this.t=Ke(t,r,Ue((P-a)/e)),i||P<a+e?this._raf=requestAnimationFrame(A):this._raf=0};return this._raf=requestAnimationFrame(A),this}pause(){return this._raf&&cancelAnimationFrame(this._raf),this._raf=0,this}refresh(){return this.build(),this.apply(),this}destroy(){return this.pause(),this.bloom?.remove(),this}}const Ve={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class ze{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const ca=new Ye(-1,1,1,-1,0,1);class da extends pt{constructor(){super(),this.setAttribute("position",new rt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new rt([0,2,0,0,2,0],2))}}const fa=new da;class Ze{constructor(e){this._mesh=new Oe(fa,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ca)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class wt extends ze{constructor(e,a="tDiffuse"){super(),this.textureID=a,this.uniforms=null,this.material=null,e instanceof ye?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=$e.clone(e.uniforms),this.material=new ye({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ze(this.material)}render(e,a,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(a),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class lt extends ze{constructor(e,a){super(),this.scene=e,this.camera=a,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,a,i){const o=e.getContext(),t=e.state;t.buffers.color.setMask(!1),t.buffers.depth.setMask(!1),t.buffers.color.setLocked(!0),t.buffers.depth.setLocked(!0);let r,f;this.inverse?(r=0,f=1):(r=1,f=0),t.buffers.stencil.setTest(!0),t.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),t.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),t.buffers.stencil.setClear(f),t.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),t.buffers.color.setLocked(!1),t.buffers.depth.setLocked(!1),t.buffers.color.setMask(!0),t.buffers.depth.setMask(!0),t.buffers.stencil.setLocked(!1),t.buffers.stencil.setFunc(o.EQUAL,1,4294967295),t.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),t.buffers.stencil.setLocked(!0)}}class pa extends ze{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class ut{constructor(e,a){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),a===void 0){const i=e.getSize(new ie);this._width=i.width,this._height=i.height,a=new Re(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ke}),a.texture.name="EffectComposer.rt1"}else this._width=a.width,this._height=a.height;this.renderTarget1=a,this.renderTarget2=a.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new wt(Ve),this.copyPass.material.blending=Ot,this.timer=new It}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,a){this.passes.splice(a,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const a=this.passes.indexOf(e);a!==-1&&this.passes.splice(a,1)}isLastEnabledPass(e){for(let a=e+1;a<this.passes.length;a++)if(this.passes[a].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const a=this.renderer.getRenderTarget();let i=!1;for(let o=0,t=this.passes.length;o<t;o++){const r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){const f=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(f.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(f.EQUAL,1,4294967295)}this.swapBuffers()}lt!==void 0&&(r instanceof lt?i=!0:r instanceof pa&&(i=!1))}}this.renderer.setRenderTarget(a)}reset(e){if(e===void 0){const a=this.renderer.getSize(new ie);this._pixelRatio=this.renderer.getPixelRatio(),this._width=a.width,this._height=a.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,a){this._width=e,this._height=a;const i=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(i,o),this.renderTarget2.setSize(i,o);for(let t=0;t<this.passes.length;t++)this.passes[t].setSize(i,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class ma extends ze{constructor(e,a,i=null,o=null,t=null){super(),this.scene=e,this.camera=a,this.overrideMaterial=i,this.clearColor=o,this.clearAlpha=t,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Se}render(e,a,i){const o=e.autoClear;e.autoClear=!1;let t,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(t=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(t),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}}const ga={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Se(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Pe extends ze{constructor(e,a=1,i,o){super(),this.strength=a,this.radius=i,this.threshold=o,this.resolution=e!==void 0?new ie(e.x,e.y):new ie(256,256),this.clearColor=new Se(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let t=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new Re(t,r,{type:ke}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let E=0;E<this.nMips;E++){const P=new Re(t,r,{type:ke});P.texture.name="UnrealBloomPass.h"+E,P.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(P);const d=new Re(t,r,{type:ke});d.texture.name="UnrealBloomPass.v"+E,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),t=Math.round(t/2),r=Math.round(r/2)}const f=ga;this.highPassUniforms=$e.clone(f.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ye({uniforms:this.highPassUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader}),this.separableBlurMaterials=[];const c=[6,10,14,18,22];t=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let E=0;E<this.nMips;E++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[E])),this.separableBlurMaterials[E].uniforms.invSize.value=new ie(1/t,1/r),t=Math.round(t/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=a,this.compositeMaterial.uniforms.bloomRadius.value=.1;const A=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=A,this.bloomTintColors=[new we(1,1,1),new we(1,1,1),new we(1,1,1),new we(1,1,1),new we(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=$e.clone(Ve.uniforms),this.blendMaterial=new ye({uniforms:this.copyUniforms,vertexShader:Ve.vertexShader,fragmentShader:Ve.fragmentShader,premultipliedAlpha:!0,blending:mt,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Se,this._oldClearAlpha=1,this._basic=new gt,this._fsQuad=new Ze(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,a){let i=Math.round(e/2),o=Math.round(a/2);this.renderTargetBright.setSize(i,o);for(let t=0;t<this.nMips;t++)this.renderTargetsHorizontal[t].setSize(i,o),this.renderTargetsVertical[t].setSize(i,o),this.separableBlurMaterials[t].uniforms.invSize.value=new ie(1/i,1/o),i=Math.round(i/2),o=Math.round(o/2)}render(e,a,i,o,t){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),t&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let f=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=f.texture,this.separableBlurMaterials[c].uniforms.direction.value=Pe.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=Pe.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),f=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,t&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const a=[],i=e/3;for(let o=0;o<e;o++)a.push(.39894*Math.exp(-.5*o*o/(i*i))/i);return new ye({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new ie(.5,.5)},direction:{value:new ie(.5,.5)},gaussianCoefficients:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new ye({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}Pe.BlurDirectionX=new ie(1,0);Pe.BlurDirectionY=new ie(0,1);const He={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class va extends ze{constructor(){super(),this.isOutputPass=!0,this.uniforms=$e.clone(He.uniforms),this.material=new Ut({name:He.name,uniforms:this.uniforms,vertexShader:He.vertexShader,fragmentShader:He.fragmentShader}),this._fsQuad=new Ze(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,a,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},vt.getTransfer(this._outputColorSpace)===xt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Ht?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Gt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Wt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Vt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===$t?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===qt?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Qt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(a),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const qe=new URLSearchParams(location.search),B=(s,e)=>qe.has(s)?Number(qe.get(s)):e,_e=s=>s<0?0:s>1?1:s,ht=(s,e,a)=>s+(e-s)*a,Ge=s=>s<=0?0:s>=1?1:s<.5?Math.pow(2,20*s-10)/2:(2-Math.pow(2,-20*s+10))/2,xa=s=>1-Math.pow(1-_e(s),3),be=(s,e,a)=>_e((s-e)/Math.max(1e-4,a-e)),k={t0:B("bgt0",.44),t1:B("bgt1",.985),growTo:B("bggrow",.2),spinTo:B("bgspin",.8),turns:B("bgturns",2),pt0:B("bgpt0",.2),pt1:B("bgpt1",.6),p3_0:B("bgp30",.34),p3_1:B("bgp31",1),down0:B("bgdown0",.6),down1:B("bgdown1",.867),outAt:B("bgout",.86),body0:B("bgbody0",.5),body1:B("bgbody1",.72),res:B("bgres",.6),bloomFrom:B("bgbloom0",1),bloomTo:B("bgbloom1",.1),zoomFrom:B("bgzoom0",.75),zoomTo:B("bgzoom1",0),ptScale:B("bgscale",300),ptMove:B("bgmove",3),nums:B("bgnums",30),seed:B("bgseed",20260830),cx:B("excx",.4931),cy:B("excy",.4121),bodyR:B("bgbody",.046),gain:B("bggain",1.6)},ba=`
  attribute float scale;  attribute float time;      attribute float duration;
  attribute float speed;  attribute float blinkInt;  attribute float blinkSpeed;
  attribute vec3  velocity;  attribute vec3 colorAttr;
  uniform vec3 color;  uniform bool useColorAttr;  uniform bool uFixedSize;
  uniform vec3 uMoveScale;  uniform vec3 uVelocityMul;
  uniform float uPixelRatio;  uniform float uPointScale;  uniform float uBlinkSharp;
  varying float vLife;  varying vec3 vColor;  varying float vDist;  varying float vBlink;
  float parabola01(float x, float s) { return pow(max(0.0, 4.0 * x * (1.0 - x)), s); }
  void main() {
    const float EPS = 1e-6;
    float life = clamp(time / max(EPS, duration), 0.0, 1.0);
    vLife = life;
    vec3 vdir = normalize(velocity * uVelocityMul + vec3(EPS));
    vec3 localPos = position + (uMoveScale * (life * speed)) * vdir;
    vec3 worldPos = (modelMatrix * vec4(localPos, 1.0)).xyz;
    vec4 mv = modelViewMatrix * vec4(localPos, 1.0);
    vColor = useColorAttr ? colorAttr : color;
    vDist = distance(worldPos, cameraPosition);
    vBlink = parabola01(fract((time * blinkSpeed) / max(EPS, blinkInt)), uBlinkSharp);
    float ps = scale;
    if (!uFixedSize) ps = scale * (projectionMatrix[1][1] / max(-mv.z, EPS));
    gl_Position = projectionMatrix * mv;
    gl_PointSize = ps * uPixelRatio * uPointScale;
  }`,wa=`
  uniform float uRadius;  uniform float uSoftness;  uniform float uCloseRefDist;
  uniform float uSoftnessClose;  uniform float uGlowCloseMul;
  uniform float uNearFadeStart;  uniform float uNearFadeEnd;
  uniform float uFar;  uniform float uFarFadeStart;
  uniform float uOpacity;  uniform float uBirthFadeWidth;  uniform float uDeathFadeWidth;
  uniform float uBlinkMin;  uniform float uBlinkMax;  uniform float uBlinkOn;
  varying float vLife;  varying vec3 vColor;  varying float vDist;  varying float vBlink;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float closeFactor = clamp(1.0 - (vDist / max(1e-6, uCloseRefDist)), 0.0, 1.0);
    float dynamicSoft = mix(uSoftness, uSoftness * uSoftnessClose, closeFactor);
    float edge = 1.0 - smoothstep(uRadius, uRadius + dynamicSoft, d);
    float core = exp(-pow(d / max(1e-6, (0.35 + dynamicSoft)), 2.0));
    core = mix(core, core * uGlowCloseMul, closeFactor);
    float nearFade = smoothstep(uNearFadeStart, uNearFadeEnd, vDist);
    float farFade = 1.0 - smoothstep(uFarFadeStart, uFar, vDist);
    float birth = (uBirthFadeWidth > 0.0) ? smoothstep(0.0, max(1e-6, uBirthFadeWidth), vLife) : 1.0;
    float death = (uDeathFadeWidth > 0.0) ? 1.0 - smoothstep(1.0 - uDeathFadeWidth, 1.0, vLife) : 1.0;
    float a = edge * core * nearFade * farFade * birth * death * uOpacity;
    float blink = mix(uBlinkMin, uBlinkMax, vBlink);
    a *= blink;
    if (a <= 0.0001) discard;
    gl_FragColor = vec4(vColor * mix(1.0, blink, uBlinkOn), a);
  }`,ya={uniforms:{tDiffuse:{value:null},strength:{value:0},stepScale:{value:20},opacity:{value:1},center:{value:new ie(.5,.5)},resolution:{value:new ie(1,1)}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
    uniform sampler2D tDiffuse;  uniform float strength;  uniform float opacity;
    uniform float stepScale;  uniform vec2 center;  uniform vec2 resolution;
    varying vec2 vUv;
    float random(vec3 s, float seed){ return fract(sin(dot(gl_FragCoord.stp + seed, s)) * 43758.5453 + seed); }
    void main() {
      if (strength == 0.0) { gl_FragColor = texture2D(tDiffuse, vUv); }
      else {
        vec4 color = vec4(0.0);
        vec2 toCenter = center - vUv * resolution;
        float offset = random(vec3(12.9898, 78.233, 151.7182), 0.0);
        float total = 0.0;
        const float SCALE = 1.1;  const float HEAD = 0.1;  const float CURVE = 1.0;
        for (float t = 0.0; t <= stepScale; t++) {
          float u = (t + offset) / stepScale;
          float p = mix(HEAD, 1.0, pow(clamp(u, 0.0, 1.0), CURVE));
          float w = p * (1.0 - p);
          vec2 uv = clamp(vUv + toCenter * ((p * SCALE) * strength) / (SCALE * resolution), 0.0, 1.0);
          vec4 tc = texture2D(tDiffuse, uv);
          tc.rgb *= tc.a;
          color += tc * w;  total += w;
        }
        gl_FragColor = color / total;
        gl_FragColor.rgb /= gl_FragColor.a;
        gl_FragColor.a = opacity;
      }
    }`};function Sa(s={}){const e=s.renderer||null,a=document.createElement("canvas");a.className="gx-gl",e||document.body.appendChild(a);let i=0,o=0,t=null,r=null,f=null,c=null,A=null,E=null,P=null,d=null,U=null,m=null,W=null,S=!1,J=-1,ee=.4,$=null,de=0,ge=k.seed>>>0;const Y=()=>(ge=ge*1664525+1013904223>>>0)/4294967296;let l=!1;function u(){if(e)return e;const j=[{canvas:a,antialias:!1,alpha:!1,stencil:!1},{canvas:a,antialias:!1,alpha:!1,stencil:!1,depth:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!1}];for(const x of j)try{const N=new Lt(x);if(N?.getContext?.())return N}catch{}return null}function g(){if(i=innerWidth,o=innerHeight,t=u(),!t)return l=!0,console.warn("[burst] no WebGL context — the light runs without its sparks"),!1;e||(t.setClearColor(0,1),t.setPixelRatio(Math.min(1.5,devicePixelRatio||1)),t.setSize(i,o,!1)),f=new We,c=new jt(45,i/o,1,300),c.position.z=4;const j=4*Math.tan(45*Math.PI/180/2),x=j*(i/o),N=(k.cx-.5)*2*x,C=-(k.cy-.5)*2*j,b=k.bodyR*2*j;E=new gt({color:new Se("#fff2df"),transparent:!0}),A=new Oe(new Kt(b*.62,b*1.15,6,18),E),A.position.set(N,C,0),A.rotation.z=-.25,f.add(A);const R=k.nums,D=new Float32Array(R*3),V=new Float32Array(R*3),H=new Float32Array(R),se=new Float32Array(R),oe=new Float32Array(R),he=new Float32Array(R),Me=new Float32Array(R),Te=new Float32Array(R),fe=new Float32Array(R*3),ce=[new Se(qe.get("bgc0")||"#a85400"),new Se(qe.get("bgc1")||"#fff3e0")];for(let ne=0;ne<R;ne++){const le=ne*3;D[le]=D[le+1]=D[le+2]=0,V[le]=(Y()-.5)*4,V[le+1]=(Y()-.5)*4,V[le+2]=(Y()-.5)*4,H[ne]=10;const Be=1+Y()*4;oe[ne]=Be,se[ne]=Y()*Be,he[ne]=.6+Y()*.8,Me[ne]=.5+Y(),Te[ne]=.5+Y()*.5;const Ne=ce[ne%ce.length];fe[le]=Ne.r,fe[le+1]=Ne.g,fe[le+2]=Ne.b}d=new pt;const ae=(ne,le)=>new Yt(ne,le);d.setAttribute("position",ae(D,3)),d.setAttribute("velocity",ae(V,3)),d.setAttribute("scale",ae(H,1)),d.setAttribute("time",ae(se,1)),d.setAttribute("duration",ae(oe,1)),d.setAttribute("speed",ae(he,1)),d.setAttribute("blinkInt",ae(Me,1)),d.setAttribute("blinkSpeed",ae(Te,1)),d.setAttribute("colorAttr",ae(fe,3)),U=new ye({uniforms:{uMoveScale:{value:new we(0,0,0)},uVelocityMul:{value:new we(1,1,1)},uFixedSize:{value:!0},uPixelRatio:{value:1},uPointScale:{value:e?k.res:1},uBlinkSharp:{value:2},uBlinkMin:{value:1},uBlinkMax:{value:1.5},uBlinkOn:{value:1},color:{value:ce[1]},useColorAttr:{value:!0},uRadius:{value:.1},uSoftness:{value:.08},uCloseRefDist:{value:10},uSoftnessClose:{value:3},uGlowCloseMul:{value:.7},uNearFadeStart:{value:0},uNearFadeEnd:{value:10},uFar:{value:300},uFarFadeStart:{value:255},uOpacity:{value:0},uBirthFadeWidth:{value:.25},uDeathFadeWidth:{value:.25}},vertexShader:ba,fragmentShader:wa,transparent:!0,depthWrite:!1,blending:mt}),P=new Xt(d,U),P.position.set(N,C,0),f.add(P),e?($=new Re(Math.max(1,Math.round(i*k.res)),Math.max(1,Math.round(o*k.res)),{type:ke,depthBuffer:!1}),r=new ut(t,$),r.renderToScreen=!1,r.setPixelRatio(1)):r=new ut(t),r.addPass(new ma(f,c,null,new Se(0),1));const ve=B("bgbloomres",.4);ee=ve,m=new Pe(new ie(Math.round(i*ve),Math.round(o*ve)),k.bloomFrom,.05,.03),r.addPass(m),W=new wt(ya);const Ce=.5,xe=Math.max(1,Math.round(i*Ce)),pe=Math.max(1,Math.round(o*Ce));return W.uniforms.resolution.value.set(xe,pe),W.uniforms.center.value.set(xe*.5,pe*.5),W.uniforms.strength.value=k.zoomFrom,r.addPass(W),r.addPass(new va),e?r.setSize($.width,$.height):r.setSize(i,o),m.setSize(Math.round(i*ee),Math.round(o*ee)),S=!0,!0}function M(j){const x=d.getAttribute("time"),N=d.getAttribute("duration");for(let C=0;C<x.array.length;C++){const b=(p[C]+j*3.75)%N.array[C];x.array[C]=b}x.needsUpdate=!0}let p=null;function y(j){const x=_e(be(j,k.t0,k.t1));if(x<=5e-4)return S&&(a.style.opacity="0",a.style.display="none"),J=0,0;if(l)return x;if(!S){if(!g())return a.style.display="none",x;p=Float32Array.from(d.getAttribute("time").array)}a.style.display="block";const N=Ge(be(x,0,k.growTo));A.scale.setScalar(Math.max(1e-4,N)),E.opacity=_e(N*3)*(1-be(x,k.body0,k.body1)),A.rotation.y=-Math.PI*2*k.turns+xa(be(x,0,k.spinTo))*Math.PI*2*k.turns;const C=Ge(be(x,k.pt0,k.pt1)),b=_e((C-.2)/.85),R=d.getAttribute("scale"),D=b*k.ptScale;for(let he=0;he<R.array.length;he++)R.array[he]=D;R.needsUpdate=!0,U.uniforms.uMoveScale.value.setScalar(b*k.ptMove);const V=Ge(be(x,k.p3_0,k.p3_1)),H=1-_e(V*1.05);U.uniforms.uOpacity.value=Math.min(b,H)*k.gain,M(x);const se=Ge(be(x,k.down0,k.down1));if(m.strength=ht(k.bloomFrom,k.bloomTo,se),W.uniforms.strength.value=ht(k.zoomFrom,k.zoomTo,se),de=1-_e(be(x,k.outAt,1)),a.style.opacity=de.toFixed(4),e){const he=t.toneMapping;t.toneMapping=De,r.render(),t.toneMapping=he,t.setRenderTarget(null)}else r.render();return J=x,x}function _(){if(S||l||!e)return;if(!g()){a.style.display="none";return}p=Float32Array.from(d.getAttribute("time").array),A.scale.setScalar(1e-4),E.opacity=0,U.uniforms.uOpacity.value=0;let j=!1;const x=()=>{if(j||l||!S)return;j=!0;const N=t.toneMapping;t.toneMapping=De,r.render(),t.toneMapping=N,t.setRenderTarget(null),de=0,J=0};if(typeof t.compileAsync!="function"||B("burstasync",1)<.5){x();return}try{const N=[];if(m){Array.isArray(m.separableBlurMaterials)&&N.push(...m.separableBlurMaterials);for(const oe of["compositeMaterial","materialHighPassFilter","blendMaterial"])m[oe]&&N.push(m[oe])}W&&W.material&&N.push(W.material);const C=r.passes[r.passes.length-1];if(C&&C.material&&"_outputColorSpace"in C&&B("dzburstout",0)>.5)try{const oe=t.outputColorSpace;C.material.defines={},vt.getTransfer(oe)===xt&&(C.material.defines.SRGB_TRANSFER=""),C._outputColorSpace=oe,C._toneMapping=De,C.material.needsUpdate=!0}catch{}C&&C.material&&N.push(C.material);const b=new Ye(-1,1,1,-1,0,1),R=new bt(2,2),D=N.map(oe=>()=>{const he=new We;he.add(new Oe(R,oe)),t.compile(he,b)});D.push(()=>t.compile(f,c));const V=B("burstgap",90);let H=0;const se=()=>{if(l||!S)return;const oe=t.toneMapping;t.toneMapping=De;const he=t.getRenderTarget();t.setRenderTarget($);try{D[H]()}catch{}if(t.setRenderTarget(he),t.toneMapping=oe,++H<D.length){setTimeout(se,V);return}let Me=0;const Te=()=>{if(B("dzburstprime",1)<.5){x();return}const ce=new Re(1,1,{type:ke,depthBuffer:!1}),ae=N.map(xe=>{const pe=new We;return pe.add(new Oe(R,xe)),[pe,b]});ae.push([f,c]);let ve=0;const Ce=()=>{if(j||l||!S){ce.dispose();return}if(ve>=ae.length){ce.dispose(),x();return}const[xe,pe]=ae[ve++],ne=t.toneMapping;t.toneMapping=De;const le=t.getRenderTarget();t.setRenderTarget(ce);try{t.render(xe,pe)}catch{}t.setRenderTarget(le),t.toneMapping=ne,requestAnimationFrame(Ce)};requestAnimationFrame(Ce)},fe=()=>{Me++;let ce=!0;try{for(const ae of t.info.programs)if(ae.isReady&&!ae.isReady()){ce=!1;break}}catch{}ce||Me>40?Te():setTimeout(fe,200)};setTimeout(fe,150)};setTimeout(se,V),setTimeout(x,12e3)}catch{x()}}function Q(){if(!S)return;const j=innerWidth,x=innerHeight;j===i&&x===o||(Z(),S=!1,J>0&&g()&&(p=Float32Array.from(d.getAttribute("time").array),y(J)))}function Z(){S&&(r?.dispose?.(),d?.dispose?.(),U?.dispose?.(),A?.geometry?.dispose?.(),E?.dispose?.(),$?.dispose?.(),$=null,e||(t?.dispose?.(),t?.forceContextLoss?.()),t=r=f=c=null,S=!1)}return{BURST:k,set:y,resize:Q,dispose:Z,warm:_,canvas:a,get dead(){return l},get texture(){return S&&r?r.readBuffer.texture:null},get alpha(){return S?de:0},get shared(){return!!e},state:()=>({t:+J.toFixed(4),built:S,dead:l,bloom:S?+m.strength.toFixed(3):null,zoom:S?+W.uniforms.strength.value.toFixed(3):null})}}const Fe=new URLSearchParams(location.search),K=(s,e)=>Fe.has(s)?Number(Fe.get(s)):e,yt=s=>s<0?0:s>1?1:s,Ma=s=>s*s*(3-2*s),ct=(s,e,a)=>s+(e-s)*a,Le=(s,e,a)=>Ma(yt((s-e)/Math.max(1e-4,a-e))),St=Fe.get("dzphstill")!=="0"&&Math.min(innerWidth,innerHeight)<=500&&innerHeight/Math.max(1,innerWidth)>1.2,Xe=St&&Fe.get("dzfront")!=="0",I={still:Fe.get("exstill")||(Xe?"/bench/assets/plate/bench_still_front.webp":St?"/bench/assets/plate/bench_still_phone.webp":"/bench/assets/plate/bench_still_2560.webp"),plate:Fe.get("explate")||(Xe?"/bench/assets/plate/bench_front_1882.webp":"/bench/assets/plate/bench_wall_3344.webp"),cx:K("excx",.4931),cy:K("excy",.4121),veil0:K("dvveil0",.54),veil1:K("dvveil1",.7),blur:K("dvblur",2.6),arrive0:K("dvarr0",.7),arrive1:K("dvarr1",.86),ev0:K("dvev0",3.4),ev1at:K("dvev1",.99),evK:K("dvevk",.42),sat0:K("dvsat0",.22),sat0at:K("dvsatg0",.8),sat1at:K("dvsatg1",.99),light0:K("dvlight0",.86),light1:K("dvlight1",.97),rim:K("dvrim",.85),rim0:K("dvrim0",.84),rim1:K("dvrim1",.91),soft:K("dvsoft",.17),amp:K("dvamp",.46),shimmer:K("dvshimmer",.55),scale:K("dvscale",4.2),fresh:K("dvfresh",1.3),drift:K("dvdrift",1),cream:[224/255,209/255,189/255]},Ta=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,Ca=`
  precision highp float;
  uniform sampler2D tScene; uniform sampler2D tLight; uniform sampler2D tStill;
  uniform vec2 uRes; uniform vec2 uFit; uniform float uHasStill;
  uniform vec2 uFitO; uniform float uGap;
  uniform float uVeil, uBlur, uLight, uArrive, uEv, uSat, uRim, uSoft, uAmp, uShimmer, uScale, uFresh, uTime;
  uniform vec2 uCentre; uniform vec3 uCream;
  varying vec2 vUv;
  const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.7); a *= 0.5; }
    return v;
  }
  void main() {
    vec2 uv = vUv;
    /*  the scene, softened under the veil: nine taps, which is enough for
        a picture that is on its way to black                             */
    vec3 scene;
    if (uBlur > 0.02) {
      vec2 px = uBlur / uRes;
      scene = texture2D(tScene, uv).rgb * 0.2;
      scene += texture2D(tScene, uv + vec2( px.x, 0.0)).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2(-px.x, 0.0)).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2(0.0,  px.y)).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2(0.0, -px.y)).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2( px.x,  px.y) * 0.7).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2(-px.x,  px.y) * 0.7).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2( px.x, -px.y) * 0.7).rgb * 0.1;
      scene += texture2D(tScene, uv + vec2(-px.x, -px.y) * 0.7).rgb * 0.1;
    } else scene = texture2D(tScene, uv).rgb;
    scene *= 1.0 - uVeil;

    /*  the next room, cover-fit the way both pages fit it                */
    vec2 suv = (uv - 0.5) * uFit + 0.5 + uFitO;
    vec3 s = texture2D(tStill, suv).rgb;
    /*  (resp0928) laid on the bench's shaped box (fitStill): nothing of the room outside it -- the bench's own black is
        there -- and its edges faded as film_bench.html masks #plate and #still: 6 % each side on an ultrawide
        (uGap 1), the last 12 % at the foot on a square (uGap 2).  uGap 0, uFitO 0: the centred cover, as before.  */
    if (uGap > 0.5) {
      float inside = step(0.0, suv.x) * step(suv.x, 1.0) * step(0.0, suv.y) * step(suv.y, 1.0);
      float fade = uGap < 1.5 ? clamp(suv.x / 0.06, 0.0, 1.0) * clamp((1.0 - suv.x) / 0.06, 0.0, 1.0)
                              : clamp(suv.y / 0.12, 0.0, 1.0);
      s *= inside * fade;
    }

    /*  the front                                                          */
    vec2 p = suv * uScale;
    float n  = fbm(p + vec2(uTime * 0.04, -uTime * 0.025));
    float n2 = fbm(p * 3.9 + vec2(-uTime * 0.13, uTime * 0.09));
    vec2 dv = (uv - uCentre) * vec2(uRes.x / uRes.y, 1.0);
    float d = length(dv);
    float front = uArrive * 2.3 - d * 1.15 + (n - 0.5) * uAmp + (n2 - 0.5) * uAmp * uShimmer;
    float m = smoothstep(0.0, uSoft, front);
    float fresh = 1.0 - smoothstep(0.0, uSoft * 2.6, front);
    /*  the edge glitters rather than glows: a wide soft band along the
        front, broken up by the fine noise so it reads as a scatter of hot
        points -- 윤슬 -- and not as a continuous bright line, which read as
        lightning on the first pass.                                     */
    float band = exp(-abs(front - uSoft * 0.3) / (uSoft * 0.9));
    float sparkle = smoothstep(0.42, 0.78, n2) * (0.35 + 0.65 * smoothstep(0.3, 0.7, n));
    float rim = band * sparkle * uRim;
    /*  and nothing of the next room before the arrival has begun: at
        uArrive 0 the noise alone put the front over zero around the
        centre, and the still showed through the burst as a white patch  */
    float began = smoothstep(0.0, 0.06, uArrive);
    m *= began; rim *= began;

    /*  the develop: over-exposed toward cream, never a flat white, and the
        newest pixels hottest                                              */
    float ev = uEv * (1.0 + uFresh * fresh);
    vec3 dev = s * ev;
    float L = dot(dev, LUMA);
    dev = mix(dev, uCream * max(1.0, ev * 0.9), smoothstep(0.85, 2.6, L));
    dev = mix(vec3(dot(dev, LUMA)), dev, uSat);
    dev = clamp(dev, 0.0, 1.0);

    vec3 col = mix(scene, dev, m * uHasStill);
    col += rim * uCream * uHasStill;
    /*  clamped BEFORE it is added.  The light's target is half-float, so
        what comes out of its bloom runs well past 1 -- on its own canvas
        that was clipped by the canvas itself and then composited, and the
        look was tuned that way.  Unclamped, the peak read mean 224 with
        57% of the frame pure white against 176 / 24% before.            */
    col += min(texture2D(tLight, uv).rgb, vec3(1.0)) * uLight;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;function _a(s,e){const o=Math.max(s/3344,e/1882),t={s:o,ox:(s-3344*o)/2,oy:(e-1882*o)/2,dw:3344*o,dh:1882*o,shape:""};if(!(s>0&&e>0))return t;const r=s/e;if(r>2.3){const P=Math.min(1,(r-2.3)/.05),d=P*P*(3-2*P),U=window.__benchRespUwA>0?window.__benchRespUwA:1920/911,m=Math.max(e*(r+(U-r)*d)/3344,e/1882),W=3344*m,S=1882*m,J=(e-S)/2;return{s:m,ox:(s-W)/2,oy:J+(Math.max(J,-148*m)-J)*d,dw:W,dh:S,shape:"uw",gap:W<s-.5}}if(e/s>=1.2)return t;const f=Math.min(o,Math.max((s-56)/2130,s/3344)),c=3344*f,A=1882*f,E=Math.min(0,Math.max(s-c,Math.min(s-8-2900*f,Math.max(48-770*f,(s-c)/2))));return f===o&&Math.abs(E-t.ox)<.01?t:{s:f,ox:E,oy:A>=e?(e-A)/2:0,dw:c,dh:A,shape:"narrow",gap:A<e-.5}}function Fa(s,e){const a=s.renderer,i=new ie,o=new Zt(new Uint8Array([0,0,0,255]),1,1);o.needsUpdate=!0;const t={tScene:{value:null},tLight:{value:o},tStill:{value:o},uRes:{value:new ie(1,1)},uFit:{value:new ie(1,1)},uFitO:{value:new ie(0,0)},uGap:{value:0},uHasStill:{value:0},uVeil:{value:0},uBlur:{value:0},uLight:{value:0},uArrive:{value:0},uEv:{value:1},uSat:{value:1},uRim:{value:0},uSoft:{value:I.soft},uAmp:{value:I.amp},uShimmer:{value:I.shimmer},uScale:{value:I.scale},uFresh:{value:I.fresh},uTime:{value:0},uCentre:{value:new ie(I.cx,1-I.cy)},uCream:{value:new we(...I.cream)}},r=new ye({uniforms:t,vertexShader:Ta,fragmentShader:Ca,depthTest:!1,depthWrite:!1}),f=new We;f.add(new Oe(new bt(2,2),r));const c=new Ye(-1,1,1,-1,0,1);let A=null,E=0,P=0,d="";const U=new Jt;U.setCrossOrigin("anonymous");const m=ta&&Fe.get("dzdevbmp")!=="0";function W(u,g){(m?(p,y,_,Q)=>aa(a,p,y,_,Q):(p,y,_,Q)=>U.load(p,y,_,Q))(u,p=>{p.colorSpace=ea,p.minFilter=Ae,p.magFilter=Ae,p.generateMipmaps=!1,A=p,E=p.image.width,P=p.image.height,d=u,t.tStill.value=p,t.uHasStill.value=1,J(),console.log(`[develop] the next room is up: ${u.split("/").pop()} ${E}x${P}`)},void 0,()=>{g?(console.warn(`[develop] ${u.split("/").pop()} did not load — developing the room without its objects`),W(g,null)):console.warn("[develop] no picture of the next room at all — the light will end on the dark")})}W(I.still,I.plate);let S=null;function J(){if(!A)return;const u=t.uRes.value.x/Math.max(1,t.uRes.value.y),g=E/Math.max(1,P);if(t.uFitO.value.set(0,0),t.uGap.value=0,sa){const M=innerWidth,p=innerHeight,y=_a(M,p);if(y.shape){const _=M/y.dw,Q=p/y.dh;t.uFit.value.set(_,Q),t.uFitO.value.set(-y.ox/y.dw-(.5-.5*_),1-(p-y.oy)/y.dh-(.5-.5*Q)),t.uGap.value=y.gap?y.shape==="uw"?1:2:0;return}}g>u?t.uFit.value.set(u/g,1):t.uFit.value.set(1,g/u)}let ee=0,$=!1,de=0;function ge(u){ee=u,$=u>=.42;const g=Le(u,I.veil0,I.veil1);t.uVeil.value=g,t.uBlur.value=g*I.blur,t.uArrive.value=Le(u,I.arrive0,I.arrive1);const M=Math.pow(yt((u-I.arrive0)/Math.max(1e-4,I.ev1at-I.arrive0)),I.evK);t.uEv.value=ct(I.ev0,1,M),t.uSat.value=ct(I.sat0,1,Le(u,I.sat0at,I.sat1at)),t.uLight.value=(1-Le(u,I.light0,I.light1))*(e?e.alpha:0),t.uRim.value=I.rim*(1-Le(u,I.rim0,I.rim1))}function Y(u){if(!$)return;const g=u.getDrawingBufferSize(i);(!S||S.image.width!==g.x||S.image.height!==g.y)&&(S?.dispose(),S=new nt(g.x,g.y),S.minFilter=Ae,S.magFilter=Ae,t.tScene.value=S,t.uRes.value.set(g.x,g.y),J()),u.setRenderTarget(null),u.copyFramebufferToTexture(S),t.tLight.value=e&&e.texture||o,t.uTime.value=performance.now()/1e3*I.drift;const M=u.autoClear;u.autoClear=!1,u.render(f,c),u.autoClear=M,de++}s.post=Y;function l(){try{const u=a.getDrawingBufferSize(i);S||(S=new nt(u.x,u.y),S.minFilter=Ae,S.magFilter=Ae,t.tScene.value=S,t.uRes.value.set(u.x,u.y),J()),a.compile(f,c)}catch(u){console.warn("[develop] warm-up skipped:",u&&u.message)}}return{DV:I,set:ge,render:Y,warm:l,resize(){J()},get still(){return d},state(){return{g:+ee.toFixed(4),active:$,frames:de,still:d.split("/").pop()||null,veil:+t.uVeil.value.toFixed(3),arrive:+t.uArrive.value.toFixed(3),ev:+t.uEv.value.toFixed(3),sat:+t.uSat.value.toFixed(3),light:+t.uLight.value.toFixed(3),rim:+t.uRim.value.toFixed(3),fit:[+t.uFit.value.x.toFixed(4),+t.uFit.value.y.toFixed(4)],fitO:[+t.uFitO.value.x.toFixed(4),+t.uFitO.value.y.toFixed(4)],gap:t.uGap.value}},dispose(){s.post===Y&&(s.post=null),S?.dispose(),A?.dispose(),o.dispose(),r.dispose()}}}const dt=(s,e,a)=>{const i=Math.max(0,Math.min(1,(a-s)/(e-s)));return i*i*(3-2*i)},Aa=`
.dz-exposed-info{position:fixed;inset:0;z-index:6;pointer-events:none;
  color:#c7b89f;font:400 clamp(12px,.84vw,16px)/1.35 "Archivo",sans-serif;
  letter-spacing:.025em;opacity:0;visibility:hidden}
.dz-exposed-info p{position:absolute;bottom:13.2%;margin:0}
.dz-exposed-info .dz-ex-left{left:8.4%}
.dz-exposed-info .dz-ex-right{right:7.5%;text-align:right}
.dz-exposed-info span{display:block}
.dz-exposed-info i{position:absolute;bottom:10.9%;height:1px;width:24%;
  background:rgba(199,184,159,.28)}
.dz-exposed-info i.dz-ex-left{left:8.4%}
.dz-exposed-info i.dz-ex-right{right:7.5%}
@media(max-width:699px){
  .dz-exposed-info{font-size:11px}
  .dz-exposed-info p{bottom:7.2%}
  .dz-exposed-info .dz-ex-left,.dz-exposed-info i.dz-ex-left{left:64px}
  .dz-exposed-info .dz-ex-right,.dz-exposed-info i.dz-ex-right{right:22px}
  .dz-exposed-info i{bottom:5%;width:24%}
}
/*  mobile0923 m-intro: on a phone whose rail is a bar across the top the left edge is free -- the two corners sit on the
 *  page's 20 px margins, at 12 px.  html.dzmi-* is set by mobile_intro.js (never on a desktop, never with
 *  ?dzm=0 / ?dzmintro=0).                                                                              */
html.dzmi-pp.dzmi-bar .dz-exposed-info{font-size:12px}
html.dzmi-pp.dzmi-bar .dz-exposed-info .dz-ex-left,html.dzmi-pp.dzmi-bar .dz-exposed-info i.dz-ex-left{left:20px}
html.dzmi-pp.dzmi-bar .dz-exposed-info .dz-ex-right,html.dzmi-pp.dzmi-bar .dz-exposed-info i.dz-ex-right{right:20px}
`,Ea=`
html.dzresp .dz-exposed-info{font-size:clamp(12px,.84vw,calc(16 * var(--kpx, 1px)))}
@media(max-width:699px){html.dzresp .dz-exposed-info{font-size:11px}}
html.dzresp.dzmi-pp.dzmi-bar .dz-exposed-info{font-size:12px}
`;function Ra(s){if(new URLSearchParams(location.search).get("dzexb")==="0")return{set(){},dispose(){}};const e=document.createElement("style");e.textContent=Aa+(oa?Ea:""),document.head.appendChild(e);const a=document.createElement("div");a.className="dz-exposed-info",a.setAttribute("aria-hidden","true"),a.innerHTML='<p class="dz-ex-left"><span>KINORIA</span><span>35 MM</span></p><p class="dz-ex-right"><span>FULLY</span><span>MECHANICAL</span></p><i class="dz-ex-left"></i><i class="dz-ex-right"></i>',document.body.appendChild(a);let i="";return{set(o){const r=(s.fallT>=.98&&s.handT>=.98?1:0)*dt(.05,.17,o)*(1-dt(.58,.72,o)),f=r.toFixed(4);f!==i&&(i=f,a.style.opacity=f,a.style.visibility=r>.001?"visible":"hidden",a.setAttribute("aria-hidden",r>.01?"false":"true"))},dispose(){a.remove(),e.remove()}}}const Ie=new URLSearchParams(location.search),h=(s,e)=>Ie.has(s)?Number(Ie.get(s)):e,ue=s=>s<0?0:s>1?1:s,me=s=>s*s*(3-2*s),Ee=(s,e,a)=>s+(e-s)*a,O={oX:h("exox",2029.5/4096),oY:h("exoy",292.5/591),texAspect:h("extexa",4096/591),arc:h("exarc",.62),amp:h("examp",4.2),wash0:h("exwash0",.92),wash:h("exwash",0),cx:h("excx",.4931),cy:h("excy",.4121),gather0:h("exgat0",.44),gather1:h("exgat1",.62),hold:h("exhold",.55),ptR:h("exptr",.34),slit0:h("exslit0",.56),slit1:h("exslit1",.76),tall:h("extall",1.34),pinch0:h("expin0",.74),pinch1:h("expin1",.88),thin:h("exthin",.76),open:h("exopen",1.75),streak:h("exstreak",.3),field0:h("exfield0",.92),field:h("exfield",0),glow:h("exglow",.42),grip:h("exgrip",0),ease:h("exease",4),len:h("exlen",2.4),click:h("exclick",.34)},ka=`
/*  The stage is the whole viewport, because --unit is (100cqw - 6.25cqw)/1800
 *  and the kit's numbers only read as design pixels if that container is the
 *  window.  It paints nothing of its own: no .glow-bg, and the black the kit
 *  gives .glow is taken back out, because what is behind here is the scene.  */
.gx{position:fixed;inset:0;z-index:7;pointer-events:none;
  background:transparent;
  /*  the sum of the five levels, added to the canvas rather than drawn over
   *  it.  isolation on .glow already keeps the levels summing among
   *  themselves; this is the second half of that -- the group's result
   *  blending outward.  Without it the stage composites source-over and a
   *  faint bloom DARKENS the scene instead of lighting it.                  */
  mix-blend-mode:plus-lighter}

/*  The kit's sharp copy is off: the sharp EXPOSED is the shader's hold-back,
 *  and a second one here would sit in FRONT of the camera.  "display", never
 *  "visibility" -- and as a class, never inline, because glow.js clones this
 *  element and an inline style would be cloned with it.                     */
.gx .glow-core{display:none}

/*  The wordmark's box, in viewport pixels, written by measure() from the same
 *  numbers the shader uses.  .glow-bloom is injected as a sibling of the core
 *  INSIDE this box, so --pulse-cx/cy are percentages of the wordmark itself
 *  and the O can be named directly.                                        */
.gx-box{position:absolute}

/*  The light covering the screen.  Cream rather than white: it is the same
 *  light the letters are made of, so the page does not change colour on the
 *  way out.                                                                */
/*  2026-08-29: #ffedd7 -> #e0d1bd, 0.88 of it with the hue held, the same
 *  step the bench's arrival took on the same day and for the same reason.
 *
 *  Note what this can and cannot do.  The blend is plus-lighter, so this is
 *  ADDED to the bloom underneath rather than laid over it -- which means the
 *  middle of the frame clips to 255,255,255 whatever colour is written here,
 *  and only the parts the bloom does not reach come down.  Measured at
 *  expT 1: centre 255,255,255 either way, corners 228,217,197 instead of
 *  the old 236,225,205.  Bringing the CENTRE down is ?examp= (4.2) and
 *  ?exglow= (0.42), and that is the beat's look, not its brightness, so it
 *  is not moved without being asked.                                     */
.gx-wash{position:absolute;inset:0;background:#e0d1bd;opacity:0;
  mix-blend-mode:plus-lighter;pointer-events:none}

/*  ── THE POINT, AND IT IS NOT DRAWN HERE ────────────────────────────────
 *
 *  It was three divs with radial gradients on them, and that was the wrong
 *  thing twice.  A gradient squashed on X squashes its own falloff, so the
 *  "narrowing" had an edge and read as a rule rather than a light; and the
 *  brightness could never exceed what one layer could paint, so the point
 *  sat at a 99th percentile of 214 while the camera in front of it was the
 *  brightest thing on the page.
 *
 *  src/burst.js draws it instead: the reference's own light, ported out of
 *  the otsuka-air rebuild and recoloured.  An emissive capsule through an
 *  UnrealBloom, which is what makes a vertical ellipse that narrows because
 *  the body is TURNING, and thirty additive points at 300px.  It owns its
 *  own canvas because none of that is a thing CSS has.
 *
 *  plus-lighter, so black adds nothing and this layer is only ever light.
 *  z-index 9: over the field at 8, under the cream tear at 10.       */
/*  ── THE LIGHT HAS TO TAKE THE FRAME, NOT SIT ON IT ────────────────────
 *
 *  notes/03-measurements.md 8 puts the rebuild and this beat on one clock.
 *  At the SAME frame brightness, the two are not the same picture at all:
 *
 *      clone   mean 151    detail 0.84    edge 8.1
 *      ours    mean 158    detail 3.67    edge 25.7
 *
 *  -- 4.4x the high-frequency energy for the same amount of light.  Over
 *  there the burst DISSOLVES what was on screen.  Here it lays light over a
 *  camera and a hand that keep every edge they had, and that is the whole
 *  of "그냥 색 집어넣은 것 같다": a colour on a photograph rather than a
 *  light the photograph is inside of.  The frame before the burst fires,
 *  the rebuild is 62.6% below luma 24 -- there is nothing left over there
 *  to be sharp.  Ours is 49%, and the other half is a lit camera.
 *
 *  So the scene goes.  Black under the wordmark and over everything the
 *  scene is drawn into, rising on the SAME number the points rise on, so
 *  what is taken away is replaced in the same frames instead of leaving a
 *  hole.  z-index 7 and inserted before .gx, so it covers the field
 *  canvas (1), the print (2) and the details (6) and is itself under the
 *  wordmark (7), the flare (8), the light (9) and the tear (10).
 *
 *  The wordmark is deliberately NOT behind it.  EXPOSED is the thing the
 *  beat is anchored to and the last thing that should still be readable
 *  when the light takes over; the veil is for what is behind it.       */
.gx-veil{position:fixed;inset:0;z-index:7;background:#000;opacity:0;
  pointer-events:none;display:none}

/*  ── AND WHAT THE LIGHT RESOLVES INTO IS THE NEXT SCENE ─────────────────
 *
 *  The cream tear was a sheet of cream over nothing, cut to a torn shape and
 *  taken away.  PRACTICE/FILM/src/bench/arrive.js argues against exactly
 *  that, in its own opening paragraph, about its own side of this seam:
 *
 *      "A cross-fade would put the bench UNDER a sheet of cream and take the
 *       sheet away, and every part of the picture would arrive at the same
 *       instant and at the same rate.  That is not what a photograph does.
 *       An over-exposed frame recovers from the top down."
 *
 *  Over there the burst is not a layer that is removed to show the KV room --
 *  the burst IS the KV room, over-exposed, and the room appears because the
 *  exposure comes down.  That is why its light takes the colour and the shape
 *  of what is arriving: there is nothing else for it to be made of.
 *
 *  So this is the bench's own plate, in this page, under the light.  It is
 *  driven by arrive.js's three moves and arrive.js's constants -- brightness,
 *  then saturation, then the bleed -- and the value it lands on is arrive's
 *  own t = 0, so the frame this beat ends on is the frame that file starts
 *  from.  The two ends are one gesture that happens to have a navigation in
 *  the middle of it.
 *
 *  z-index 7, after the veil and before .gx: over the black, under the
 *  wordmark, the flare, the light and the field.                        */
.gx-plate{position:fixed;inset:0;z-index:7;opacity:0;pointer-events:none;
  display:none;width:100%;height:100%}
.gx-gl{position:fixed;inset:0;z-index:9;opacity:0;pointer-events:none;
  display:none;width:100%;height:100%;mix-blend-mode:plus-lighter}
/*  the cream tear.  z-index 10: over the light at 9, under the rail at 60.
 *  width/height 100% is not decoration -- the element is a 960x540 canvas
 *  and without them it draws at its own size in the top-left corner, which
 *  is exactly what happened for one pass here (a hard edge at x=960,y=540
 *  in a 1920x1080 frame, 14 counts of step).                          */
.gx-burst{position:fixed;inset:0;z-index:10;opacity:0;pointer-events:none;
  display:none;width:100%;height:100%}
.gx-field{position:fixed;inset:0;z-index:8;opacity:0;pointer-events:none;
  display:none;
  background: radial-gradient(ellipse 26vw 15vw at 49.31% 41.21%,
    rgba(224,209,189,1.0000) 100.00%,
    rgba(224,209,189,0.9411) 103.89%,
    rgba(224,209,189,0.8678) 107.78%,
    rgba(224,209,189,0.7902) 111.67%,
    rgba(224,209,189,0.7112) 115.56%,
    rgba(224,209,189,0.6324) 119.44%,
    rgba(224,209,189,0.5551) 123.33%,
    rgba(224,209,189,0.4802) 127.22%,
    rgba(224,209,189,0.4083) 131.11%,
    rgba(224,209,189,0.3402) 135.00%,
    rgba(224,209,189,0.2766) 138.89%,
    rgba(224,209,189,0.2179) 142.78%,
    rgba(224,209,189,0.1648) 146.67%,
    rgba(224,209,189,0.1179) 150.56%,
    rgba(224,209,189,0.0778) 154.44%,
    rgba(224,209,189,0.0451) 158.33%,
    rgba(224,209,189,0.0207) 162.22%,
    rgba(224,209,189,0.0054) 166.11%,
    rgba(224,209,189,0.0000) 170.00%), rgb(224,216,197)}

/*  ── THE LIGHT HAS NO EDGES ON A TALL SCREEN (2026-09-25, the owner's S23: "there is a boundary in the light, top and
 *  bottom -- do you see it?") ─────────────────────────────────────────────────────────────────────────────────────────
 *  Two straight lines across the lit EXPOSED, both the kit's own shapes meeting a screen taller than it was drawn for:
 *    BOTTOM.  The ambient lift is a box 60cqmax past the wordmark (glow.css), so on a 360x643 phone its foot was at 590 px
 *      -- a step of -3.5 / 255 the width of the screen.  Fixed to the stage (the window), it lifts the whole screen
 *      evenly, which is what it already did on a desktop, where that box ran past the window anyway.  .gx-amb.
 *    TOP.  Chrome stops a blur at a fixed reach from what it is handed to blur -- the letters' box -- and the widest
 *      level (sigma 30 px on a phone; its cut ~430 px up and off the screen on a desktop) is TWO equal copies (split: 2,
 *      an opacity cannot pass 1).  At the cut, 85 px over the letters, each held ~0.6-0.9 of a level and both rounded up
 *      on the same row: +1.9 / 255 across the whole width (the owner's S23).  Two changes, measured there with the glow
 *      alone over black:
 *        the reach -- an alpha-0.001 sheet 2 sigma past the box inside each copy (.gx-reach; it rounds to nothing
 *          through the tint and the blur), so the cut moves up under the site's bar and the tail simply ends in 8 bits;
 *        the copies at 0.85 and 1.15 sigma instead of two at 1 (the same weight each; the sum's spread differs by 2 %),
 *          so their one-level contours fall on different rows instead of doubling on one.
 *      Worst row step over the letters 1.92 -> 0.98, spread over 26 px.  Not taken: masking the tail (Chrome will not
 *      let a mask reach past the element's own box -- the light came out a rectangle), weighting the copies 0.58 /
 *      0.42 (both still rounded up together at the held state), one copy (dimmer at the brightest, 1.13).
 *  ?dzexamb=0 / ?dzexsplit=0 / ?dzexreach=0 = as before.                                                            */
.gx.gx-amb .glow-ambient{position:fixed;inset:0}
.gx .gx-reach{position:absolute;inset:calc(-2 * var(--b));background:rgba(0,0,0,.001);pointer-events:none}

/*  (dzexbake, 2026-09-29, the Mac audit P3) WebKit: each level is a canvas blurred once (EXBAKE, below), so the level
 *  keeps the kit's opacity and plus-lighter and loses its filter, its mask (laid in the canvas) and its copy of the art. */
.gx .gx-bk{position:absolute;display:none;pointer-events:none}
.gx.gx-baked .gx-bk{display:block}
.gx.gx-baked.glow .glow-lv{filter:none;will-change:opacity}
.gx.gx-baked.glow .glow-lv>.glow-mask{-webkit-mask-image:none;mask-image:none}
.gx.gx-baked.glow .glow-lv .glow-art{display:none}
.gx.gx-baked .gx-reach{display:none}
`,Pa=(()=>{const s=Ie.get("dzexbake");if(s==="0")return!1;if(s==="force"||s==="1")return!0;const e=navigator.userAgent||"";return/AppleWebKit/.test(e)&&!/(Chrome|Chromium|Edg)\//.test(e)})(),za="/assets/textures/kinoria_wordmark_exposed.png";function Ba(s){const a=Math.sqrt(12*s*s/3+1);let i=Math.floor(a);i%2===0&&i--;const o=Math.round((12*s*s-3*i*i-12*i-9)/(-4*i-4));return[0,1,2].map(t=>((t<o?i:i+2)-1)/2)}function ft(s,e,a,i,o,t){const r=t?a:i,f=t?i:a,c=t?1:a,A=t?a:1,E=1/(2*o+1);for(let P=0;P<f;P++){const d=P*A;let U=0;for(let m=0;m<=o&&m<r;m++)U+=s[d+m*c];for(let m=0;m<r;m++)e[d+m*c]=U*E,m+o+1<r&&(U+=s[d+(m+o+1)*c]),m-o>=0&&(U-=s[d+(m-o)*c])}}function Na(s,e,a){const i=(s.opts.tint||[1,.8972,.7715]).map(l=>Math.round(l*255));let o=1;try{const l=s.levelEls[0].querySelector("svg").viewBox.baseVal;l&&l.width>0&&(o=l.height/l.width)}catch{}const t=new Image;t.decoding="async";let r=!1,f=0,c=!1,A=-1,E=0,P=null;const d=1/8,U=document.createElement("canvas"),m=U.getContext("2d"),W=s.levelEls.map(l=>{const u=/calc\(\s*([\d.]+)\s*\*/.exec(l.style.getPropertyValue("--b")),g=document.createElement("canvas");return g.className="gx-bk",(l.querySelector(".glow-mask")||l).appendChild(g),{el:l,sig:u?+u[1]:0,cv:g,cx:g.getContext("2d"),b:null}});function S(l,u,g,M){const p=Math.max(.01,l.sig*M),y=Math.ceil(4*p),_=Math.min(1,Math.max(1/4,4/p)),Q=Math.max(1,Math.ceil((u+2*y)*_)),Z=Math.max(1,Math.ceil((g+2*y)*_)),j=document.createElement("canvas");j.width=Q,j.height=Z;const x=j.getContext("2d",{willReadFrequently:!0});x.imageSmoothingEnabled=!0,x.imageSmoothingQuality="high",x.save(),x.beginPath(),x.rect(y*_,y*_,u*_,g*_),x.clip(),x.drawImage(t,y*_,y*_,u*_,u*o*_),x.restore();const N=x.getImageData(0,0,Q,Z),C=N.data,b=Q*Z,R=new Float32Array(b),D=new Float32Array(b);for(let H=0;H<b;H++)R[H]=C[H*4+3];for(const H of Ba(p*_))H>0&&(ft(R,D,Q,Z,H,!0),ft(D,R,Q,Z,H,!1));for(let H=0,se=0;H<b;H++,se+=4)C[se]=i[0],C[se+1]=i[1],C[se+2]=i[2],C[se+3]=R[H];const V=document.createElement("canvas");return V.width=Q,V.height=Z,V.getContext("2d").putImageData(N,0,0),{src:V,m:y,s:_,cw:Q,ch:Z}}function J(l,u){P=u,W.forEach((g,M)=>{const p=g.b=l[M];g.cv.width=p.cw,g.cv.height=p.ch;const y=g.cv.style;y.left=`${-p.m}px`,y.top=`${-p.m}px`,y.width=`${(p.cw/p.s).toFixed(2)}px`,y.height=`${(p.ch/p.s).toFixed(2)}px`}),U.width=Math.ceil((u.bw+2*u.M)*d)+2,U.height=Math.ceil((u.bh+2*u.M)*d)+2}function ee(l){const{bw:u,bh:g,unit:M,M:p}=P,y=U.width,_=U.height;m.globalCompositeOperation="source-over",m.clearRect(0,0,y,_);const Q=s.opts.pulseRadius*M*d,Z=Math.max(.001,2*l*Q),j=Math.max(0,2*l-1)*Q,x=Math.min(1,2*l),N=(p+O.oX*u)*d,C=(p+O.oY*g)*d,b=Math.floor(p*d),R=Math.floor(p*d),D=Math.min(y,Math.ceil((p+u)*d)),V=Math.min(_,Math.ceil((p+g)*d)),H=m.createRadialGradient(N,C,0,N,C,Z);H.addColorStop(0,`rgba(0,0,0,${x})`),H.addColorStop(Math.min(1,j/Z),`rgba(0,0,0,${x})`),H.addColorStop(1,"rgba(0,0,0,0)"),m.fillStyle=H,m.fillRect(b,R,D-b,V-R),m.imageSmoothingEnabled=!1,R>0&&m.drawImage(U,b,R,D-b,1,b,0,D-b,R),V<_&&m.drawImage(U,b,V-1,D-b,1,b,V,D-b,_-V),b>0&&m.drawImage(U,b,0,1,_,0,0,b,_),D<y&&m.drawImage(U,D-1,0,1,_,D,0,y-D,_),m.imageSmoothingEnabled=!0}function $(l){const u=l>=1;l>0&&!u&&ee(l);for(const g of W){const M=g.b,p=g.cx;if(!M||(p.globalCompositeOperation="source-over",p.clearRect(0,0,M.cw,M.ch),l<=0)||(p.drawImage(M.src,0,0),u))continue;p.globalCompositeOperation="destination-in",p.imageSmoothingEnabled=!0;const y=(P.M-M.m)*d;p.drawImage(U,y,y,M.cw/M.s*d,M.ch/M.s*d,0,0,M.cw,M.ch),p.globalCompositeOperation="source-over"}}function de(l){E=l,!(!c||Math.abs(l-A)<1e-5)&&(A=l,$(l))}const ge=l=>window.requestIdleCallback?window.requestIdleCallback(l,{timeout:500}):setTimeout(l,16);function Y(){if(!r)return;const l=a();if(!l)return;const u=++f,g=+(l.x1-l.x0).toFixed(1),M=+(l.y1-l.y0).toFixed(1),p=(e.clientWidth||innerWidth)*(1-.0625)/1800,y=[];let _=0;const Q=()=>{if(u===f){try{y.push(S(W[_],g,M,p))}catch(Z){console.warn("[expose] bake failed -- the kit's filters stay",Z);return}if(++_<W.length){ge(Q);return}J(y,{bw:g,bh:M,unit:p,M:Math.max(...y.map(Z=>Z.m))}),c=!0,A=-1,de(E),e.classList.add("gx-baked")}};ge(Q)}return t.addEventListener("load",()=>{(t.decode?t.decode():Promise.resolve()).catch(()=>{}).then(()=>{r=!0,Y()})}),t.addEventListener("error",()=>console.warn("[expose] the wordmark for the baked bloom did not load -- the kit's filters stay")),t.src=za,{mask:de,rebake:Y,get ready(){return c},state(){return{ready:c,levels:W.map(l=>l.b?[+(l.sig*(P?P.unit:0)).toFixed(1),l.b.cw,l.b.ch,+l.b.s.toFixed(3)]:null)}}}}function Ua(s){const e=Ra(s),a=document.createElement("style");a.textContent=ka,document.head.appendChild(a);const i=h("exgl",1)>.5&&!!(s&&s.renderer&&"post"in s),o=document.createElement("div");o.className="gx glow glow-force-tint",o.setAttribute("aria-hidden","true");const t=document.createElement("div");t.className="gx-box";const r="http://www.w3.org/2000/svg",f=document.createElementNS(r,"svg");f.setAttribute("class","glow-art glow-core"),f.setAttribute("viewBox","0 0 100 100"),f.setAttribute("preserveAspectRatio","none");const c=document.createElementNS(r,"image");c.setAttribute("href","/assets/textures/kinoria_wordmark_exposed.png"),c.setAttribute("x","0"),c.setAttribute("y","0"),c.setAttribute("width","100"),c.setAttribute("height","100"),c.setAttribute("preserveAspectRatio","none"),f.appendChild(c),t.appendChild(f),o.appendChild(t);const A=document.createElement("div");A.className="gx-wash",o.appendChild(A);const E=document.createElement("div");E.className="gx-veil",document.body.appendChild(E);const P=h("explatew",1280),d=document.createElement("canvas");d.className="gx-plate";const U=d.getContext("2d"),m=new Image;m.decoding="async";let W=!1,S=!1;function J(){if(!m.naturalWidth)return;const n=innerWidth/Math.max(1,innerHeight);d.width=P,d.height=Math.max(1,Math.round(P/n));const v=m.naturalWidth/m.naturalHeight;let w=m.naturalWidth,L=m.naturalHeight;v>n?w=L*n:L=w/n,U.drawImage(m,(m.naturalWidth-w)/2,(m.naturalHeight-L)/2,w,L,0,0,d.width,d.height)}m.addEventListener("load",()=>{W=!0,J()}),m.addEventListener("error",()=>{W=!1,S=!0,console.warn("[expose] the bench plate did not load — falling back to the cream tear so the middle of the beat is not a hole.  ?explate= to point it somewhere else.")}),i||(m.src=Ie.get("explate")||(Xe?"/bench/assets/plate/bench_front_1882.webp":"/bench/assets/plate/bench_wall_3344.webp")),document.body.appendChild(d),document.body.appendChild(o);const ee=Sa(i?{renderer:s.renderer}:{}),$=i?Fa(s,ee):null,de=h("exglowout0",.84),ge=h("exglowout1",.93);$&&setTimeout(()=>{try{ee.warm?.(),$.warm?.()}catch(n){console.warn("[expose] warm-up",n&&n.message)}},300);const Y=document.createElement("div");Y.className="gx-field",document.body.appendChild(Y);const l=document.createElement("canvas");l.className="gx-burst",l.width=960,l.height=540,document.body.appendChild(l);const u=l.getContext("2d"),g=480,M=270,p=!("filter"in CanvasRenderingContext2D.prototype)&&Ie.get("dzexblur")!=="0";let y=null,_=null;function Q(n,v,w){const L=v*w;(!y||y.length!==L)&&(y=new Float32Array(L),_=new Float32Array(L));const z=y,F=_;for(let T=3,q=0;q<L;T+=4,q++)z[q]=n[T];for(const T of[1,1,2]){const q=1/(2*T+1);for(let X=0;X<w;X++){const re=X*v;let G=0;for(let te=0;te<=T;te++)G+=z[re+te];for(let te=0;te<v;te++)F[re+te]=G*q,te+T+1<v&&(G+=z[re+te+T+1]),te-T>=0&&(G-=z[re+te-T])}for(let X=0;X<v;X++){let re=0;for(let G=0;G<=T;G++)re+=F[G*v+X];for(let G=0;G<w;G++)z[G*v+X]=re*q,G+T+1<w&&(re+=F[(G+T+1)*v+X]),G-T>=0&&(re-=F[(G-T)*v+X])}}for(let T=3,q=0;q<L;T+=4,q++)n[T]=z[q]}const Z=document.createElement("canvas");Z.width=g,Z.height=M;const j=Z.getContext("2d");let x=null,N=null;const C=document.createElement("canvas");C.width=960,C.height=540;{const n=C.getContext("2d",{willReadFrequently:!0});n.fillStyle="#000",n.fillRect(0,0,960,540);let v=20260830;const w=()=>(v=v*1664525+1013904223>>>0)/4294967296;n.globalCompositeOperation="lighter";for(let L=0;L<80;L++){const z=w()*960,F=w()*540,T=36+w()*138,q=n.createRadialGradient(z,F,0,z,F,T);q.addColorStop(0,"rgba(255,255,255,0.10)"),q.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=q,n.beginPath(),n.arc(z,F,T,0,6.2832),n.fill()}n.globalCompositeOperation="multiply";{const L=O.cx*960,z=O.cy*540,F=n.createRadialGradient(L,z,18,L,z,630);F.addColorStop(0,"#ffffff"),F.addColorStop(.55,"#9a9a9a"),F.addColorStop(1,"#1e1e1e"),n.fillStyle=F,n.fillRect(0,0,960,540)}n.globalCompositeOperation="source-over"}if(!/[?&]dzcloudearly=0(&|$)/.test(location.search)){const n=()=>{if(!x)try{const v=document.createElement("canvas");v.width=g,v.height=M;const w=v.getContext("2d",{willReadFrequently:!0});w.drawImage(C,0,0,g,M);const L=w.getImageData(0,0,g,M).data,z=new Float32Array(g*M);for(let F=0,T=0;F<L.length;F+=4,T++)z[T]=L[F]/255;x=z}catch{}};(window.requestIdleCallback||(v=>setTimeout(v,300)))(n,{timeout:4e3})}const b=new ha(o,{pulseRadius:1});if(h("dzexamb",1)>.5&&o.classList.add("gx-amb"),h("dzexsplit",1)>.5&&b.levelEls&&b.levelEls.length>=2)for(const[n,v]of[[b.levelEls[b.levelEls.length-2],.85],[b.levelEls[b.levelEls.length-1],1.15]]){const w=/calc\(\s*([\d.]+)\s*\*/.exec(n.style.getPropertyValue("--b"));w&&n.style.setProperty("--b",`calc(${(+w[1]*v).toFixed(2)} * var(--unit))`)}if(h("dzexreach",1)>.5&&b.levelEls)for(const n of b.levelEls.slice(-2)){const v=document.createElement("div");v.className="gx-reach",n.appendChild(v)}let R=-1,D=null;const V=Pa&&b.levelEls&&b.levelEls.length?Na(b,o,()=>D):null;function H(){const n=innerWidth,v=innerHeight,w=s?.flow?.FLOW?.mark;if(!w)return null;const L=w.w/2,z=w.w*(n/v)/(w.aspect||O.texAspect)/2,F={x0:(w.x-L)*n,x1:(w.x+L)*n,y0:(1-w.y-z)*v,y1:(1-w.y+z)*v};return t.style.left=`${F.x0.toFixed(1)}px`,t.style.top=`${F.y0.toFixed(1)}px`,t.style.width=`${(F.x1-F.x0).toFixed(1)}px`,t.style.height=`${(F.y1-F.y0).toFixed(1)}px`,o.style.setProperty("--pulse-cx",`${(O.oX*100).toFixed(4)}%`),o.style.setProperty("--pulse-cy",`${(O.oY*100).toFixed(4)}%`),b.opts.pulseRadius=w.w*1920,D=F,V?.rebake(),F}H();let se=null;function oe(n){if(n=ue(n),n>0&&document.documentElement.dataset.benchRoom==="1")return R=n,se||{g:n,pulse:0,amount:1,wash:0,field:0};if(e.set(n),R=n,n<=0)return o.style.display!=="none"&&(o.style.display="none"),ee.set(0),$?.set(0),Y.style.display!=="none"&&(Y.style.display="none"),st(0),s?.flow?.setMarkGlow?.(0,0,O.oX,O.oY),s?.press?.(0),{g:0,pulse:0,amount:1,wash:0,field:0};o.style.display==="none"&&(o.style.display="");let v,w;if(n<=O.arc)b.progress=n/O.arc,v=b.pulse,w=Ee(1,2,me(ue(n/O.arc)));else{const T=me(ue((n-O.arc)/(1-O.arc)));v=1,w=Ee(2,O.amp,T)}const L=me(ue((n-O.gather0)/Math.max(1e-4,O.gather1-O.gather0)));w=Ee(w,O.hold,L),b.setState(v,w),V?.mask(v),O.grip>0&&s?.press?.(ue(n/O.grip)),s?.flow?.setMarkGlow?.(O.glow*w*ue(v*1.4),v,O.oX,O.oY);const z=me(ue((n-O.field0)/Math.max(1e-4,1-O.field0)))*O.field;if($)return ee.set(n),$.set(n),o.style.opacity=(1-me(ue((n-de)/Math.max(1e-4,ge-de)))).toFixed(4),se={g:n,pulse:+v.toFixed(4),amount:+w.toFixed(4),wash:0,field:0,dev:$.state()};Y.style.display=z>5e-4?"block":"none",Y.style.opacity=z.toFixed(4),st(n),ee.set(n),ee.dead&&!S&&(S=!0,console.warn("[expose] no context for the burst — the cream tear carries the beat")),Dt(n,z);const F=me(ue((n-O.wash0)/Math.max(1e-4,1-O.wash0)))*O.wash*(1-z);return A.style.opacity=F.toFixed(4),se={g:n,pulse:+v.toFixed(4),amount:+w.toFixed(4),wash:+F.toFixed(4),field:+z.toFixed(4)}}const he=h("exfringe",.022),Me=h("exfringesoft",.038),Te=h("exfringer",233),fe=h("exfringeg",183),ce=h("exfringeb",124),ae=h("exsoftlvl",.09),ve=h("exveil0",.58),Ce=h("exveil1",.72),xe=h("exveil",.72),pe=h("exveilout0",.78),ne=h("exveilout1",.9),le=h("exblurout0",.93),Be=h("exblurout1",.99),Ne=h("exblur",14),Je=h("explate0",.78),Mt=h("explate1",.99),Tt=h("explateev",2.4),Ct=h("explateev1",1),_t=h("explatesat",.16),Ft=h("explatesat1",1),At=h("explatebl",3.2),Et=h("explatebl1",0),Qe=h("explatein0",.75),Rt=h("explatein1",.84),kt=h("explatek",.38),et=h("exburst0",.68),Pt=h("exburst1",.995);let tt=null;const zt=()=>tt||(tt=[document.getElementById("flowstage"),document.getElementById("herostage"),document.querySelector(".dx")].filter(Boolean));let at="";function st(n){const v=me(ue((n-ve)/Math.max(1e-4,Ce-ve))),w=me(ue((n-pe)/Math.max(1e-4,ne-pe))),L=me(ue((n-le)/Math.max(1e-4,Be-le))),z=v*(1-w),F=v*(1-L),T=z>.0015;E.style.display!==(T?"block":"none")&&(E.style.display=T?"block":"none"),T&&(E.style.opacity=(z*xe).toFixed(4)),Bt(n);const q=F*Ne,X=q>.05?`blur(${q.toFixed(2)}px)`:"none";if(X!==at){at=X;for(const re of zt())re.style.filter=X}}let ot="";function Bt(n){const v=W&&n>Qe;if(d.style.display!==(v?"block":"none")&&(d.style.display=v?"block":"none"),!v)return;d.style.opacity=me(ue((n-Qe)/Math.max(1e-4,Rt-Qe))).toFixed(4);const w=Math.pow(ue((n-Je)/Math.max(1e-4,Mt-Je)),kt),L=Ee(Tt,Ct,w),z=Ee(_t,Ft,w),F=Ee(At,Et,w),T=`brightness(${L.toFixed(3)}) saturate(${z.toFixed(3)})`+(F>.004?` blur(${F.toFixed(3)}vw)`:"");T!==ot&&(ot=T,d.style.filter=T)}let Nt=new URLSearchParams(location.search).get("burst")==="1";function Dt(n,v){const w=ue((n-et)/Math.max(1e-4,Pt-et));if(!(Nt||S)||w<=.001||v>=.995){l.style.display!=="none"&&(l.style.display="none");return}if(l.style.display="block",!x){const q=document.createElement("canvas");q.width=g,q.height=M;const X=q.getContext("2d");X.drawImage(C,0,0,g,M);const re=X.getImageData(0,0,g,M).data;x=new Float32Array(g*M);for(let G=0,te=0;G<re.length;G+=4,te++)x[te]=re[G]/255}const L=.36-w*.4,z=ae,F=L-he;N||(N=j.createImageData(g,M));const T=N.data;for(let q=0,X=0;q<x.length;q++,X+=4){const re=x[q];let G=(re-L)/z+.5;G=G<=0?0:G>=1?1:G;let te=(re-F)/Me+.5;te=te<=0?0:te>=1?1:te,T[X]=Te+(224-Te)*G|0,T[X+1]=fe+(209-fe)*G|0,T[X+2]=ce+(189-ce)*G|0,T[X+3]=te*255|0}p&&Q(T,g,M),j.putImageData(N,0,0),u.setTransform(1,0,0,1,0,0),u.globalCompositeOperation="source-over",u.clearRect(0,0,960,540),p||(u.filter="blur(4px)"),u.drawImage(Z,0,0,960,540),p||(u.filter="none"),l.style.opacity=ue(w*1.35).toFixed(4)}oe(0);const it=()=>{H(),ee.resize(),$?.resize(),J(),R>=0&&oe(R)};return addEventListener("resize",it),{EX:O,fx:b,set:oe,measure:H,light:ee,get dev(){return $},get baked(){return V},get gl(){return i},get g(){return R},get box(){return D&&[Math.round(D.x0),Math.round(D.y0),Math.round(D.x1),Math.round(D.y1)]},state(){return{g:+R.toFixed(4),box:this.box,pulse:+b.pulse.toFixed(4),wash:+Number(A.style.opacity||0).toFixed(4),levels:[...o.querySelectorAll(".glow-lv")].map(v=>v.style.display==="none"?0:+Number(getComputedStyle(v).opacity).toFixed(4)),markGlow:+(s?.flow?.uniforms?.uMarkGlow?.value??0).toFixed(4),markPulse:+(s?.flow?.uniforms?.uMarkPulse?.value??0).toFixed(4),pulseRadius:b.opts.pulseRadius,gl:i,dev:$?$.state():null,light:ee.state(),bake:V?V.ready:null}},dispose(){e.dispose(),removeEventListener("resize",it),$?.dispose(),ee.dispose(),ee.canvas.remove(),b.destroy(),o.remove(),a.remove()}}}export{O as EX,Ua as makeExpose};
