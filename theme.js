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
    base:L({'#f9f5eb':'#f6edd7','#f8f4ea':'#f4ead1','#fffaf0':'#fef6e5','#fffdf6':'#fff9eb','#f1e2bd':'#eed9a8','#e6dcc3':'#e0cfa8','#e3d3ad':'#ddc898','#e0d3b0':'#dac798','#eee3cc':'#ebdbb7','#a8863a':'#9f7a2b','#c9a95a':'#c69f42','#fde7b0':'#fcdf9b'}),
    light:L({'#f9f5eb':'#e7ebf3','#f8f4ea':'#e4e9f2','#fffaf0':'#ffffff','#fffdf6':'#ffffff','#f1e2bd':'#d3dbea','#e6dcc3':'#cdd5e3','#e3d3ad':'#c3ccdc','#e0d3b0':'#c3ccdc','#eee3cc':'#dae0eb','#a8863a':'#8a6a1e','#c9a95a':'#c49a3a','#fde7b0':'#fbe3a0'}),
    rose:L({'#f9f5eb':'#f8dde6','#f8f4ea':'#f6d6e1','#fffaf0':'#fdeef3','#fffdf6':'#fff3f7','#f1e2bd':'#f0bccc','#e6dcc3':'#eab3c4','#e3d3ad':'#e5a3b8','#e0d3b0':'#e5a3b8','#eee3cc':'#f2c9d6','#a8863a':'#a83d64','#c9a95a':'#d9728f','#fde7b0':'#fde0b0'}),
    lav:L({'#f9f5eb':'#e8e1f8','#f8f4ea':'#e3dbf6','#fffaf0':'#f4f0fe','#fffdf6':'#f8f5ff','#f1e2bd':'#cbbff0','#e6dcc3':'#c3b5ec','#e3d3ad':'#b3a1e5','#e0d3b0':'#b3a1e5','#eee3cc':'#d6ccf3','#a8863a':'#5e43b5','#c9a95a':'#9580dd','#fde7b0':'#fde7b0'}),
    night:{S:{'#f9f5eb':'#232a3f','#f8f4ea':'#151a28','#fff3d6':'#3d3420','#e6dfcf':'#2b3350','#cfc6b2':'#3a4260','#e2d9c6':'#353d57','#e9eefc':'#2f3a5e','#fffaf0':'#1e2436','#fffdf6':'#262d43','#fff':'#1e2436','#ffffff':'#1e2436','#f1e2bd':'#2b3350','#e6dcc3':'#353d57','#e3d3ad':'#3a4260','#e0d3b0':'#3a4260','#eee3cc':'#30384f','#fde7b0':'#4a3d1a','#1f2a4a':'#3a4a7a','#c9a95a':'#8a7440','#a8863a':'#b89650'},
      T:{'#1f2a4a':'#e6e9f2','#2b2a26':'#e6e9f2','#9a9384':'#9d9bab','#7a7468':'#a9a7b3','#5b3f99':'#b9a4ef','#6a50a8':'#b6a0f0','#4a3880':'#b9a4ef','#2e8b57':'#5cc08a','#2e7d5b':'#5cc08a','#2d6e41':'#6fd08f','#c0392b':'#ff7a6b','#c62828':'#ff6b6b','#a23b22':'#ff8a6b','#9a7400':'#e0b84a','#7a5c00':'#e0b84a','#5a3a00':'#f0c870','#7a6a40':'#d8c48a','#a8863a':'#d9b76a','#5e2287':'#c59af0','#8e3fc0':'#c68af0','#4a4030':'#d6cfbf','#5a4a2a':'#d8ccb0','#8a7a5a':'#b8ab8e','#8a6a1c':'#e0b84a','#b3261e':'#ff7a6b','#000':'#eee','#000000':'#eee','#222':'#e2e2e2','#333':'#dcdcdc','#444':'#cfcfcf','#555':'#bdbdbd','#666':'#adadad'}}};
  const pal=P[th]; if(!pal) return hap();
  const S=pal.S||pal, T=pal.T||pal;
  const norm=c=>c.toLowerCase(), rx=/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
  // night: colours missing from the maps are converted automatically — light surfaces → dark (same hue), dark text → light,
  // so a newly added light box never shows light-on-light text again
  const hx=c=>{c=c.slice(1); if(c.length===3) c=c.split('').map(x=>x+x).join(''); return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
  const toHex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  const lum=a=>(.2126*a[0]+.7152*a[1]+.0722*a[2])/255, mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const auto=(c,M)=>{ if(th!=='night') return c; const a=hx(c), L=lum(a);
    if(M===S&&L>.78) return toHex(mix(a,[30,36,54],.86));        // light surface / border → dark, keeps a hint of its tint
    if(M===T&&L<.42) return toHex(mix(a,[230,233,242],.72));      // dark text → light
    return c; };
  const mapIn=(v,M)=>v.replace(rx,c=>{c=norm(c); if(c.length===9){const k=c.slice(0,7),m=M[k]||auto(k,M); return m+c.slice(7)} return M[c]||(c.length===7||c.length===4?auto(c,M):c)});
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

// text size: the «A+» of the test (localStorage rd_fs, 17…26, base 19) applies to every window — text blocks are zoomed, charts stay as they are
(function(){ const PG=location.pathname;
  const SEL=/test\.html$/.test(PG)?'':/info\.html$/.test(PG)?'#c':/waves\.html$/.test(PG)?'.w>.card,.w>.sub,.w>.note,#mons,.w>h2':'#wrap>.card,#cal,#leg,#wrap>.note,#sum,#date';   // test.html scales by its own --fs variable
  const st=document.createElement('style'); (document.head||document.documentElement).appendChild(st);
  const get=()=>{ try{return +localStorage.getItem('rd_fs')||19}catch(e){return 19} };
  const ap=()=>{ try{document.documentElement.style.setProperty('--fs',get()+'px')}catch(e){} const z=Math.round(Math.max(.85,Math.min(1.45,get()/19))*100)/100; st.textContent=SEL&&z!==1?SEL+'{zoom:'+z+'}':''; };
  ap(); window.rdFsNext=()=>{ const ST=[17,19,22,25], f=ST[(ST.indexOf(get())+1)%ST.length]||19; try{localStorage.setItem('rd_fs',f)}catch(e){} ap(); return f; };
  window.addEventListener('storage',e=>{ if(e.key==='rd_fs') ap(); });
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) ap(); }); })();   // another window changed the size → this one follows when shown again
