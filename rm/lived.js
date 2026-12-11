// ЕДИНЫЙ расчёт биоритмов для бота и приложения (владелец 11.12.2026: «методика одна для всех разделов, без исключений»).
// Старт — точный момент рождения; время неизвестно — 12:00. Будущие и прошлые дни считаются на 12:00,
// «сейчас» — на текущий час. День напряжения: чувствительная зона в любой час этого дня.
// Своих формул «сколько прожито» и «зона ритма» в других файлах не заводить: это проверяет tests/lived.test.mjs.
(function(g){
  const DAY=864e5, NOON=12;
  // 'ЧЧ:ММ' → часы дробью; пусто или непонятно → 12
  const hours=time=>{ const m=/^([01]?\d|2[0-3]):([0-5]\d)/.exec(time||''); return m?+m[1]+m[2]/60:NOON; };
  const inKey=x=>typeof x==='string'?(/^\d{4}-\d\d-\d\d (\d{1,2}:\d\d)$/.exec(x)||[])[1]:undefined;
  // сдвиг от 12:00 до «сейчас» в днях: hour — местный час человека
  const nowShift=hour=>(hour-NOON)/24;
  const dayMs=x=>{ if(typeof x==='string') return Date.parse(x.slice(0,10)+'T00:00:00Z'); const d=new Date(x); return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()); };
  // сколько дней (дробью) прожито к часу at в день day
  const days=(birth,day,time,at)=>(dayMs(day)-dayMs(birth))/DAY+((at==null?NOON:at)-hours(time||inKey(birth)))/24;
  // момент рождения в виде «условной полуночи»: (day − start) / DAY = прожито к 12:00. Для кода, который считает массивами дней.
  const start=(birth,time)=>dayMs(birth)+(hours(time||inKey(birth))-NOON)*3600e3;
  // «дата время» одной строкой — чтобы передавать рождение туда, где ждут только дату
  const key=(date,time)=>{ const d=String(date||'').slice(0,10), t=time||inKey(date); return t?d+' '+t:d; };
  const pct=(t,p)=>(Math.sin(2*Math.PI*t/p)+1)*50;
  // значение «сейчас» только у сегодняшней точки; к соседним дням график плавно возвращается к 12:00
  const nw=(d,shift)=>d+shift*Math.max(0,1-Math.abs(d));
  const rising=(t,p)=>Math.cos(2*Math.PI*t/p)>0;
  // переход: середина (50 %) пересекается в этот день
  const crit=(t,p)=>{ const h=p/2,r=((t%h)+h)%h; return Math.min(r,h-r)<=.5; };
  const at=(t,p)=>{ const v=pct(t,p),up=rising(t,p); return v>=95?(up?'hi':null):v<=5?(up?null:'lo'):Math.abs(v-50)<=5?'mid':null; };
  // зона дня (t — на 12:00): переход, подход к пику или спуск, если они есть в любой час этого дня
  const zone=(t,p)=>crit(t,p)?'mid':at(t,p)||at(t-.5,p)||at(t+.5,p);
  g.LIVED={hours,days,start,key,nowShift,nw,pct,rising,crit,zone,NOON};
})(globalThis);
