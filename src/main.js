import './styles.css';
import { i18n, languageOptions, initI18n, changeLanguage } from './i18n.js';
import { routes, groups } from './routes.js';
import { currentRoute, navigate } from './router.js';
import { icon } from './icons.js';
import { mountEarthEngine } from './earth-engine.js';
import './earth-engine.css';

const root = document.querySelector('#app');
const t = (key) => i18n.t(key);
let theme = localStorage.getItem('tempest.theme') || 'dark';
let units = localStorage.getItem('tempest.units') || 'metric';
let menuOpen = false;
let destroyEarthEngine = null;

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('tempest.theme', theme);
}
function routeInfo(id) { return routes.find((route) => route.id === id) || routes[0]; }
function navButton(id, active) {
  const info = routeInfo(id);
  return '<button class="nav-link'+(active ? ' active' : '')+'" data-route="'+id+'" '+(active ? 'aria-current="page"' : '')+'><span class="nav-icon">'+icon(info.icon,18)+'</span><span>'+t('nav.'+id)+'</span></button>';
}
function sidebar(id) {
  const groupHtml = groups.map((group) => '<section class="nav-group"><div class="nav-label">'+t('nav.'+group.label)+'</div>'+group.routes.map((item) => navButton(item,item===id)).join('')+'</section>').join('');
  return '<aside class="sidebar'+(menuOpen?' open':'')+'"><a class="brand" href="#/overview"><span class="brand-mark">'+icon('storm',22)+'</span><span class="brand-type">TEMPEST<small>GLOBAL OBSERVATORY</small></span></a><div class="sidebar-scroll">'+groupHtml+'</div><div class="sidebar-bottom"><div class="system-card"><i></i><span><b>'+t('ui.ready')+'</b><small>'+t('ui.foundation')+'</small></span></div>'+navButton('settings',id==='settings')+'<div class="sidebar-version">TEMPEST <span>v0.1.0-alpha</span></div></div></aside>';
}
function topbar(id) {
  return '<header class="topbar"><div class="top-left"><button class="icon-btn mobile-menu" data-action="menu" aria-label="'+t('ui.menu')+'">'+icon('menu')+'</button><div class="breadcrumbs"><span>TEMPEST</span><i>/</i><b>'+t('nav.'+id)+'</b></div></div><div class="top-actions"><span class="feed-indicator"><i></i>'+t('ui.noFeeds')+'</span><button class="icon-btn" data-action="theme" aria-label="'+t('settings.appearanceTitle')+'">'+icon(theme==='dark'?'sun':'moon',17)+'</button><label class="lang-select">'+icon('globe',15)+'<select id="language-top" aria-label="'+t('ui.language')+'">'+languageOptions.map(([code,label])=>'<option value="'+code+'" '+(i18n.language===code?'selected':'')+'>'+code.toUpperCase()+'</option>').join('')+'</select></label></div></header>';
}
function metric(label, value, note, name) {
  return '<article class="metric"><div class="metric-head"><span>'+label+'</span><i>'+icon(name,17)+'</i></div><strong>'+value+'</strong><small>'+note+'</small></article>';
}
function globePanel() {
  return '<div class="globe-panel"><div class="globe-halo"></div><div class="globe-orbit orbit-a"></div><div class="globe-orbit orbit-b"></div><div class="earth-globe"><div class="earth-lines"></div><svg viewBox="0 0 360 360" aria-hidden="true"><path d="m45 88 25-20 38 3 16 20 26 7 9 28-20 19-23 4-9 22-24 11-15-17-18-4-14-32zM177 185l27-14 28 16 12 26-15 24-9 43-22 27-16-23-4-31-15-31zM214 86l33-23 45 8 25 25-10 22-27 9-11 23-25-4-16-23-25-4z" fill="currentColor" opacity=".23"/></svg></div><span class="coord coord-top">GLOBAL / 3D ENGINE</span><span class="coord coord-bottom">EARTH SYSTEM</span><div class="globe-copy"><small>'+t('overview.globeEyebrow')+'</small><h2>'+t('overview.globeTitle')+'</h2><p>'+t('overview.globeBody')+'</p><button class="text-link" data-route="earth">'+t('overview.globeAction')+' '+icon('arrow',14)+'</button></div></div>';
}
function overviewPage() {
  const cards = ['earth','radar','wind','storms','satellite','forecast'].map((id) => {
    const item = routeInfo(id);
    return '<button class="module-card" data-route="'+id+'"><span class="module-icon">'+icon(item.icon,20)+'</span><span class="module-text"><b>'+t('nav.'+id)+'</b><small>'+t('ui.next')+'</small></span><span class="module-go">'+icon('arrow',15)+'</span></button>';
  }).join('');
  return '<section class="welcome"><div><div class="eyebrow">'+t('overview.eyebrow')+'</div><h1>'+t('overview.title')+'</h1><p>'+t('overview.subtitle')+'</p></div><span class="release-tag">'+icon('spark',13)+t('ui.foundation')+'</span></section>'+
  '<section class="metrics-section"><div class="section-title">'+t('overview.metrics')+'</div><div class="metric-grid">'+
  metric(t('overview.feeds'),t('ui.notConnected'),t('ui.noFeeds'),'database')+
  metric(t('overview.coverage'),t('ui.notAvailable'),t('ui.next'),'globe')+
  metric(t('overview.officialAlerts'),t('ui.notConnected'),t('ui.noFeeds'),'shield')+
  metric(t('overview.lastSync'),t('ui.notAvailable'),t('ui.next'),'activity')+'</div></section>'+
  '<section class="feature-grid">'+globePanel()+'<article class="integrity"><span class="integrity-icon">'+icon('shield',21)+'</span><div class="eyebrow">'+t('ui.system')+'</div><h2>'+t('overview.integrityTitle')+'</h2><p>'+t('overview.integrityBody')+'</p><div class="waiting"><i></i>'+t('ui.waiting')+'</div><div class="integrity-foot"><span>DATA POLICY</span><span>'+t('ui.sourceRule')+'</span></div></article></section>'+
  '<section class="modules"><div class="modules-heading"><div><div class="eyebrow">'+t('overview.modulesEyebrow')+'</div><h2>'+t('overview.modulesTitle')+'</h2><p>'+t('overview.modulesBody')+'</p></div><button class="text-link" data-route="earth">'+t('ui.allModules')+' '+icon('arrow',14)+'</button></div><div class="module-grid">'+cards+'</div></section>'+
  '<section class="bottom-note"><span>'+icon('info',18)+'</span><div><b>'+t('overview.quickTitle')+'</b><p>'+t('overview.quickBody')+'</p></div><small>14 MODULES</small></section>';
}
function modulePage(id) {
  const info = routeInfo(id);
  if (id === 'earth') return '<section class="module-intro"><div class="eyebrow">TEMPEST / EARTH ENGINE</div><h1>'+t('nav.earth')+'</h1><p>Explore the planet, inspect a location and retrieve current weather conditions from live public data services.</p></section><div id="earth-engine"></div>';
  return '<section class="module-intro"><div class="eyebrow">'+t('ui.next')+'</div><div class="module-title"><span>'+icon(info.icon,28)+'</span><div><h1>'+t('nav.'+id)+'</h1><p>'+t('nav.'+id)+'</p></div></div></section>'+
  '<section class="module-stage"><div class="stage-art"><div class="stage-orbit"></div><div class="stage-core">'+icon(info.icon,32)+'</div><small>TEMPEST / ENGINE '+info.stage+'</small></div><div class="stage-content"><span class="planned">'+icon('spark',13)+t('ui.planned')+'</span><h2>'+t('nav.'+id)+'</h2><p>'+t('details.'+id)+'</p><div class="capability">'+icon('layers',16)+'<span>'+t('ui.capabilities')+'</span></div><div class="stage-status"><span>'+t('ui.pending')+'</span><b>'+info.stage+' / 06</b></div></div></section>'+
  '<section class="module-note"><span>'+icon('shield',17)+'</span><p>'+t('ui.noFeedsBody')+'</p></section>';
}
function settingsPage() {
  return '<section class="module-intro"><div class="eyebrow">TEMPEST / PREFERENCES</div><h1>'+t('settings.title')+'</h1><p>'+t('settings.subtitle')+'</p></section><div class="settings-grid">'+
  '<section class="setting-card"><span>'+icon('globe',20)+'</span><div><h2>'+t('settings.languageTitle')+'</h2><p>'+t('settings.languageBody')+'</p></div><select id="language-settings">'+languageOptions.map(([code,label])=>'<option value="'+code+'" '+(i18n.language===code?'selected':'')+'>'+label+'</option>').join('')+'</select></section>'+
  '<section class="setting-card"><span>'+icon('activity',20)+'</span><div><h2>'+t('settings.unitsTitle')+'</h2><p>'+t('settings.unitsBody')+'</p></div><select id="units-select"><option value="metric" '+(units==='metric'?'selected':'')+'>'+t('ui.metric')+'</option><option value="imperial" '+(units==='imperial'?'selected':'')+'>'+t('ui.imperial')+'</option></select></section>'+
  '<section class="setting-card"><span>'+icon(theme==='dark'?'sun':'moon',20)+'</span><div><h2>'+t('settings.appearanceTitle')+'</h2><p>'+t('settings.appearanceBody')+'</p></div><button class="setting-choice" data-action="theme">'+t(theme==='dark'?'ui.dark':'ui.light')+'</button></section>'+
  '<section class="setting-card about-card"><span>'+icon('storm',20)+'</span><div><h2>'+t('settings.aboutTitle')+'</h2><p>'+t('ui.aboutBody')+'</p></div><small>v0.1.0-alpha</small></section></div>';
}
function render() {
  if (destroyEarthEngine) { destroyEarthEngine(); destroyEarthEngine = null; }
  applyTheme();
  const id = currentRoute();
  const content = id==='overview' ? overviewPage() : id==='settings' ? settingsPage() : modulePage(id);
  root.innerHTML = '<div class="app-shell">'+sidebar(id)+'<button class="scrim'+(menuOpen?' show':'')+'" data-action="close-menu" aria-label="'+t('ui.close')+'"></button><div class="main-column">'+topbar(id)+'<main class="page-content">'+content+'</main><footer class="app-footer"><span>© 2026 TEMPEST · '+t('ui.footer')+'</span><span>'+t('ui.foundation')+' · v0.2.0-earth</span></footer></div><nav class="mobile-nav">'+['overview','earth','wind','storms','settings'].map((route)=>'<button data-route="'+route+'" class="'+(route===id?'active':'')+'">'+icon(routeInfo(route).icon,18)+'<small>'+t('nav.'+route)+'</small></button>').join('')+'</nav></div>';
  if (id === 'earth') destroyEarthEngine = mountEarthEngine(document.querySelector('#earth-engine'), { units });
}
root.addEventListener('click',(event)=>{
  const link = event.target.closest('[data-route]');
  if(link){menuOpen=false;navigate(link.dataset.route);return;}
  const action = event.target.closest('[data-action]')?.dataset.action;
  if(action==='menu'){menuOpen=!menuOpen;render();}
  if(action==='close-menu'){menuOpen=false;render();}
  if(action==='theme'){theme=theme==='dark'?'light':'dark';render();}
});
root.addEventListener('change',async(event)=>{
  if(event.target.id==='language-top'||event.target.id==='language-settings'){await changeLanguage(event.target.value);render();}
  if(event.target.id==='units-select'){units=event.target.value;localStorage.setItem('tempest.units',units);render();}
});
window.addEventListener('hashchange',()=>{menuOpen=false;render();});
window.addEventListener('tempest:navigate',render);

async function start(){
  try{await initI18n();render();}
  catch(error){console.error('TEMPEST startup error',error);root.innerHTML='<main class="boot-screen"><h1>TEMPEST</h1><p>Application startup failed. Check the browser console.</p></main>';}
}
start();
