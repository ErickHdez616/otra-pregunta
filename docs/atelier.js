import {samples,questions,parseCount,predict,trial} from './math.mjs'
import {coaching,formula} from './coach.mjs'

const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
let en=params.get('lang')==='en'
let id=samples.find(s=>s.id===params.get('sample'))?.id || 'A'
let answer=null,seen=false
const t=(a,b)=>en?b:a
const ruleNames={
  frame:['Un marco','One frame'],
  repeat:['Repetir el marco','Repeat the frame'],
  constant:['Una sola franja','Just one strip'],
  swap:['Intercambiar tamaños','Swap the counts'],
  strips:['Solo franjas','Strips only']
}
const labels=[
  ['Una coincidencia','Same first count'],['Otro marco','A second frame'],['Explicar la regla','Explain the rule'],
  ['Dos cantidades','Two quantities'],['Sin cambio','No change'],['Cambio de método','Method change'],
  ['Sin respuesta','No answer'],['Nota bloqueada','Locked note'],['Mismo tamaño','Same size'],
  ['Dos posibilidades','Two possibilities'],['Dos aciertos','Two right answers'],['Revisar los pasos','Retrace the steps']
]
const kinds={
  ask:['Invitar','Invite'],probe:['Preguntar','Ask'],mixed:['Revisar','Review'],
  equivalent:['Variar','Vary'],explain:['Explicar','Explain'],compare:['Comparar','Compare']
}
function startStrip() {
  const {report,work}=trial(id)
  return report.best?.x??(work.at(-1).x===0?2:0)
}
let x=startStrip()
function switchSample(s) {
  id=s
  x=startStrip()
  resetAttempt()
  render()
}
function resetAttempt() {
  answer=null
  seen=false
  $('check').checked=false
  $('count').value=''
  $('count').removeAttribute('aria-invalid')
  $('error').textContent=''
}
function updateAddress() {
  const url=new URL(location.href)
  url.search=''
  if(en) url.searchParams.set('lang','en')
  if(id!=='A') url.searchParams.set('sample',id)
  history.replaceState(null,'',url)
}
function select(node,content) {
  node.replaceChildren(...content)
}
function el(name,text='',style='') {
  const o=document.createElement(name)
  o.textContent=text
  if(style)o.className=style
  return o
}
function board(b,s) {
  const tile=(cx,cy,frame,index)=>{
    const color=frame?'#fa9b60':'#8cdad2',accent=frame?'#d65b22':'#2d9997'
    const print=frame?
      '<path d="M7 25A18 18 0 0 1 25 7L25 17A8 8 0 0 0 17 25Z"/>':
      '<path d="M7 7Q25 7 25 25Q7 25 7 7Z"/>'
    return `<g transform="translate(${cx} ${cy})"><rect y="2" width="32" height="32" rx="4" fill="#0c2223"/><rect width="32" height="32" rx="4" fill="${color}"/><g fill="${accent}" transform="rotate(${90*(index%4)} 16 16)">${print}</g></g>`
  }
  // The board is generated only from the finite exercise list.
  const n=Math.max(b,s),unit=37,w=unit*n+40,h=unit*(x+1)+34
  let tiles=''
  const strip=(size,row,y)=>Array.from({length:size},(_,i)=>tile((w-unit*size+5)/2+i*unit,y,row===0,i+row)).join('')
  tiles+=strip(b,0,10)
  for(let j=1;j<=x;j++)tiles+=strip(s,j,20+unit*j)
  const tag=t(`Marco de ${b} piezas. Franjas dibujadas, ${x}. Cada una tiene ${s} piezas.`,`A frame with ${b} tiles. The drawing has ${x} strips of ${s} tiles each.`)
  $('tiles').innerHTML=`<svg role="img" aria-label="${tag}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="M13 51H${w-13}" stroke="#75b8b3" stroke-dasharray="2 4"/>${tiles}</svg>`
  $('caption').textContent=t(`${b} fijas  +  ${x} × ${s} por franja`,`${b} fixed  +  ${x} × ${s} per strip`)
}
function buildControls() {
  select($('case'),samples.map((s,i)=>new Option(s.id+'  ·  '+labels[i][Number(en)],s.id,false,id===s.id)))
  const buttons=questions.map(q=>{
    const button=el('button',String(q))
    button.type='button'
    button.addEventListener('click',()=>{
      if(x===q)return
      x=q
      resetAttempt()
      render()
    })
    return button
  })
  select($('strip'),buttons)
}
function render() {
  const {item,title,prompt,reply,handoff,family}=coaching(id,answer,$('check').checked,en)
  const {base:b,step:s,work,share,report:r}=item
  const prior=trial(id)
  document.documentElement.lang=en?'en':'es-MX'
  document.title=t('Otra pregunta · Álgebra con mosaicos','Otra pregunta · Algebra with tiles')
  document.querySelectorAll('[data-s]').forEach(e=>{e.textContent=e.dataset.s.split('|')[Number(en)]})
  $('lang').textContent=t('English','Español')
  $('lang').lang=t('en','es')
  $('case').value=id
  $('intro').textContent=t(`El mosaico empieza con ${b} piezas naranjas. Cada franja agrega ${s} piezas azules. ¿Qué revela la cuenta de la primera figura?`,
    `The mosaic starts with ${b} orange tiles. Each strip adds ${s} blue tiles. What can you tell from the first count?`)
  board(b,s)
  for(const [n,button] of Array.from($('strip').children).entries()) {
    button.setAttribute('aria-pressed',String(n===x))
  }
  const choice=prior.report.best
  $('suggest').textContent=choice?t(`Sugerencia para este caso · x = ${choice.x}. Separa las cuentas en ${choice.branches.length} resultados.`,`Suggested for this sample · x = ${choice.x}. This splits the counts into ${choice.branches.length} outcomes.`)
    :t('Puedes ensayar otra figura o pedir que expliquen el dibujo.','Try another pattern or ask for a drawing.')
  $('count').placeholder=t('0 a 999','0 to 999')
  $('hint').textContent=t('Un ensayo por vez. Al cambiar de figura se recupera el caso original.','One trial at a time. Switching patterns brings back the original sample.')
  $('stamp').textContent=t(...kinds[r.kind])
  select($('history'),work.map(({x:q,y},index)=>{
    const isTrial=answer!==null&&index===work.length-1
    const d=el('div','',isTrial?'event new':'event')
    d.append(el('small',isTrial?t('Ensayo','Try'):t(`Pista ${index+1}`,`Clue ${index+1}`)))
    d.append(el('strong',`x = ${q} → ${y??'—'}`))
    d.append(el('span',y===null?t('Sin contar','No count'):y===predict('frame',b,s,q)?t('Coincide','Matches'):t('Revisar','Check')))
    return d
  }))
  $('why').textContent=r.answered===0?t('5 fórmulas por probar','5 formulas to test')
    :r.fit.length===1?t('1 fórmula compatible','1 formula fits')
    :t(`${r.fit.length} fórmulas compatibles`,`${r.fit.length} formulas fit`)
  $('reveal').setAttribute('aria-pressed',String(seen))
  $('reveal').hidden=!r.fit.length
  $('reveal').textContent=seen?t('Ocultar cifras','Hide counts'):t(`Ver en x = ${x}`,`Show at x = ${x}`)
  select($('fits'),r.fit.map((rule,i)=>{
    const line=el('li')
    line.append(el('span',t(...ruleNames[rule])),el('code',formula(rule,b,s)),el('b',seen?String(predict(rule,b,s,x)):'?'))
    return line
  }))
  if(!r.fit.length)$('fits').append(el('p',t('Una corrección o un cambio de método también puede producir esta serie.','A correction or a different method could also produce this sequence.')))
  select($('answerbox'),[...(reply?[el('p',reply,'reply')]:[]),el('strong',title),el('p',prompt)])
  select($('tutor'),[el('p',handoff),el('p',t('Comprueba la explicación antes de cambiar de tema.','Check the explanation before moving on.'),'sub')])
  $('consent').textContent=share?t('Permiso simulado disponible. Comprueba primero qué pasó.','Mock permission is on file. Review the example first.')
    :t('No hay permiso en este caso. La nota externa se queda bloqueada.','No permission for this sample. The external note stays locked.')
  $('checkline').hidden=!share
  $('check').disabled=!share
  select($('family'),family?[el('p',family)]:[])
  $('measure').textContent=t(
    'Probé cinco fórmulas con 64 pares de tamaños y siete preguntas iniciales. En 438 de los 2,240 ejercicios, otra figura podía separar al menos dos reglas. Comparé tres maneras de elegirla.',
    'I tried five formulas with 64 pairs of sizes and seven opening questions. In 438 of 2,240 exercises another pattern could separate at least two rules. I compared three ways to pick it.')
  const metrics=[[t('Siempre dos franjas','Always two strips'),398],[t('Una más, de seis a cero','One more, wrapping at six'),422],[t('Separar las reglas','Split the rules'),422]]
  select($('scores'),metrics.map(([label,n])=>{
    const line=el('div','','metric')
    const meter=el('progress')
    meter.max=438
    meter.value=n
    meter.setAttribute('aria-label',label)
    line.append(el('span',label),el('b',String(n)),meter)
    return line
  }))
  $('caveat').textContent=t('Hubo empate. En 16 casos persistieron dos fórmulas idénticas para esos tamaños. Los datos simulan reglas estables. El experimento no mide aprendizaje.',
    'Two approaches tied. In 16 cases two formulas remained identical for those sizes. The experiment simulates fixed rules. It does not measure learning.')
  updateAddress()
}
function submit(skip=false) {
  let y=null
  if(!skip) {
    try { y=parseCount($('count').value) } catch {
      $('error').textContent=t('Escribe un número entero de 0 a 999, sin ceros iniciales.','Enter a whole number from 0 to 999 with no leading zeros.')
      $('count').setAttribute('aria-invalid','true')
      $('count').focus()
      return
    }
  } else $('count').value=''
  $('count').removeAttribute('aria-invalid')
  $('error').textContent=''
  $('check').checked=false
  answer={x,y}
  seen=true
  render()
  if(matchMedia('(max-width: 790px)').matches) $('answerbox').scrollIntoView({block:'center'})
}
$('lang').addEventListener('click',()=>{
  en=!en
  $('check').checked=false
  const invalid=$('count').hasAttribute('aria-invalid')
  buildControls()
  render()
  if(invalid)submit()
})
$('case').addEventListener('change',e=>switchSample(e.target.value))
$('reset').addEventListener('click',()=>switchSample(id))
$('check').addEventListener('change',render)
$('count').addEventListener('input',()=>{
  $('error').textContent=''
  $('count').removeAttribute('aria-invalid')
  if(answer!==null||$('check').checked) {
    answer=null
    seen=false
    $('check').checked=false
    render()
  }
})
$('count').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}})
$('test').addEventListener('click',()=>submit())
$('skip').addEventListener('click',()=>submit(true))
$('reveal').addEventListener('click',()=>{seen=!seen;render()})
buildControls()
render()
