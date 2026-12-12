// ЕДИНЫЙ расчёт биоритмов для бота и приложения (владелец 11.12.2026: «методика одна для всех разделов, без исключений»).
// Старт — точный момент рождения; время неизвестно — 12:00. ЛЮБОЙ день (сегодня, прошлые, будущие) считается на ТЕКУЩИЙ час
// (владелец 11.12.2026): приложение — час устройства, бот — час по поясу человека (lived.mjs). Вся кривая сдвигается раз в час.
// Типы дня (переход, подход к пику/спуску) — на весь день: чувствительная зона в любой час этого дня; zone/crit сами учитывают сдвиг.
// Своих формул «сколько прожито» и «зона ритма» в других файлах не заводить: это проверяет tests/lived.test.mjs.
(function(g){
  const DAY=864e5, NOON=12;
  // 'ЧЧ:ММ' → часы дробью; пусто или непонятно → 12
  const hours=time=>{ const m=/^([01]?\d|2[0-3]):([0-5]\d)/.exec(time||''); return m?+m[1]+m[2]/60:NOON; };
  const inKey=x=>typeof x==='string'?(/^\d{4}-\d\d-\d\d (\d{1,2}:\d\d)$/.exec(x)||[])[1]:undefined;
  // сдвиг от 12:00 до «сейчас» в днях: hour — местный час человека
  const nowShift=hour=>(hour-NOON)/24;
  // час «сейчас»: setHour(h) — зафиксировать (приложение раз в час, тесты, эталоны); setHourSource(fn) — откуда брать (бот: пояс человека)
  let FIX=null, SRC=()=>new Date().getHours();
  const hourNow0=()=>{ const h=FIX!=null?FIX:SRC(); return h==null||isNaN(h)?NOON:h; };
  const setHour=h=>{ FIX=h==null?null:h; }, setHourSource=fn=>{ SRC=fn; };
  // правило окон «сильнейшие 10% дней года группы» (wincore.js): пока у владельца и тестовых; бот — по гейту человека, приложение — по &rw=1
  let RFIX=null, RSRC=()=>false; const relWin=()=>RFIX!=null?RFIX:!!RSRC(), setRelWin=v=>{ RFIX=v==null?null:!!v; }, setRelWinSource=fn=>{ RSRC=fn; };
  const shift=()=>nowShift(hourNow0());   // на сколько дней «сейчас» позже 12:00
  // t на 12:00 того же дня: тип дня и его глубина не зависят от часа
  const noon=t=>t-shift();
  const dayMs=x=>{ if(typeof x==='string') return Date.parse(x.slice(0,10)+'T00:00:00Z'); const d=new Date(x); return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()); };
  // сколько дней (дробью) прожито к часу at в день day; нет at — текущий час
  // точный счёт по мировому времени: поправка в часах = (пояс при рождении − пояс сейчас); setCorrSource(fn(дата, время)) — откуда брать, по умолчанию 0
  let CORR=()=>0; const setCorrSource=fn=>{ CORR=fn||(()=>0); };
  const corr=(birth,time)=>{ const t=time||inKey(birth); if(!t) return 0; const c=+CORR(String(birth).slice(0,10),t); return isFinite(c)?c:0; };
  const days=(birth,day,time,at)=>(dayMs(day)-dayMs(birth))/DAY+((at==null?hourNow0():at)-hours(time||inKey(birth))+corr(birth,time))/24;
  // момент рождения в виде «условной полуночи»: (day − start) / DAY = прожито к текущему часу дня day. Для кода, который считает массивами дней.
  const start=(birth,time)=>dayMs(birth)+(hours(time||inKey(birth))-corr(birth,time)-hourNow0())*3600e3;
  // «дата время» одной строкой — чтобы передавать рождение туда, где ждут только дату
  const key=(date,time)=>{ const d=String(date||'').slice(0,10), t=time||inKey(date); return t?d+' '+t:d; };
  const pct=(t,p)=>(Math.sin(2*Math.PI*t/p)+1)*50;
  const rising=(t,p)=>Math.cos(2*Math.PI*t/p)>0;
  // переход: середина (50 %) пересекается в этот день. t — прожито к текущему часу (как везде); день проверяется целиком от 12:00
  const crit0=(t,p)=>{ const h=p/2,r=((t%h)+h)%h; return Math.min(r,h-r)<=.5; };
  const crit=(t,p)=>crit0(t-shift(),p);
  const at=(t,p)=>{ const v=pct(t,p),up=rising(t,p); return v>=95?(up?'hi':null):v<=5?(up?null:'lo'):Math.abs(v-50)<=5?'mid':null; };
  // зона дня: переход, подход к пику или спуск, если они есть в любой час этого дня (t — к текущему часу, считаем от 12:00 этого дня)
  const zone=(t,p)=>{ const n=t-shift(); return crit0(n,p)?'mid':at(n,p)||at(n-.5,p)||at(n+.5,p); };
  // «сейчас» по месту человека (бот): tz — зона IANA; пустая или непонятная — Киев. Час — целый (вниз)
  const fmt=tz=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',hour:'2-digit'});
  const hourNow=(tz,nowMs)=>{ let f; try{ f=fmt(tz||'Europe/Kyiv'); }catch(e){ f=fmt('Europe/Kyiv'); } return +f.format(nowMs==null?Date.now():nowMs)%24; };
  // приложение: пояса городов рождения из ссылки бота (#bz=ГГГГММДДTЧЧММ~Пояс,…) → точный счёт по мировому времени; «сейчас» — пояс телефона
  const offAt=(tz,ms)=>{ try{ const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(ms),v=t=>+p.find(x=>x.type===t).value;
    return Math.round((Date.UTC(v('year'),v('month')-1,v('day'),v('hour')%24,v('minute'))-Math.floor(ms/6e4)*6e4)/6e4); }catch(e){ return null; } };
  const setZones=str=>{ const Z={}, C={}; String(str||'').split(',').forEach(e=>{ const m=/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)~([A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){1,2})$/.exec(e); if(m) Z[m[1]+'-'+m[2]+'-'+m[3]+' '+m[4]+':'+m[5]]=m[6]; });
    if(!Object.keys(Z).length) return 0;
    setCorrSource((date,time)=>{ const t=/^(\d{1,2}):(\d\d)/.exec(time||''); if(!t) return 0; const k=date+' '+t[1].padStart(2,'0')+':'+t[2], z=Z[k]; if(!z) return 0;
      const now=Date.now(), ck=k+Math.floor(now/6e5); if(C[ck]!=null) return C[ck];
      const w=Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10),+t[1],+t[2]), o1=offAt(z,w-(offAt(z,w)||0)*6e4), o2=-new Date(now).getTimezoneOffset();
      return C[ck]=o1==null?0:(o1-o2)/60; });
    return Object.keys(Z).length; };
  g.LIVED={hours,days,start,key,nowShift,pct,rising,crit,zone,NOON,hourNow,setHour,setHourSource,relWin,setRelWin,setRelWinSource,setCorrSource,setZones,offAt,shift,noon,hour:hourNow0};
})(globalThis);
