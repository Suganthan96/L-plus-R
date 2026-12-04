// Mounts Shopify's real WebGL Background (outside React Router) and drives it from the Next.js sections.
import { scenePresets, sections } from './scene_presets.mjs';
import { t as reactGetter } from './react-Dvkprh6u.js';
import { t as jsxGetter } from './jsx-runtime-DKdBMi_L.js';
import { t as reactDOMClientGetter } from './client-CnNVSQEV.js';
import { Background } from './Background.client-DAlns2hy.js';
import { s as SectionScene } from './useSceneReveal-BEKye07Y.js';
import { t as registry, i as computeSectionState, y as trackRect } from './useSectionRegistry-CSYYzxX_.js';
import { r as setLenis, n as onLenis } from './lenisManager-BuYlhEBR.js';
import { t as HeroRingObject } from './HeroRingObject-Co7PP3aB.js';
import { n as loadingStore, t as assetStore } from './useAssetLoadingStore-BjdwlLYn.js';
import { t as TierResolver } from './TierResolver-BDLT3IDz.js';

reactGetter();
const { jsx } = jsxGetter();
const { createRoot } = reactDOMClientGetter();

if (window.__S26_LENIS__) setLenis(window.__S26_LENIS__);

const store = registry.getState();
const tracked = [];
for (const { handle, scenePresetName, theatreSheetUrl } of sections) {
  const el = document.querySelector(`[data-section-key="${handle}"]`);
  if (!el) continue;
  const props = { handle, defaultPresetName: scenePresetName };
  if (handle === 'hero') props.children = jsx(HeroRingObject, { lockToRestCamera: false });
  store.register(el, jsx(SectionScene, props), theatreSheetUrl);
  trackRect(el);
  tracked.push(el);
}

let raf = 0;
function tick() {
  raf = 0;
  const map = new Map();
  for (const el of tracked) map.set(el, computeSectionState(el));
  registry.getState().updateVisibility(map);
}
function schedule() {
  raf ||= requestAnimationFrame(tick);
}
document.addEventListener('scroll', schedule, { passive: true, capture: true });
window.addEventListener('resize', schedule, { passive: true });
onLenis((lenis) => lenis.on('scroll', schedule));
schedule();

// Stand-in for the original loading screen: the hero intro timeline only plays once loading is complete.
assetStore.getState().setCriticalHandles(window.scrollY < window.innerHeight ? ['hero'] : []);
// Hero text state lives on <html>; the stylesheet does the staggered reveal/underline from these attributes.
const root = document.documentElement;
root.dataset.heroTextControlled = 'true';
const heroSentinel = document.querySelector('#hero > .top-200');
if (heroSentinel) {
  new IntersectionObserver(([entry]) => {
    const exited = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    if (exited) {
      root.dataset.heroExited = 'true';
      root.dataset.heroHasExited = 'true';
    } else {
      delete root.dataset.heroExited;
    }
  }).observe(heroSentinel);
}

function completeLoading() {
  if (loadingStore.getState().isLoadingComplete) return;
  window.__S26_LOAD_COMPLETE__ = true;
  loadingStore.getState().setIsLoadingComplete(true);
  root.dataset.heroTextRevealed = 'true';
  console.log('[S26] loading complete → intro');
}
function checkReady() {
  if (registry.getState().isInitialized && loadingStore.getState().isLoaded) completeLoading();
}
registry.subscribe(checkReady);
loadingStore.subscribe(checkReady);
setTimeout(completeLoading, 8000);

const mount = document.getElementById('s26-bg-root');
createRoot(mount).render([
  jsx(TierResolver, {}, 'tier'),
  jsx(Background, { scenePresets }, 'bg'),
]);
console.log(`[S26] Background mounted, ${tracked.length} sections tracked`);
