import{i as e}from"./rolldown-runtime-aKtaBQYM.js";import{t}from"./react-Dvkprh6u.js";import{$a as n,Dr as r,In as i,Jt as a,Lt as o,Qa as s,Qi as c,Tr as l,U as u,Ua as d,Zi as f,Zr as p,bt as m,ir as h,j as g,ja as _,kr as ee,rr as v,so as y}from"./three.core-DVcoLpfz.js";import{b,f as x}from"./events-760a1017.esm-DCPtHAo6.js";import{t as S}from"./compileOffscreen-CAKaybtp.js";import{t as C}from"./prewarmAtRest-Bydh_e_j.js";import{t as te}from"./sharedZeroTexture-C5JcVREk.js";var ne=e(t(),1),w=new r,re=1,T=0,E=0;function D(){E+=1,T=0,O.clear(),k.length=0}var O=new Map,k=[];function ie(e){if(O.has(e.scene)){O.set(e.scene,e);return}O.set(e.scene,e),k.push(e.scene),A()}function ae(e){if(!O.delete(e))return;let t=k.indexOf(e);t!==-1&&k.splice(t,1)}function A(){for(;T<re&&k.length>0;){let e=k.shift(),t=O.get(e);if(!t)continue;O.delete(e),T++;let n=E;S(t.gl,t.scene,t.camera).then(t.onDone).catch(()=>{}).finally(()=>{n===E&&(T--,A())})}}var oe=100;function j({scene:e}){let{gl:t}=b();return(0,ne.useEffect)(()=>{let n=!1,r=0,i=new AbortController,a=new Set,o=()=>{n||ie({scene:e,camera:e.getObjectByProperty(`type`,`PerspectiveCamera`)??w,gl:t,onDone:()=>{n||(x(),i.abort(),i=new AbortController,C(t,e,i.signal).catch(()=>{}))}})},s=()=>{n||(clearTimeout(r),r=setTimeout(o,oe))},c=e=>{u(e.child),s()},l=e=>{d(e.child)},u=e=>{if(!a.has(e)){a.add(e),e.addEventListener(`childadded`,c),e.addEventListener(`childremoved`,l);for(let t of e.children)u(t)}},d=e=>{if(a.has(e)){a.delete(e),e.removeEventListener(`childadded`,c),e.removeEventListener(`childremoved`,l);for(let t of e.children)d(t)}};return u(e),s(),()=>{n=!0,clearTimeout(r),i.abort(),ae(e);for(let e of a)e.removeEventListener(`childadded`,c),e.removeEventListener(`childremoved`,l);a.clear()}},[t,e]),null}function M(e=!1){let t=new y(1,1,{minFilter:i,magFilter:i,format:p,depthBuffer:e,stencilBuffer:!1});return t.texture.generateMipmaps=!1,t}var N=6,P=4,F=new WeakMap;function I(e,t){let n=F.get(e);n||(n=new Map,F.set(e,n));let r=n.get(t);return r||(r=[],n.set(t,r)),r}function L(e){if(e===`main`){let e=M(!0);return e.depthTexture=new m(1,1),e}let t=M(e===`dry`||e===`dryMsaa`||e===`dryDepth`||e===`sceneCapture`);return e===`dryMsaa`&&(t.samples=P),t}function R(e,t,n){let r=Math.max(1,Math.round(t)),i=Math.max(1,Math.round(n));e.setSize(r,i);let a=e.depthTexture;a&&(a.image.width!==r||a.image.height!==i)&&(a.image.width=r,a.image.height=i,a.needsUpdate=!0)}function z(e,t,n,r){let i=I(e,t).pop()??L(t);return R(i,n,r),i}function B(e,t,n){(t===`dry`||t===`dryMsaa`||t===`dryDepth`)&&(n.depthTexture=null);let r=I(e,t);if(r.length>=N){n.dispose();return}r.push(n)}function V(e){let t=F.get(e);if(t){for(let e of t.values())for(let t of e)t.dispose();F.delete(e)}}var H={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},U=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},W=new l(-1,1,1,-1,0,1),G=new class extends g{constructor(){super(),this.setAttribute(`position`,new o([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new o([0,2,0,0,2,0],2))}},K=class{constructor(e){this._mesh=new v(G,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,W)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},q=class extends U{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof c?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=d.clone(e.uniforms),this.material=new c({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new K(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},J=class extends U{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},se=class extends U{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},ce=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new s);this._width=n.width,this._height=n.height,t=new y(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:a}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new q(H),this.copyPass.material.blending=0,this.timer=new _}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}J!==void 0&&(r instanceof J?n=!0:r instanceof se&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new s);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},le=class extends U{constructor(e,t=1){super();let n=H;this.map=e,this.opacity=t,this.needsSwap=!1,this.uniforms=d.clone(n.uniforms),this.material=new c({uniforms:this.uniforms,vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,depthTest:!1,depthWrite:!1,premultipliedAlpha:!0}),this._fsQuad=new K(null)}render(e,t,n){let r=e.autoClear;e.autoClear=!1,this._fsQuad.material=this.material,this.uniforms.opacity.value=this.opacity,this.uniforms.tDiffuse.value=this.map,this.material.transparent=this.opacity<1,e.setRenderTarget(this.renderToScreen?null:n),this.clear&&e.clear(),this._fsQuad.render(e),e.autoClear=r}dispose(){this.material.dispose(),this._fsQuad.dispose()}},ue={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new u(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`},Y=class e extends U{constructor(e,t=1,r,i){super(),this.strength=t,this.radius=r,this.threshold=i,this.resolution=e===void 0?new s(256,256):new s(e.x,e.y),this.clearColor=new u(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);this.renderTargetBright=new y(o,l,{type:a}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new y(o,l,{type:a});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new y(o,l,{type:a});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),o=Math.round(o/2),l=Math.round(l/2)}let f=ue;this.highPassUniforms=d.clone(f.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new c({uniforms:this.highPassUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader}),this.separableBlurMaterials=[];let p=[6,10,14,18,22];o=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(p[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new s(1/o,1/l),o=Math.round(o/2),l=Math.round(l/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let m=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=m,this.bloomTintColors=[new n(1,1,1),new n(1,1,1),new n(1,1,1),new n(1,1,1),new n(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=d.clone(H.uniforms),this.blendMaterial=new c({uniforms:this.copyUniforms,vertexShader:H.vertexShader,fragmentShader:H.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new u,this._oldClearAlpha=1,this._basic=new h,this._fsQuad=new K(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new s(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);return new c({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new s(.5,.5)},direction:{value:new s(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new c({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};Y.BlurDirectionX=new s(1,0),Y.BlurDirectionY=new s(0,1);var X=.5,de=.001,fe=.1,pe=.08,me=8e-4,he=.012,ge=.064,_e=class{#e;#t;#n;constructor(e){this.#e=new ce(e),this.#e.renderToScreen=!1,this.#t=new le(te()),this.#n=new Y(new s(1,1),0,0,0),this.#e.addPass(this.#t),this.#e.addPass(this.#n),this.#e.setSize(1,1)}setSize(e,t){this.#e.setPixelRatio(X),this.#e.setSize(e,t),this.#n.resolution.set(e*X,t*X)}render(e,t,n,r,i){return this.#t.map=t,this.#n.strength=n,this.#n.radius=r,this.#n.threshold=i,e.setRenderTarget(null),this.#e.render(),this.#e.readBuffer.texture}dispose(){this.#n.dispose(),this.#t.material.dispose(),this.#e.dispose()}},Z=new WeakMap;function ve(e){let t=Z.get(e);return t||(t=new _e(e),Z.set(e,t)),t}function ye(e){let t=Z.get(e);t&&(t.dispose(),Z.delete(e))}var Q=new WeakMap;function $(e){let t=Q.get(e);return t||(t=new K(new c({uniforms:{tDiffuse:{value:null},uScale:{value:new s(1,1)},uMaxUv:{value:new s(1,1)}},vertexShader:`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          uniform sampler2D tDiffuse;
          uniform vec2 uScale;
          uniform vec2 uMaxUv;
          varying vec2 vUv;
          void main() {
            gl_FragColor = texture2D(tDiffuse, min(vUv * uScale, uMaxUv));
          }
        `,blending:0,depthTest:!1,depthWrite:!1})),Q.set(e,t)),t}function be(e,t,n){let r=Math.max(1,Math.round(e*n)),i=Math.max(1,Math.round(t*n)),a=r/e,o=i/t;return{scaleX:a,scaleY:o,maxU:a-.5/e,maxV:o-.5/t}}function xe(e,t,n,r){let i=$(e),a=i.material;a.uniforms.tDiffuse.value=t.texture;let{scaleX:o,scaleY:s,maxU:c,maxV:l}=be(t.width,t.height,r);a.uniforms.uScale.value.set(o,s),a.uniforms.uMaxUv.value.set(c,l);let u=e.getRenderTarget(),d=e.autoClear;e.autoClear=!1,e.setRenderTarget(n),i.render(e),e.setRenderTarget(u),e.autoClear=d}function Se(e,t){let n=$(e),r=new f,i=new ee(2,2);r.add(new v(i,n.material)),S(e,r,new l(-1,1,1,-1,0,1)).then(()=>C(e,r,t)).catch(()=>{}).finally(()=>i.dispose())}function Ce(e){let t=Q.get(e);t&&(t.dispose(),Q.delete(e))}export{ve as a,pe as c,ge as d,z as f,D as g,j as h,ye as i,fe as l,B as m,Se as n,he as o,V as p,xe as r,me as s,Ce as t,de as u};
//# sourceMappingURL=renderScaleResolve-BRHcuXvm.js.map