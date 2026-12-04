import{n as e}from"./rolldown-runtime-aKtaBQYM.js";import{n as t,o as n,r,t as i}from"./colorCorrections-skDkK1WA.js";import{d as a,u as o}from"./presets-BdwQB_Rb.js";import{$a as s,$n as c,A as l,Dr as u,Dt as d,E as f,Ft as p,G as m,Hn as h,Nr as g,Qi as _,Sr as ee,U as te,Wn as ne,Yi as v,Zi as y,dn as b,eo as re,fn as x,j as S,jt as C,nr as ie}from"./three.core-DVcoLpfz.js";import{t as w}from"./compileOffscreen-CAKaybtp.js";import{t as ae}from"./prewarmAtRest-Bydh_e_j.js";import{t as oe}from"./sharedZeroTexture-C5JcVREk.js";function se(){let e=globalThis.navigator?.connection;return{visibilityState:globalThis.document?.visibilityState,...e?{networkEffectiveType:e.effectiveType,networkSaveData:e.saveData,networkDownlink:e.downlink}:{}}}function ce(e){let t=performance.now()-e;return Math.max(0,Math.round(t))}function T(e,t){return Object.assign(e,{assetTelemetry:t}),e}function le(e){let t=e?.assetTelemetry;return t&&typeof t==`object`?t:{}}var ue=1024,de=.25;function E(e){return!e||!Number.isFinite(e)?1:1+(Math.max(1,ue/e)-1)*de}var fe={source512:E(512),source256:E(256)},pe=.01,me={256:256,512:512,1024:1024,full:1024,center:512},he={3:`512`,2:`512`,1:`256`,0:`256`};function ge(e,t){if(e.length===0)throw Error(`resolveCloudAsset: sources must not be empty`);let n=he[t],r=me[n],i=_e(e,r);return{asset:i.src,textureSize:i.resolution,preferredResolution:n}}function _e(e,t){let n,r,i;for(let a of e)a.resolution===t?n=a:a.resolution>t&&(!r||a.resolution<r.resolution)&&(r=a),(!i||a.resolution>i.resolution)&&(i=a);return n??r??i}var D=new WeakMap,ve=class extends ne{constructor(e){super(e),this.decoderPath=``,this.decoderConfig={},this.decoderBinary=null,this.decoderPending=null,this.workerLimit=4,this.workerPool=[],this.workerNextTaskID=1,this.workerSourceURL=``,this.defaultAttributeIDs={position:`POSITION`,normal:`NORMAL`,color:`COLOR`,uv:`TEX_COORD`},this.defaultAttributeTypes={position:`Float32Array`,normal:`Float32Array`,color:`Float32Array`,uv:`Float32Array`}}setDecoderPath(e){return this.decoderPath=e,this}setDecoderConfig(e){return this.decoderConfig=e,this}setWorkerLimit(e){return this.workerLimit=e,this}load(e,t,n,r){let i=new p(this.manager);i.setPath(this.path),i.setResponseType(`arraybuffer`),i.setRequestHeader(this.requestHeader),i.setWithCredentials(this.withCredentials),i.load(e,e=>{this.parse(e,t,r)},n,r)}parse(e,t,n=()=>{}){this.decodeDracoFile(e,t,null,null,v,n).catch(n)}decodeDracoFile(e,t,n,r,i=h,a=()=>{}){let o={attributeIDs:n||this.defaultAttributeIDs,attributeTypes:r||this.defaultAttributeTypes,useUniqueIDs:!!n,vertexColorSpace:i};return this.decodeGeometry(e,o).then(t).catch(a)}decodeGeometry(e,t){let n=JSON.stringify(t);if(D.has(e)){let t=D.get(e);if(t.key===n)return t.promise;if(e.byteLength===0)throw Error(`THREE.DRACOLoader: Unable to re-decode a buffer with different settings. Buffer has already been transferred.`)}let r,i=this.workerNextTaskID++,a=e.byteLength,o=this._getWorker(i,a).then(n=>(r=n,new Promise((n,a)=>{r._callbacks[i]={resolve:n,reject:a},r.postMessage({type:`decode`,id:i,taskConfig:t,buffer:e},[e])}))).then(e=>this._createGeometry(e.geometry));return o.catch(()=>!0).then(()=>{r&&i&&this._releaseTask(r,i)}),D.set(e,{key:n,promise:o}),o}_createGeometry(e){let t=new S;e.index&&t.setIndex(new l(e.index.array,1));for(let n=0;n<e.attributes.length;n++){let{name:r,array:i,itemSize:a,stride:o,vertexColorSpace:s}=e.attributes[n],c;c=a===o?new l(i,a):new x(new b(i,o),a,0),r===`color`&&(this._assignVertexColorSpace(c,s),c.normalized=!(i instanceof Float32Array)),t.setAttribute(r,c)}return t}_assignVertexColorSpace(e,t){if(t!==`srgb`)return;let n=new te;for(let t=0,r=e.count;t<r;t++)n.fromBufferAttribute(e,t),m.colorSpaceToWorking(n,v),e.setXYZ(t,n.r,n.g,n.b)}_loadLibrary(e,t){let n=new p(this.manager);return n.setPath(this.decoderPath),n.setResponseType(t),n.setWithCredentials(this.withCredentials),new Promise((t,r)=>{n.load(e,t,void 0,r)})}preload(){return this._initDecoder(),this}_initDecoder(){if(this.decoderPending)return this.decoderPending;let e=typeof WebAssembly!=`object`||this.decoderConfig.type===`js`,t=[];return e?t.push(this._loadLibrary(`draco_decoder.js`,`text`)):(t.push(this._loadLibrary(`draco_wasm_wrapper.js`,`text`)),t.push(this._loadLibrary(`draco_decoder.wasm`,`arraybuffer`))),this.decoderPending=Promise.all(t).then(t=>{let n=t[0];e||(this.decoderConfig.wasmBinary=t[1]);let r=ye.toString(),i=[`/* draco decoder */`,n,``,`/* worker */`,r.substring(r.indexOf(`{`)+1,r.lastIndexOf(`}`))].join(`
`);this.workerSourceURL=URL.createObjectURL(new Blob([i]))}),this.decoderPending}_getWorker(e,t){return this._initDecoder().then(()=>{if(this.workerPool.length<this.workerLimit){let e=new Worker(this.workerSourceURL);e._callbacks={},e._taskCosts={},e._taskLoad=0,e.postMessage({type:`init`,decoderConfig:this.decoderConfig}),e.onmessage=function(t){let n=t.data;switch(n.type){case`decode`:e._callbacks[n.id].resolve(n);break;case`error`:e._callbacks[n.id].reject(n);break;default:console.error(`THREE.DRACOLoader: Unexpected message, "`+n.type+`"`)}},this.workerPool.push(e)}else this.workerPool.sort(function(e,t){return e._taskLoad>t._taskLoad?-1:1});let n=this.workerPool[this.workerPool.length-1];return n._taskCosts[e]=t,n._taskLoad+=t,n})}_releaseTask(e,t){e._taskLoad-=e._taskCosts[t],delete e._callbacks[t],delete e._taskCosts[t]}debug(){console.log(`Task load: `,this.workerPool.map(e=>e._taskLoad))}dispose(){for(let e=0;e<this.workerPool.length;++e)this.workerPool[e].terminate();return this.workerPool.length=0,this.workerSourceURL!==``&&URL.revokeObjectURL(this.workerSourceURL),this}};function ye(){let e,t;onmessage=function(r){let i=r.data;switch(i.type){case`init`:e=i.decoderConfig,t=new Promise(function(t){e.onModuleLoaded=function(e){t({draco:e})},DracoDecoderModule(e)});break;case`decode`:let r=i.buffer,a=i.taskConfig;t.then(e=>{let t=e.draco,o=new t.Decoder;try{let e=n(t,o,new Int8Array(r),a),s=e.attributes.map(e=>e.array.buffer);e.index&&s.push(e.index.array.buffer),self.postMessage({type:`decode`,id:i.id,geometry:e},s)}catch(e){console.error(e),self.postMessage({type:`error`,id:i.id,error:e.message})}finally{t.destroy(o)}});break}};function n(e,t,n,a){let o=a.attributeIDs,s=a.attributeTypes,c,l,u=t.GetEncodedGeometryType(n);if(u===e.TRIANGULAR_MESH)c=new e.Mesh,l=t.DecodeArrayToMesh(n,n.byteLength,c);else if(u===e.POINT_CLOUD)c=new e.PointCloud,l=t.DecodeArrayToPointCloud(n,n.byteLength,c);else throw Error(`THREE.DRACOLoader: Unexpected geometry type.`);if(!l.ok()||c.ptr===0)throw Error(`THREE.DRACOLoader: Decoding failed: `+l.error_msg());let d={index:null,attributes:[]};for(let n in o){let r=self[s[n]],l,u;if(a.useUniqueIDs)u=o[n],l=t.GetAttributeByUniqueId(c,u);else{if(u=t.GetAttributeId(c,e[o[n]]),u===-1)continue;l=t.GetAttribute(c,u)}let f=i(e,t,c,n,r,l);n===`color`&&(f.vertexColorSpace=a.vertexColorSpace),d.attributes.push(f)}return u===e.TRIANGULAR_MESH&&(d.index=r(e,t,c)),e.destroy(c),d}function r(e,t,n){let r=n.num_faces()*3,i=r*4,a=e._malloc(i);t.GetTrianglesUInt32Array(n,i,a);let o=new Uint32Array(e.HEAPF32.buffer,a,r).slice();return e._free(a),{array:o,itemSize:1}}function i(e,t,n,r,i,o){let s=n.num_points(),c=o.num_components(),l=a(e,i),u=c*i.BYTES_PER_ELEMENT,d=Math.ceil(u/4)*4,f=d/i.BYTES_PER_ELEMENT,p=s*u,m=s*d,h=e._malloc(p);t.GetAttributeDataArrayForAllPoints(n,o,l,p,h);let g=new i(e.HEAPF32.buffer,h,p/i.BYTES_PER_ELEMENT),_;if(u===d)_=g.slice();else{_=new i(m/i.BYTES_PER_ELEMENT);let e=0;for(let t=0,n=g.length;t<n;t++){for(let n=0;n<c;n++)_[e+n]=g[t*c+n];e+=f}}return e._free(h),{name:r,count:s,itemSize:c,array:_,stride:f}}function a(e,t){switch(t){case Float32Array:return e.DT_FLOAT32;case Int8Array:return e.DT_INT8;case Int16Array:return e.DT_INT16;case Int32Array:return e.DT_INT32;case Uint8Array:return e.DT_UINT8;case Uint16Array:return e.DT_UINT16;case Uint32Array:return e.DT_UINT32}}}var be=8e3,xe=[250,1e3];function O(e){return e.reason??new DOMException(`The operation was aborted.`,`AbortError`)}function Se(e){if(e?.aborted)throw O(e)}function Ce(e,t){return new Promise((n,r)=>{let i=()=>{clearTimeout(a),r(O(t))},a=setTimeout(()=>{t?.removeEventListener(`abort`,i),n()},e);t?.addEventListener(`abort`,i,{once:!0})})}async function k(e,t={}){let{signal:n,retryDelaysMs:r=xe}=t;for(let t=0;;t++){Se(n);try{return await e()}catch(e){if(n?.aborted||t>=r.length)throw e;await Ce(r[t],n)}}}function A(e,t={}){let{timeoutMs:n=be,retryDelaysMs:r}=t;return k(async()=>{let t=new AbortController,r=setTimeout(()=>t.abort(new DOMException(`fetch timeout`,`TimeoutError`)),n);try{return await fetch(e,{signal:t.signal})}finally{clearTimeout(r)}},{retryDelaysMs:r})}var j="let e=null;const t=self;t.onmessage=async e=>{let{id:i}=e.data;try{let a=`buffer`in e.data?await r(e.data.buffer):n(e.data);t.postMessage({id:i,result:a},[a.positions.buffer,a.colors.buffer])}catch(e){t.postMessage({id:i,error:e instanceof Error?e.message:String(e)})}};function n(e){return{positions:a(e.posBytes,e.meta),colors:o(e.y,e.cb,e.cr,e.meta),count:e.meta.N,bounds:{min:[e.meta.bbox[0],e.meta.bbox[1],e.meta.bbox[2]],max:[e.meta.bbox[3],e.meta.bbox[4],e.meta.bbox[5]]}}}async function r(e){let t=new Uint8Array(e),r=new DataView(t.buffer,t.byteOffset,4).getUint32(0,!0),a=JSON.parse(new TextDecoder().decode(t.slice(4,4+r)));if(!a.format?.startsWith(`mdpc-`))throw Error(`Unsupported MDPC format: ${a.format}`);let o=4+r,s=t.slice(o,o+a.posLen);o+=a.posLen;let c=t.slice(o,o+a.yLen);o+=a.yLen;let l=t.slice(o,o+a.cbLen);o+=a.cbLen;let u=t.slice(o,o+a.crLen),[d,f,p,m]=await Promise.all([i(s,a.codec),i(c,a.codec),i(l,a.codec),i(u,a.codec)]);return n({id:0,meta:a,posBytes:d,y:f,cb:p,cr:m})}async function i(t,n){let r=n===`deflate`?`deflate`:`br`,i=globalThis.DecompressionStream;if(i)try{let e=new Uint8Array(t.byteLength);e.set(t);let n=new Blob([e.buffer]).stream().pipeThrough(new i(r));return new Uint8Array(await new Response(n).arrayBuffer())}catch(e){if(r===`deflate`)throw e}else if(r===`deflate`)throw Error(`DecompressionStream is unavailable for deflate streams`);e??=import(`https://cdn.jsdelivr.net/npm/brotli-wasm@3.0.1/index.web.js`).then(async e=>{let t=await(e.default??e);if(typeof t?.decompress!=`function`)throw Error(`brotli-wasm did not expose decompress()`);return t});let a=(await e).decompress(t);return a instanceof Uint8Array?a:new Uint8Array(a)}function a(e,t){let[n,r,i,a,o,s]=t.bbox,c=(1<<t.qpPos)-1,l=(a-n)/c,u=(o-r)/c,d=(s-i)/c,f=new Float32Array(t.N*3),p=0n,m=0;for(let a=0;a<t.N;a+=1){let o=0n,s=0n;for(;;){let t=e[m++]??0;if(o|=BigInt(t&127)<<s,!(t&128))break;s+=7n}p+=o;let c=0,h=0,g=0;for(let e=0;e<t.qpPos;e+=1)p>>BigInt(e*3)&1n&&(c|=1<<e),p>>BigInt(e*3+1)&1n&&(h|=1<<e),p>>BigInt(e*3+2)&1n&&(g|=1<<e);f[a*3]=n+c*l,f[a*3+1]=r+h*u,f[a*3+2]=i+g*d}return f}function o(e,t,n,r){let i=new Float32Array(r.N*3);for(let a=0;a<r.N;a+=1){let o=e[a]??0,c=(t[Math.min(t.length-1,Math.floor(a/r.chromaSub))]??128)-128,l=(n[Math.min(n.length-1,Math.floor(a/r.chromaSub))]??128)-128;i[a*3]=s((o+1.402*l)/255),i[a*3+1]=s((o-.344136*c-.714136*l)/255),i[a*3+2]=s((o+1.772*c)/255)}return i}function s(e){return e<0?0:e>1?1:e}",M=typeof self<`u`&&self.Blob&&new Blob([`URL.revokeObjectURL(import.meta.url);`,j],{type:`text/javascript;charset=utf-8`});function we(e){let t;try{if(t=M&&(self.URL||self.webkitURL).createObjectURL(M),!t)throw``;let n=new Worker(t,{type:`module`,name:e?.name});return n.addEventListener(`error`,()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),n}catch{return new Worker(`data:text/javascript;charset=utf-8,`+encodeURIComponent(j),{type:`module`,name:e?.name})}}var N=`Unsupported MDPC deflate stream: DecompressionStream('deflate') is unavailable in this browser`,P=null,F=1,I=new Map,Te=1e4,L=null;async function Ee(e,t={}){let n=await A(e);if(!n.ok)throw T(Error(`Failed to fetch ${e}: ${n.status}`),{assetUrl:e,phase:`mdpc-fetch`});let r;try{r=await n.arrayBuffer()}catch(t){throw T(t instanceof Error?t:Error(String(t)),{assetUrl:e,phase:`mdpc-read`})}let i=r.byteLength,{meta:a,metaLen:o}=ke(r,e);Ae(a,e);let s=await je(r,a,o),c=s?await ze(s,e):await Re(r,e);return{...t.orientAsConverted??e.includes(`/converted/`)?De(c):c,byteSize:i,hasColors:!0}}function De(e){let t=new Float32Array(e.positions);for(let n=0;n<e.count;n++){let e=n*3;t[e+1]=-t[e+1],t[e+2]=-t[e+2]}return{...e,positions:t,bounds:{min:[e.bounds.min[0],-e.bounds.max[1],-e.bounds.max[2]],max:[e.bounds.max[0],-e.bounds.min[1],-e.bounds.min[2]]}}}function Oe(){return globalThis.DecompressionStream}function ke(e,t){try{let t=new Uint8Array(e),n=new DataView(t.buffer,t.byteOffset,4).getUint32(0,!0),r=JSON.parse(new TextDecoder().decode(t.slice(4,4+n)));if(!r.format?.startsWith(`mdpc-`))throw Error(`Unsupported MDPC format: ${r.format}`);return{meta:r,metaLen:n}}catch(e){throw T(e instanceof Error?e:Error(String(e)),{assetUrl:t,phase:`mdpc-parse`})}}function Ae(e,t){if(e.codec!==`deflate`)return;let n=Oe();if(!L||L.Ctor!==n)try{if(!n)throw Error(`missing constructor`);new n(`deflate`),L={Ctor:n,supported:!0}}catch{L={Ctor:n,supported:!1}}if(!L.supported)throw T(Error(N),{assetUrl:t,phase:`mdpc-unsupported-decompression-stream`,decodeKind:`mdpc-native-preflight`,mdpcFormat:e.format,mdpcCodec:e.codec,decompressionFormat:`deflate`})}async function je(e,t,n){let r=Oe();if(!r)return null;try{let i=new Uint8Array(e),a=t.codec===`deflate`?`deflate`:`br`,o=4+n,s=i.slice(o,o+t.posLen);o+=t.posLen;let c=i.slice(o,o+t.yLen);o+=t.yLen;let l=i.slice(o,o+t.cbLen);o+=t.cbLen;let u=i.slice(o,o+t.crLen),[d,f,p,m]=await Promise.all([R(s,r,a),R(c,r,a),R(l,r,a),R(u,r,a)]);return{meta:t,posBytes:d,y:f,cb:p,cr:m}}catch{return null}}async function R(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=new Blob([r.buffer]).stream().pipeThrough(new t(n));return new Uint8Array(await new Response(i).arrayBuffer())}function z(e,t){return{assetUrl:e.url,phase:t,decodeKind:e.decodeKind,mdpcElapsedMs:ce(e.startedAt)}}function Me(e,t){return e===`DecompressionStream is unavailable for deflate streams`?T(Error(N),{...z(t,`mdpc-unsupported-decompression-stream`),mdpcCodec:`deflate`,decompressionFormat:`deflate`}):T(Error(e),{...z(t,`mdpc-decode`)})}function Ne(e){for(let t of I.values())t.reject(e(t));I.clear()}function Pe(){P?.terminate(),P=null}function Fe(e,t){return e*(t+1)}function Ie(e,t){return setTimeout(()=>{I.has(e)&&(Pe(),Ne(e=>T(Error(`MDPC worker decode timeout after ${t}ms`),{...z(e,`mdpc-decode-timeout`),mdpcTimeoutMs:t})))},t)}function Le(e,t,n,r,i,a){I.set(e,{resolve:e=>{clearTimeout(t),n(e)},reject:e=>{clearTimeout(t),r(e)},url:i,decodeKind:a,startedAt:performance.now()})}function Re(e,t){let n=F++,r=Be();return new Promise((i,a)=>{let o=Fe(Te,I.size),s=Ie(n,o);Le(n,s,i,a,t,`mdpc-worker`),r.postMessage({id:n,buffer:e},[e])})}function ze(e,t){let n=F++,r=Be();return new Promise((i,a)=>{let o=Fe(Te,I.size),s=Ie(n,o);Le(n,s,i,a,t,`mdpc-native-streams-worker`),r.postMessage({id:n,...e},[e.posBytes.buffer,e.y.buffer,e.cb.buffer,e.cr.buffer])})}function Be(){if(P)return P;let e=new we;return e.onmessage=e=>{let t=I.get(e.data.id);if(t){if(I.delete(e.data.id),e.data.error){t.reject(Me(e.data.error,t));return}t.resolve(e.data.result)}},e.onerror=e=>{let t=e.filename?`${e.filename}:${e.lineno??`?`}:${e.colno??`?`}`:`unknown location`,n=e.message||`MDPC worker failed at ${t}`;Ne(e=>T(Error(n),{...z(e,`mdpc-worker-error`),workerLocation:t})),Pe()},P=e,e}var B=10,Ve=[`Int8Array`,`Uint8Array`,`Uint8ClampedArray`,`Int16Array`,`Uint16Array`,`Int32Array`,`Uint32Array`,`Float32Array`,`Float64Array`],V=null,H=new Map,U=new Map;async function He(e,t={}){if(H.has(e)){let n=U.get(e);return t.orientAsConverted!==void 0&&n!==void 0&&t.orientAsConverted!==n&&`${e}${n}${t.orientAsConverted}`,H.get(e)}U.set(e,t.orientAsConverted);let n=/^(https?|blob):/.test(e),r=(async()=>{if(n)return Ue(e,t.orientAsConverted);try{return await Ee(`/pointclouds/${e}.mdpc`,{orientAsConverted:t.orientAsConverted})}catch{`${e}`}let r=`/pointclouds/${e}.bin`;if(await We(r))return Ke(r);throw Error(`Pointcloud not found: ${e} (no .mdpc or .bin)`)})();return H.set(e,r),r.catch(()=>{H.get(e)===r&&(H.delete(e),U.delete(e))}),r}var W=/\.(mdpc|bin)(?=[?#]|$)/;async function Ue(e,t){let n=W.test(e)?[e.replace(W,`.bin`),e.replace(W,`.mdpc`)]:[e],r;for(let e=0;e<n.length;e++)try{return await Ee(n[e],{orientAsConverted:t})}catch(t){r=t,e<n.length-1&&`${n[e]}${n[e+1]}`}throw r instanceof Error?r:Error(`Failed to load pointcloud: ${e}`)}async function We(e){try{let t=await fetch(e,{method:`HEAD`,signal:AbortSignal.timeout(be)});return t.ok?!(t.headers.get(`content-type`)??``).startsWith(`text/html`):!1}catch{return!1}}function Ge(){return V||(V=new ve,V.setDecoderPath(`/draco/`),V.setDecoderConfig({type:`wasm`}),V.preload()),V}async function Ke(e){let t=await A(e);if(!t.ok)throw Error(`Failed to fetch ${e}: ${t.status}`);let n=await t.arrayBuffer(),r=new TextDecoder,i=parseInt(r.decode(n.slice(0,B)),10);if(!Number.isFinite(i)||i<=0)throw Error(`Invalid point cloud header: ${e}`);let a=JSON.parse(r.decode(n.slice(B,B+i))),o={},s={};if(Array.isArray(a.attributes))for(let e=0;e<a.attributes.length;e++){let[t,n]=a.attributes[e];o[t]=e,s[t]=Ve[n]??`Float32Array`}else if(a.format===`draco-pointcloud`&&a.attributes)o.position=0,o.color=1,s.position=`Float32Array`,s.color=`Float32Array`;else throw Error(`Unsupported point cloud metadata: ${e}`);return{...qe(await Ge().decodeGeometry(n.slice(B+i),{attributeIDs:o,attributeTypes:s,useUniqueIDs:!0}),Je(a.bounds)),byteSize:n.byteLength}}function qe(e,t){let n=e.getAttribute(`position`)??e.getAttribute(`positions`);if(!n)throw Error(`Point cloud has no position attribute`);let r=n.array instanceof Float32Array?n.array:new Float32Array(n.array),i=r.length/3,a=e.getAttribute(`color`)??e.getAttribute(`colors`),o=new Float32Array(i*3),s=!1;if(a){let e=a.array,t=a.array instanceof Uint8Array?1/255:a.array instanceof Uint16Array?1/65535:1;o=new Float32Array(e.length);for(let n=0;n<e.length;n++)o[n]=(e[n]??0)*t;s=Qe(o)}return s||o.fill(1),e.dispose(),{positions:r,colors:o,count:i,hasColors:s,bounds:t}}function Je(e){if(!e||typeof e!=`object`)return;let t=e;if(!(!Ye(t.min)||!Ye(t.max)))return{min:t.min,max:t.max}}function Ye(e){return Array.isArray(e)&&e.length===3&&e.every(e=>typeof e==`number`&&Number.isFinite(e))}function Xe(e,t){let n=Math.random();if(!e.cdf||t<=0||Math.random()>t)return Math.floor(n*e.count);let r=0,i=e.cdf.length-1;for(;r<i;){let t=r+i>>1;e.cdf[t]<n?r=t+1:i=t}return r}function Ze(e,t){let n=new Float32Array(e.positions),r=e.bounds?new s(...e.bounds.min):new s(1/0,1/0,1/0),i=e.bounds?new s(...e.bounds.max):new s(-1/0,-1/0,-1/0);if(!e.bounds)for(let t=0;t<e.count;t++){let e=n[t*3],a=n[t*3+1],o=n[t*3+2];e<r.x&&(r.x=e),e>i.x&&(i.x=e),a<r.y&&(r.y=a),a>i.y&&(i.y=a),o<r.z&&(r.z=o),o>i.z&&(i.z=o)}let a=new s().subVectors(i,r),o=new s().addVectors(r,i).multiplyScalar(.5),c=t*2/(Math.max(a.x,a.y,a.z)||1);for(let t=0;t<e.count;t++)n[t*3]=(n[t*3]-o.x)*c,n[t*3+1]=(n[t*3+1]-o.y)*c,n[t*3+2]=(n[t*3+2]-o.z)*c;return n}function Qe(e){let t=-1/0,n=1/0;for(let r=0;r<e.length;r++){let i=e[r];if(!Number.isFinite(i))return!1;i<n&&(n=i),i>t&&(t=i)}return n>=0&&t<=1.5}var $e={off:0,dots:1,xLines:2,yLines:3,zLines:4,floorGrid:5,sphere:6,ripple:7,spokes:8,spiral:10},et=new Set([`xLines`,`yLines`,`zLines`,`floorGrid`]),tt=2.5,nt=Math.PI*2;function G(e){return $e[e]??$e.off}function rt(e,t){return`${e.layout}:${e.gridSize}:${e.layoutRadius}:${e.layoutThickness}:${e.layoutPreserveY}:${e.layoutTwist}:${e.layoutAmplitude}:${e.layoutFrequency}:${e.layoutSpokes}:${e.layoutRadialSpacing}:${e.layoutTurns}:${e.layoutHeight}:${t}`}function it(e,t,n){let r=new Float32Array(t*3),i=n.layout;if(i===`off`||i===`dots`)return r;let a=Math.max(Math.abs(n.gridSize),1e-4);return et.has(i)?(at(r,e,t,i,a),r):(ot(r,e,t,n,a),r)}function at(e,t,n,r,i){for(let a=0;a<n;a++){let n=a*3,o=t[n]??0,s=t[n+1]??0,c=t[n+2]??0,l=K(o,i),u=K(s,i),d=K(c,i);if(r===`xLines`)e[n]=o,e[n+1]=u,e[n+2]=d;else if(r===`yLines`)e[n]=l,e[n+1]=s,e[n+2]=d;else if(r===`zLines`)e[n]=l,e[n+1]=u,e[n+2]=c;else{let t=(s-u)**2+(c-d)**2,r=(o-l)**2+(s-u)**2;e[n]=r<t?l:o,e[n+1]=u,e[n+2]=r<t?c:d}}}function ot(e,t,n,r,i){let a=dt(t,n),o=new s,c=new s;for(let s=0;s<n;s++){let n=s*3;o.set(t[n]??0,t[n+1]??0,t[n+2]??0).sub(a.center).multiplyScalar(a.scale),r.layout===`sphere`?st(c,o,r):r.layout===`ripple`?ct(c,o,r,i):r.layout===`spokes`?lt(c,o,r):ut(c,o,r),c.divideScalar(a.scale).add(a.center),e[n]=c.x,e[n+1]=c.y,e[n+2]=c.z}}function st(e,t,n){let r=t.length(),i=Math.max(n.layoutRadius??4.5,.001),a=c.clamp(n.layoutThickness??.9,0,1),o=c.clamp(n.layoutPreserveY??.35,0,1),s=r>1e-4?e.copy(t).divideScalar(r):e.set(0,1,0);e.copy(s).multiplyScalar(c.lerp(i,r,a)),e.y=c.lerp(e.y,t.y,o),pt(e,e.y*(n.layoutTwist??0))}function ct(e,t,n,r){let i=K(Math.hypot(t.x,t.z),r),a=Math.atan2(t.z,t.x)+t.y*(n.layoutTwist??0),o=Math.sin(i*(n.layoutFrequency??11.5))*(n.layoutAmplitude??.16);e.set(Math.cos(a)*i,t.y+o,Math.sin(a)*i)}function lt(e,t,n){let r=nt/Math.max(n.layoutSpokes??24,3),i=K(Math.atan2(t.z,t.x)+t.y*(n.layoutTwist??0),r),a=n.layoutRadialSpacing??0,o=Math.hypot(t.x,t.z);a>1e-4&&(o=K(o,a)),e.set(Math.cos(i)*o,t.y,Math.sin(i)*o)}function ut(e,t,n){let r=c.clamp(t.y/5+.5,0,1),i=Math.max(n.layoutRadius??2.5,.001),a=Math.max(n.layoutHeight??5,.001),o=r*(n.layoutTurns??3)*nt+Math.hypot(t.x,t.z)*(n.layoutTwist??0);e.set(Math.cos(o)*i,(r-.5)*a,Math.sin(o)*i)}function dt(e,t){let n=ft(e,t,.001),r=n.getCenter(new s),i=n.getSize(new s),a=Math.max(i.x,i.y,i.z,1e-4);return{center:r,scale:tt*2/a}}function ft(e,t,n){let r=new f,i=new s;for(let n=0;n<t;n++){let t=n*3;i.set(e[t]??0,e[t+1]??0,e[t+2]??0),r.expandByPoint(i)}return r.min.set(Math.floor(r.min.x/n)*n-n,Math.floor(r.min.y/n)*n-n,Math.floor(r.min.z/n)*n-n),r.max.set(Math.ceil(r.max.x/n)*n+n,Math.ceil(r.max.y/n)*n+n,Math.ceil(r.max.z/n)*n+n),r}function K(e,t){return Math.round(e/t)*t}function pt(e,t){let n=Math.cos(t),r=Math.sin(t),i=e.x*n-e.z*r,a=e.x*r+e.z*n;e.x=i,e.z=a}var mt=`uniform float uTime;
uniform float uPointSize;
uniform float uDistanceSizeInfluence;
uniform float uDistanceSizeNear;
uniform float uDistanceSizeFar;
uniform float uDistanceSizeMax;
uniform float uPointSizeScale;
uniform float uDensityFillJitter;
uniform float uDensityFillPass;
uniform float uDensityFillPointSizeScale;
uniform float uMaxPointSize;
uniform float uSimplePoints;
uniform float uOpacity;
uniform float uExposure;
uniform float uTransparentPoints;
uniform vec3 uRandomize;
uniform float uCamFadeNear;
uniform float uCamFadeFar;
uniform float uCamFadeEnabled;
uniform float uDPR;
// Adaptive render scale (1 = full). gl_PointSize and uMaxPointSize are both in
// render-target device pixels; uDPR already carries renderScale into the point
// size, so the max-size ceiling is scaled here too to stay invariant on the
// upsampled quad (clamped near points pixelate with the scene, not balloon).
uniform float uRenderScale;
uniform float uFlowEnabled;
uniform float uFlowType;
uniform float uFlowStrength;
uniform float uFlowSpeed;
uniform float uFlowScale;
uniform float uFlowGridLayout;
uniform float uFlowGridEnabled;
uniform float uFlowGridSize;
uniform float uFlowGridStrength;
uniform vec3 uFlowGridMix;
uniform vec3 uFlowGridRotation;
uniform float uFlowConveyorEnabled;
uniform float uFlowConveyorSpeed;
uniform float uFlowConveyorDepth;
uniform vec3 uFlowConveyorAxis;
uniform float uFlowConveyorDistanceNear;
uniform float uFlowConveyorDistanceFar;
uniform float uFlowRandomnessExponent;
uniform float uFlowDistanceNear;
uniform float uFlowDistanceFar;
uniform sampler2D uFluidVelocity;
uniform float uFluidInfluence;
uniform float uTransitionYOffset;
uniform float uTransitionProgress;
uniform float uTransitionRestProgress;
uniform float uTransitionPow;
uniform float uIntroColorMix;
uniform float uSelectiveAmount;
uniform vec3 uSelectiveAdj[__POINTCLOUD_COLOR_CORRECTION_RANGE_COUNT__];
uniform float uAnchorHighlightOpacity;
uniform float uAnchorHighlightScale;
uniform vec3 uAnchorGlowPositions[8];
uniform float uAnchorGlowRadius;
uniform float uAnchorGlowStrength;
uniform float uAnchorGlowPulse[8];
uniform float uAnchorGlowStrumStrength;
const int SDF_SHAPE_COUNT = __SDF_SHAPE_COUNT__;
uniform int uSdfShapeCount;
uniform float uSdfShapeType[SDF_SHAPE_COUNT];
uniform float uSdfShapeStrength[SDF_SHAPE_COUNT];
uniform float uSdfShapeFalloff[SDF_SHAPE_COUNT];
uniform float uSdfShapeGradient[SDF_SHAPE_COUNT];
uniform float uSdfShapePolarity[SDF_SHAPE_COUNT];
uniform vec4 uSdfShapeParams[SDF_SHAPE_COUNT];
uniform vec4 uSdfShapeBounds[SDF_SHAPE_COUNT];
uniform mat4 uSdfShapeInverseMatrices[SDF_SHAPE_COUNT];

attribute float aSize;
attribute vec4 aRandom;
attribute float aAnchorHighlight;
attribute vec3 aLayoutTarget;

varying vec3 vCloudColor;
varying float vSplatSize;
varying vec3 vWorldPosition;
varying float vAnchorGlow;
varying float vProjectedPointSize;
varying float vCameraFade;
varying float vSparkleSeed;

const float ANCHOR_PROJECTED_POINT_SIZE = 2.0;
const float CONVEYOR_SPEED_SCALE = 0.6;

float hash(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
}

#if POINTCLOUD_USE_FLOW
float valueNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z
  );
}

