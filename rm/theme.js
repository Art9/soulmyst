// App settings from the bot's ⚙️ Настройки: theme (auto|night|light|lav; old base/rose → light), vibration (vb), sound (sd).
// Comes in the #hash (th, vb, sd) of any page, kept in localStorage 'rd_ui' (same origin → all pages share it).
// Theme = runtime remap of the base beige palette: S = surfaces/borders, T = text colours (needed for the dark theme).
// ONE PALETTE (stabilization С3, 2026-12-01): every data colour of the pages lives here, one object per theme.
// Pages read window.RD_PAL.<key> (JS) or var(--rd-<key>) (CSS/inline styles). lav = light unless overridden.
window.RD_PALS={
  light:{chakra:['#c62828','#e67e00','#c9a000','#2e8b57','#0aa6e8','#1f47d6','#9b1fe8'],
    zoneOp:1, selGlow:'#8fbde8', selGlowOp:.45, sel:'#a9cdf2', selOp:.75, superBand:'#c0392b', superOp:.13, superTxt:'#5a3a00',
    winHi:'#e8b923', winHiOp:.16, winLo:'#5b3f99', winLoOp:.13, barUp:'#2e8b57', barDn:'#c9573d', barOp:.55,
    calTone:['rgba(46,139,87,.30)','rgba(224,168,0,.32)','rgba(201,87,61,.32)'], yearTone:['rgba(46,139,87,.45)','rgba(224,168,0,.42)','rgba(201,87,61,.42)'],
    dot:['#2e8b57','#d9a400','#c9573d'], tone:['#2e8b57','#d9a400','#c9573d'],   // tone of the day: rising / middle / low — the same 3 colours everywhere
    calWinHi:'#d4a017', calWinLo:'#5b3f99', winStripHi:'#d4a017', winStripLo:'#5b3f99',   // power / quiet window: one colour for chart strip, card, calendar edge
    cycPeriod:'#d9534f', cycOvul:'#3a9d58', cycPms:'#8e6cc0', cycLut:'#c9a227', cycFol:'#f2a7c3', cycCap:'#a8324a', cyFrame:'rgb(31,42,74)', cyInk:'rgb(255,255,255)',   // cycle phases: chart strip = calendar edge = phase card
    member:['#c62828','#1e88c8','#2e8b57','#8e3fc0','#e67e00','#1f3c9e','#c9a000','#d81b60','#00897b','#6d4c41','#5e35b1','#7cb342'],   // people in a circle
    lvHi:'#b8860b', lvHiTxt:'#9a7400', lvLo:'#5b3f99', best:'#3d9a5a', bestTxt:'#2d6e41', quiet:'#6a50a8', quietTxt:'#4a3880',   // pair chart: 70/30 levels, best / quiet periods
    waveHi:['#ecd488','#d1a52c','#8f6208'], waveLo:['#cdbfe8','#9279c8','#47298f'], waveOp:.55, barUpW:'#b8860b', barDnW:'#6a50a8', toneW:['#d1a52c','#aaa08a','#6a50a8'], calToneW:['rgba(209,165,44,.42)','rgba(170,160,135,.26)','rgba(106,80,168,.36)'], yearToneW:['rgba(209,165,44,.58)','rgba(170,160,135,.40)','rgba(106,80,168,.52)'], cyL:{per:'#e88aa8',fol:'#f2d7e0',ovu:'#4fb3b0',lut:'#cfe5e4',pms:'#7d8fb3'},   // шаг 3 (12.12.2026): ступени волн и лента цикла — только при &rw=1
    hatch:'#a8863a', hatchOp:.28, wmUp:'#e8d9a8', wmDn:'#d9d0e6', wmHiS:'#c99700', wmHi:'#e3b52a', wmLoS:'#3f2a7a', wmLo:'#6a50a8'},
  night:{chakra:['#e0605a','#e8913a','#d4b13c','#4fb383','#33c1ff','#4d6dff','#bd4dff'],
    zoneOp:.6, selGlowOp:.4, sel:'#7fb6ec', selOp:.55, superOp:.07, winHiOp:.12, winLo:'#7464b8', cycCap:'#ff8fa3', cyFrame:'rgb(240,244,255)', cyInk:'rgb(16,24,48)', calWinLo:'#8f7ad6', winStripLo:'#8f7ad6', barUp:'#4fd18a', barDn:'#f0705c', barOp:.6,
    calTone:['rgba(79,209,138,.42)','rgba(224,168,0,.42)','rgba(240,112,92,.45)'], yearTone:['rgba(79,209,138,.55)','rgba(224,168,0,.5)','rgba(240,112,92,.55)'],
    waveHi:['#5a4a1e','#a8862a','#f0c43a'], waveLo:['#3a3358','#6c5cb4','#b6a3f5'], waveOp:.6, barUpW:'#e3b52a', barDnW:'#a08cf0', toneW:['#e3b52a','#8e8ea6','#a08cf0'], calToneW:['rgba(227,181,42,.40)','rgba(150,150,172,.22)','rgba(160,140,240,.40)'], yearToneW:['rgba(227,181,42,.55)','rgba(150,150,172,.32)','rgba(160,140,240,.55)'], cyL:{per:'#e0708f',fol:'#6b4a58',ovu:'#4fb3b0',lut:'#3d6663',pms:'#8f9fc8'},
    hatch:'#e0c27a', hatchOp:.3, wmUp:'#3a3524', wmDn:'#2c2942', wmHiS:'#a8862a', wmHi:'#7d6a2e', wmLoS:'#6c5cb4', wmLo:'#4c4288'},
  lav:{waveHi:['#e0c466','#cc9f26','#8f6208'], waveLo:['#b7a2e4','#8267c4','#47298f'], barUpW:'#b8860b', barDnW:'#5b3fa0', toneW:['#c99700','#9a90a8','#5b3fa0']} };
