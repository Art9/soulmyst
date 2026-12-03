// Окошко «чья линия» под кнопками ритмов на общем графике (просьба владельца 2026-12-03).
(function(g){
  const TX={ru:['Чья линия','Цвет показывает вид биоритма.','Цвет показывает человека.'],
    en:['Whose line','Colour shows the type of biorhythm.','Colour shows the person.'],
    es:['De quién es cada línea','El color indica el tipo de biorritmo.','El color indica la persona.'],
    pt:['De quem é cada linha','A cor indica o tipo de biorritmo.','A cor indica a pessoa.']};
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  // all=true — «Все ритмы»: людей различает тип линии; иначе — цвет, линии сплошные
  function html({names,all,dashes,colors,lang}){
    const [title,byRhythm,byPerson]=TX[lang]||TX.en;
    const row=(n,i)=>{const d=all?dashes[i%dashes.length]:'';
      return `<span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><svg width="56" height="12" style="flex:none;width:56px;height:12px"><line x1="2" y1="6" x2="54" y2="6" stroke="${all?'currentColor':colors[i%colors.length]}" stroke-width="4"${d?` stroke-dasharray="${d.split(' ').map(v=>v/2).join(' ')}"`:''}/></svg><b>${esc(n)}</b></span>`;};
    return `<div style="margin-bottom:4px;opacity:.75">${title}</div><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px">${names.map(row).join('')}</div><div style="margin-top:4px;opacity:.75">${all?byRhythm:byPerson}</div>`;
  }
  g.LEGEND={html};
})(typeof globalThis!=='undefined'?globalThis:this);
