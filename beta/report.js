// «Сообщить об ошибке» внизу графиков: бот сразу просит описать проблему. Уходит только название страницы, без данных человека.
// Пока только в пробной версии (/beta/) и на русском; для всех — убрать условие beta.
(()=>{ const q=new URLSearchParams(location.hash.slice(1)), T=window.Telegram&&Telegram.WebApp, demo=q.get('rp')==='1', beta=/\/beta\//.test(location.pathname);
  let inner=false; try{ inner=parent!==self&&!!parent.location.pathname; }catch(e){}   // график внутри «Волн»: кнопка нужна одна
  if(inner||(q.get('l')||'ru')!=='ru'||!(demo||beta&&T&&T.initData)) return;
  const page=/waves\.html/.test(location.pathname)?'waves':q.get('ct')?'grp':'day', b=document.createElement('button');
  b.id='rep'; b.textContent='🐞 Сообщить об ошибке';
  b.style.cssText='display:block;margin:10px auto 18px;min-height:44px;padding:8px 16px;border:0;background:none;color:inherit;font:inherit;opacity:.8;text-decoration:underline;text-underline-offset:3px';
  b.onclick=()=>{ if(!T||!T.initData) return; const link=()=>{ T.openTelegramLink('https://t.me/'+(q.get('bn')||'SoulMystBot')+'?start=err_'+page); setTimeout(()=>T.close(),400); };
    fetch('https://rank.51-20-86-87.sslip.io/ta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({initData:T.initData,pl:'err_'+page})}).then(r=>{ if(!r.ok) throw 0; T.close(); }).catch(link); };
  (document.getElementById('bb')||document.body.lastElementChild).insertAdjacentElement('afterend',b); })();
