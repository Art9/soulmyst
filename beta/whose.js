// Whose data is on screen: while another saved person is open, every heading starts with their name («2. Зоя: Ваши биоритмы»).
(function(g){
  function titled(text, name){ if(!name) return text; const m=/^(\s*(?:\d+\.\s*|[^\p{L}\p{N}\s]+\s*)?)([\s\S]*)$/u.exec(text);
    return m[2].startsWith(name+':') ? text : m[1]+name+': '+m[2]; }
  const SEL='h1#h,#covt,#wrap h3,summary .gt>b';
  // name '' → the owner of the phone: headings are left exactly as they were
  function apply(root, name){ root.querySelectorAll(SEL).forEach(h=>{
    const old=h.querySelector(':scope .whose'); if(old){ if(old.dataset.n===name) return; old.remove(); h.normalize(); }
    if(!name) return;
    const w=document.createTreeWalker(h, 4); let t; while((t=w.nextNode())&&!t.nodeValue.trim());
    if(!t || h.textContent.trim().startsWith(name+':') || h.textContent.replace(/^\s*\d+\.\s*/,'').startsWith(name+':')) return;
    const full=titled(t.nodeValue,name), at=full.indexOf(name+': '); if(at<0) return;
    const s=document.createElement('span'); s.className='whose'; s.dataset.n=name; s.textContent=name+': ';
    const rest=t.splitText(at); t.parentNode.insertBefore(s, rest); }); }
  // watch the page: cards are redrawn all the time; the pill stays visible while the person line is scrolled away
  function watch(getName){ const root=document.getElementById('wrap'), pill=document.createElement('div'); pill.id='whopill'; document.body.appendChild(pill);
    let busy=0;
    const run=()=>{ busy=0; const n=getName(); apply(document, n); const a=document.getElementById('who');
      const show=!!n && !!a && a.getBoundingClientRect().bottom<0; if(pill.textContent!=='👤 '+n) pill.textContent='👤 '+n; pill.style.display=show?'block':'none'; };
    const later=()=>{ if(!busy){ busy=1; requestAnimationFrame(run); } };
    new MutationObserver(later).observe(root,{childList:true,subtree:true,characterData:true}); addEventListener('scroll',later,{passive:true}); later(); }
  g.WHOSE={titled, apply, watch};
})(typeof window!=='undefined'?window:globalThis);