vec3 curlNoise(vec3 p) {
  float e = 0.1;
  float n1 = valueNoise(p + vec3(0.0, e, 0.0));
  float n2 = valueNoise(p - vec3(0.0, e, 0.0));
  float a = (n1 - n2) / (2.0 * e);
  n1 = valueNoise(p + vec3(0.0, 0.0, e));
  n2 = valueNoise(p - vec3(0.0, 0.0, e));
  float b = (n1 - n2) / (2.0 * e);
  n1 = valueNoise(p + vec3(e, 0.0, 0.0));
  n2 = valueNoise(p - vec3(e, 0.0, 0.0));
  float c = (n1 - n2) / (2.0 * e);
  return normalize(vec3(a - b, b - c, c - a));
}

float applyFlow(inout vec3 pos, float distanceToCamera) {
  if (uFlowEnabled < 0.5 || uFlowStrength <= 0.0) return 1.0;
  float flowMask = smoothstep(uFlowDistanceFar, uFlowDistanceNear, distanceToCamera);
  if (flowMask <= 0.0001) return 1.0;
  float t = uTime * uFlowSpeed;
  float s = max(uFlowScale, 0.0001);
  float strength = uFlowStrength * flowMask;
  if (uFlowType < 2.5) {
    vec3 curl = curlNoise(pos * s + vec3(t * 0.08, t * 0.05, -t * 0.04));
    pos += curl * strength * 0.16 * (0.45 + aRandom.w);
    return 1.0;
  } else {
    float sparseMask = pow(aRandom.x, max(uFlowRandomnessExponent, 1.0));
    float rise = fract(t * 0.04 + pow(aRandom.y, 10.0) * 20.0);
    float lifeScale = smoothstep(0.0, 0.08, rise) * (1.0 - smoothstep(0.82, 1.0, rise));
    pos.y += rise * sparseMask * strength * 7.0 * mix(0.4, 1.2, aRandom.z);
    pos.y += sin(t + aRandom.x * 20.0) * sparseMask * strength * 0.08 * aRandom.w;
    return lifeScale;
  }
}
#endif

