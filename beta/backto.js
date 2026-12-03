// «Добавить человека» closes the window. If nothing was added and the person comes back soon, reopen at the same place.
(function(g){
  const KEY='sm_back', LIMIT=10*60*1000;
  const who=p=>(p||'').split('|').filter(Boolean).map(s=>s.split('~').slice(0,2).join('~')).sort().join('|');   // name~date only: ranks may change
  // saved place → still valid? null: someone was added or changed, too late, or the link asks for a certain person or day
  function plan(saved, now, q){ if(!saved||!(now-saved.t>=0&&now-saved.t<=LIMIT)) return null;
    if(q.get('pi')||q.get('sd')||q.get('b')!==saved.b||who(q.get('p'))!==who(saved.p)) return null; return saved; }
  function save(state){ try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){} }
  function take(now, q){ let s=null; try{s=JSON.parse(localStorage.getItem(KEY)); localStorage.removeItem(KEY)}catch(e){} return plan(s,now,q); }
  g.BACKTO={plan, save, take};
})(typeof window!=='undefined'?window:globalThis);
