// App settings from the bot's ⚙️ Настройки: theme (auto|night|rose|lav|light|base), vibration (vb), sound (sd).
// Comes in the #hash (th, vb, sd) of any page, kept in localStorage 'rd_ui' (same origin → all pages share it).
// Theme = runtime remap of the base beige palette: S = surfaces/borders, T = text colours (needed for the dark theme).
(function(){
  const LS='rd_ui'; let ui={th:'auto',vb:1,sd:0};
  try{Object.assign(ui,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
  const h=new URLSearchParams((location.hash||'').slice(1)); let ch=false;
  if(h.get('th')){ui.th=h.get('th');ch=true} if(h.get('vb')!=null){ui.vb=+h.get('vb');ch=true} if(h.get('sd')!=null){ui.sd=+h.get('sd');ch=true}
  if(ch)try{localStorage.setItem(LS,JSON.stringify(ui))}catch(e){}
  const W=window.Telegram&&Telegram.WebApp;
  let th=ui.th; if(th==='auto') th=(W&&W.colorScheme==='dark')?'night':'base';
  window.RD_UI={...ui,theme:th};
  const L=(o)=>o;   // light palettes: one map for surfaces and text
  const P={
    light:L({'#f9f5eb':'#f3f4f7','#f8f4ea':'#f3f4f7','#fffaf0':'#ffffff','#fffdf6':'#ffffff','#f1e2bd':'#e6e9f0','#e6dcc3':'#dde1e8','#e3d3ad':'#d8dce5','#e0d3b0':'#d8dce5','#eee3cc':'#e4e7ee','#fde7b0':'#fbe9b8'}),
    rose:L({'#f9f5eb':'#fbeef2','#f8f4ea':'#fbeef2','#fffaf0':'#fff7f9','#fffdf6':'#fffafb','#f1e2bd':'#f5d2dc','#e6dcc3':'#f0d3dc','#e3d3ad':'#ecc6d2','#e0d3b0':'#ecc6d2','#eee3cc':'#f3dde4','#a8863a':'#b0607a','#c9a95a':'#d897ab'}),
    lav:L({'#f9f5eb':'#f1eefa','#f8f4ea':'#f1eefa','#fffaf0':'#faf8ff','#fffdf6':'#fcfbff','#f1e2bd':'#ddd4f3','#e6dcc3':'#ded7f0','#e3d3ad':'#d4caee','#e0d3b0':'#d4caee','#eee3cc':'#e7e2f5','#a8863a':'#7a62b8','#c9a95a':'#a594d6'}),
    night:{S:{'#f9f5eb':'#232a3f','#f8f4ea':'#151a28','#fff3d6':'#3d3420','#e6dfcf':'#2b3350','#cfc6b2':'#3a4260','#e2d9c6':'#353d57','#e9eefc':'#2f3a5e','#fffaf0':'#1e2436','#fffdf6':'#262d43','#fff':'#1e2436','#ffffff':'#1e2436','#f1e2bd':'#2b3350','#e6dcc3':'#353d57','#e3d3ad':'#3a4260','#e0d3b0':'#3a4260','#eee3cc':'#30384f','#fde7b0':'#4a3d1a','#1f2a4a':'#3a4a7a','#c9a95a':'#8a7440','#a8863a':'#b89650'},
      T:{'#1f2a4a':'#e6e9f2','#2b2a26':'#e6e9f2','#9a9384':'#9d9bab','#7a7468':'#a9a7b3','#5b3f99':'#b9a4ef','#6a50a8':'#b6a0f0','#4a3880':'#b9a4ef','#2e8b57':'#5cc08a','#2e7d5b':'#5cc08a','#2d6e41':'#6fd08f','#c0392b':'#ff7a6b','#c62828':'#ff6b6b','#a23b22':'#ff8a6b','#9a7400':'#e0b84a','#7a5c00':'#e0b84a','#5a3a00':'#f0c870','#7a6a40':'#d8c48a','#a8863a':'#d9b76a','#5e2287':'#c59af0','#8e3fc0':'#c68af0','#4a4030':'#d6cfbf','#5a4a2a':'#d8ccb0','#8a7a5a':'#b8ab8e','#8a6a1c':'#e0b84a','#b3261e':'#ff7a6b','#000':'#eee','#000000':'#eee','#222':'#e2e2e2','#333':'#dcdcdc','#444':'#cfcfcf','#555':'#bdbdbd','#666':'#adadad'}}};
  const pal=P[th]; if(!pal) return hap();
  const S=pal.S||pal, T=pal.T||pal;
  const norm=c=>c.toLowerCase(), rx=/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
  const mapIn=(v,M)=>v.replace(rx,c=>{c=norm(c); if(c.length===9){const m=M[c.slice(0,7)]; return m?m+c.slice(7):c} return M[c]||c});
  // CSS text: colour of `color:` → T, everything else → S
  const css=t=>t.replace(/([a-z-]+)\s*:\s*([^;{}"]*)/gi,(m,p,v)=>p+':'+mapIn(v,/^(color|-webkit-text-fill-color)$/i.test(p)?T:S));
  const isTxt=e=>/^(text|tspan|textPath)$/i.test(e.tagName);
  function el(e){ if(e.nodeType!==1) return;
    const s=e.getAttribute('style'); if(s){const n=css(s); if(n!==s) e.setAttribute('style',n)}
    for(const a of ['fill','stroke','stop-color','color','bgcolor']){const v=e.getAttribute(a); if(v&&v[0]==='#'){const n=mapIn(v,a==='fill'&&isTxt(e)||a==='color'?T:S); if(n!==v) e.setAttribute(a,n)}}
    if(e.tagName==='STYLE'&&!e.__rd){const n=css(e.textContent); e.__rd=1; if(n!==e.textContent) e.textContent=n} }
  const walk=r=>{ el(r); if(r.querySelectorAll) r.querySelectorAll('[style],[fill],[stroke],[stop-color],style').forEach(el) };
  const run=()=>walk(document.documentElement);
  document.addEventListener('DOMContentLoaded',()=>{run(); new MutationObserver(ms=>{for(const m of ms){ if(m.type==='attributes') el(m.target); else m.addedNodes.forEach(n=>n.nodeType===1?walk(n):(n.parentNode&&n.parentNode.tagName==='STYLE'&&(n.parentNode.__rd=0,el(n.parentNode))))}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style','fill','stroke']})});
  if(document.readyState!=='loading') run();
  if(W){ for(const f of ['setHeaderColor','setBackgroundColor','setBottomBarColor']){const o=W[f]; if(typeof o==='function') W[f]=function(c){return o.call(W,typeof c==='string'&&c[0]==='#'?mapIn(c,S):c)}}
    try{W.setHeaderColor('#f8f4ea');W.setBackgroundColor('#f8f4ea')}catch(e){} }
  hap();
  // vibration off → Telegram haptics become no-ops; on → light tap on every button. Sound (off by default) → soft click.
  function hap(){ if(!W) return; const H=W.HapticFeedback;
    if(H&&!ui.vb) for(const f of ['impactOccurred','notificationOccurred','selectionChanged']) try{H[f]=function(){return H}}catch(e){}
    let ac; const click=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=880; g.gain.setValueAtTime(.06,ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.06); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+.07)}catch(e){}};
    document.addEventListener('click',e=>{ if(!e.target.closest||!e.target.closest('button,a,[role=button],.tab,.chip')) return; if(ui.vb&&H) try{H.impactOccurred('light')}catch(_){} if(ui.sd) click(); },true); }
})();