#if POINTCLOUD_USE_FLOW_LAYOUT
vec3 rotateX(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}

vec3 rotateY(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}

vec3 rotateZ(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
}

vec3 rotateGrid(vec3 p, vec3 rotation) {
  p = rotateX(p, rotation.x);
  p = rotateY(p, rotation.y);
  return rotateZ(p, rotation.z);
}

vec3 rotateGridInverse(vec3 p, vec3 rotation) {
  p = rotateZ(p, -rotation.z);
  p = rotateY(p, -rotation.y);
  return rotateX(p, -rotation.x);
}

vec3 applyFlowLayout(vec3 pos, float mask) {
  if (
    uFlowGridEnabled < 0.5 ||
    uFlowGridLayout < 0.5 ||
    uFlowGridStrength <= 0.0 ||
    mask <= 0.0
  ) {
    return pos;
  }
  vec3 target = aLayoutTarget;
  if (uFlowGridLayout < 1.5) {
    float gridSize = max(uFlowGridSize, 0.0001);
    vec3 gridPos = rotateGridInverse(pos, uFlowGridRotation);
    vec3 snapped = floor(gridPos / gridSize + 0.5) * gridSize;
    vec3 gridMix = clamp(uFlowGridMix, vec3(0.0), vec3(1.0));
    return rotateGrid(mix(gridPos, snapped, gridMix), uFlowGridRotation);
  }
  return mix(pos, target, clamp(uFlowGridStrength, 0.0, 1.0));
}
#endif

