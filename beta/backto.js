// «Добавить человека» closes the window. If nothing was added and the person comes back soon, reopen at the same place.
(function(g){
  const KEY='sm_back', LIMIT=10*60*1000;
  const who=p=>(p||'').split('|').filter(Boolean).map(s=>s.split('~').slice(0,2).join('~')).sort().join('|');   // name~date only: ranks may change
  // saved place → still valid? null: someone was added or changed, too late, or the link asks for a certain person or day
  function plan(saved, now, q){ const link=unpack(q.get('bk'));   // the link wins: the bot adds it only to «Назад», never after a person was added
    if(link) return now-link.t>=-60000&&now-link.t<=LIMIT?link:null;
    if(!saved||!(now-saved.t>=0&&now-saved.t<=LIMIT)) return null;
    if(q.get('pi')||q.get('sd')||q.get('b')!==saved.b||who(q.get('p'))!==who(saved.p)) return null; return saved; }
  // the same place as a short text for the link of the bot's «Назад» button (does not depend on the phone's memory)
  const pack=s=>[s.pi||0,s.w?1:0,s.wi||0,Math.round(s.sel),Math.round(s.center),s.pin?1:0,Math.max(0,Math.round(s.y)),Math.floor(s.t/1000)].join('.');
  function unpack(x){ const a=String(x||'').split('.').map(Number); if(a.length!==8||a.some(v=>!Number.isFinite(v))) return null;
    return {pi:a[0],w:a[1],wi:a[2],sel:a[3],center:a[4],pin:!!a[5],y:a[6],t:a[7]*1000}; }
  function save(state){ try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){} }
  function take(now, q){ let s=null; try{s=JSON.parse(localStorage.getItem(KEY)); localStorage.removeItem(KEY)}catch(e){} return plan(s,now,q); }
  g.BACKTO={plan, save, take, pack};
})(typeof window!=='undefined'?window:globalThis);
