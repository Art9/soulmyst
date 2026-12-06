// Whose data is on screen: while another saved person is open, every heading starts with their name («2. Зоя: Ваши биоритмы»).
(function(g){
  // possessive word goes away after a name: «Зоя: биоритмы», not «Зоя: Ваши биоритмы»
  const OWN=/^(?:Ваши|Ваша|Ваше|Ваш|Мои|Моя|Моё|Мой|Your|My|Tus|Tu|Mis|Mi|Seus|Suas|Seu|Sua|Meus|Meu|Minha)\s+/iu;
  function split(text){ const m=/^(\s*(?:\d+\.\s*|[^\p{L}\p{N}\s]+\s*)?)([\s\S]*)$/u.exec(text); return [m[1], m[2]]; }
  function titled(text, name){ if(!name) return text; const [pre, body]=split(text);
    return body.startsWith(name+':') ? text : pre+name+': '+body.replace(OWN,''); }
  // the open person lives in the address too, so «Волны на год» and every reload keep showing them
  function withPi(hash, i){ return hash.replace(/^#/,'').split('&').filter(x=>x&&!/^pi=/.test(x)).concat(i>0?['pi='+i]:[]).join('&'); }
  const SEL='h1#h,#covt,#wrap h3,summary .gt>b';
  // name '' → the owner of the phone: headings are left exactly as they were
  function apply(root, name){ root.querySelectorAll(SEL).forEach(h=>{
    const old=h.querySelector('.whose');
    if(old){ if(old.dataset.n===name) return; const nx=old.nextSibling; if(nx&&old.dataset.cut) nx.nodeValue=old.dataset.cut+nx.nodeValue; old.remove(); h.normalize(); }
    if(!name) return;
    const w=document.createTreeWalker(h, 4); let t; while((t=w.nextNode())&&!t.nodeValue.trim());
    if(!t || split(h.textContent)[1].startsWith(name+':')) return;
    const [pre, body]=split(t.nodeValue), cut=(OWN.exec(body)||[''])[0];
    const s=document.createElement('span'); s.className='whose'; s.dataset.n=name; s.dataset.cut=cut; s.textContent=name+': ';
    t.nodeValue=pre; const rest=document.createTextNode(body.slice(cut.length)); t.parentNode.insertBefore(s, t.nextSibling); t.parentNode.insertBefore(rest, s.nextSibling); }); }
  // watch the page: cards are redrawn all the time; the pill stays visible while the person line is scrolled away
  function watch(getName){ const root=document.getElementById('wrap'), pill=document.createElement('div'); pill.id='whopill'; document.body.appendChild(pill);
    let busy=0;
    const run=()=>{ busy=0; const n=getName(); apply(document, n); const a=document.getElementById('who');
      const show=!!n && !!a && a.getBoundingClientRect().bottom<0; if(pill.textContent!=='👤 '+n) pill.textContent='👤 '+n; pill.style.display=show?'block':'none'; };
    const later=()=>{ if(!busy){ busy=1; requestAnimationFrame(run); } };
    new MutationObserver(later).observe(root,{childList:true,subtree:true,characterData:true}); addEventListener('scroll',later,{passive:true}); later(); }
  g.WHOSE={titled, withPi, apply, watch};
})(typeof window!=='undefined'?window:globalThis);