#if POINTCLOUD_USE_CONVEYOR
float conveyorFlowOffset(vec4 mv, float mask, out float life) {
  life = 1.0;
  if (uFlowConveyorEnabled < 0.5 || mask <= 0.0) {
    return 0.0;
  }
  float speed = uFlowConveyorSpeed * CONVEYOR_SPEED_SCALE;
  if (abs(speed) <= 0.0001) {
    return 0.0;
  }
  float depth = max(uFlowConveyorDepth, 0.001);
  float distanceToCamera = max(-mv.z, 0.001);
  float flowMask = smoothstep(
    uFlowConveyorDistanceFar,
    uFlowConveyorDistanceNear,
    distanceToCamera
  );
  if (flowMask <= 0.0001) {
    return 0.0;
  }
  float direction = speed >= 0.0 ? 1.0 : -1.0;
  float phase = fract(aRandom.x + uTime * abs(speed) / depth);
  life = 1.0 - smoothstep(0.25, 0.5, abs(phase - 0.5));
  return (phase - 0.5) * depth * direction * flowMask;
}
#endif

float anchorGlowForPosition(vec3 pos) {
  float glow = 0.0;
  for (int i = 0; i < 8; i++) {
    float pulse = uAnchorGlowPulse[i];
    float radius = max(uAnchorGlowRadius, 0.0001);
    float particleStrength = mix(0.45, 1.15, pow(aRandom.y, 0.65));
    float strength = (uAnchorGlowStrength + pulse * uAnchorGlowStrumStrength) * particleStrength;
    float d = distance(pos, uAnchorGlowPositions[i]);
    float falloff = clamp(1.0 - d / radius, 0.0, 1.0);
    falloff = falloff * falloff * falloff * falloff;
    glow = max(glow, falloff * strength);
  }
  return glow;
}

float sdfSphere(vec3 p, float radius) {
  return length(p) - max(radius, 0.0001);
}