(function(){
  const LS='rd_ui'; let ui={th:'auto',vb:1,sd:0};
  try{Object.assign(ui,JSON.parse(localStorage.getItem(LS)||'{}'))}catch(e){}
  const h=new URLSearchParams((location.hash||'').slice(1)); let ch=false;
  if(h.get('th')){ui.th=h.get('th');ch=true} if(h.get('vb')!=null){ui.vb=+h.get('vb');ch=true} if(h.get('sd')!=null){ui.sd=+h.get('sd');ch=true}
  if(ch)try{localStorage.setItem(LS,JSON.stringify(ui))}catch(e){}
  const W=window.Telegram&&Telegram.WebApp;
  let th=ui.th; if(th==='base'||th==='rose') th='light'; if(th!=='night'&&th!=='light'&&th!=='lav') th=(W&&W.colorScheme==='dark')?'night':'light';
  window.RD_UI={...ui,theme:th};
  const PL=window.RD_PAL={...RD_PALS.light,...(RD_PALS[th]||{})};
  try{ const R=document.documentElement.style; for(const k in PL) if(typeof PL[k]==='string') R.setProperty('--rd-'+k,PL[k]); }catch(e){}
  const L=(o)=>o;   // light palettes: one map for surfaces and text
  const P={
    light:L({'#f9f5eb':'#e7ebf3','#f8f4ea':'#e4e9f2','#fffaf0':'#ffffff','#fffdf6':'#ffffff','#f1e2bd':'#d3dbea','#e6dcc3':'#cdd5e3','#e3d3ad':'#c3ccdc','#e0d3b0':'#c3ccdc','#eee3cc':'#dae0eb','#a8863a':'#8a6a1e','#c9a95a':'#c49a3a','#fde7b0':'#fbe3a0'}),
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

// «Одно окно» (tb=1..3 в адресе): нижние вкладки на страницах графиков. Без tb страница прежняя
(()=>{ let t=0,ss={}; try{ if(window!==top&&parent.location.origin===location.origin) return }catch(e){}   // страница внутри страницы: вкладки уже есть
  try{ ss=sessionStorage; t=+new URLSearchParams(location.search).get('tb')||+ss.getItem('sm_tb')||0; if(t) ss.setItem('sm_tb',t) }catch(e){} if(!(t>=1&&t<=3)) return;
  const th=()=>{ try{return JSON.parse(localStorage.getItem('rd_ui')||'{}').th||'auto'}catch(e){return 'auto'} }, dark=()=>{ const h=th(); return h==='night'||h==='auto'&&!!(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.colorScheme==='dark') };
  const open=x=>{ const P=(window.Telegram&&Telegram.WebView&&Telegram.WebView.initParams)||{}; location.href='https://rhythm.51-20-86-87.sslip.io/app?p=win&th='+th()+x+'#'+Object.keys(P).filter(k=>/^tgWebApp/.test(k)&&P[k]!=null).map(k=>k+'='+encodeURIComponent(P[k])).join('&') };
  window.rdTab=p=>p==='addperson'?(open('&t=3&add=1'),true):p==='menu'?(open('&t=3'),true):false;
  const draw=()=>{ try{Telegram.WebApp.BackButton.hide()}catch(e){} const d=dark(), n=document.createElement('nav'), s=document.createElement('style'), ac=d?'#e0bd62':th()==='lav'?'#5b3f99':'#1f3f7a';
    const bg=getComputedStyle(document.body).backgroundColor, ln=d?'#3a4260':th()==='lav'?'#c3b5ec':'#cdd5e3', tx=d?'#e9ecf6':'#23262f', card=d?'#1e2436':th()==='lav'?'#f8f5ff':'#fff', on=d?'rgb(26,26,34)':'#fff';
    s.textContent='#rbar,#whopill,#bm{display:none!important}body{padding-top:66px!important;padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}#swb{bottom:calc(74px + env(safe-area-inset-bottom))!important}'+
      '#rdtabs{position:fixed;top:0;left:0;right:0;z-index:950;box-sizing:border-box;height:58px;display:flex;align-items:flex-end;gap:3px;margin:0;padding:6px 8px 0;background:'+bg+';border-bottom:2px solid '+ac+'}'+
      '#rdtabs button{box-sizing:border-box;flex:1 1 auto;min-width:0;margin:0;height:42px;min-height:0;padding:0 2px;font:600 17px/1.2 system-ui,Roboto,sans-serif;white-space:nowrap;border:1px solid '+ln+';border-bottom:0;border-radius:12px 14px 0 0;background:'+ln+';color:'+tx+';box-shadow:none}'+
      '#rdtabs button:last-child{min-width:52px}#rdtabs button.o{height:50px;margin-bottom:-2px;background:'+bg+';color:'+ac+';font-weight:700;border:2px solid '+ac+';border-top-width:5px;border-bottom:2px solid '+bg+'}@media (max-width:340px){#rdtabs button{font-size:13px}#rdtabs button:last-child{min-width:40px}}'+
      '#rdwho{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:949;max-width:88%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:5px 16px;border-radius:16px;background:'+ac+';color:'+on+';font:700 15px/1.4 system-ui,Roboto,sans-serif;pointer-events:none}#rdwho:empty,#rdwho.off{display:none}'+
      '#rdfoot{position:fixed;left:0;right:0;bottom:0;z-index:950;display:flex;justify-content:space-between;gap:28px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:'+card+';border-top:1px solid '+ln+'}#rdfoot button{min-height:46px;padding:8px 14px;border-radius:13px;border:1px solid '+ac+';background:'+bg+';color:'+tx+';font:16px system-ui,Roboto,sans-serif;box-shadow:none}#rdfoot button:last-child{margin-left:auto}';
    n.id='rdtabs'; document.head.append(s);
    ['Ритмы дня','Совместимость','Меню'].forEach((x,i)=>{ const b=document.createElement('button'); b.textContent=x; if(t===i+1) b.className='o'; b.onclick=()=>i?open('&t='+(i+1)):t===1?window.scrollTo(0,0):open('&t=1'); n.append(b) });
    const f=document.createElement('nav'); f.id='rdfoot';
    if(history.length>1){ const b=document.createElement('button'); b.textContent='↩ Назад'; b.onclick=()=>{ let gone=0; addEventListener('pagehide',()=>{gone=1},{once:true}); history.back(); setTimeout(()=>{ if(!gone&&!document.hidden) open('&t=3') },700) }; f.append(b) }
    const m=document.createElement('button'); m.textContent='◂ Меню'; m.onclick=()=>open('&t=3'); f.append(m);
    // «чья страница»: то же, что в подписи под заголовком (#who), всегда на виду
    const w=document.createElement('div'); w.id='rdwho'; const src=document.getElementById('who'), up=()=>{ w.textContent=src?src.textContent.trim():'' };
    const see=()=>w.classList.toggle('off',!(src&&window.scrollY>0&&src.getBoundingClientRect().bottom<58));
    if(src){ up(); see(); new MutationObserver(up).observe(src,{childList:true,subtree:true,characterData:true}); addEventListener('scroll',see,{passive:true}) }
    document.body.append(n,w,f) };
  document.body?draw():document.addEventListener('DOMContentLoaded',draw); })();
