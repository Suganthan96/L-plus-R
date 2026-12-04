import{i as e}from"./rolldown-runtime-aKtaBQYM.js";import{t}from"./react-Dvkprh6u.js";import{t as n}from"./jsx-runtime-DKdBMi_L.js";import{t as r}from"./useBrowserSpecsStore-KSBuyu5W.js";import{t as i}from"./reportError-B3t5jp1V.js";import{a,c as o,i as s,l as c,o as l,s as u}from"./sectionModels-BHISeTtk.js";import{a as d,g as f,i as p,n as m,r as h,s as g,t as _}from"./presets-BdwQB_Rb.js";import{i as v}from"./dpr-CfAtMFij.js";import{t as y}from"./useStickyMountGate-DmTxtK8v.js";import{$a as b,$n as x,Dr as S,Gt as C,Hr as w,In as T,O as ee,Qa as E,Qi as D,Tr as O,U as k,Ua as A,V as j,Yi as M,Zi as N,Zr as te,da as P,ft as ne,ka as F,kr as I,nr as re,qt as L,rr as R}from"./three.core-DVcoLpfz.js";import{T as z,b as B,g as ie,l as V}from"./events-760a1017.esm-DCPtHAo6.js";import{o as ae,t as oe}from"./FluidField-B_RVvKzW.js";import{a as se,i as ce,l as H,n as U,o as W,p as le,r as G,s as ue,t as de,u as fe}from"./cameraAnimations-dhQqw_sV.js";import{a as pe,c as me,d as K,f as q,h as he,l as ge,m as J,o as _e,r as ve,s as ye,u as Y}from"./renderScaleResolve-BRHcuXvm.js";import{t as be}from"./Environment-DaTaqNpr.js";import{n as xe}from"./reducedMotion-CT1n0ezQ.js";import{n as Se,t as X}from"./useCanvasPointer-CKM2sIQX.js";import{c as Ce,d as we,i as Te,l as Ee,t as De,u as Oe}from"./PointcloudObject-BT2UHhlS.js";import{i as ke,n as Ae,r as je,t as Me}from"./SdfRegistry-D9BIIyB3.js";import{t as Ne}from"./sharedZeroTexture-C5JcVREk.js";import{n as Pe,t as Fe}from"./ktx2-loader-7Y-IX7SR.js";import{n as Ie,t as Le}from"./colorAndNoise-DY6zB3P7.js";import"./layers-Cvg6N2JU.js";import{t as Re}from"./SectionFluidVelocityContext-sekuEx_H.js";var Z=e(t(),1),Q=n(),ze=.064;function Be(){let{isMobile:e,isLandscapeMobile:t,isTouchDevice:n}=r.getState();return e===!0||t===!0||n===!0}var Ve=1e-4;function He(e,t,n,r=10){let i=1-Math.exp(-Math.max(0,Math.min(n,ze))*r),a=e+(t-e)*i;return Math.abs(t-a)<=Ve?t:a}var Ue={none:0,linear:1,reinhard:2,cineon:3,aces:4,agx:5,neutral:6},We={none:0,solid:1,linear:2},Ge=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,Ke=`
  uniform sampler2D tMap;
  uniform sampler2D tOverlay;
  uniform sampler2D tDry;
  uniform float uHasMap;
  uniform float uHasOverlay;
  uniform float uHasDry;
  uniform float uDecodeSRGB;
  uniform int uBackgroundMode;
  uniform vec3 uBackgroundColor1;
  uniform vec3 uBackgroundColor2;
  uniform vec3 uBackgroundColor3;
  uniform float uBackgroundAngle;
  uniform float uBackgroundSmooth;
  uniform float uBackgroundAspect;
  uniform int uBackgroundPointCount;
  uniform float uBackgroundBias1;
  uniform float uBackgroundBias2;
  uniform float uBackgroundDarken;
  uniform float uBackgroundLoadFade;
  uniform float uBehindDarken;
  uniform float uBehindSaturation;
  uniform int uToneMapping;
  uniform float uIntroEnabled;
  uniform float uIntroProgress;
  uniform float uIntroGlowIntensity;
  uniform float uIntroBlendRange;
  uniform float uIntroWarpStrength;
  uniform float uIntroNoiseAmount;
  uniform float uIntroNoiseScale;
  uniform vec2 uIntroCenter;
  uniform vec3 uIntroGlowColor;
  uniform vec3 uIntroBgColor;
  uniform vec2 uIntroResolution;
  varying vec2 vUv;

  // three.js tone-mapping functions (also declares the toneMappingExposure uniform).
  ${z.tonemapping_pars_fragment}

  vec3 applyToneMapping(vec3 linearColor) {
    if (uToneMapping == 1) return LinearToneMapping(linearColor);
    if (uToneMapping == 2) return ReinhardToneMapping(linearColor);
    if (uToneMapping == 3) return CineonToneMapping(linearColor);
    if (uToneMapping == 4) return ACESFilmicToneMapping(linearColor);
    if (uToneMapping == 5) return AgXToneMapping(linearColor);
    if (uToneMapping == 6) return NeutralToneMapping(linearColor);
    return linearColor;
  }

  vec3 sRGBToLinear(vec3 c) {
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  }

  vec3 linearToSRGB(vec3 c) {
    c = max(c, vec3(0.0));
    return mix(
      c * 12.92,
      1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055,
      step(0.0031308, c)
    );
  }

  float gradientMix(float position, float bias) {
    float center = clamp(0.5 + bias, 0.0, 1.0);
    float halfSmooth = clamp(uBackgroundSmooth, 0.0, 100.0) / 200.0;
    float start = center - halfSmooth;
    float end = center + halfSmooth;
    if (halfSmooth <= 0.0001) return step(center, position);
    return smoothstep(start, end, position);
  }

  float linearGradientPosition(vec2 uv) {
    float radiansAngle = radians(uBackgroundAngle);
    vec2 direction = vec2(sin(radiansAngle), cos(radiansAngle));
    vec2 aspectUv = (uv - 0.5) * vec2(uBackgroundAspect, 1.0);
    float extent = abs(direction.x) * uBackgroundAspect + abs(direction.y);
    return dot(aspectUv, direction) / extent + 0.5;
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += valueNoise(p) * amp;
      p *= 2.03;
      amp *= 0.5;
    }
    return value;
  }

  float introRadialMask(vec2 uv) {
    if (uIntroEnabled < 0.5 || uIntroProgress >= 1.0) return 1.0;

    float progress = clamp(uIntroProgress, 0.0, 1.0);
    if (progress <= 0.0) return 0.0;
    float aspect = uIntroResolution.x / max(uIntroResolution.y, 1.0);
    vec2 center = clamp(uIntroCenter, vec2(0.0), vec2(1.0));
    vec2 dv = (uv - center) * vec2(aspect, 1.0);
    float radial = length(dv);

    // Same center-out mask shape as the hero handoff radial transition: the
    // authored center lives in screen UV, while X is aspect-corrected so the
    // reveal stays circular in viewport space.
    vec2 farCorner = max(center, 1.0 - center) * vec2(aspect, 1.0);
    float maxRadius = length(farCorner);
    float feather = max(uIntroBlendRange / max(uIntroResolution.y, 1.0), 0.001);
    float noiseAmount = max(uIntroNoiseAmount, 0.0) / max(uIntroResolution.y, 1.0);
    float noise = fbm(dv * max(uIntroNoiseScale, 0.001) + progress * 0.65) * 2.0 - 1.0;
    float noisyRadial = radial + noise * noiseAmount;
    float radialEdge = progress * (maxRadius + feather * 2.0) - feather;
    return 1.0 - smoothstep(
      radialEdge - feather,
      radialEdge + feather,
      noisyRadial
    );
  }

  vec2 introWarpUv(vec2 uv, float mask) {
    if (uIntroEnabled < 0.5 || uIntroProgress >= 1.0) return uv;

    float progress = clamp(uIntroProgress, 0.0, 1.0);
    float aspect = uIntroResolution.x / max(uIntroResolution.y, 1.0);
    vec2 center = clamp(uIntroCenter, vec2(0.0), vec2(1.0));
    vec2 dv = (uv - center) * vec2(aspect, 1.0);
    float radial = length(dv);
    vec2 radialDirection = radial > 0.0001
      ? normalize(vec2(dv.x / max(aspect, 0.001), dv.y))
      : vec2(0.0, 1.0);
    vec2 tangent = vec2(-radialDirection.y, radialDirection.x);

    float seam = 1.0 - abs(mask * 2.0 - 1.0);
    float life = sin(clamp(progress, 0.0, 1.0) * 3.14159265);
    float ripple = sin(radial * 42.0 - progress * 12.0) * seam;
    vec2 radialWarp = radialDirection * uIntroWarpStrength * seam * life * 0.12;
    vec2 tangentWarp = tangent * ripple * uIntroWarpStrength * life * 0.018;
    return uv + radialWarp + tangentWarp;
  }

  vec3 applyRadialIntroReveal(vec3 inputColor, float mask) {
    if (uIntroEnabled < 0.5 || uIntroProgress >= 1.0) return inputColor;

    float edge = 1.0 - abs(mask * 2.0 - 1.0);
    vec3 finalColor = mix(uIntroBgColor, inputColor, mask);
    return mix(
      finalColor,
      uIntroGlowColor,
      edge * max(uIntroGlowIntensity, 0.0) * 0.35
    );
  }

  vec3 backgroundColor(vec2 uv) {
    if (uBackgroundMode == 1) return uBackgroundColor1; // solid uses color 1

    float position = linearGradientPosition(uv);
    if (uBackgroundPointCount < 3) {
      return mix(
        uBackgroundColor1,
        uBackgroundColor3,
        gradientMix(position, uBackgroundBias1)
      );
    }

    if (position < 0.5) {
      return mix(
        uBackgroundColor1,
        uBackgroundColor2,
        gradientMix(position * 2.0, uBackgroundBias1)
      );
    }

    return mix(
      uBackgroundColor2,
      uBackgroundColor3,
      gradientMix((position - 0.5) * 2.0, uBackgroundBias2)
    );
  }

  void main() {
    float introMask = introRadialMask(vUv);
    vec2 introUv = introWarpUv(vUv, introMask);
    vec4 color = uHasMap > 0.5 ? texture2D(tMap, introUv) : vec4(0.0);
    vec4 overlay = uHasOverlay > 0.5 ? texture2D(tOverlay, introUv) : vec4(0.0);
    vec4 dry = uHasDry > 0.5 ? texture2D(tDry, introUv) : vec4(0.0);
    // Composite the whole section in gamma/sRGB space — the LDR look designers
    // chose (the original direct-to-sRGB-canvas playground). The scene texture
    // is already display-referred, so it is used as-is; only the linear
    // gradient is encoded to sit in the same space before blending.
    if (uBackgroundMode > 0) {
      vec3 bg = linearToSRGB(backgroundColor(vUv));
      bg *= 1.0 - clamp(uBackgroundDarken, 0.0, 1.0);
      // Fade the gradient in alongside the section's video light volume:
      // until the volume is mounted the gradient sits at 5% so a
      // freshly-arrived (still-decoding) section never flashes the full
      // gradient on its own. 1 = fully shown.
      bg *= mix(0.05, 1.0, clamp(uBackgroundLoadFade, 0.0, 1.0));
      color.rgb = mix(bg, color.rgb, color.a);
      color.a = 1.0;
    }
    color.rgb += overlay.rgb;
    color.a = max(color.a, overlay.a);
    // "Behind page content" tune-down: desaturate then darken the whole
    // section output so it stops competing with the foreground.
    float luma = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
    color.rgb = mix(vec3(luma), color.rgb, uBehindSaturation);
    color.rgb *= (1.0 - uBehindDarken);
    // Tone map in linear space. The composite above is in gamma/sRGB space, so
    // decode to linear, apply the three.js curve (which applies the
    // toneMappingExposure uniform internally), then re-encode to gamma before
    // the LDR clamp below.
    if (uToneMapping > 0) {
      vec3 lin = sRGBToLinear(color.rgb);
      lin = applyToneMapping(lin);
      color.rgb = linearToSRGB(lin);
    }
    // Composite the dry layer over the tone-mapped, tuned-down main layer. The
    // dry layer is post-exempt, so it lands after tone mapping — but still
    // inside the section image, so host transition + knockout passes shape and
    // clip it.
    color.rgb = dry.rgb + color.rgb * (1.0 - dry.a);
    color.a = dry.a + color.a * (1.0 - dry.a);
    color.rgb = applyRadialIntroReveal(color.rgb, introMask);
    // LDR clamp: a direct 8-bit sRGB write would clamp here; mirror that so
    // additive highlights don't blow past white.
    color.rgb = clamp(color.rgb, 0.0, 1.0);
    // The HalfFloat composer re-encodes linear→sRGB on output, so decode the
    // gamma-domain result back to linear first — the round-trip reproduces
    // this composite pixel-for-pixel. A direct sRGB canvas target (uDecodeSRGB
    // == 0) isn't re-encoded, so it takes the value as-is.
    if (uDecodeSRGB > 0.5) color.rgb = sRGBToLinear(color.rgb);
    gl_FragColor = color;
  }
`,$={enabled:!1,progress:1,glowIntensity:2,feather:48,warpStrength:.35,noiseAmount:18,noiseScale:4,center:{x:.5,y:.58},glowColor:{r:1,g:.4,b:.1,a:1},bgColor:{r:.012,g:.118,b:.114,a:1}};function qe(e,t,n,r,i,a,o){let c=t.current,l=new D({uniforms:{tMap:{value:null},tOverlay:{value:null},tDry:{value:null},uHasMap:{value:0},uHasOverlay:{value:0},uHasDry:{value:0},uDecodeSRGB:{value:0},uBackgroundMode:{value:We[c.mode]},uBackgroundColor1:{value:new k(c.color1)},uBackgroundColor2:{value:new k(c.color2)},uBackgroundColor3:{value:new k(c.color3)},uBackgroundAngle:{value:c.angle},uBackgroundSmooth:{value:c.smooth},uBackgroundAspect:{value:1},uBackgroundPointCount:{value:c.pointCount},uBackgroundBias1:{value:c.bias1},uBackgroundBias2:{value:c.bias2},uBackgroundDarken:{value:c.darken},uBackgroundLoadFade:{value:1},uBehindDarken:{value:0},uBehindSaturation:{value:1},uToneMapping:{value:Ue[c.toneMapping]},toneMappingExposure:{value:c.toneMappingExposure},uIntroEnabled:{value:+!!$.enabled},uIntroProgress:{value:$.progress},uIntroGlowIntensity:{value:$.glowIntensity},uIntroBlendRange:{value:$.feather},uIntroWarpStrength:{value:$.warpStrength},uIntroNoiseAmount:{value:$.noiseAmount},uIntroNoiseScale:{value:$.noiseScale},uIntroCenter:{value:new E($.center.x,$.center.y)},uIntroGlowColor:{value:new k($.glowColor.r,$.glowColor.g,$.glowColor.b)},uIntroBgColor:{value:new k($.bgColor.r,$.bgColor.g,$.bgColor.b)},uIntroResolution:{value:new E(1,1)}},depthTest:!1,depthWrite:!1,vertexShader:Ge,fragmentShader:Ke}),u=new I(2,2),d=new R(u,l),f=c.color1,p=c.color2,m=c.color3,h=new E(1,1);return d.frustumCulled=!1,d.onBeforeRender=c=>{let u=e.current,d=n?.current??null,g=r?.current??null,_=t.current;l.uniforms.tMap.value=u,l.uniforms.tOverlay.value=d,l.uniforms.tDry.value=g,l.uniforms.uHasMap.value=+!!u,l.uniforms.uHasOverlay.value=+!!d,l.uniforms.uHasDry.value=+!!g,l.uniforms.uBackgroundMode.value=We[_.mode],_.color1!==f&&(l.uniforms.uBackgroundColor1.value.set(_.color1),f=_.color1),_.color2!==p&&(l.uniforms.uBackgroundColor2.value.set(_.color2),p=_.color2),_.color3!==m&&(l.uniforms.uBackgroundColor3.value.set(_.color3),m=_.color3),l.uniforms.uBackgroundAngle.value=_.angle,l.uniforms.uBackgroundSmooth.value=_.smooth,l.uniforms.uToneMapping.value=Ue[_.toneMapping],l.uniforms.toneMappingExposure.value=_.toneMappingExposure,c.getSize(h),l.uniforms.uBackgroundAspect.value=h.x/h.y,l.uniforms.uIntroResolution.value.copy(h);let v=a?.current??$;l.uniforms.uIntroEnabled.value=+!!v.enabled,l.uniforms.uIntroProgress.value=v.progress,l.uniforms.uIntroGlowIntensity.value=v.glowIntensity,l.uniforms.uIntroBlendRange.value=v.feather??$.feather,l.uniforms.uIntroWarpStrength.value=v.warpStrength??$.warpStrength,l.uniforms.uIntroNoiseAmount.value=v.noiseAmount??$.noiseAmount,l.uniforms.uIntroNoiseScale.value=v.noiseScale??$.noiseScale,l.uniforms.uIntroCenter.value.set(v.center.x,v.center.y),l.uniforms.uIntroGlowColor.value.setRGB(v.glowColor.r,v.glowColor.g,v.glowColor.b),l.uniforms.uIntroBgColor.value.setRGB(v.bgColor.r,v.bgColor.g,v.bgColor.b),l.uniforms.uBackgroundPointCount.value=_.pointCount,l.uniforms.uBackgroundBias1.value=_.bias1,l.uniforms.uBackgroundBias2.value=_.bias2,l.uniforms.uBackgroundDarken.value=_.darken,l.uniforms.uBackgroundLoadFade.value=o?.current??1;let y=c.getRenderTarget();if(l.uniforms.uDecodeSRGB.value=y&&y.texture.colorSpace!==`srgb`?1:0,i){let e=s(i.motionRef.current?.screenOffset??0),t=i.paramsRef.current;l.uniforms.uBehindDarken.value=e*(t?.darken??0),l.uniforms.uBehindSaturation.value=1-e*(1-(t?.saturation??1))}},{mesh:d,material:l,dispose(){u.dispose(),l.dispose()}}}function Je(e){return e<=-1||e>=1}function Ye(e,t){let n=e??t;return[Number.isFinite(n[0])?n[0]:t[0],Number.isFinite(n[1])?n[1]:t[1]]}function Xe(e,t){let[n,r]=Ye(e,t),i=Math.min(n,r);return[i,Math.max(i+1e-4,n,r)]}var Ze=1.2;function Qe(){let e=r.getState();return e.preferReducedMotion===!0||e.isMobile!==!0}var $e=.001,et=.04,tt=.025,nt=8 .toFixed(1),rt=128 .toFixed(1),it=`128`,at=5.208,ot=50,st=1,ct=.035,lt=new F,ut=6,dt={"https://cdn.shopify.com/videos/c/o/v/15de67fa52a247e9805165ba4417e3b7.mp4":{src:`https://cdn.shopify.com/s/files/1/0647/5176/3550/files/video1-50f-360p.ktx2?v=1780745973`,duration:5.9388,width:640,height:360,layerCount:50},"https://cdn.shopify.com/videos/c/o/v/c2ffb10c9eeb46a4a36b562d482d3988.mp4":{src:`https://cdn.shopify.com/s/files/1/0647/5176/3550/files/video2-50f-360p.ktx2?v=1780745997`,duration:5.208,width:476,height:360,layerCount:50},"https://cdn.shopify.com/videos/c/o/v/33de6200b962468fa7b58e50836eb729.mp4":{src:`https://cdn.shopify.com/s/files/1/0647/5176/3550/files/video3-50f-360p.ktx2?v=1780745996`,duration:5.208,width:200,height:360,layerCount:50},"https://cdn.shopify.com/videos/c/o/v/4396d38b5ba744f8aab63ed520071bd6.mp4":{src:`https://cdn.shopify.com/s/files/1/0647/5176/3550/files/video4-50f-360p.ktx2?v=1780745997`,duration:5.208,width:476,height:360,layerCount:50}},ft=new Set;function pt(e,t,n){let r=`${e}:${t instanceof Error?t.message:String(t)}`;if(ft.has(r))return;ft.add(r);let a=Ee(t);i(t,`VideoLightVolume.source`,{...n,...a,sourceUrl:e,...Oe()})}function mt(e){let t=e.search(/[?#]/);return t===-1?e:e.slice(0,t)}function ht(e,t){try{let n=new URL(e,`https://example.com`).searchParams;for(let e of t){let t=Number(n.get(e));if(Number.isFinite(t)&&t>0)return t}}catch{}return null}function gt(e){let t=mt(e).match(/(?:^|[-_])(\d+)f(?:[-_.]|$)/i),n=t?Number(t[1]):NaN;return Number.isFinite(n)&&n>0?n:ot}function _t(e){return ht(e,[`duration`,`d`])??at}function vt(e){return/\.ktx2$/i.test(mt(e))?{src:e,duration:_t(e),layerCount:gt(e)}:null}function yt(e,t){if(t){let e=vt(t);if(e)return e}let n=mt(e);return dt[e]||(n===e?null:dt[n]??null)||vt(e)}function bt(e){let t=e;return t.isCompressedArrayTexture===!0||t.isDataArrayTexture===!0}function xt(e){return e===`low`?.5:e===`medium`?.7:1}function St(e,t){return Math.max(8,Math.min(128,Math.round((Number.isFinite(e)?e:100)*t)))}function Ct({sourceUrl:e,ktx2Url:t,depthMapUrl:n,settings:i,groupRef:a,behindSpeed:o=1,quality:c,motion:l,fluidVelocityRef:u,timeScale:d=1,externalLoadFadeRef:f}){let p=B(e=>e.gl),m=(0,Z.useRef)(null),h=(0,Z.useRef)(i),[g,_]=(0,Z.useState)(null);h.current=i;let v=xt(c),b=(0,Z.useRef)(v);b.current=v,(0,Z.useEffect)(()=>{m.current?.apply(i,v)},[i,v]);let x=(0,Z.useRef)(0),S=(0,Z.useRef)(null),C=(0,Z.useRef)(0),w=(0,Z.useRef)(null),T=(0,Z.useRef)(!1);ie(e=>{let t=e.clock.elapsedTime,n=S.current===null?0:Math.max(0,t-S.current);S.current=t;let i=Je(l?.current?.transition??0),a=m.current;if(a&&(w.current!==a&&(w.current=a,C.current=0),!i&&C.current<1&&(C.current=je(C.current,n,{durationSeconds:Ze,offscreen:i,reducedMotion:Qe()}),a.setLoadFade(ke(C.current)))),f&&(f.current=T.current?1:g?ke(C.current):0),i)return;let c=1-s(l?.current?.screenOffset??0)*(1-o),p=r.getState().preferReducedMotion?xe:1;x.current+=n*c*p*d,m.current?.setTime(x.current,u?.current??null,l?.current?.scrollVelocity??0)});let ee=y();return(0,Z.useEffect)(()=>{if(!ee)return;n?.trim()||Fe(p);let r=new AbortController,i=null,o=performance.now(),s=n?.trim()?null:yt(e,t);return m.current?.dispose(),m.current=null,T.current=!1,_(null),wt(e,t,n,r.signal).then(e=>{let t=Dt(e);if(r.signal.aborted){t.dispose();return}i=t,m.current=t,t.apply(h.current,b.current),t.setLoadFade(+!!Qe()),a&&(a.current=t.group),_(t.group)}).catch(i=>{if(r.signal.aborted)return;T.current=!0,f&&(f.current=1);let a=n?.trim()||s?.src||t||e;pt(a,i,{originalSourceUrl:e,loadUrl:a,ktx2Url:s?.src??t,depthMapUrl:n,phase:n?.trim()?`depth-map-load`:`ktx2-load`,elapsedMs:we(o),width:s?.width,height:s?.height,layerCount:s?.layerCount})}),()=>{r.abort(),a&&a.current===i?.group&&(a.current=null),i?.dispose(),m.current===i&&(m.current=null)}},[n,p,a,t,e,ee,f]),g?(0,Q.jsx)(`primitive`,{object:g}):null}async function wt(e,t,n,r){let i=n?.trim();if(i)return Et(e,i,r);let a=yt(e,t);if(!a)throw Error(`[VideoLightVolume] Missing KTX2 volume for ${e}. Pass ktx2Url or use a .ktx2 source URL.`);let o=await Te(()=>Pe.loadAsync(a.src),{signal:r}).catch(t=>{throw Ce(t instanceof Error?t:Error(String(t)),{sourceUrl:e,loadUrl:a.src,ktx2Url:a.src,phase:`ktx2-load`,width:a.width,height:a.height,layerCount:a.layerCount})});try{if(r.aborted)throw new DOMException(`KTX2 load aborted`,`AbortError`);if(o.colorSpace=M,o.minFilter=T,o.magFilter=T,o.wrapS=j,o.wrapT=j,!bt(o))throw Error(`[VideoLightVolume] Expected ${a.src} to load as a KTX2 array texture.`);let e=o.image,t=e.width??a.width,n=e.height??a.height;if(!t||!n)throw Error(`[VideoLightVolume] KTX2 texture dimensions missing for ${a.src}.`);return{texture:o,width:t,height:n,layerCount:e.depth??a.layerCount,aspect:t/Math.max(1,n),duration:Math.max($e,a.duration)}}catch(e){throw o.dispose(),e}}function Tt(e){let t=e.image,n=t?.width||t?.naturalWidth,r=t?.height||t?.naturalHeight;return n&&r?{width:n,height:r}:null}async function Et(e,t,n){let r=Te(()=>lt.loadAsync(e),{signal:n}).catch(n=>{throw Ce(n instanceof Error?n:Error(String(n)),{sourceUrl:e,loadUrl:e,depthMapUrl:t,phase:`depth-map-source-load`})}),i=Te(()=>lt.loadAsync(t),{signal:n}).catch(n=>{throw Ce(n instanceof Error?n:Error(String(n)),{sourceUrl:e,loadUrl:t,depthMapUrl:t,phase:`depth-map-depth-load`})});r.catch(()=>{i.then(e=>e.dispose()).catch(()=>{})}),i.catch(()=>{r.then(e=>e.dispose()).catch(()=>{})});let[a,o]=await Promise.all([r,i]);try{if(n.aborted)throw new DOMException(`depth map load aborted`,`AbortError`);a.colorSpace=M,o.colorSpace=``;for(let e of[a,o])e.minFilter=T,e.magFilter=T,e.wrapS=j,e.wrapT=j,e.flipY=!1;let t=Tt(a);if(!t)throw Error(`[VideoLightVolume] Source image dimensions missing for ${e}.`);return{texture:a,depthTexture:o,width:t.width,height:t.height,layerCount:1,aspect:t.width/Math.max(1,t.height),duration:st}}catch(e){throw a.dispose(),o.dispose(),e}}function Dt(e){let t=new L;t.name=`videoLightVolume`;let n=e.texture,r=e.depthTexture,i=e.aspect,a=r!==void 0,o=!a&&bt(n),s=a?`sampler2D`:o?`sampler2DArray`:`sampler3D`,c=new ee(1,1,1),l=new D({glslVersion:C,vertexShader:`
      out vec3 vLocalPos;
      out vec3 vCameraLocal;
      out vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vCameraLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      precision highp float;
      precision highp ${s};
      uniform ${s} uVolume;
      ${a?`uniform sampler2D uDepthMap;`:``}
      uniform float uOpacity;
      uniform float uBrightness;
      uniform float uThreshold;
      uniform float uSoftness;
      uniform float uEdgeFade;
      uniform float uLoopCount;
      uniform float uGridTimeOffset;
      uniform float uGridOpacity;
      uniform float uNearFade;
      uniform float uRaymarchSteps;
      uniform float uLayerCount;
      uniform float uScrubOffset;
      uniform vec3 uCenterFade;
      uniform vec3 uHsl;
      uniform float uTime;
      uniform vec3 uNoiseScale;
      uniform vec3 uNoiseMovement;
      uniform float uNoiseStrength;
      uniform float uLoadFade;
      in vec3 vLocalPos;
      in vec3 vCameraLocal;
      in vec3 vWorldPos;
      out vec4 outColor;

${Le}
${Ie}

      vec3 animatedUvOffset(vec3 p) {
        if (abs(uNoiseStrength) <= 0.000001) return vec3(0.0);
        vec3 noisePos = p * uNoiseScale + uTime * uNoiseMovement;
        return vec3(
          cnoise(noisePos),
          cnoise(noisePos + vec3(19.19, 7.31, 3.77)),
          cnoise(noisePos + vec3(5.13, 23.17, 11.71))
        ) * uNoiseStrength;
      }

      vec4 sampleVolume(${s} tex, vec3 uvw) {
        ${a?`
        vec4 image = texture(tex, uvw.xy);
        float depthLimit = clamp(texture(uDepthMap, uvw.xy).r, 0.0, 1.0);
        float z = clamp(uvw.z, 0.0, 1.0);
        float thickness = max(${ct.toFixed(3)}, 1.0 / max(uRaymarchSteps, 1.0));
        float frontMask = smoothstep(0.0, thickness, z);
        float backMask = depthLimit >= 0.999 ? 1.0 : 1.0 - smoothstep(depthLimit, min(depthLimit + thickness, 1.0), z);
        image.a *= clamp(frontMask * backMask, 0.0, 1.0);
        return image;
        `:o?`
        float layerCount = max(1.0, uLayerCount);
        float layerPos = clamp(uvw.z, 0.0, 0.999999) * max(0.0, layerCount - 1.0);
        float layer0 = floor(layerPos);
        float layer1 = min(layer0 + 1.0, layerCount - 1.0);
        float mixLayer = fract(layerPos);
        return mix(
          texture(tex, vec3(uvw.xy, layer0)),
          texture(tex, vec3(uvw.xy, layer1)),
          mixLayer
        );
        `:`
        return texture(tex, uvw);
        `}
      }

      vec2 hitBox(vec3 orig, vec3 dir) {
        vec3 boxMin = vec3(-0.5);
        vec3 boxMax = vec3(0.5);
        vec3 invDir = 1.0 / dir;
        vec3 tMinTmp = (boxMin - orig) * invDir;
        vec3 tMaxTmp = (boxMax - orig) * invDir;
        vec3 tMin = min(tMinTmp, tMaxTmp);
        vec3 tMax = max(tMinTmp, tMaxTmp);
        float t0 = max(max(tMin.x, tMin.y), tMin.z);
        float t1 = min(min(tMax.x, tMax.y), tMax.z);
        return vec2(t0, t1);
      }

      void main() {
        vec3 rayDir = normalize(vLocalPos - vCameraLocal);
        vec2 bounds = hitBox(vCameraLocal, rayDir);
        if (bounds.x > bounds.y) discard;
        bounds.x = max(bounds.x, 0.0);
        // Defensive clamp mirrors the JS uniform clamp so malformed live edits
        // cannot exceed the shader's static loop bound.
        float steps = clamp(uRaymarchSteps, ${nt}, ${rt});
        float dt = (bounds.y - bounds.x) / steps;
        float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 noiseSamplePos = vCameraLocal + rayDir * mix(bounds.x, bounds.y, 0.5);
        vec3 uvOffset = animatedUvOffset(noiseSamplePos + 0.5);
        vec3 accum = vec3(0.0);
        float alpha = 0.0;
        for (int i = 0; i < ${it}; i++) {
          if (float(i) >= steps) break;
          float t = bounds.x + (float(i) + jitter) * dt;
          vec3 p = vCameraLocal + rayDir * t;
          float rayDepth01 = clamp((t - bounds.x) / max(bounds.y - bounds.x, 0.0001), 0.0, 1.0);
          vec3 rawUvw = p + 0.5 + uvOffset;
          float sideDistance = min(min(rawUvw.x, 1.0 - rawUvw.x), min(rawUvw.y, 1.0 - rawUvw.y));
          float edgeFade = max(uEdgeFade, 0.0);
          float sideMask = edgeFade > 0.0001 ? smoothstep(0.0, edgeFade, sideDistance) : 1.0;
          float sideFeatherDepth = 1.0 - smoothstep(0.25, 0.85, rayDepth01);
          float sideFeather = mix(1.0, sideMask, sideFeatherDepth);
          vec3 uvw = clamp(rawUvw, vec3(0.001), vec3(0.999));
          float z = ${a?`uvw.z`:`fract(uvw.z * max(0.0, uLoopCount) + uScrubOffset + uGridTimeOffset)`};
          vec4 tex = sampleVolume(uVolume, vec3(uvw.x, 1.0 - uvw.y, z));
          float centerFade = smoothstep(uCenterFade.x, uCenterFade.y, abs(uvw.z - 0.5));
          centerFade = mix(1.0, centerFade, clamp(uCenterFade.z, 0.0, 1.0));
          float luma = max(max(tex.r, tex.g), tex.b);
          float density = smoothstep(uThreshold, uThreshold + max(0.0001, uSoftness), luma) * tex.a * centerFade * uOpacity * sideFeather * uGridOpacity;
          float a = density / steps;
          accum += applyHsl(tex.rgb, uHsl) * uBrightness * a * (1.0 - alpha);
          alpha += a * (1.0 - alpha);
          if (alpha > 0.96) break;
        }
        float nearFade = smoothstep(0.0, max(0.0001, uNearFade), length(vWorldPos - cameraPosition));
        outColor = vec4(accum * nearFade, alpha * nearFade) * uLoadFade;
      }
    `,uniforms:{uVolume:{value:n},uDepthMap:{value:r??n},uOpacity:{value:1.8},uBrightness:{value:1.25},uThreshold:{value:.09},uSoftness:{value:.001},uEdgeFade:{value:.06},uLoopCount:{value:1},uGridTimeOffset:{value:0},uGridOpacity:{value:1},uNearFade:{value:0},uRaymarchSteps:{value:100},uLayerCount:{value:e.layerCount},uScrubOffset:{value:0},uCenterFade:{value:new b(...h)},uHsl:{value:new b},uTime:{value:0},uNoiseScale:{value:new b},uNoiseMovement:{value:new b},uNoiseStrength:{value:0},uLoadFade:{value:1}},transparent:!0,depthWrite:!1,depthTest:!1,blending:1,side:1}),u=[l],f=[null],m=e=>{for(let t of u)e(t);for(let t of f)t&&e(t)},_=e=>{let t=new R(c,e);return t.name=`Raymarched videoLightVolume`,t.frustumCulled=!1,t},v=_(l),y=[v];t.add(v);let S=e=>{for(;y.length<e;){let e=l.clone();u.push(e),f.push(null);let n=_(e);y.push(n),t.add(n)}for(;y.length>e;){y.pop()?.removeFromParent();let e=u.pop(),t=f.pop();e?.dispose(),t?.dispose()}},w=e=>(f[e]||(f[e]=kt(u[e],n,s)),f[e]),T=new b(1,1,1),E=()=>{t.updateWorldMatrix(!0,!1),t.getWorldScale(T);let e=Math.max(Math.abs(T.x),1e-4),n=Math.max(Math.abs(T.y),1e-4),r=Math.max(Math.abs(T.z),1e-4);m(t=>{t.uniforms.uFluidWorldScale&&t.uniforms.uFluidWorldScale.value.set(e,n,r)})},O=Math.max($e,e.duration),k=g,A=0,j=100,M=null,N=0;return{group:t,apply:(e,n=1)=>{t.name=`videoLightVolume:${e.source}`,t.userData.videoLightLayer=e.layer,t.visible=e.visible&&e.opacity>1e-4,t.position.fromArray(e.position),t.rotation.fromArray(e.rotation),t.scale.set(e.scale[0]*e.width,e.scale[1]*(e.width/Math.max(.001,i)),e.scale[2]*e.depth);let r=e.grid?.enabled===!0,a=r?Math.max(1,Math.min(ut,Math.round(e.grid.columns||1))):1,o=r?Math.max(1,Math.min(ut,Math.round(e.grid.rows||1))):1,s=Number.isFinite(e.grid?.spacing?.[0])?e.grid.spacing[0]:1.1,c=Number.isFinite(e.grid?.spacing?.[1])?e.grid.spacing[1]:1.1,l=r?Math.max(0,e.grid.randomTimeOffset||0):0,h=r?Math.max(0,Math.min(1,e.grid.outerOpacity??1)):1,_=Math.floor((a-1)*.5),v=Math.floor((o-1)*.5),b=Math.max(_,a-1-_,v,o-1-v,1);S(a*o);for(let t=0;t<y.length;t++){let n=t%a,r=Math.floor(t/a),i=Math.max(Math.abs(n-_),Math.abs(r-v))/b,u=n===_&&r===v,d=Math.sin((t+1)*12.9898+a*78.233)*43758.5453%1;y[t].position.set((n-(a-1)*.5)*s,(r-(o-1)*.5)*c,0),y[t].userData.gridTimeOffset=u?0:(d+1)%1*l,y[t].userData.gridOpacity=1-Math.min(i,1)*(1-h),y[t].renderOrder=e.renderBehindPointCloud?-5:35}let x=Number.isFinite(e.fluidStrength[0])?e.fluidStrength[0]:0,C=Number.isFinite(e.fluidStrength[1])?e.fluidStrength[1]:0,[T,ee]=Ye(e.fluidDepthStrength,p),[D,O]=Xe(e.fluidDistanceRange,d),M=Math.max(Math.abs(x),Math.abs(C))>1e-6;for(let e=0;e<y.length;e++){let t=M?w(e):u[e];y[e].material!==t&&(y[e].material=t)}let N=e.blendMode===`additive`?2:1;j=St(e.raymarchSteps,n),m(t=>{t.blending=N,t.uniforms.uOpacity.value=e.opacity,t.uniforms.uBrightness.value=e.brightness,t.uniforms.uThreshold.value=Math.max(e.threshold,tt),t.uniforms.uSoftness.value=e.softness,t.uniforms.uEdgeFade.value=Math.max(e.edgeFade,0),t.uniforms.uLoopCount.value=Number.isFinite(e.loopCount)?Math.max(0,e.loopCount):1,t.uniforms.uNearFade.value=e.nearFade,t.uniforms.uRaymarchSteps.value=j,t.uniforms.uCenterFade.value.fromArray(e.centerFade),t.uniforms.uHsl.value.fromArray(e.hsl),t.uniforms.uNoiseScale.value.fromArray(e.noiseScale),t.uniforms.uNoiseMovement.value.fromArray(e.noiseMovement),t.uniforms.uNoiseStrength.value=e.noiseStrength,t.uniforms.uFluidStrength&&t.uniforms.uFluidStrength.value.set(x,C),t.uniforms.uFluidDepthStrength&&t.uniforms.uFluidDepthStrength.value.set(T,ee),t.uniforms.uFluidDistanceRange&&t.uniforms.uFluidDistanceRange.value.set(D,O)}),E();for(let e=0;e<y.length;e++)for(let t of[u[e],f[e]])t&&(t.uniforms.uGridTimeOffset.value=y[e].userData.gridTimeOffset,t.uniforms.uGridOpacity.value=y[e].userData.gridOpacity);k=typeof e.playbackSpeed==`number`&&Number.isFinite(e.playbackSpeed)?e.playbackSpeed:g,A=typeof e.scrollVelocityScrub==`number`&&Number.isFinite(e.scrollVelocityScrub)?e.scrollVelocityScrub:0},setTime:(e,t,n)=>{let r=t??Ne();m(t=>{t.uniforms.uTime.value=e,t.uniforms.uFluidVelocity&&(t.uniforms.uFluidVelocity.value=r)});let i=M===null?0:e-M;M=e;let a=x.clamp(i,-.1,.1);N+=a*k/O+a*x.clamp(n,-1,1)*A;let o=(N%1+1)%1;m(e=>{e.uniforms.uScrubOffset.value=o})},setLoadFade:e=>{let t=x.clamp(e,0,1);m(e=>{e.uniforms.uLoadFade.value=t})},dispose:()=>{t.removeFromParent(),c.dispose(),m(e=>{e.dispose()}),n.dispose(),r?.dispose()}}}function Ot(e,t,n){let r=e.replace(t,n);if(r===e)throw Error(`[VideoLightVolume] fluid shader patch target was not found`);return r}function kt(e,t,n){let r=e.fragmentShader,i=`uniform ${n} uVolume;\n`;return r=Ot(r,i,`${i}      uniform sampler2D uFluidVelocity;\n`),r=Ot(r,`uniform float uScrubOffset;
`,`uniform float uScrubOffset;
      uniform vec2 uFluidStrength;
      uniform vec2 uFluidDepthStrength;
      uniform vec2 uFluidDistanceRange;
      uniform vec3 uFluidWorldScale;
      uniform vec2 uFluidResolution;
`),r=Ot(r,`        vec3 uvOffset = animatedUvOffset(noiseSamplePos + 0.5);
        vec3 accum = vec3(0.0);
`,`        vec3 uvOffset = animatedUvOffset(noiseSamplePos + 0.5);
        vec2 fluidUv = clamp(gl_FragCoord.xy / max(uFluidResolution, vec2(1.0)), 0.0, 1.0);
        vec2 fluidOffset = -texture(uFluidVelocity, fluidUv).xy * uFluidStrength * vec2(-1.0, 1.0) * ${et.toFixed(2)};
        vec3 accum = vec3(0.0);
`),r=Ot(r,`          vec3 rawUvw = p + 0.5 + uvOffset;
          float sideDistance = min(min(rawUvw.x, 1.0 - rawUvw.x), min(rawUvw.y, 1.0 - rawUvw.y));
`,`          vec3 rawUvw = p + 0.5 + uvOffset;
          float fluidDepthMix = smoothstep(0.0, 1.0, rayDepth01);
          float fluidDepthStrength = mix(uFluidDepthStrength.x, uFluidDepthStrength.y, fluidDepthMix);
          float fluidDistance = length((p - vCameraLocal) * uFluidWorldScale);
          float fluidDistanceStrength = 1.0 - smoothstep(uFluidDistanceRange.x, uFluidDistanceRange.y, fluidDistance);
          rawUvw.xy += fluidOffset * fluidDepthStrength * fluidDistanceStrength;
          float sideDistance = min(min(rawUvw.x, 1.0 - rawUvw.x), min(rawUvw.y, 1.0 - rawUvw.y));
`),new D({glslVersion:C,vertexShader:e.vertexShader,fragmentShader:r,uniforms:{...A.clone(e.uniforms),uVolume:{value:t},uFluidVelocity:{value:Ne()},uFluidStrength:{value:new E},uFluidDepthStrength:{value:new E(p[0],p[1])},uFluidDistanceRange:{value:new E(d[0],d[1])},uFluidWorldScale:{value:new b(1,1,1)},uFluidResolution:{value:new E(1,1)}},transparent:!0,depthWrite:!1,depthTest:!1,blending:e.blending,side:e.side})}var At=Math.PI/2,jt=[-m,m],Mt=6,Nt=14,Pt=5,Ft=new b(1,1,1);function It({cameraObject:e,cameraRigObject:t,position:n,target:i,animation:a,positionOffset:o,mobilePositionOffset:c,rotationOffset:l,mobileRotationOffset:u,pointerInfluence:d,behindPointerInfluence:f=1,scrollDrift:p=le,motion:m,cameraDollyOffset:h=0,cameraDollyTransitionOffset:g=0}){let _=B(e=>e.camera),v=e??_,y=Se(),S=r(e=>e.isMobile),C=r(e=>e.isLandscapeMobile),T=(0,Z.useRef)(null),ee=(0,Z.useRef)(null),E=(0,Z.useRef)(null),D=(0,Z.useRef)(null),O=(0,Z.useRef)(null),k=(0,Z.useRef)(null),A=(0,Z.useRef)(null),j=(0,Z.useRef)(null),M=(0,Z.useRef)(null),N=(0,Z.useRef)(null),te=(0,Z.useRef)(null),ne=T.current??=new b,F=ee.current??=new re,I=E.current??={pitch:0,yaw:0},L=D.current??=new b,R=O.current??=new P,z=k.current??=[0,0,0],V=A.current??=new b,ae=j.current??=new w,oe=M.current??=new re,ce=N.current??=new re,U=de[a]??de.none,pe=(0,Z.useMemo)(()=>H(o,c,S,C,[0,0,0]),[o,c,S,C]),me=(0,Z.useMemo)(()=>H(l,u,S,C,[0,0,0]),[l,u,S,C]);return ie((e,a)=>{let{transition:o,progress:c,screenOffset:l}=m.current;if(Je(o))return;let u=r.getState().preferReducedMotion,_=U({position:n,target:i,transition:o,progress:c,screenOffset:u?0:l,scrollDrift:p}),[b,S]=d?.[0]??jt,[C,w]=d?.[1]??jt,{x:T,y:ee,active:E}=y.current,D=E&&!u,O=1-s(l)*(1-f),k=D?x.mapLinear(T,-1,1,b,S)*At*O:0,A=D?x.mapLinear(-ee,-1,1,C,w)*At*O:0,j=D?Mt:Nt;I.pitch=x.damp(I.pitch,A,j,a),I.yaw=x.damp(I.yaw,k,j,a),L.set(_.position[0]-_.target[0],_.position[1]-_.target[1],_.position[2]-_.target[2]),R.setFromVector3(L),R.theta+=I.yaw,R.phi+=I.pitch,R.makeSafe(),L.setFromSpherical(R),z[0]=_.target[0]+L.x,z[1]=_.target[1]+L.y,z[2]=_.target[2]+L.z,te.current===null||u?te.current=h:te.current=x.damp(te.current,h,Pt,a);let M=u?0:g*x.clamp(-o,0,1),N=(_.localZOffset??0)+te.current+M;se(v,pe,me,t),ue(v,z,_.target,ne,F,N),W(v,t),fe(v);let P=t??v.parent;if(P?.userData.sectionSceneCameraRig){let e=P.userData[G]??=new re;V.set(..._.position),ne.set(..._.target),F.lookAt(V,ne,v.up),ae.setFromRotationMatrix(F),oe.compose(V,ae,Ft),N!==0&&oe.multiply(ce.makeTranslation(0,0,N)),e.multiplyMatrices(P.matrixWorld,oe)}},-1),null}var Lt=`uniform sampler2D tDiffuse;
uniform sampler2D tOld;
uniform sampler2D tFluidMask;
uniform sampler2D tAfterImageExclude;
uniform sampler2D tBloom;
uniform float uDamp;
uniform float uStrength;
uniform float uThreshold;
uniform float uFluidMaskStrength;
uniform float uFluidChromaticStrength;
uniform float uAfterImageExcludeStrength;
uniform vec3 uBloomColor;
uniform float uBloomOpacity;
uniform float uChromaticAmount;
uniform float uChromaticAngle;
uniform float uNoiseAmount;
uniform float uNoiseScale;
uniform float uNoiseTime;
uniform float uVignetteAmount;
uniform float uVignetteRadius;
uniform float uVignetteSoftness;
uniform float uVignetteAspect;

varying vec2 vUv;

float afterImageLuma(vec3 color) {
  return dot(color, vec3(0.299, 0.587, 0.114));
}

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec3 fluid = vec3(0.0);
  float chromaticAmount = uChromaticAmount;
  if (uFluidMaskStrength > 0.0001) {
    fluid = texture2D(tFluidMask, vUv).rgb * uFluidMaskStrength;
    float fluidChromatic = clamp(
      length(fluid.xy) * uFluidChromaticStrength,
      0.0,
      2.0
    );
    chromaticAmount *= 1.0 + fluidChromatic;
  }

  vec4 current = texture2D(tDiffuse, vUv);
  if (chromaticAmount > 0.0001) {
    vec2 chromaticCenter = vUv - 0.5;
    float chromaticRadius = length(chromaticCenter);
    float chromaticAngleCos = cos(uChromaticAngle);
    float chromaticAngleSin = sin(uChromaticAngle);
    vec2 chromaticDir = chromaticRadius > 0.00001
      ? chromaticCenter / chromaticRadius
      : vec2(0.0);
    chromaticDir = vec2(
      chromaticDir.x * chromaticAngleCos - chromaticDir.y * chromaticAngleSin,
      chromaticDir.x * chromaticAngleSin + chromaticDir.y * chromaticAngleCos
    );
    vec2 chromaticOffset = chromaticDir *
      chromaticAmount *
      (chromaticRadius + 0.15) *
      smoothstep(0.0, 0.05, chromaticRadius);
    vec4 currentR = texture2D(
      tDiffuse,
      clamp(vUv + chromaticOffset, vec2(0.0), vec2(1.0))
    );
    vec4 currentB = texture2D(
      tDiffuse,
      clamp(vUv - chromaticOffset, vec2(0.0), vec2(1.0))
    );
    current = vec4(vec3(currentR.r, current.g, currentB.b), current.a);
  }
  if (uBloomOpacity > 0.0001) {
    vec3 bloom = texture2D(tBloom, vUv).rgb;
    current.rgb += bloom * uBloomColor * uBloomOpacity;
  }

  vec4 previous = texture2D(tOld, vUv);
  float keep = step(uThreshold, afterImageLuma(previous.rgb));
  vec3 decayed = previous.rgb * uDamp * keep;
  vec3 afterimage = max(current.rgb, decayed);

  float mixAfter = clamp(uStrength, 0.0, 1.0);
  mixAfter *= smoothstep(1.0, 0.0, abs(fluid.r));
  mixAfter *= smoothstep(1.0, 0.0, abs(fluid.g));
  mixAfter *= smoothstep(1.0, 0.0, abs(fluid.b));
  // The background light-volume FBO is already precomposited into tDiffuse. Its
  // alpha mask keeps the temporal trail on the pointcloud layer instead of
  // smearing the raymarched volume texture. (Foreground is composited after
  // this pass, so it is not masked here.)
  if (uAfterImageExcludeStrength > 0.5) {
    mixAfter *= 1.0 - clamp(texture2D(tAfterImageExclude, vUv).a, 0.0, 1.0);
  }

  vec3 color = mix(current.rgb, afterimage, mixAfter);

  if (uNoiseAmount > 0.0001) {
    float scale = clamp(uNoiseScale, 0.1, 8.0);
    vec2 noiseCell = floor(gl_FragCoord.xy / scale);
    float noise = rand(
      noiseCell + vec2(uNoiseTime * 59.0, uNoiseTime * 83.0)
    ) - 0.5;
    color += noise * uNoiseAmount;
  }

  vec2 centered = vUv - 0.5;
  centered.x *= uVignetteAspect;
  float softness = max(uVignetteSoftness, 0.0001);
  float edge = smoothstep(
    uVignetteRadius - softness,
    uVignetteRadius,
    length(centered)
  );
  float shade = mix(1.0, 1.0 - clamp(uVignetteAmount, 0.0, 1.0), edge);
  shade = mix(1.0, shade, smoothstep(0.5, 1.0, vUv.y));
  color *= shade;

  gl_FragColor = vec4(color, current.a);
}
`,Rt=`uniform sampler2D tDiffuse;
uniform float uAmount;
uniform float uWidth;
uniform float uHeight;
uniform float uRounded;
uniform float uBlur;
uniform vec3 uColor;

varying vec2 vUv;

float topRoundedRectSdf(vec2 point, vec2 size, float radius) {
  float x = abs(point.x);
  float y = point.y;
  float clampedRadius = min(radius, min(size.x, size.y));
  vec2 cornerCenter = size - vec2(clampedRadius);

  if (clampedRadius > 0.0 && x > cornerCenter.x && y > cornerCenter.y) {
    vec2 cornerDelta = vec2(x - cornerCenter.x, y - cornerCenter.y);
    return length(cornerDelta) - clampedRadius;
  }

  return max(x - size.x, y - size.y);
}

void main() {
  vec4 source = texture2D(tDiffuse, vUv);
  float amount = clamp(uAmount, 0.0, 1.0);
  float width = max(clamp(uWidth, 0.0, 1.0), 0.0001);
  float height = max(clamp(uHeight, 0.0, 1.0), 0.0001);
  float vertical = 1.0 - smoothstep(0.0, height, vUv.y);
  float radius = clamp(uRounded, 0.0, 1.0) * min(width, height);
  float blur = max(uBlur, 0.0001);
  vec2 shapePoint = vec2((vUv.x - 0.5) * 2.0, vUv.y);
  float sdf = topRoundedRectSdf(shapePoint, vec2(width, height), radius);
  float shapeMask = 1.0 - smoothstep(0.0, blur, sdf);
  float k = vertical * shapeMask * amount;
  // Force alpha so the downstream bg gradient doesn't bleed through gaps.
  source.a = mix(source.a, 1.0, k);
  source.rgb = mix(source.rgb, uColor, k);
  gl_FragColor = source;
}
`,zt=`varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Bt={uniforms:{tDiffuse:{value:null},tOld:{value:null},tFluidMask:{value:null},tAfterImageExclude:{value:null},tBloom:{value:null},uDamp:{value:.93},uStrength:{value:0},uThreshold:{value:.04},uFluidMaskStrength:{value:0},uFluidChromaticStrength:{value:0},uAfterImageExcludeStrength:{value:0},uBloomColor:{value:new k(1,1,1)},uBloomOpacity:{value:0},uChromaticAmount:{value:0},uChromaticAngle:{value:0},uNoiseAmount:{value:0},uNoiseScale:{value:1},uNoiseTime:{value:0},uVignetteAmount:{value:0},uVignetteRadius:{value:.72},uVignetteSoftness:{value:.35},uVignetteAspect:{value:1}},vertexShader:zt,fragmentShader:Lt},Vt={uniforms:{tDiffuse:{value:null},uAmount:{value:0},uWidth:{value:1},uHeight:{value:1},uRounded:{value:0},uBlur:{value:.08},uColor:{value:new k(0,0,0)}},vertexShader:zt,fragmentShader:Rt},Ht=new k;function Ut(e,t){let n=new R(new I(2,2),t);return e.add(n),n}var Wt=class{rawSceneTarget=null;options;preset;renderer=null;afterImageOldTarget=null;afterImageTarget=null;afterImageMaterial=null;afterImageScene=new N;afterImageCamera=new O(-1,1,1,-1,0,1);afterImageQuad=null;crossFadeTransitionTarget=null;crossFadeTransitionMaterial=null;crossFadeTransitionScene=new N;crossFadeTransitionCamera=new O(-1,1,1,-1,0,1);crossFadeTransitionQuad=null;fxWidth=0;fxHeight=0;sceneWidth=1;sceneHeight=1;initialized=!1;hasAfterImageFrame=!1;afterImageCameraFade=1;afterImageScrollFade=1;afterImageScrollFadeTime=0;afterImageCameraSampleReady=!1;transientRtsCleared=!0;afterImageCameraPosition=new b;afterImagePreviousCameraPosition=new b;afterImageCameraQuaternion=new w;afterImagePreviousCameraQuaternion=new w;constructor(e){this.options=e,this.preset=e.preset}init(e){if(this.renderer=e,this.initialized)return;this.initialized=!0,this.afterImageMaterial=new D({uniforms:A.clone(Bt.uniforms),vertexShader:Bt.vertexShader,fragmentShader:Bt.fragmentShader,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.afterImageQuad=Ut(this.afterImageScene,this.afterImageMaterial);let t=this.preset.tint;this.afterImageMaterial.uniforms.uBloomColor.value.setRGB(t[0],t[1],t[2])}resize(e,t,n,r,i,a){if(this.sceneWidth=n,this.sceneHeight=r,this.rawSceneTarget){this.rawSceneTarget.setSize(n,r);let e=this.rawSceneTarget.depthTexture;e&&(e.image.width!==n||e.image.height!==r)&&(e.image.width=n,e.image.height=r,e.needsUpdate=!0)}this.afterImageOldTarget?.setSize(i,a),this.afterImageTarget?.setSize(i,a),this.crossFadeTransitionTarget?.setSize(i,a),this.fxWidth=i,this.fxHeight=a,this.hasAfterImageFrame=!1,this.afterImageCameraSampleReady=!1,this.renderer&&pe(this.renderer).setSize(e,t),this.afterImageMaterial&&(this.afterImageMaterial.uniforms.uVignetteAspect.value=e/Math.max(t,1))}acquireSceneTarget(e){this.rawSceneTarget||=q(e,`main`,this.sceneWidth,this.sceneHeight)}releaseSceneTarget(e){this.rawSceneTarget&&=(J(e,`main`,this.rawSceneTarget),null)}acquireFxTargets(e){this.afterImageOldTarget||(this.afterImageOldTarget=q(e,`fx`,this.fxWidth,this.fxHeight),this.afterImageTarget=q(e,`fx`,this.fxWidth,this.fxHeight),this.hasAfterImageFrame=!1)}releaseFxTargets(e){this.afterImageOldTarget&&=(J(e,`fx`,this.afterImageOldTarget),null),this.afterImageTarget&&=(J(e,`fx`,this.afterImageTarget),null),this.crossFadeTransitionTarget&&=(J(e,`fx`,this.crossFadeTransitionTarget),null),this.hasAfterImageFrame=!1,this.transientRtsCleared=!0}resetTransientState(e){if(this.hasAfterImageFrame=!1,this.afterImageCameraSampleReady=!1,this.afterImageCameraFade=1,this.afterImageScrollFade=1,this.afterImageScrollFadeTime=0,e&&!this.transientRtsCleared&&this.afterImageOldTarget&&this.afterImageTarget){let t=e.getRenderTarget(),n=e.getClearColor(Ht).clone(),r=e.getClearAlpha();e.setClearColor(0,0),e.setRenderTarget(this.afterImageOldTarget),e.clear(),e.setRenderTarget(this.afterImageTarget),e.clear(),e.setRenderTarget(t),e.setClearColor(n,r),this.transientRtsCleared=!0}}applyPreset(e){if(this.preset=e,this.afterImageMaterial){let t=e.tint;this.afterImageMaterial.uniforms.uBloomColor.value.setRGB(t[0],t[1],t[2])}}isBloomActive(e){return this.getBloomOverlayOpacity(e)>0}isAfterImageActive(e){return e.cameraMotion.afterimageEnabled!==!1&&(e.cameraMotion.afterimageStrength??c.afterimageStrength)>0}isVignetteActive(e){return e.cameraMotion.vignetteEnabled!==!1&&(e.cameraMotion.vignetteAmount??0)>0}getBloomOverlayOpacity(e){return!this.preset.enabled||e.cameraMotion.bloomEnabled===!1?0:this.preset.opacity}get hasPersistedAfterImageFrame(){return this.hasAfterImageFrame}get afterImageOldTexture(){return this.afterImageOldTarget?.texture??null}updateCameraFade(e){if(e.updateMatrixWorld(!0),e.getWorldPosition(this.afterImageCameraPosition),e.getWorldQuaternion(this.afterImageCameraQuaternion),!this.afterImageCameraSampleReady){this.afterImagePreviousCameraPosition.copy(this.afterImageCameraPosition),this.afterImagePreviousCameraQuaternion.copy(this.afterImageCameraQuaternion),this.afterImageCameraSampleReady=!0,this.afterImageCameraFade=1;return}let t=this.afterImageCameraPosition.distanceTo(this.afterImagePreviousCameraPosition)+(1-Math.abs(this.afterImageCameraQuaternion.dot(this.afterImagePreviousCameraQuaternion)))*2;this.afterImageCameraFade=1-x.smoothstep(t,ye,_e),this.afterImagePreviousCameraPosition.copy(this.afterImageCameraPosition),this.afterImagePreviousCameraQuaternion.copy(this.afterImageCameraQuaternion)}resetCameraFade(){this.afterImageCameraFade=1}invalidateCameraBaseline(){this.afterImageCameraSampleReady=!1}renderBloom(e){return this.rawSceneTarget?pe(e).render(e,this.rawSceneTarget.texture,this.preset.intensity,this.preset.radius,this.preset.threshold):null}renderAfterImage(e,t){if(!this.afterImageOldTarget||!this.afterImageTarget||!this.afterImageMaterial)return;let{ctx:n,source:r,bloomTexture:i,fluidMaskTexture:a,afterImageExcludeTexture:s}=t,l=n.cameraMotion,u=l.afterimageEnabled===!1?0:l.afterimageStrength??c.afterimageStrength,d=l.vignetteEnabled===!1?0:l.vignetteAmount??0,f=i?this.getBloomOverlayOpacity(n):0,p=l.chromaticEnabled===!1?0:l.chromaticAmount??0,m=l.noiseEnabled===!1?0:l.noiseAmount??0;if(u<=0&&d<=0&&f<=0&&p<=0&&m<=0){this.hasAfterImageFrame=!1;return}let h=x.clamp(1-x.smoothstep(Math.abs(n.scrollVelocity),Y,ge),0,1),g=performance.now(),_=this.afterImageScrollFadeTime?Math.min(K,(g-this.afterImageScrollFadeTime)/1e3):1/60;this.afterImageScrollFadeTime=g;let v=x.clamp(l.afterimageScrollFadeLerp??c.afterimageScrollFadeLerp,o[0],o[1]);this.afterImageScrollFade=this.hasAfterImageFrame?He(this.afterImageScrollFade,h,_,v):h;let y=this.afterImageScrollFade,b=this.afterImageMaterial.uniforms;b.tDiffuse.value=r,b.tOld.value=this.hasAfterImageFrame?this.afterImageOldTarget.texture:r,b.tFluidMask.value=a??this.options.zeroTexture,b.tAfterImageExclude.value=s??this.options.zeroTexture,b.uAfterImageExcludeStrength.value=+!!s,b.tBloom.value=i??this.options.zeroTexture;let S=x.clamp(l.afterimageDamp??c.afterimageDamp,0,.999),C=x.lerp(me,S,y);b.uDamp.value=this.hasAfterImageFrame?C**(_*60):0,b.uFluidMaskStrength.value=+!!a,b.uFluidChromaticStrength.value=a?4:0,b.uStrength.value=x.clamp(u*y*this.afterImageCameraFade,0,1),b.uThreshold.value=l.afterimageThreshold??.04,b.uBloomOpacity.value=f,b.uChromaticAmount.value=p,b.uChromaticAngle.value=l.chromaticAngle??this.preset.rgbAngle,b.uNoiseAmount.value=x.clamp(m,0,1),b.uNoiseScale.value=x.clamp(l.noiseScale??1,.1,8),b.uNoiseTime.value=performance.now()*.001%1e3,b.uVignetteAmount.value=x.clamp(d,0,1),b.uVignetteRadius.value=x.clamp(l.vignetteRadius??.72,0,1.5),b.uVignetteSoftness.value=x.clamp(l.vignetteSoftness??.35,.001,1),e.setRenderTarget(this.afterImageTarget),e.clear(),e.render(this.afterImageScene,this.afterImageCamera);let w=this.afterImageOldTarget;this.afterImageOldTarget=this.afterImageTarget,this.afterImageTarget=w,this.hasAfterImageFrame=!0,this.transientRtsCleared=!1}renderCrossFadeTransition(e,t,n,r,i,a,o,s){if(n<=0||(this.crossFadeTransitionTarget??=q(e,`fx`,this.fxWidth,this.fxHeight),this.crossFadeTransitionMaterial||(this.crossFadeTransitionMaterial=new D({uniforms:A.clone(Vt.uniforms),vertexShader:Vt.vertexShader,fragmentShader:Vt.fragmentShader,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.crossFadeTransitionQuad=Ut(this.crossFadeTransitionScene,this.crossFadeTransitionMaterial)),!this.crossFadeTransitionTarget))return null;let c=this.crossFadeTransitionMaterial.uniforms;return c.tDiffuse.value=t,c.uAmount.value=x.clamp(n,0,1),c.uWidth.value=x.clamp(r,0,1),c.uHeight.value=x.clamp(i,0,1),c.uRounded.value=x.clamp(a,0,1),c.uBlur.value=x.clamp(o,1e-4,1),c.uColor.value.setRGB(s.r,s.g,s.b),e.setRenderTarget(this.crossFadeTransitionTarget),e.clear(),e.render(this.crossFadeTransitionScene,this.crossFadeTransitionCamera),this.crossFadeTransitionTarget.texture}dispose(){this.rawSceneTarget?.dispose(),this.afterImageOldTarget?.dispose(),this.afterImageTarget?.dispose(),this.rawSceneTarget=null,this.afterImageOldTarget=null,this.afterImageTarget=null,this.initialized=!1,this.afterImageQuad&&this.afterImageScene.remove(this.afterImageQuad),this.afterImageQuad?.geometry.dispose(),this.afterImageMaterial?.dispose(),this.afterImageMaterial=null,this.afterImageQuad=null,this.crossFadeTransitionQuad&&this.crossFadeTransitionScene.remove(this.crossFadeTransitionQuad),this.crossFadeTransitionQuad?.geometry.dispose(),this.crossFadeTransitionMaterial?.dispose(),this.crossFadeTransitionTarget?.dispose(),this.crossFadeTransitionMaterial=null,this.crossFadeTransitionQuad=null,this.crossFadeTransitionTarget=null}},Gt=4,Kt=new WeakMap;function qt(e){let t=Kt.get(e);return t||(t=[],Kt.set(e,t)),t}function Jt(e,t){let n=qt(e);return n.length>0?n.pop():new Wt(t)}function Yt(e,t){let n=qt(e);if(n.length>=Gt){t.dispose();return}n.push(t)}var Xt=null;function Zt(){return Xt||=$t(),Xt}var Qt=(0,Z.forwardRef)(function(e,t){let{bloom:n,zeroTexture:r,maxDpr:i,dpr:a}=e,o=B(e=>e.gl),s=B(e=>e.size),c=B(e=>e.viewport.dpr),l=a==null?i==null?c:Math.min(c,i):Math.min(Math.max(.05,a),i??1/0),u=r??Zt(),d=(0,Z.useRef)(null),f=d.current??=Jt(o,{preset:n,zeroTexture:u});return(0,Z.useImperativeHandle)(t,()=>f,[f]),(0,Z.useEffect)(()=>{f.init(o),f.resetTransientState(o),f.invalidateCameraBaseline()},[f,o]),(0,Z.useEffect)(()=>{f.applyPreset(n)},[f,n]),(0,Z.useEffect)(()=>{let e=Math.max(1,Math.round(s.width*l)),t=Math.max(1,Math.round(s.height*l));f.resize(s.width,s.height,e,t,e,t)},[f,s.width,s.height,l]),(0,Z.useEffect)(()=>()=>{f.releaseSceneTarget(o),f.releaseFxTargets(o),Yt(o,f)},[o,f]),null});function $t(){let e=new ne(new Uint8Array([0,0,0,255]),1,1,te);return e.needsUpdate=!0,e}var en=1.5,tn=2,nn=new k,rn=new k,an={r:0,g:0,b:0},on=4;function sn(e){let t=[];return e.traverse(e=>{let n=e.material;n&&(Array.isArray(n)?t.push(...n):t.push(n))}),t}function cn(e){let t=[],n=new Set;for(let r of e)!r||n.has(r)||(n.add(r),t.push({object:r,visible:r.visible}),r.visible=!1);return t}function ln(e){for(let{object:t,visible:n}of e)t.visible=n}function un(e,t){let n=t;for(;n;){if(n===e)return!0;n=n.parent}return!1}function dn(){let e=new N,t=new O(-1,1,1,-1,0,1),n=new I(2,2),r=new D({uniforms:{tMap:{value:null},tFluidMask:{value:Ne()},uFluidMaskStrength:{value:0},uFluidChromaticStrength:{value:on},uChromaticAmount:{value:0},uChromaticAngle:{value:0}},vertexShader:zt,fragmentShader:`
      uniform sampler2D tMap;
      uniform sampler2D tFluidMask;
      uniform float uFluidMaskStrength;
      uniform float uFluidChromaticStrength;
      uniform float uChromaticAmount;
      uniform float uChromaticAngle;
      varying vec2 vUv;

      void main() {
        vec4 color = texture2D(tMap, vUv);
        if (color.a <= 0.0001) discard;

        vec3 fluid = texture2D(tFluidMask, vUv).rgb * uFluidMaskStrength;
        float fluidChromatic = clamp(
          length(fluid.xy) * uFluidChromaticStrength,
          0.0,
          2.0
        );
        float chromaticAmount = uChromaticAmount * (1.0 + fluidChromatic);

        if (chromaticAmount > 0.000001) {
          vec2 chromaticCenter = vUv - 0.5;
          float chromaticRadius = length(chromaticCenter);
          float chromaticAngleCos = cos(uChromaticAngle);
          float chromaticAngleSin = sin(uChromaticAngle);
          vec2 chromaticDir = chromaticRadius > 0.00001
            ? chromaticCenter / chromaticRadius
            : vec2(0.0);
          chromaticDir = vec2(
            chromaticDir.x * chromaticAngleCos - chromaticDir.y * chromaticAngleSin,
            chromaticDir.x * chromaticAngleSin + chromaticDir.y * chromaticAngleCos
          );
          vec2 chromaticOffset = chromaticDir *
            chromaticAmount *
            (chromaticRadius + 0.15) *
            smoothstep(0.0, 0.05, chromaticRadius);
          vec4 colorR = texture2D(
            tMap,
            clamp(vUv + chromaticOffset, vec2(0.0), vec2(1.0))
          );
          vec4 colorB = texture2D(
            tMap,
            clamp(vUv - chromaticOffset, vec2(0.0), vec2(1.0))
          );
          color.rgb = vec3(colorR.r, color.g, colorB.b);
        }

        gl_FragColor = color;
      }
    `,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}),i=new R(n,r);i.frustumCulled=!1,e.add(i);let a={},o=1,s=1,c=1,l=1,u=(e,t)=>{let n=a[t];n&&(J(e,`video`,n),delete a[t])},d=e=>{u(e,`background`),u(e,`environment`),u(e,`foreground`)};return{scene:e,camera:t,material:r,quad:i,setSizes:(e,t,n,r)=>{o=e,s=t,c=n,l=r,a.background?.setSize(e,t),a.environment?.setSize(e,t),a.foreground?.setSize(n,r)},acquire:(e,t)=>(t.background?a.background??=q(e,`video`,o,s):u(e,`background`),t.environment?a.environment??=q(e,`video`,o,s):u(e,`environment`),t.foreground?a.foreground??=q(e,`video`,c,l):u(e,`foreground`),a),release:d,dispose:t=>{e.remove(i),n.dispose(),r.dispose(),d(t)}}}function fn(e,t,n){for(let r of e)for(let e of sn(r)){let r=e.uniforms?.uFluidResolution?.value;r&&typeof r.set==`function`&&r.set(t,n)}}function pn(e,t,n,r,i,a=!1){if(r.length===0&&!a)return;let o=[];t.traverse(e=>{if(e===t)return;let n=r.some(t=>un(e,t)||un(t,e));o.push({object:e,visible:e.visible}),e.visible=n&&e.visible});let s=e.getRenderTarget(),c=e.autoClear,l=t.background,u=e.getClearAlpha();e.getClearColor(rn),a||(t.background=null),e.autoClear=!1,e.setClearColor(0,0),fn(r,i.width,i.height),e.setRenderTarget(i),e.clear(),e.render(t,n),e.setRenderTarget(s),e.setClearColor(rn,u),e.autoClear=c,t.background=l,ln(o)}function mn(e){return e.some(e=>sn(e).some(e=>e.blending===2))}function hn(e){let t=!1;return e.traverseVisible(e=>{t||!(e.layers.mask&2)||(t=sn(e).some(e=>e.visible))}),t}function gn(e){let t=!1;return e.traverseVisible(e=>{t||!e.userData.dryLayerDrawOnTop||!(e.layers.mask&2)||(t=sn(e).some(e=>e.visible))}),t}function _n(e){return`blitFramebuffer`in e}function vn(e,t){let n=e.properties.get(t).__webglFramebuffer;if(Array.isArray(n)){let e=n[0];return(Array.isArray(e)?e[0]:e)??null}return n??null}function yn(e,t,n,r=t.width,i=t.height){let a=e.getContext();if(!_n(a))return!1;let o=e.getRenderTarget();e.setRenderTarget(n),e.setRenderTarget(o);let s=vn(e,t),c=vn(e,n);return!s||!c?!1:(e.state.bindFramebuffer(a.READ_FRAMEBUFFER,s),e.state.bindFramebuffer(a.DRAW_FRAMEBUFFER,c),a.blitFramebuffer(0,0,r,i,0,0,n.width,n.height,a.DEPTH_BUFFER_BIT,a.NEAREST),e.setRenderTarget(o),!0)}function bn(e,t,n,r,i={}){let a=Math.max(0,i.chromaticAmount??0),o=i.fluidMaskTexture??null,s=e.autoClear;t.material.blending=mn(r)?2:1,t.material.uniforms.tMap.value=n,t.material.uniforms.tFluidMask.value=o??Ne(),t.material.uniforms.uFluidMaskStrength.value=a>0&&o?1:0,t.material.uniforms.uChromaticAmount.value=a,t.material.uniforms.uChromaticAngle.value=i.chromaticAngle??0,e.autoClear=!1,e.render(t.scene,t.camera),e.autoClear=s,t.material.uniforms.tMap.value=null,t.material.uniforms.tFluidMask.value=Ne()}function xn(e,t){let n=[],r=t;for(;r.parent&&r!==e;){for(let e of r.parent.children)e!==r&&(n.push({object:e,visible:e.visible}),e.visible=!1);r=r.parent}return n}function Sn(e,t,n,r,i=[]){let a=cn(i);if(!r?.visible){e.render(t,n),ln(a);return}let o=e.autoClear,s=xn(t,r),c=sn(r).map(e=>({material:e,colorWrite:e.colorWrite,depthWrite:e.depthWrite,depthTest:e.depthTest}));for(let{material:e}of c)e.colorWrite=!1,e.depthWrite=!0,e.depthTest=!0;e.autoClear=!1,e.render(t,n),ln(s);for(let{material:e,colorWrite:t,depthWrite:n,depthTest:r}of c)e.colorWrite=t,e.depthWrite=n,e.depthTest=r;e.render(t,n),e.autoClear=o,ln(a)}function Cn(e,t,n,r,i=!1){let a=e.getRenderTarget(),o=e.autoClear,s=t.background,c=e.getClearAlpha(),l=n.layers.mask;e.getClearColor(rn),t.background=null,n.layers.set(1),e.autoClear=!1,e.setClearColor(0,0),e.setRenderTarget(r),e.clear(!0,i,!1),e.render(t,n),e.setRenderTarget(a),e.setClearColor(rn,c),e.autoClear=o,t.background=s,n.layers.mask=l}function wn(e,t,n,r,i,a){let o=e.getRenderTarget(),s=e.autoClear,c=t.background,l=e.getClearAlpha(),u=n.layers.mask,d=sn(t).map(e=>({material:e,colorWrite:e.colorWrite}));e.getClearColor(rn);for(let{material:e}of d)e.colorWrite=!1;t.background=null,n.layers.set(0),e.autoClear=!1,e.setClearColor(0,0),e.setRenderTarget(a),e.clear(!0,!0,!1),Sn(e,t,n,r,i);for(let{material:e,colorWrite:t}of d)e.colorWrite=t;e.setRenderTarget(o),e.setClearColor(rn,l),e.autoClear=s,t.background=c,n.layers.mask=u}function Tn({bloom:e,bloomEnabled:t,chromaticEnabled:n,chromaticAmount:r,chromaticAngle:i,vignetteEnabled:o,vignetteAmount:s,vignetteRadius:c,vignetteSoftness:d,heroBottomGradient:f,afterimageEnabled:p,afterimageStrength:m,afterimageDamp:h,afterimageScrollFadeLerp:g,afterimageThreshold:_,noiseEnabled:v,noiseAmount:y,noiseScale:b,outputTextureRef:S,foregroundTextureRef:C,dryTextureRef:w,fboDpr:T,renderScale:ee=1,reduceQualityBehind:E=!0,behindOffset:D=0,dryLayerMsaa:O=!0,transparentBackground:k=!1,motion:A,fluidVelocityRef:j,pointCloudRef:M,foregroundVideoLightVolumeRef:N,videoLightVolumeRef:te,renderScene:P,renderCamera:ne}){let F=(0,Z.useRef)(null),I=B(e=>e.gl),re=B(e=>e.scene),L=B(e=>e.camera),R=B(e=>e.size),z=P??re,V=ne??L,oe=(0,Z.useRef)({scrollVelocity:0,cameraMotion:{}}),se=(0,Z.useRef)({ctx:oe.current,source:null,bloomTexture:null,fluidMaskTexture:null,afterImageExcludeTexture:null}),ce=(0,Z.useMemo)(()=>dn(),[]),H=O?`dryMsaa`:`dry`,U=(0,Z.useRef)(null),W=(0,Z.useRef)(null),le=(0,Z.useRef)({width:1,height:1}),G=(0,Z.useRef)(null);return(0,Z.useEffect)(()=>()=>ce.dispose(I),[ce,I]),(0,Z.useEffect)(()=>()=>{U.current&&=(J(I,H,U.current),null),W.current&&=(J(I,`dryDepth`,W.current),null),G.current&&=(J(I,`sceneCapture`,G.current),null)},[I,H]),(0,Z.useEffect)(()=>{ce.setSizes(Math.max(1,Math.round(R.width*T.background)),Math.max(1,Math.round(R.height*T.background)),Math.max(1,Math.round(R.width*T.foreground)),Math.max(1,Math.round(R.height*T.foreground)));let e=Math.max(1,Math.round(R.width*tn)),t=Math.max(1,Math.round(R.height*tn));le.current={width:e,height:t},U.current&&(U.current.depthTexture=null,U.current.setSize(e,t))},[T.background,T.foreground,R.height,R.width,ce]),ie(()=>{let{progress:e,transition:T}=A.current;if(Je(T)){F.current?.releaseSceneTarget(I),F.current?.releaseFxTargets(I),F.current?.resetTransientState(I),ce.release(I),U.current&&=(J(I,H,U.current),null),W.current&&=(J(I,`dryDepth`,W.current),null),G.current&&=(J(I,`sceneCapture`,G.current),null),S.current=null,C&&(C.current=null),w&&(w.current=null);return}let O=F.current;if(!O){S.current=null,C&&(C.current=null),w&&(w.current=null);return}if(O.acquireSceneTarget(I),O.acquireFxTargets(I),!O.rawSceneTarget){S.current=null,C&&(C.current=null),w&&(w.current=null);return}let P=M?.current??null,ne=te?.current??null,re=N?.current??null,L=[],R=[];for(let e of[ne,re])e?.visible&&(e.userData.videoLightLayer===`foreground`?R.push(e):L.push(e));let B=[...L,...R],ie=z.background!==null,ue=L.length>0,de=ie,fe=R.length>0,pe=ue||de,me=n&&ue?r:0,K=ce.acquire(I,{background:ue,environment:de,foreground:fe});ue&&K.background&&pn(I,z,V,L,K.background),de&&K.environment&&pn(I,z,V,[],K.environment,!0),fe&&K.foreground&&pn(I,z,V,R,K.foreground),I.getClearColor(nn);let he=I.getClearAlpha();I.setClearColor(0,+!k);let ge=a(A.current.screenOffset,D),_e=u(ge,ee,E),ye=_e<1,Y=G.current;ye?Y?(Y.width!==O.rawSceneTarget.width||Y.height!==O.rawSceneTarget.height)&&Y.setSize(O.rawSceneTarget.width,O.rawSceneTarget.height):Y=G.current=q(I,`sceneCapture`,O.rawSceneTarget.width,O.rawSceneTarget.height):Y&&=(J(I,`sceneCapture`,Y),G.current=null,null);let be=Y??O.rawSceneTarget;if(Y){let e=Math.max(1,Math.round(Y.width*_e)),t=Math.max(1,Math.round(Y.height*_e));Y.viewport.set(0,0,e,t),Y.scissor.set(0,0,e,t),Y.scissorTest=!0}I.setRenderTarget(be),I.clear();let xe=z.background;if(pe&&(K.environment&&bn(I,ce,K.environment.texture,[]),K.background&&bn(I,ce,K.background.texture,L,{chromaticAmount:me,chromaticAngle:i,fluidMaskTexture:j?.current??null}),z.background=null),P instanceof De&&P.applyBehindContentQuality(_e,l(ge,E)),Sn(I,z,V,P,B),z.background=xe,Y&&(Y.scissorTest=!1,Y.viewport.set(0,0,Y.width,Y.height),Y.scissor.set(0,0,Y.width,Y.height),ve(I,Y,O.rawSceneTarget,_e)),w)if(!hn(z))U.current&&=(J(I,H,U.current),null),W.current&&=(J(I,`dryDepth`,W.current),null),w.current=null;else{let e=U.current??=q(I,H,le.current.width,le.current.height),t=gn(z);if(t||e.samples>0)W.current&&=(J(I,`dryDepth`,W.current),null),t||wn(I,z,V,P,B,e);else{let t=W.current??=q(I,`dryDepth`,O.rawSceneTarget.width,O.rawSceneTarget.height);(t.width!==O.rawSceneTarget.width||t.height!==O.rawSceneTarget.height)&&(t.depthTexture=null,t.setSize(O.rawSceneTarget.width,O.rawSceneTarget.height));let n=ye?Math.max(1,Math.round(t.width*_e)):t.width,r=ye?Math.max(1,Math.round(t.height*_e)):t.height;ye&&(t.viewport.set(0,0,n,r),t.scissor.set(0,0,n,r),t.scissorTest=!0),wn(I,z,V,P,B,t),ye&&(t.scissorTest=!1,t.viewport.set(0,0,t.width,t.height),t.scissor.set(0,0,t.width,t.height)),yn(I,t,e,n,r)||wn(I,z,V,P,B,e)}Cn(I,z,V,e,t),w.current=e.texture}C&&(C.current=K.foreground?.texture??null),I.setClearColor(nn,he);let Se=t?O.renderBloom(I):null;oe.current.scrollVelocity=A.current.scrollVelocity||ae();let X=oe.current.cameraMotion;X.bloomEnabled=t,X.afterimageEnabled=p,X.afterimageStrength=m,X.afterimageDamp=h,X.afterimageScrollFadeLerp=g,X.afterimageThreshold=_,X.vignetteEnabled=o,X.vignetteAmount=s,X.vignetteRadius=c,X.vignetteSoftness=d,X.chromaticEnabled=!1,X.chromaticAmount=0,X.chromaticAngle=i,X.noiseEnabled=v,X.noiseAmount=y,X.noiseScale=b,O.updateCameraFade(V);let Ce=se.current;Ce.source=O.rawSceneTarget.texture,Ce.bloomTexture=Se,Ce.fluidMaskTexture=null,Ce.afterImageExcludeTexture=K.background?.texture??null,O.renderAfterImage(I,Ce);let we=p&&m>0||o&&s>0||v&&y>0||Se!==null&&O.getBloomOverlayOpacity(oe.current)>0?O.afterImageOldTexture??O.rawSceneTarget.texture:O.rawSceneTarget.texture,Te=f?f.opacity*(1-x.smoothstep(e,f.fadeStartProgress,f.fadeEndProgress)):0;S.current=O.renderCrossFadeTransition(I,we,Te,f?.width??1,f?.height??1,f?.rounded??0,f?.blur??.08,f?.color??an)??we,I.setRenderTarget(null)},0),(0,Q.jsx)(Qt,{ref:F,bloom:e,maxDpr:en,dpr:T.main})}var En={visibility:1,pointSizeScale:1,introColorMix:0,timeScale:1,driveFluid:!0,scrollVelocity:0},Dn=`#0a0a14`,On={position:[0,0,0],rotation:[0,0,0]};function kn(e){return{...e.environment}}function An(e,t,n){return!n||!t?e:[(e?.[0]??0)+t[0],(e?.[1]??0)+t[1],(e?.[2]??0)+t[2]]}function jn(e){return{position:e.camera.position,target:e.camera.target,animation:e.camera.animation??`scrollDrift`,fov:e.camera.fov,mobileFov:e.camera.mobileFov,positionOffset:e.camera.positionOffset,mobilePositionOffset:e.camera.mobilePositionOffset,rotationOffset:e.camera.rotationOffset,mobileRotationOffset:e.camera.mobileRotationOffset,pointerInfluence:e.camera.pointerInfluence,scrollDrift:e.camera.scrollDrift}}function Mn(e){return{...En,pointSizeScale:e.pointcloud.pointSizeScale??1,position:e.pointcloud.position?[e.pointcloud.position.x,e.pointcloud.position.y,e.pointcloud.position.z]:void 0,rotation:e.pointcloud.rotation?[e.pointcloud.rotation.x,e.pointcloud.rotation.y,e.pointcloud.rotation.z]:void 0,scale:e.pointcloud.scale,mobile:e.pointcloud.mobile?{position:e.pointcloud.mobile.position?[e.pointcloud.mobile.position.x,e.pointcloud.mobile.position.y,e.pointcloud.mobile.position.z]:void 0,rotation:e.pointcloud.mobile.rotation?[e.pointcloud.mobile.rotation.x,e.pointcloud.mobile.rotation.y,e.pointcloud.mobile.rotation.z]:void 0}:void 0,opacity:e.pointcloud.opacity,exposure:0,transparent:e.pointcloud.transparent??!0,blendMode:e.pointcloud.blendMode,simplePoints:!e.pointcloud.fluid.enabled,randomize:e.pointcloud.randomize?[e.pointcloud.randomize.x,e.pointcloud.randomize.y,e.pointcloud.randomize.z]:void 0,cameraFade:e.pointcloud.cameraFade}}function Nn(e){let{bloom:t,chromatic:n,vignette:r,afterimage:i,noise:a,toneMapping:o,toneMappingExposure:s}=e.postprocessing;return{bloom:t,bloomEnabled:t.enabled,chromaticEnabled:n.enabled,chromaticAmount:n.amount,chromaticAngle:n.angle,vignetteEnabled:r.enabled,vignetteAmount:r.amount,vignetteRadius:r.radius,vignetteSoftness:r.softness,afterimageEnabled:i.enabled,afterimageStrength:i.strength,afterimageDamp:i.damp,afterimageScrollFadeLerp:c.afterimageScrollFadeLerp,afterimageThreshold:i.threshold,noiseEnabled:a.enabled,noiseAmount:a.amount,noiseScale:a.scale,toneMapping:o,toneMappingExposure:s}}function Pn(e){return e.videoLightVolume??null}function Fn(e){return e.foregroundVideoLightVolume??null}function In({preset:e,camera:t=jn(e),cameraDollyOffset:n=0,cameraDollyTransitionOffset:i=0,postprocessing:a=Nn(e),pointCloud:o=Mn(e),backgroundDarken:s=0,sceneTransform:c=On,videoLightVolume:l=Pn(e),foregroundVideoLightVolume:u=Fn(e),sdfs:d=e.sdfs,sdfHelpers:p=!1,fboDpr:m,renderScale:h=1,transition:g=0,progress:y=0,screenOffset:b=0,behindContent:x=e.behindContent,dryLayerMsaa:C=!0,motion:w,loadingHandle:T,onPointCloudLoad:ee,onPointCloudError:E,mousePointerEnabled:D=!0,subSceneContent:O}){let k=kn(e),A=r(e=>e.isMobile),j=r(e=>e.isLandscapeMobile),M=(0,Z.useMemo)(()=>({background:Math.max(.05,m?.background??_.background),main:Math.max(.05,m?.main??_.main),foreground:Math.max(.05,m?.foreground??_.foreground)}),[m?.background,m?.foreground,m?.main]),te=Math.min(Math.max(h,.01),1),P=Math.min(M.main,en),ne=(0,Z.useRef)(null),F=(0,Z.useRef)(null),I=v(),re=(0,Z.useRef)(null),R=(0,Z.useRef)(null),[z,ie]=(0,Z.useState)(0);(0,Z.useEffect)(()=>{ne.current=null,F.current=null,ie(e=>e+1)},[e.id]);let ae=(0,Z.useCallback)(e=>{ne.current=e,ie(e=>e+1),ee?.(e)},[ee]),se=(0,Z.useRef)({transition:g,progress:y,scrollVelocity:o.scrollVelocity,screenOffset:b});w||(se.current.transition=g,se.current.progress=y,se.current.scrollVelocity=o.scrollVelocity,se.current.screenOffset=b);let H=w??se,W=(0,Z.useMemo)(()=>new N,[]),le=(0,Z.useMemo)(()=>{let e=new L;return e.name=`SectionScene content transform`,e},[]),G=(0,Z.useMemo)(()=>new S(50,1,.1,100),[]),ue=(0,Z.useMemo)(()=>{let e=new L;return e.name=`SectionScene camera rig`,e.userData[ce]=!0,e},[]);(0,Z.useEffect)(()=>(G.removeFromParent(),()=>{G.removeFromParent()}),[G]);let[de,fe,pe]=c.position,[me,K,q]=c.rotation;(0,Z.useEffect)(()=>{le.position.set(de,fe,pe),le.rotation.set(me,K,q),le.updateMatrixWorld(!0)},[le,de,fe,pe,me,K,q]);let ge=B(e=>e.size);(0,Z.useEffect)(()=>{G.aspect=ge.width/ge.height,G.updateProjectionMatrix()},[G,ge]);let J=(0,Z.useRef)(null),_e=(0,Z.useRef)(null),ve=(0,Z.useRef)(null),ye=k.bgMode,Y=ye===`hdr`||ye===void 0&&k.background,xe=Y||ye===void 0?`none`:ye===`solid`?`solid`:`linear`,Se=(0,Z.useMemo)(()=>({mode:xe,color1:k.bgColor1??Dn,color2:k.bgColor2??Dn,color3:f({bgColor2:k.bgColor2,bgColor3:k.bgColor3,bgGradientPoints:k.bgGradientPoints},Dn),angle:k.bgAngle??0,smooth:k.bgSpread??50,pointCount:k.bgGradientPoints??2,bias1:k.bgBias1??0,bias2:k.bgBias2??0,toneMapping:a.toneMapping,toneMappingExposure:a.toneMappingExposure,darken:s}),[a.toneMapping,a.toneMappingExposure,xe,k.bgColor1,k.bgColor2,k.bgColor3,k.bgAngle,k.bgSpread,k.bgGradientPoints,k.bgBias1,k.bgBias2,s]),Ce=(0,Z.useRef)(Se);Ce.current=Se;let we=(0,Z.useRef)(a.introTransition??null);we.current=a.introTransition??null;let Te=(0,Z.useRef)({darken:x.darken,saturation:x.saturation});Te.current.darken=x.darken,Te.current.saturation=x.saturation;let Ee=(0,Z.useRef)(+!l),De=(0,Z.useMemo)(()=>qe(J,Ce,_e,ve,{motionRef:H,paramsRef:Te},we,Ee),[H]),Oe=!!(A||j),ke=(0,Z.useMemo)(()=>An(o.position,o.mobile?.position,Oe),[Oe,o.mobile?.position,o.position]),je=(0,Z.useMemo)(()=>An(o.rotation,o.mobile?.rotation,Oe),[Oe,o.mobile?.rotation,o.rotation]);return(0,Z.useEffect)(()=>()=>De.dispose(),[De]),(0,Q.jsxs)(Q.Fragment,{children:[V((0,Q.jsxs)(X,{mouseEnabled:D,children:[(0,Q.jsx)(`primitive`,{object:ue}),(0,Q.jsx)(U,{cameraObject:G,cameraRigObject:ue,position:t.position,target:t.target,fov:t.fov,mobileFov:t.mobileFov,mobileFovMultiplier:t.mobileFovMultiplier,positionOffset:t.positionOffset,mobilePositionOffset:t.mobilePositionOffset,rotationOffset:t.rotationOffset,mobileRotationOffset:t.mobileRotationOffset}),(0,Q.jsx)(It,{cameraObject:G,cameraRigObject:ue,position:t.position,target:t.target,animation:t.animation,positionOffset:t.positionOffset,mobilePositionOffset:t.mobilePositionOffset,rotationOffset:t.rotationOffset,mobileRotationOffset:t.mobileRotationOffset,pointerInfluence:t.pointerInfluence,behindPointerInfluence:x.pointerInfluence,scrollDrift:t.scrollDrift,motion:H,cameraDollyOffset:n,cameraDollyTransitionOffset:i}),(0,Q.jsxs)(`primitive`,{object:le,children:[(0,Q.jsx)(be,{url:k.url,background:Y,blur:k.blur,darken:k.darken,rotation:k.rotation}),(0,Q.jsx)(oe,{fluid:e.pointcloud.fluid,fluidVelocityRef:F,driveFluid:o.driveFluid,scrollVelocity:o.scrollVelocity,motion:H}),l&&(0,Q.jsx)(Z.Suspense,{fallback:null,children:(0,Q.jsx)(Ct,{sourceUrl:l.videoUrl,ktx2Url:l.ktx2Url,depthMapUrl:l.depthMapUrl,settings:l,groupRef:re,behindSpeed:x.speed,quality:I,timeScale:l.timeScale??1,motion:H,fluidVelocityRef:F,externalLoadFadeRef:Ee})}),u&&(0,Q.jsx)(Z.Suspense,{fallback:null,children:(0,Q.jsx)(Ct,{sourceUrl:u.videoUrl,ktx2Url:u.ktx2Url,depthMapUrl:u.depthMapUrl,settings:u,groupRef:R,behindSpeed:x.speed,quality:I,timeScale:u.timeScale??1,motion:H,fluidVelocityRef:F})}),(0,Q.jsx)(Z.Suspense,{fallback:null,children:(0,Q.jsx)(Ae,{pointcloud:e.pointcloud,id:e.id,motion:H,fluidVelocityRef:F,visibility:o.visibility,pointSizeScale:o.pointSizeScale??1,position:ke,rotation:je,scale:o.scale,opacity:o.opacity,exposure:o.exposure,transparent:o.transparent,blendMode:o.blendMode,simplePoints:o.simplePoints,randomize:o.randomize,cameraFade:o.cameraFade,introColorMix:o.introColorMix,timeScale:o.timeScale,behindSpeed:x.speed,reduceQualityBehind:x.reduceQuality,behindOffset:x.offset,renderDpr:P,renderScale:te,parentObject:le,onLoad:ae,onError:E,loadingHandle:T,children:(0,Q.jsx)(Me,{pointCloudRef:ne,pointCloudVersion:z,sdfs:d,showHelpers:p,children:(0,Q.jsx)(Re,{value:F,children:O})})})})]}),(0,Q.jsx)(Tn,{bloom:a.bloom,bloomEnabled:a.bloomEnabled,chromaticEnabled:a.chromaticEnabled,chromaticAmount:a.chromaticAmount,chromaticAngle:a.chromaticAngle,vignetteEnabled:a.vignetteEnabled,vignetteAmount:a.vignetteAmount,vignetteRadius:a.vignetteRadius,vignetteSoftness:a.vignetteSoftness,heroBottomGradient:a.heroBottomGradient,afterimageEnabled:a.afterimageEnabled,afterimageStrength:a.afterimageStrength,afterimageDamp:a.afterimageDamp,afterimageScrollFadeLerp:a.afterimageScrollFadeLerp,afterimageThreshold:a.afterimageThreshold,noiseEnabled:a.noiseEnabled,noiseAmount:a.noiseAmount,noiseScale:a.noiseScale,toneMapping:a.toneMapping,toneMappingExposure:a.toneMappingExposure,outputTextureRef:J,foregroundTextureRef:_e,dryTextureRef:O?ve:void 0,fboDpr:M,renderScale:te,reduceQualityBehind:x.reduceQuality,behindOffset:x.offset,dryLayerMsaa:C,transparentBackground:Se.mode!==`none`,motion:H,fluidVelocityRef:F,pointCloudRef:ne,foregroundVideoLightVolumeRef:R,videoLightVolumeRef:re,renderScene:W,renderCamera:G})]}),W,{scene:W,camera:G}),(0,Q.jsx)(`primitive`,{object:De.mesh}),(0,Q.jsx)(he,{scene:W})]})}export{He as a,$ as i,Mn as n,Be as o,Nn as r,In as t};
//# sourceMappingURL=SectionScene-BX-Lcsop.js.map