float sdfBox(vec3 p, vec3 halfExtents) {
  vec3 q = abs(p) - max(halfExtents, vec3(0.0001));
  return length(max(q, vec3(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdfTorus(vec3 p, vec2 torus) {
  vec2 q = vec2(length(p.xz) - max(torus.x, 0.0001), p.y);
  return length(q) - max(torus.y, 0.0001);
}

float sdfCylinder(vec3 p, float radius, float halfHeight) {
  vec2 d = abs(vec2(length(p.xz), p.y)) -
    vec2(max(radius, 0.0001), max(halfHeight, 0.0001));
  return min(max(d.x, d.y), 0.0) + length(max(d, vec2(0.0)));
}

const float SDF_INV_SQRT_3 = 0.57735027;
const float DODECAHEDRON_NORMAL_SHORT = 0.35682209;
const float DODECAHEDRON_NORMAL_LONG = 0.93417236;
const vec3 DODECAHEDRON_NORMAL_111 = vec3(SDF_INV_SQRT_3);
const vec3 DODECAHEDRON_NORMAL_0SL = vec3(
  0.0,
  DODECAHEDRON_NORMAL_SHORT,
  DODECAHEDRON_NORMAL_LONG
);
const vec3 DODECAHEDRON_NORMAL_SL0 = vec3(
  DODECAHEDRON_NORMAL_SHORT,
  DODECAHEDRON_NORMAL_LONG,
  0.0
);
const vec3 DODECAHEDRON_NORMAL_L0S = vec3(
  DODECAHEDRON_NORMAL_LONG,
  0.0,
  DODECAHEDRON_NORMAL_SHORT
);

float sdfOctahedron(vec3 p, float size) {
  return (dot(abs(p), vec3(1.0)) - max(size, 0.0001)) * SDF_INV_SQRT_3;
}

float sdfDodecahedron(vec3 p, float radius) {
  vec3 q = abs(p);
  float d = dot(q, DODECAHEDRON_NORMAL_111);
  d = max(d, dot(q, DODECAHEDRON_NORMAL_0SL));
  d = max(d, dot(q, DODECAHEDRON_NORMAL_SL0));
  d = max(d, dot(q, DODECAHEDRON_NORMAL_L0S));
  return d - max(radius, 0.0001);
}

// Type indices must match getSdfShapeTypeIndex() in PointcloudObject.ts.
float sdfForShapeLocal(int shapeType, vec4 params, vec3 localPosition) {
  if (shapeType == 1) {
    return sdfSphere(localPosition, params.x);
  }
  if (shapeType == 2) {
    return sdfBox(localPosition, params.xyz);
  }
  if (shapeType == 3) {
    return sdfTorus(localPosition, params.xy);
  }
  if (shapeType == 4) {
    return sdfCylinder(localPosition, params.x, params.y);
  }
  if (shapeType == 5) {
    return sdfOctahedron(localPosition, params.x);
  }
  if (shapeType == 6) {
    return sdfDodecahedron(localPosition, params.x);
  }
  return 1e6;
}

vec3 sdfNormalForShapeLocal(int shapeType, vec4 params, vec3 localPosition) {
  float e = 0.006;
  vec2 k = vec2(1.0, -1.0);
  vec3 n =
    k.xyy * sdfForShapeLocal(shapeType, params, localPosition + k.xyy * e) +
    k.yyx * sdfForShapeLocal(shapeType, params, localPosition + k.yyx * e) +
    k.yxy * sdfForShapeLocal(shapeType, params, localPosition + k.yxy * e) +
    k.xxx * sdfForShapeLocal(shapeType, params, localPosition + k.xxx * e);
  float lenSq = dot(n, n);
  if (lenSq <= 0.000001) {
    vec3 fallback = localPosition + aRandom.xyz - vec3(0.5);
    lenSq = max(dot(fallback, fallback), 0.000001);
    return fallback * inversesqrt(lenSq);
  }
  return n * inversesqrt(lenSq);
}

// Quintic ease (Perlin smootherstep). C2-continuous, unlike GLSL's cubic
// smoothstep, so the push ramps in/out with no derivative kink -> the
// displacement varies smoothly with distance and reads as more fluid.
float smootherstep01(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

vec3 applySdfShapeCollision(vec3 pos, float mask) {
  if (mask <= 0.0 || uSdfShapeCount <= 0) {
    return pos;
  }
  vec3 pushed = pos;
  int shapeCount = min(uSdfShapeCount, SDF_SHAPE_COUNT);
  for (int i = 0; i < shapeCount; i++) {
    float strength = uSdfShapeStrength[i];
    float falloff = uSdfShapeFalloff[i];
    if (strength <= 0.0001 || falloff <= 0.0001) {
      continue;
    }

    vec4 bounds = uSdfShapeBounds[i];
    vec3 centerDelta = pushed - bounds.xyz;
    if (dot(centerDelta, centerDelta) > bounds.w * bounds.w) {
      continue;
    }

    int shapeType = int(uSdfShapeType[i] + 0.5);
    vec4 params = uSdfShapeParams[i];
    mat4 inverseMatrix = uSdfShapeInverseMatrices[i];
    vec3 localPosition = (inverseMatrix * vec4(pushed, 1.0)).xyz;
    float distanceToShape = sdfForShapeLocal(shapeType, params, localPosition);
    if (distanceToShape >= falloff) {
      continue;
    }

    vec3 localNormal = sdfNormalForShapeLocal(shapeType, params, localPosition);
    mat3 inverseBasis = mat3(inverseMatrix);
    vec3 cloudNormalRaw = vec3(
      dot(inverseBasis[0], localNormal),
      dot(inverseBasis[1], localNormal),
      dot(inverseBasis[2], localNormal)
    );
    float normalLenSq = dot(cloudNormalRaw, cloudNormalRaw);
    vec3 cloudNormal = normalLenSq > 0.000001
      ? cloudNormalRaw * inversesqrt(normalLenSq)
      : normalize(aRandom.xyz - vec3(0.5));
    // Normalized distance through the influence band: 0 at the surface,
    // 1 at the outer falloff edge. Reach (falloff) and push magnitude
    // (strength) are decoupled so widening the band no longer strengthens
    // the push -- they can be dialed independently.
    float outsideDistance = max(distanceToShape, 0.0);
    float bandT = clamp(outsideDistance / falloff, 0.0, 1.0);
    // Quintic shoulder, then gradient shapes how fast the push damps with
    // distance: >1 hugs the surface (steeper damping), <1 reaches farther
    // (gentler damping).
    float fade = 1.0 - smootherstep01(bandT);
    fade = pow(fade, max(uSdfShapeGradient[i], 0.001));
    // Particles inside the shape eject outward, ramping to a capped
    // one-falloff depth so deeply-buried points don't fling out arbitrarily.
    float interior = clamp(-distanceToShape / falloff, 0.0, 1.0);
    float repel = strength * (fade + interior);
    pushed += cloudNormal * repel * uSdfShapePolarity[i];
  }
  return pushed;
}

vec3 markdownPaletteColor(float seed) {
  float r = fract(seed * 4.91 + aRandom.y * 2.37);
  if (r < 0.2) return vec3(0.2196, 0.7765, 0.3059);
  if (r < 0.55) return vec3(0.5059, 0.4275, 0.9176);
  if (r < 0.72) return vec3(0.8549, 0.4078, 0.9843);
  if (r < 0.88) return vec3(0.2667, 0.5569, 0.9647);
  return vec3(0.8980);
}

vec3 remapToMarkdownColor(vec3 sourceColor, float seed) {
  vec3 palette = markdownPaletteColor(seed);
  float luma = dot(sourceColor, vec3(0.2126, 0.7152, 0.0722));
  float value = max(max(sourceColor.r, sourceColor.g), sourceColor.b);
  float brightness = mix(luma, value, 0.45);
  vec3 chroma = normalize(max(palette, vec3(0.001)));
  vec3 colored = chroma * (0.18 + brightness * 1.55);
  return mix(vec3(brightness), colored, 0.86);
}

// Triangular weight for a hue sector centered at \`center\` (in turns 0..1),
// linearly falling to zero at ±1/6 turn away.
float hueSectorWeight(float hue, float center) {
  float d = abs(hue - center);
  d = min(d, 1.0 - d);
  return clamp(1.0 - d * 6.0, 0.0, 1.0);
}

float hueToRgbChannel(float p, float q, float t) {
  t = fract(t);
  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
  return p;
}

vec3 hslToRgb(vec3 hsl) {
  float h = hsl.x;
  float s = clamp(hsl.y, 0.0, 1.0);
  float l = clamp(hsl.z, 0.0, 1.0);
  if (s < 0.0001) return vec3(l);
  float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
  float p = 2.0 * l - q;
  return vec3(
    hueToRgbChannel(p, q, h + 1.0 / 3.0),
    hueToRgbChannel(p, q, h),
    hueToRgbChannel(p, q, h - 1.0 / 3.0)
  );
}

vec3 applySelectiveColor(vec3 rgb) {
  float amount = clamp(uSelectiveAmount, 0.0, 1.0);
  if (amount < 0.0001) return rgb;

  float maxC = max(rgb.r, max(rgb.g, rgb.b));
  float minC = min(rgb.r, min(rgb.g, rgb.b));
  float chroma = maxC - minC;

  // Hue weights (R/Y/G/C/B/M) — scaled by saturation so neutrals don't bleed.
  float hue = 0.0;
  vec4 wRYGC = vec4(0.0);
  vec2 wBM = vec2(0.0);
  if (chroma > 0.0001) {
    if (rgb.r >= rgb.g && rgb.r >= rgb.b) {
      hue = (rgb.g - rgb.b) / chroma;
      if (hue < 0.0) hue += 6.0;
    } else if (rgb.g >= rgb.b) {
      hue = (rgb.b - rgb.r) / chroma + 2.0;
    } else {
      hue = (rgb.r - rgb.g) / chroma + 4.0;
    }
    hue *= 1.0 / 6.0; // turns
    wRYGC = vec4(
      hueSectorWeight(hue, 0.0 / 6.0),
      hueSectorWeight(hue, 1.0 / 6.0),
      hueSectorWeight(hue, 2.0 / 6.0),
      hueSectorWeight(hue, 3.0 / 6.0)
    );
    wBM = vec2(
      hueSectorWeight(hue, 4.0 / 6.0),
      hueSectorWeight(hue, 5.0 / 6.0)
    );
  }

  // Lightness weights (W/N/K) — based on max+min midpoint.
  float L = (maxC + minC) * 0.5;
  float wW = smoothstep(0.5, 1.0, L);
  float wK = 1.0 - smoothstep(0.0, 0.5, L);
  float wN = clamp(1.0 - abs(L * 2.0 - 1.0), 0.0, 1.0);

  // Accumulate weighted HSL deltas. Each uSelectiveAdj is (hueShiftTurns, satAdd, litAdd).
  vec3 totalAdj =
    wRYGC.x * uSelectiveAdj[0] +
    wRYGC.y * uSelectiveAdj[1] +
    wRYGC.z * uSelectiveAdj[2] +
    wRYGC.w * uSelectiveAdj[3] +
    wBM.x   * uSelectiveAdj[4] +
    wBM.y   * uSelectiveAdj[5] +
    wW      * uSelectiveAdj[6] +
    wN      * uSelectiveAdj[7] +
    wK      * uSelectiveAdj[8];
  totalAdj *= amount;

  float saturation = chroma > 0.0001
    ? (L > 0.5 ? chroma / max(2.0 - maxC - minC, 0.0001) : chroma / max(maxC + minC, 0.0001))
    : 0.0;

  vec3 hsl = vec3(
    fract(hue + totalAdj.x),
    clamp(saturation + totalAdj.y, 0.0, 1.0),
    clamp(L + totalAdj.z, 0.0, 1.0)
  );
  return clamp(hslToRgb(hsl), 0.0, 1.0);
}

void main() {
  float anchorHighlight = clamp(aAnchorHighlight * uAnchorHighlightOpacity, 0.0, 1.0);
  vSplatSize = aSize;
  vSparkleSeed = fract(aRandom.x * 17.13 + aRandom.y * 3.71 + aRandom.z * 11.47);
  vec3 pos = position;
  float anchorMotionMask = 1.0 - step(0.0001, aAnchorHighlight);
  pos += (aRandom.xyz * 2.0 - 1.0) * uRandomize * anchorMotionMask;
#if POINTCLOUD_USE_DENSITY_FILL
  if (uDensityFillJitter > 0.0) {
    vec3 densityFillJitter = vec3(
      hash(aRandom.xyz + vec3(uDensityFillPass * 11.13, 0.0, 0.0)),
      hash(aRandom.yzx + vec3(0.0, uDensityFillPass * 17.71, 0.0)),
      hash(aRandom.zxy + vec3(0.0, 0.0, uDensityFillPass * 23.37))
    );
    pos += (densityFillJitter * 2.0 - 1.0) * uDensityFillJitter * anchorMotionMask;
  }
#endif
  pos.y += sin(uTime * 0.18 + aRandom.x * 12.0) * 0.006 * anchorMotionMask;
  float restProgress = clamp(uTransitionRestProgress, 0.0001, 1.0);
  float transitionSettle = smoothstep(0.0, restProgress, clamp(uTransitionProgress, 0.0, 1.0));
  float transitionMask = pow(aRandom.y, max(uTransitionPow, 0.0001)) * mix(0.35, 1.0, aRandom.z);
  float transitionFloat = transitionMask * (1.0 - transitionSettle);
  pos.y += uTransitionYOffset * transitionFloat * anchorMotionMask;
  float conveyorLife = 1.0;
  float conveyorOffset = 0.0;
  float flowSize = 1.0;
#if POINTCLOUD_USE_FLOW || POINTCLOUD_USE_CONVEYOR
  vec4 preFlowMv = viewMatrix * modelMatrix * vec4(pos, 1.0);
#endif
#if POINTCLOUD_USE_CONVEYOR
  conveyorOffset = conveyorFlowOffset(preFlowMv, anchorMotionMask, conveyorLife);
#endif
#if POINTCLOUD_USE_FLOW
  float preFlowDistance = length(preFlowMv.xyz);
  flowSize = anchorMotionMask > 0.5 ? applyFlow(pos, preFlowDistance) : 1.0;
#endif
#if POINTCLOUD_USE_FLOW_LAYOUT
  pos = applyFlowLayout(pos, anchorMotionMask);
#endif
  float simpleMask = step(0.5, uSimplePoints);
  pos = applySdfShapeCollision(pos, anchorMotionMask);
  vAnchorGlow = simpleMask > 0.5
    ? 0.0
    : clamp(anchorGlowForPosition(pos) * uAnchorHighlightOpacity, 0.0, 1.0);
  vec3 introColor = remapToMarkdownColor(color, aRandom.x);
  vec3 baseColor = mix(color, introColor, clamp(uIntroColorMix, 0.0, 1.0));
  baseColor = applySelectiveColor(baseColor) * exp2(uExposure);
  vCloudColor = mix(baseColor, vec3(1.0), clamp(vAnchorGlow, 0.0, 1.0));

  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
#if POINTCLOUD_USE_CONVEYOR
  vec3 conveyorAxisWorld = normalize(mat3(modelMatrix) * uFlowConveyorAxis);
  worldPosition.xyz += conveyorAxisWorld * conveyorOffset;
#endif
  vec4 mv = viewMatrix * worldPosition;
  vWorldPosition = worldPosition.xyz;
#if POINTCLOUD_USE_FLUID
  if (simpleMask < 0.5 && uFluidInfluence > 0.0) {
    vec4 clipPos = projectionMatrix * mv;
    vec2 screenUV = clamp(clipPos.xy / max(clipPos.w, 0.0001) * 0.5 + 0.5, 0.0, 1.0);
    vec2 fluidVel = texture2D(uFluidVelocity, screenUV).xy;
    float depthAtten = 1.0 / (1.0 + max(-mv.z, 0.0) * 0.3);
    mv.xy += fluidVel * uFluidInfluence * 0.02 * depthAtten * anchorMotionMask;
  }
#endif
  float dist = length(mv.xyz);
  vCameraFade = uCamFadeEnabled > 0.5
    ? 1.0 - smoothstep(uCamFadeNear, max(uCamFadeFar, uCamFadeNear + 0.0001), dist)
    : 1.0;
  float baseSize = mix(0.6, 1.6, pow(aRandom.z, 4.0));
  float splatSize = mix(0.65, 1.35, vSplatSize);
  baseSize *= mix(1.0, splatSize, 0.3);
  float distSizeT = smoothstep(uDistanceSizeNear, uDistanceSizeFar, dist);
  float distSize = mix(1.0, uDistanceSizeMax, distSizeT);
  baseSize *= mix(1.0, distSize, uDistanceSizeInfluence);
  baseSize *= flowSize;
  baseSize *= conveyorLife;
  float opaqueSizeScale = mix(max(uOpacity, 0.0), 1.0, step(0.5, uTransparentPoints));
  float ps =
    uPointSize *
    max(uPointSizeScale, 0.001) *
    baseSize *
    opaqueSizeScale *
    max(uDensityFillPointSizeScale, 0.001) *
    uDPR *
    (120.0 / max(dist, 0.1));
  // ps is in render-target px, which shrink with renderScale; the frag's
  // min-size cull is an on-screen threshold, so normalize back to on-screen px
  // (÷ uRenderScale) — otherwise the cull tightens as the scale drops and faint
  // transparent points pop out while the scale animates. /1 at full scale.
  vProjectedPointSize = ps / uRenderScale;
  gl_PointSize = clamp(ps, 0.0, uMaxPointSize * uRenderScale);
  gl_Position = projectionMatrix * mv;
}
`,ht=`precision highp float;

uniform float uTime;
uniform float uOpacity;
uniform float uLoadFade;
uniform float uDensityFillOpacityScale;
uniform float uTransparentPoints;
uniform float uCausticsEnabled;
uniform float uCausticsStrength;
uniform float uCausticsScale;
uniform float uCausticsPower;
uniform float uCausticsSparkle;
uniform vec3 uCausticsAxisScale;
uniform vec3 uCausticsSpeed;
uniform vec3 uCausticsColor;

varying vec3 vCloudColor;
varying vec3 vWorldPosition;
varying float vAnchorGlow;
varying float vProjectedPointSize;
varying float vCameraFade;
varying float vSparkleSeed;

const float MIN_PROJECTED_POINT_SIZE = 0.55;

#if POINTCLOUD_USE_CAUSTICS
float dotNoise(vec3 p) {
  const float PHI = 1.618033988;
  const mat3 GOLD = mat3(
    -0.571464913, 0.814921382, 0.096597072,
    -0.278044873, -0.303026659, 0.911518454,
    0.772087367, 0.494042493, 0.399753815
  );
  return dot(cos(GOLD * p), sin(PHI * p * GOLD));
}

float causticsPattern(vec3 worldPos) {
  float scale = max(uCausticsScale, 0.0001);
  vec3 p = worldPos * scale * max(uCausticsAxisScale, vec3(0.0001));
  vec3 drift = uTime * uCausticsSpeed;
  float n1 = dotNoise(p + drift);
  float n2 = dotNoise(p * 1.73 + vec3(-drift.y, drift.z, -drift.x));
  float n3 = dotNoise(p * 3.11 + vec3(drift.z, -drift.x, drift.y));
  float ridges = max(
    0.0,
    1.0 - min(min(abs(n1), abs(n2)), abs(n3)) * 1.7
  );
  float crossings = max(0.0, 1.0 - abs(n1 + n2 * 0.55 - n3 * 0.35) * 1.15);
  return pow(
    clamp(ridges * 0.82 + crossings * 0.28, 0.0, 1.0),
    max(0.001, uCausticsPower)
  );
}

vec3 applyCaustics(vec3 color, float r2) {
  if (uCausticsEnabled > 0.5) {
    float pointMask = 0.55 + 0.45 * smoothstep(0.25, 0.0, r2);
    float caustics = causticsPattern(vWorldPosition) * uCausticsStrength;
    color += uCausticsColor * caustics * pointMask;

    if (uCausticsSparkle > 0.0001) {
      float sparse = smoothstep(0.985, 1.0, vSparkleSeed);
      float twinkle = 0.5 + 0.5 * sin(
        uTime * mix(4.0, 11.0, vSparkleSeed) + vSparkleSeed * 37.699112
      );
      float pulse = smoothstep(0.72, 1.0, twinkle);
      pulse *= pulse * pulse;
      float center = smoothstep(0.18, 0.0, r2);
      float sparkle = uCausticsSparkle * sparse * pulse * center;
      color += mix(uCausticsColor, vec3(1.0), 0.82) * sparkle;
    }
  }
  return color;
}
#endif

void main() {
  float minPointSize = mix(0.01, MIN_PROJECTED_POINT_SIZE, step(0.5, uTransparentPoints));
  if (vProjectedPointSize < minPointSize) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;

  vec3 color = vCloudColor;
#if POINTCLOUD_USE_CAUSTICS
  color = applyCaustics(color, r2);
#endif
  float alpha = mix(1.0, uOpacity, step(0.5, uTransparentPoints)) * uDensityFillOpacityScale * vCameraFade * uLoadFade;
  gl_FragColor = vec4(clamp(color, vec3(0.0), vec3(1.0)), alpha);
}
`,gt=e({PointcloudObject:()=>jt,SDF_SHAPE_COUNT:()=>4,prewarmPointcloudShaders:()=>It}),_t=`__POINTCLOUD_COLOR_CORRECTION_RANGE_COUNT__`,vt=`__SDF_SHAPE_COUNT__`,yt=8,bt=1048576,xt=2.5,St=.3,Ct=.995,wt=1;function Tt(e,t){let n=t.gridStrength??1;return e.set(t.gridMix?.x??(t.gridAxes?.x===!1?0:n),t.gridMix?.y??(t.gridAxes?.y===!1?0:n),t.gridMix?.z??(t.gridAxes?.z===!1?0:n)),e.x=c.clamp(e.x,0,1),e.y=c.clamp(e.y,0,1),e.z=c.clamp(e.z,0,1),e}var Et=new C(0,0,0,`XYZ`);function Dt(e,t){return Et.set(t?.x??0,t?.y??0,t?.z??0),e.set(0,0,1).applyEuler(Et).normalize()}function Ot(e){return Math.max(e??64,1)}function kt(e){return e?`${e.source512}:${e.source256}`:`default`}function q(e,t){return e===512&&t?.source512!==void 0?t.source512:e===256&&t?.source256!==void 0?t.source256:E(e)}function At(e){let t=e??a;return`${t.enabled}:${t.opacity}:${t.pointSizeScale}:${t.jitter}`}function J(e){return+!!e}function Y(e,t){if(!e)return{POINTCLOUD_USE_FLOW:1,POINTCLOUD_USE_FLOW_LAYOUT:1,POINTCLOUD_USE_CONVEYOR:1,POINTCLOUD_USE_FLUID:1,POINTCLOUD_USE_DENSITY_FILL:1,POINTCLOUD_USE_CAUSTICS:1};let n=e.flow,r=n.enabled&&n.strength>0,i=n.gridEnabled&&G(n.layout)>0&&n.gridStrength>0,o=n.conveyorEnabled&&Math.abs(n.conveyorSpeed)>1e-4,s=t.fluidEnabled!==!1&&e.fluid.enabled&&e.fluid.influence>0,c=e.densityFill??a,l=c.enabled&&c.opacity>0,u=e.caustics,d=u===void 0||u.enabled&&(u.strength>0||Math.max(u.sparkle,0)>0);return{POINTCLOUD_USE_FLOW:J(r),POINTCLOUD_USE_FLOW_LAYOUT:J(i),POINTCLOUD_USE_CONVEYOR:J(o),POINTCLOUD_USE_FLUID:J(s),POINTCLOUD_USE_DENSITY_FILL:J(l),POINTCLOUD_USE_CAUSTICS:J(d)}}function X(e){return`${e.POINTCLOUD_USE_FLOW}${e.POINTCLOUD_USE_FLOW_LAYOUT}${e.POINTCLOUD_USE_CONVEYOR}${e.POINTCLOUD_USE_FLUID}${e.POINTCLOUD_USE_DENSITY_FILL}${e.POINTCLOUD_USE_CAUSTICS}`}var jt=class e extends ee{pointCount;visiblePointCount;cloudInfo=null;sourcePositions;anchorHighlightValues;anchorHighlightAttribute;points;cloudMaterial;densityFillPoints;densityFillMaterial;pointcloud;transparentPoints=!0;blendMode=`normal`;loadFade=1;textureSize;pointSizeResolutionMultiplier;lastParticleScalarsKey=``;lastDensityFillKey=``;lastShaderDefinesKey=``;fluidOptionEnabled;lastColorCorrections=null;layoutTargetAttribute;layoutTargetSignature;constructor(e,t={}){let n=t.radius??xt,r=t.maxPoints??bt,i=t.samplingInfluence??St,a=t.pointcloud??null,o=t.textureSize??Math.ceil(Math.sqrt(e.count)),s=Mt(e,n,Math.min(o*o,r),i,a),c=q(o,a?.particleScalars),l=Q({...t,textureSize:o},a);super();let u=Nt(l);this.points=new g(s.geometry,l),this.densityFillPoints=new g(s.geometry,u),this.points.frustumCulled=!1,this.densityFillPoints.frustumCulled=!1,this.densityFillPoints.visible=!1,this.add(this.points,this.densityFillPoints),this.cloudMaterial=l,this.densityFillMaterial=u,this.pointcloud=a,this.pointCount=s.count,this.visiblePointCount=s.count,this.sourcePositions=s.positions,this.anchorHighlightValues=s.anchorHighlightValues,this.anchorHighlightAttribute=s.anchorHighlightAttribute,this.textureSize=o,this.pointSizeResolutionMultiplier=c,this.lastParticleScalarsKey=kt(a?.particleScalars),this.fluidOptionEnabled=t.fluidEnabled!==!1,this.lastShaderDefinesKey=X(Y(a,t)),this.layoutTargetAttribute=s.layoutTargetAttribute,this.layoutTargetSignature=s.layoutTargetSignature,this.frustumCulled=!1,this.applyDensityFill(a?.densityFill),typeof t.renderOrder==`number`&&(this.renderOrder=t.renderOrder,this.points.renderOrder=t.renderOrder,this.densityFillPoints.renderOrder=t.renderOrder)}static async loadFromPointcloud(t,n,r={}){let i=ge(t.sources,n),a=t.id?.startsWith(`cloud-converted-`)?!0:void 0,o=await He(i.asset,{orientAsConverted:a}),s=i.textureSize,c={id:t.id??``,asset:i.asset,resolution:s,byteSize:o.byteSize},l=new e(o,{...r,pointcloud:t,textureSize:s});return l.cloudInfo=c,{pointcloud:l,cloudInfo:c}}get material(){return this.cloudMaterial}get geometry(){return this.points.geometry}setTime(e){this.cloudMaterial.uniforms.uTime.value=e}setDpr(e){this.cloudMaterial.uniforms.uDPR.value=e}setRenderScale(e){this.cloudMaterial.uniforms.uRenderScale.value=e}setPointSize(e){this.cloudMaterial.uniforms.uPointSize.value=e*this.pointSizeResolutionMultiplier}setPointSizeScale(e){this.cloudMaterial.uniforms.uPointSizeScale.value=Math.max(e,.001)}setOpacity(e){this.cloudMaterial.uniforms.uOpacity.value=c.clamp(e,0,1),this.applyBlendMode()}setLoadFade(e){this.loadFade=c.clamp(e,0,1),this.cloudMaterial.uniforms.uLoadFade.value=this.loadFade,this.applyBlendMode()}setExposure(e){this.cloudMaterial.uniforms.uExposure.value=c.clamp(e,-4,4)}setTransparent(e){this.transparentPoints=e,this.cloudMaterial.uniforms.uTransparentPoints.value=+!!e,this.applyBlendMode()}setBlendMode(e){this.blendMode=e,this.applyBlendMode()}applyBlendMode(){let e=this.transparentPoints?this.blendMode===`additive`?2:this.blendMode===`multiply`?4:this.blendMode===`subtractive`?3:this.cloudMaterial.uniforms.uOpacity.value>=Ct&&this.loadFade>=1?0:1:+(this.loadFade<1);Z(this.cloudMaterial,e),Z(this.densityFillMaterial,e===0?1:e,!0)}setRandomize(e){this.cloudMaterial.uniforms.uRandomize.value.set(Math.max(e[0],0),Math.max(e[1],0),Math.max(e[2],0))}setSimplePoints(e){this.cloudMaterial.uniforms.uSimplePoints.value=+!!e}setCameraFade(e){let t=Math.max(e.near,0);this.cloudMaterial.uniforms.uCamFadeEnabled.value=+!!e.enabled,this.cloudMaterial.uniforms.uCamFadeNear.value=t,this.cloudMaterial.uniforms.uCamFadeFar.value=Math.max(e.far,t+1e-4),this.transparentPoints&&e.enabled&&this.cloudMaterial.blending===0&&(this.cloudMaterial.blending=1,this.cloudMaterial.transparent=!0,this.cloudMaterial.depthWrite=!1,this.cloudMaterial.needsUpdate=!0)}setFluidVelocity(e){this.cloudMaterial.uniforms.uFluidVelocity.value=e}setFluidInfluence(e){this.cloudMaterial.uniforms.uFluidInfluence.value=Math.max(0,e)}setSdfShapes(e){let t=this.cloudMaterial.uniforms,n=c.clamp(e.length,0,4),r=t.uSdfShapeType.value,i=t.uSdfShapeStrength.value,a=t.uSdfShapeFalloff.value,o=t.uSdfShapeGradient.value,s=t.uSdfShapePolarity.value,l=t.uSdfShapeParams.value,u=t.uSdfShapeBounds.value,d=t.uSdfShapeInverseMatrices.value;t.uSdfShapeCount.value=n;for(let t=0;t<n;t++){let n=e[t];r[t]=Pt(n.type),i[t]=Math.max(0,n.strength),a[t]=Math.max(0,n.falloff),o[t]=Math.max(.001,n.gradient),s[t]=n.invert?-1:1,l[t].copy(n.params),u[t].copy(n.bounds),d[t].copy(n.inverseMatrix)}}setIntroColorMix(e){this.cloudMaterial.uniforms.uIntroColorMix.value=c.clamp(e,0,1)}setTransitionUniforms(e){let t=this.cloudMaterial.uniforms;t.uTransitionYOffset.value=e.yOffset,t.uTransitionProgress.value=e.progress,t.uTransitionRestProgress.value=e.restProgress,t.uTransitionPow.value=e.pow}applyDynamicUniforms(e){let t=this.cloudMaterial.uniforms,i=this.updatePointSizeResolutionMultiplier(e.particleScalars);t.uPointSize.value=e.pointSize*i,t.uMaxPointSize.value=Ot(e.maxPointSize)*i,t.uDistanceSizeInfluence.value=e.distanceSizeInfluence??.25,t.uDistanceSizeNear.value=e.distanceSizeNear??4,t.uDistanceSizeFar.value=e.distanceSizeFar??18,t.uDistanceSizeMax.value=e.distanceSizeMax??1.5;let a=e.colorCorrections;a!==this.lastColorCorrections&&(this.lastColorCorrections=a,t.uSelectiveAmount.value=r(a),n(t.uSelectiveAdj.value,a));let o=e.caustics;o&&(t.uCausticsEnabled.value=+!!o.enabled,t.uCausticsStrength.value=o.strength,t.uCausticsScale.value=o.scale,t.uCausticsPower.value=o.power,t.uCausticsSparkle.value=Math.max(o.sparkle,0),t.uCausticsAxisScale.value.set(o.axisScale.x,o.axisScale.y,o.axisScale.z),t.uCausticsSpeed.value.set(o.speed.x,o.speed.y,o.speed.z),t.uCausticsColor.value.setRGB(o.color.r,o.color.g,o.color.b,v));let s=e.flow;t.uFlowEnabled.value=+!!s.enabled,t.uFlowType.value=Ft(s.type),t.uFlowStrength.value=s.strength,t.uFlowSpeed.value=s.speed,t.uFlowScale.value=s.scale,t.uFlowGridLayout.value=G(s.layout),t.uFlowGridEnabled.value=+!!s.gridEnabled,t.uFlowGridSize.value=Math.max(Math.abs(s.gridSize),1e-4),t.uFlowGridStrength.value=s.gridStrength,Tt(t.uFlowGridMix.value,s),t.uFlowGridRotation.value.set(s.gridRotation?.x??0,s.gridRotation?.y??0,s.gridRotation?.z??0),t.uFlowConveyorEnabled.value=+!!s.conveyorEnabled,t.uFlowConveyorSpeed.value=s.conveyorSpeed,t.uFlowConveyorDepth.value=s.conveyorDepth,Dt(t.uFlowConveyorAxis.value,s.conveyorRotation),t.uFlowConveyorDistanceNear.value=s.conveyorDistance?.near??s.distanceNear,t.uFlowConveyorDistanceFar.value=s.conveyorDistance?.far??s.distanceFar,t.uFlowRandomnessExponent.value=s.randomnessExponent,t.uFlowDistanceNear.value=s.distanceNear,t.uFlowDistanceFar.value=s.distanceFar,this.applyDensityFill(e.densityFill),this.syncShaderDefines(e)}syncShaderDefines(e){let t=Y(e,{fluidEnabled:this.fluidOptionEnabled}),n=X(t);n!==this.lastShaderDefinesKey&&(this.lastShaderDefinesKey=n,Object.assign(this.cloudMaterial.defines,t),Object.assign(this.densityFillMaterial.defines,t,{POINTCLOUD_USE_DENSITY_FILL:1}),this.cloudMaterial.needsUpdate=!0,this.densityFillMaterial.needsUpdate=!0)}updatePointSizeResolutionMultiplier(e){let t=kt(e);return t!==this.lastParticleScalarsKey&&(this.lastParticleScalarsKey=t,this.pointSizeResolutionMultiplier=q(this.textureSize,e)),this.pointSizeResolutionMultiplier}applyDensityFill(e){let t=At(e);if(t===this.lastDensityFillKey)return;this.lastDensityFillKey=t;let n=e??a,r=n.enabled;this.densityFillPoints.visible=r,this.densityFillMaterial.uniforms.uDensityFillJitter.value=r?Math.max(n.jitter,0):0,this.densityFillMaterial.uniforms.uDensityFillOpacityScale.value=r?c.clamp(n.opacity,0,1):0,this.densityFillMaterial.uniforms.uDensityFillPointSizeScale.value=r?Math.max(n.pointSizeScale,.001):1,this.applyBlendMode()}setActivePointCount(e){let t=Math.max(1,Math.min(this.effectiveMaxPoints,Math.round(e)));t!==this.visiblePointCount&&(this.points.geometry.setDrawRange(0,t),this.visiblePointCount=t)}#e=1/0;get effectiveMaxPoints(){return Math.min(this.pointCount,this.#e)}setMaxActivePoints(e){let t=e===void 0?1/0:Math.max(1,Math.min(o,Math.round(e)));t!==this.#e&&(this.#e=t,this.visiblePointCount>this.effectiveMaxPoints&&this.setActivePointCount(this.effectiveMaxPoints))}#t=1;applyBehindContentQuality(e,t,n){n!==void 0&&(this.#t=n),this.setDpr(this.#t*e),this.setRenderScale(e),this.setActivePointCount(this.effectiveMaxPoints*t)}updateParticleLayoutTargets(e){let t=e??this.pointcloud;if(!t)return;let n=this.points.geometry.getAttribute(`position`);if(!n||!(n.array instanceof Float32Array))return;let r=rt(t.flow,this.pointCount);if(r===this.layoutTargetSignature)return;let i=it(n.array,this.pointCount,t.flow);this.layoutTargetAttribute=new l(i,3).setUsage(d),this.layoutTargetSignature=r,this.points.geometry.setAttribute(`aLayoutTarget`,this.layoutTargetAttribute)}markActive(){if(!this.cloudInfo)return;let{id:e,asset:t,resolution:n,byteSize:r}=this.cloudInfo;globalThis.__PRETEXT_ACTIVE_CLOUD__={id:e,asset:t,resolution:`${n}`,byteSize:r}}update(e,t){this.setTime(e),typeof t==`number`&&this.setDpr(t)}dispose(){this.points.geometry.dispose(),this.cloudMaterial.dispose(),this.densityFillMaterial.dispose()}};function Mt(e,t,n,r,i){let a=Ze(e,t),o=new Float32Array(n*3),s=new Float32Array(n*3),c=new Float32Array(n),u=new Float32Array(n*4),f=new Float32Array(n);for(let t=0;t<n;t++){let n=Xe(e,r),i=t*3,l=n*3;o[i]=a[l],o[i+1]=a[l+1],o[i+2]=a[l+2],s[i]=e.colors[l]??1,s[i+1]=e.colors[l+1]??1,s[i+2]=e.colors[l+2]??1,c[t]=e.sizes?.[n]??.5;let d=t*4;u[d]=Math.random(),u[d+1]=Math.random(),u[d+2]=Math.random(),u[d+3]=Math.random()}let p=i?it(o,n,i.flow):o.slice(),m=new S;m.setAttribute(`position`,new l(o,3)),m.setAttribute(`color`,new l(s,3)),m.setAttribute(`aSize`,new l(c,1)),m.setAttribute(`aRandom`,new l(u,4));let h=new l(p,3).setUsage(d),g=i?rt(i.flow,n):``;m.setAttribute(`aLayoutTarget`,h);let _=new l(f,1).setUsage(d);return m.setAttribute(`aAnchorHighlight`,_),m.setDrawRange(0,n),{geometry:m,count:n,positions:o,anchorHighlightValues:f,anchorHighlightAttribute:_,layoutTargetAttribute:h,layoutTargetSignature:g}}function Z(e,t,n=t!==0){e.blending===t&&e.transparent===n&&e.depthWrite===!n||(e.blending=t,e.transparent=n,e.depthWrite=!n,e.needsUpdate=!0)}function Nt(e){let t=new _({defines:{...e.defines,POINTCLOUD_USE_DENSITY_FILL:1},vertexShader:e.vertexShader,fragmentShader:e.fragmentShader,vertexColors:e.vertexColors,transparent:e.transparent,alphaTest:e.alphaTest,depthWrite:e.depthWrite,blending:e.blending,uniforms:{...e.uniforms,uDensityFillJitter:{value:0},uDensityFillPass:{value:wt},uDensityFillPointSizeScale:{value:1},uDensityFillOpacityScale:{value:0}}});return Z(t,1,!0),t}function Q(e,a){let o=e.externals??{},c=o.zeroVelocityTexture??oe(),l=e.dpr??(typeof window<`u`?window.devicePixelRatio:1),u=o.glowPositions??Array.from({length:yt},()=>new s),d=o.glowPulseValues??new Float32Array(yt),f=new Float32Array(4),p=new Float32Array(4),m=new Float32Array(4),h=new Float32Array(4).fill(1),g=new Float32Array(4).fill(1),ee=Array.from({length:4},()=>new re),ne=Array.from({length:4},()=>new re),y=Array.from({length:4},()=>new ie),b=a?.caustics??{enabled:!0,strength:1.4,scale:.75,power:2.1,sparkle:0,axisScale:{x:1,y:1,z:2.4},speed:{x:.18,y:-.12,z:.08},color:{r:.95,g:.78,b:.42}},x=a?.flow??{enabled:!1,type:`curl`,layout:`off`,strength:0,speed:0,scale:1,gridEnabled:!1,gridSize:.1,gridStrength:0,gridMix:{x:0,y:0,z:0},gridRotation:{x:0,y:0,z:0},conveyorEnabled:!1,conveyorSpeed:0,conveyorDepth:1,conveyorRotation:{x:0,y:0,z:0},conveyorDistance:{near:0,far:1},randomnessExponent:1,distanceNear:0,distanceFar:1},S=e.fluidEnabled!==!1&&a?.fluid?.enabled?a.fluid.influence:0,C=q(e.textureSize,a?.particleScalars),w=i.map(()=>new s);return n(w,a?.colorCorrections),new _({defines:Y(a,e),vertexShader:mt.replace(_t,String(t)).replaceAll(vt,`4`),fragmentShader:ht,vertexColors:!0,transparent:!1,alphaTest:0,depthWrite:!0,blending:0,uniforms:{uTime:{value:0},uPointSize:{value:(a?.pointSize??.018)*C},uDistanceSizeInfluence:{value:a?.distanceSizeInfluence??.25},uDistanceSizeNear:{value:a?.distanceSizeNear??4},uDistanceSizeFar:{value:a?.distanceSizeFar??18},uDistanceSizeMax:{value:a?.distanceSizeMax??1.5},uPointSizeScale:{value:e.pointSizeScale??1},uDensityFillJitter:{value:0},uDensityFillPass:{value:0},uDensityFillPointSizeScale:{value:1},uMaxPointSize:{value:Ot(a?.maxPointSize)*C},uOpacity:{value:1},uLoadFade:{value:1},uExposure:{value:0},uDensityFillOpacityScale:{value:1},uTransparentPoints:{value:1},uSimplePoints:{value:0},uRandomize:{value:new s},uCamFadeEnabled:{value:0},uCamFadeNear:{value:0},uCamFadeFar:{value:1},uCausticsEnabled:{value:+!!b.enabled},uCausticsStrength:{value:b.strength},uCausticsScale:{value:b.scale},uCausticsPower:{value:b.power},uCausticsSparkle:{value:Math.max(b.sparkle,0)},uCausticsAxisScale:{value:new s(b.axisScale.x,b.axisScale.y,b.axisScale.z)},uCausticsSpeed:{value:new s(b.speed.x,b.speed.y,b.speed.z)},uCausticsColor:{value:new te().setRGB(b.color.r,b.color.g,b.color.b,v)},uDPR:{value:l},uRenderScale:{value:1},uFlowEnabled:{value:+!!x.enabled},uFlowType:{value:Ft(x.type)},uFlowStrength:{value:x.strength},uFlowSpeed:{value:x.speed},uFlowScale:{value:x.scale},uFlowGridLayout:{value:G(x.layout)},uFlowGridEnabled:{value:+!!x.gridEnabled},uFlowGridSize:{value:x.gridSize},uFlowGridStrength:{value:x.gridStrength},uFlowGridMix:{value:Tt(new s,x)},uFlowGridRotation:{value:new s(x.gridRotation?.x??0,x.gridRotation?.y??0,x.gridRotation?.z??0)},uFlowConveyorEnabled:{value:+!!x.conveyorEnabled},uFlowConveyorSpeed:{value:x.conveyorSpeed},uFlowConveyorDepth:{value:x.conveyorDepth},uFlowConveyorAxis:{value:Dt(new s,x.conveyorRotation)},uFlowConveyorDistanceNear:{value:x.conveyorDistance?.near??x.distanceNear},uFlowConveyorDistanceFar:{value:x.conveyorDistance?.far??x.distanceFar},uFlowRandomnessExponent:{value:x.randomnessExponent},uFlowDistanceNear:{value:x.distanceNear},uFlowDistanceFar:{value:x.distanceFar},uFluidVelocity:{value:c},uFluidInfluence:{value:S},uTransitionYOffset:{value:0},uTransitionProgress:{value:1},uTransitionRestProgress:{value:.5},uTransitionPow:{value:10},uIntroColorMix:{value:e.introColorMix??0},uSelectiveAmount:{value:r(a?.colorCorrections)},uSelectiveAdj:{value:w},uAnchorHighlightOpacity:{value:0},uAnchorHighlightScale:{value:5},uAnchorGlowPositions:{value:u},uAnchorGlowRadius:{value:.13},uAnchorGlowStrength:{value:.22},uAnchorGlowPulse:{value:d},uAnchorGlowStrumStrength:{value:1.05},uSdfShapeCount:{value:0},uSdfShapeType:{value:f},uSdfShapeStrength:{value:p},uSdfShapeFalloff:{value:m},uSdfShapeGradient:{value:h},uSdfShapePolarity:{value:g},uSdfShapeParams:{value:ee},uSdfShapeBounds:{value:ne},uSdfShapeInverseMatrices:{value:y}}})}function Pt(e){return e===`sphere`?1:e===`box`?2:e===`torus`?3:e===`cylinder`?4:e===`octahedron`?5:e===`dodecahedron`?6:0}function Ft(e){return e===`rise`?3:2}var $=new WeakMap;function It(e,t,n,r){if(t.length===0||r.aborted)return()=>{};let i=$.get(e);if(i){$.delete(e);for(let e of i.materials)e.dispose();i.geometry.dispose()}let a=new Set,o=[],s=new S;s.setAttribute(`position`,new l(new Float32Array(3),3));let c=new y,d=new u;for(let{preset:e}of t){let t=e.pointcloud,r=Y(t,{fluidEnabled:n}),i=X(r);if(a.has(i))continue;a.add(i);let l=Q({fluidEnabled:n},t);if(o.push(l),c.add(new g(s,l)),r.POINTCLOUD_USE_DENSITY_FILL===1){let e=Nt(l);o.push(e),c.add(new g(s,e))}}if(o.length===0)return s.dispose(),()=>{};let f={geometry:s,materials:o};$.set(e,f),w(e,c,d).then(()=>ae(e,c,r)).catch(()=>{});let p=!1;return()=>{if(!p){p=!0,$.get(e)===f&&$.delete(e);for(let e of f.materials)e.dispose();f.geometry.dispose()}}}export{ge as a,T as c,ce as d,k as i,le as l,gt as n,fe as o,N as r,pe as s,jt as t,se as u};
//# sourceMappingURL=PointcloudObject-BT2UHhlS.js.map