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
  marked.clear()
  focusTile=0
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
const marked=new Set()
let drawn='',focusTile=0
function updateMarks(){
  for(const tile of $('tiles').querySelectorAll('[data-piece]')){
    const n=Number(tile.dataset.piece)
    tile.setAttribute('aria-pressed',String(marked.has(n)))
    tile.setAttribute('tabindex',n===focusTile?'0':'-1')
  }
}
function touch(tile){
  const n=Number(tile.dataset.piece)
  focusTile=n
  if(marked.has(n))marked.delete(n)
  else marked.add(n)
  $('count').value=String(marked.size)
  $('count').removeAttribute('aria-invalid')
  $('error').textContent=''
  $('counted').textContent=t(`Marcadas · ${marked.size}`,`Marked · ${marked.size}`)
  if(answer!==null||$('check').checked){
    answer=null
    seen=false
    $('check').checked=false
    render()
  }else updateMarks()
}
$('tiles').addEventListener('click',event=>{
  const tile=event.target.closest('[data-piece]')
  if(tile)touch(tile)
})
$('tiles').addEventListener('keydown',event=>{
  const tile=event.target.closest('[data-piece]')
  if(!tile)return
  if(['Enter',' '].includes(event.key)){
    event.preventDefault()
    if(!event.repeat)touch(tile)
    return
  }
  const all=Array.from($('tiles').querySelectorAll('[data-piece]'))
  const n=Number(tile.dataset.piece)
  const next=all.find(other=>other.dataset.row!==tile.dataset.row&&Number(other.dataset.row)>Number(tile.dataset.row))
  const above=all.find(other=>Number(other.dataset.row)===Number(tile.dataset.row)-1)
  const vertical=other=>other?Number(other.dataset.piece)-n+Math.min(Number(tile.dataset.column),Number(other.dataset.size)-1):0
  const deltas={ArrowRight:1,ArrowLeft:-1,ArrowDown:vertical(next),ArrowUp:vertical(above),Home:-all.length,End:all.length}
  if(!Object.hasOwn(deltas,event.key))return
  event.preventDefault()
  focusTile=Math.min(all.length-1,Math.max(0,Number(tile.dataset.piece)+deltas[event.key]))
  updateMarks()
  all[focusTile].focus({preventScroll:true})
})
function board(b,s) {
  const step=100,w=step*Math.max(b,s)+10,h=(x+1)*step+24
  const stamp=`${b}/${s}/${x}/${en}`
  const artwork=`<defs>
    <linearGradient id="glaze" x1=".1" y1="0" x2=".91" y2=".85">
      <stop stop-color="#fff" stop-opacity=".42"/><stop offset=".23" stop-color="#fff" stop-opacity=".05"/>
      <stop offset=".48" stop-color="#fff" stop-opacity=".015"/><stop offset=".85" stop-color="#371257" stop-opacity=".02"/>
      <stop offset="1" stop-color="#25043d" stop-opacity=".14"/>
    </linearGradient>
    <linearGradient id="side" x1="0" y1=".5" x2="1" y2=".5">
      <stop stop-color="#ffb992"/><stop offset=".3" stop-color="#e39586"/><stop offset=".97" stop-color="#ae634a"/><stop offset="1" stop-color="#90493c"/>
    </linearGradient>
    <pattern id="speckle" width="22" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(16)">
      <g fill="#352a2f" opacity=".25"><circle cx="2.5" cy="1" r=".4"/><circle cx="10" cy="7.4" r=".6"/><circle cx="12" cy="7.3" r=".3"/><circle cx="4" cy="15.5" r=".5"/><circle cx="18" cy="11" r=".3"/></g>
      <g fill="#fff" opacity=".45"><circle cx="16" cy="3.6" r=".45"/><circle cx="2" cy="7" r=".42"/><circle cx="17" cy="14.8" r=".36"/></g>
    </pattern>
    <path id="face" d="M5 0Q27 .5 53 0T91 .2Q96 .4 96 5L96 91Q96 96 91 96Q51 95.4 5 96Q.4 96 0 91L0 5Q0 0 5 0Z"/>
    <g id="base">
      <use href="#face" fill="#291237" opacity=".32" x="2" y="6"/>
      <use href="#face" fill="url(#side)" y="3"/>
      <use href="#face" fill="#fffaed"/>
    </g>
    <g id="petal">
      <path fill="#ff572e" d="M48 46C22 25 34 13 48 3C62 13 74 25 48 46Z"/>
      <path fill="#ffdb21" d="M48 44Q34 26 48 13Q62 25 48 44Z"/>
      <path fill="#211775" d="M48 46Q44 21 48 20Q52 26 48 46Z"/>
      <path fill="#fc604a" d="M3 3Q27 3 29 29Q6 28 3 3Z"/>
      <path fill="#ffd51f" d="M8 8Q24 12 25 25Q13 25 8 8Z"/>
      <path fill="#321557" d="M3 25Q9 26 11 33Q5 32 3 25Z"/>
    </g>
    <g id="ochre">
      <use href="#petal"/><use href="#petal" transform="rotate(90 48 48)"/><use href="#petal" transform="rotate(180 48 48)"/><use href="#petal" transform="rotate(270 48 48)"/>
      <circle cx="48" cy="48" r="12.3" fill="#381652"/><circle cx="48" cy="48" r="7.7" fill="#ff7cab"/><circle cx="48" cy="48" r="3.8" fill="#ffdf24"/>
    </g>
    <g id="cobalt">
      <use href="#face" fill="#293ac4"/>
      <path fill="#fcf8f1" d="M3 3H33A31 31 0 0 1 3 33ZM93 93V63A31 31 0 0 0 63 93Z"/>
      <path fill="#ff8755" d="M4 4H24A20 20 0 0 1 4 24ZM92 92V72A20 20 0 0 0 72 92Z"/>
      <path fill="#ffc6eb" d="M4 92C7 33 45 5 92 4C90 54 55 90 4 92Z"/>
      <path fill="#fff7dd" d="M8 88C14 52 38 24 85 11C76 54 54 83 8 88Z"/>
      <path fill="#182e9b" d="M10 86Q33 25 82 14Q61 67 10 86Z"/>
      <path fill="#9edcf8" d="M16 80 72 25Q49 65 16 80Z"/>
      <circle cx="71" cy="24" r="4.8" fill="#ffdc2d"/>
      <g fill="#fce9fd"><circle cx="6" cy="45" r="3.6"/><circle cx="19" cy="39" r="2.8"/><circle cx="90" cy="51" r="3.6"/><circle cx="77" cy="57" r="2.8"/></g>
    </g>
    <g id="enamel">
      <use href="#face" fill="url(#glaze)"/><use href="#face" fill="url(#speckle)"/>
      <path d="M2.4 86V6Q2.6 2.8 6 2.8L87 2.3" fill="none" stroke="#fff" stroke-opacity=".53" stroke-width="1.8"/>
      <path d="M5 94H90Q94 94 94 90V5" fill="none" stroke="#38174a" stroke-opacity=".17" stroke-width="2"/>
      <path fill="white" opacity=".17" d="M7 5H49L5 49V13Q5 5 7 5Z"/>
    </g>
    <g id="tick">
      <circle cx="48" cy="48" r="22" fill="#261043" stroke="#fffcff" stroke-width="2"/>
      <path fill="none" stroke="#ffed41" stroke-width="5.3" stroke-linecap="round" stroke-linejoin="round" d="m37 49 7 7 15-16"/>
    </g>
  </defs>`
  if(stamp!==drawn){
    const row=(n,j)=>Array.from({length:n},(_,i)=>{
      const px=(w-n*step)/2+step*i+2,py=4+j*step+(j?10:0)
      const flip=j===0?0:((i%2===0?1:0)+(j%2===0?2:0))%4
      const rotation=j===0?0:[0,90,270,180][flip]
      const tilt=((i+3*j)%5-2)*.24
      const number=j===0?i:b+s*(j-1)+i
      const label=j===0?t(`Marco, pieza ${i+1}`,`Frame, tile ${i+1}`):t(`Franja ${j}, pieza ${i+1}`,`Strip ${j}, tile ${i+1}`)
      return `<g transform="translate(${px} ${py}) rotate(${tilt} 48 48)" role="button" data-piece="${number}" data-size="${n}" data-row="${j}" data-column="${i}" aria-label="${label}">
        <use href="#base"/><use href="#${j?'cobalt':'ochre'}" transform="rotate(${rotation} 48 48)"/><use href="#enamel"/>
        <use href="#tick" class="tick"/><rect class="focusmark" width="90" height="90" x="3" y="3" rx="4"/>
      </g>`
    }).join('')
    const tag=t(`Marco de ${b} piezas y ${x} franjas de ${s} piezas.`,`A frame of ${b} tiles with ${x} strips of ${s} tiles each.`)
    $('tiles').innerHTML=`<svg role="group" aria-label="${tag}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${artwork}${row(b,0)}${Array.from({length:x},(_,j)=>row(s,j+1)).join('')}</svg>`
    drawn=stamp
  }
  updateMarks()
  $('counted').textContent=marked.size?t(`Marcadas · ${marked.size}`,`Marked · ${marked.size}`):''
  const fixed=el('b',t(`${b} fijas`,`${b} fixed`),'fixed')
  const strips=el('b',t(`${x} ${x===1?'franja':'franjas'} de ${s}`,`${x} ${x===1?'strip':'strips'} of ${s}`),'strip')
  select($('caption'),[fixed,el('span','+'),strips])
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
  document.title=t('Otra pregunta · Álgebra con mosaicos','One more question · Tile algebra')
  document.querySelectorAll('[data-s]').forEach(e=>{e.textContent=e.dataset.s.split('|')[Number(en)]})
  $('lang').textContent=t('English','Español')
  $('lang').lang=t('en','es')
  $('case').value=id
  $('intro').textContent=t('Las flores se quedan. Toca para contar.','The flowers stay. Tap the tiles to count.')
  $('shortAnswer').hidden=!reply
  $('equation').textContent=reply||''
  board(b,s)
  for(const [n,button] of Array.from($('strip').children).entries()) {
    button.setAttribute('aria-pressed',String(n===x))
  }
  const choice=prior.report.best
  $('suggest').textContent=choice?t(`Con x = ${choice.x} hay ${choice.branches.length} resultados posibles.`,`At x = ${choice.x} there are ${choice.branches.length} possible counts.`)
    :t('Pide que señalen qué piezas se repiten.','Try another pattern or ask for a drawing.')
  $('count').placeholder=t('0 a 999','0 to 999')
  $('hint').textContent=t('Cambiar de figura recupera las pistas iniciales.','Changing the pattern restores the first clues.')
  $('stamp').textContent=t(...kinds[r.kind])
  select($('history'),work.map(({x:q,y},index)=>{
    const isTrial=answer!==null&&index===work.length-1
    const d=el('div','',isTrial?'event new':'event')
    d.append(el('small',isTrial?t('Recuento','Count'):t(`Pista ${index+1}`,`Clue ${index+1}`)))
    d.append(el('strong',`x = ${q} → ${y??'—'}`))
    d.append(el('span',y===null?t('Sin contar','No count'):y===predict('frame',b,s,q)?t('Coincide','Matches'):t('Revisar','Check')))
    return d
  }))
  $('why').textContent=r.answered===0?t('5 fórmulas posibles','5 possible formulas')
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
  $('consent').textContent=share?t('La ficha permite preparar una nota para la familia.','This sheet allows a family note after review.')
    :t('No hay permiso en este caso. La nota externa se queda bloqueada.','This sheet has no permission. The external note stays locked.')
  $('checkline').hidden=!share
  $('check').disabled=!share
  select($('family'),family?[el('p',family)]:[])
  $('measure').textContent=t(
    'Crucé cinco fórmulas con 64 pares de tamaños y siete preguntas iniciales. En 438 de los 2,240 problemas, otra figura podía distinguir al menos dos reglas. Comparé tres maneras de elegirla.',
    'I paired five formulas with 64 pairs of sizes and seven opening questions. In 438 of 2,240 problems another pattern could separate at least two rules. I compared three ways to pick it.')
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
  $('caveat').textContent=t('Hubo empate. En 16 problemas dos fórmulas daban siempre el mismo total. Conté reglas distinguibles, sin evaluar a estudiantes.',
    'Two methods tied. In 16 problems two formulas always gave the same total. I counted distinguishable rules without assessing students.')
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
  } else { $('count').value=''; marked.clear() }
  $('count').removeAttribute('aria-invalid')
  $('error').textContent=''
  $('check').checked=false
  answer={x,y}
  seen=true
  render()
  if($('shortAnswer').getBoundingClientRect().bottom>innerHeight)$('shortAnswer').scrollIntoView({block:'nearest'})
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
  marked.clear()
  updateMarks()
  $('counted').textContent=''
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
