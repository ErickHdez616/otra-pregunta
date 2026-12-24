import { canShowFamily, predict, trial } from './math.mjs'

export function formula(rule,b,s) {
  switch(rule) {
    case 'frame':return `${b} + ${s}x`
    case 'repeat':return `(${b} + ${s})x`
    case 'constant':return `${b} + ${s}`
    case 'swap':return `${s} + ${b}x`
    case 'strips':return `${s}x`
    default:throw RangeError('Unknown expression')
  }
}

export function coaching(id,attempt,checked,en=false) {
  const t=(a,b)=>en?b:a
  const item=trial(id,attempt)
  const {base:b,step:s,work,report:r}=item
  const last=work.at(-1)
  const facts=work.map(({x,y})=>`x = ${x} → ${y===null?t('sin respuesta','no answer'):y}`).join(' · ')
  const how=t('¿Qué parte cambió? ¿Qué parte dibujaste una sola vez?','What changed? Which part did you draw just once?')
  const compare=t('Dibuja la figura anterior junto a la nueva. Señala las piezas que se conservan.','Draw the old pattern beside the new one. Point to the tiles you keep.')
  const next=r.best?.x
  const text={
    ask:[
      t('Falta una respuesta.','We need a response.'),
      t('Pregunta si se ve el dibujo o si conviene describirlo. Deja tiempo para responder.','Check that the drawing is accessible or offer to describe it. Leave time for a response.'),
      t('Quedó pendiente una respuesta. Podemos probar con fichas de papel o describir la figura en voz alta.','One answer is still open. We can try paper tiles or describe the pattern out loud.')
    ],
    probe:[
      t('Todavía hay varias explicaciones.','More than one rule fits.'),
      t(`Prueba con x = ${next} y pregunta qué se mantiene al añadir una franja.`,`Try x = ${next} and ask what stays the same when one strip is added.`),
      t('Nos falta comparar dos dibujos. Pueden marcar con un color lo que permanece y con otro lo que se agrega.','We still need to compare two drawings. Try one color for what stays and another for what gets added.')
    ],
    mixed:[
      t('Las respuestas piden una explicación.','Ask how the counting changed.'),
      t('Ninguna de las cinco expresiones explica la serie completa. Revisa un paso por vez y pregunta si cambió la estrategia.','None of the five expressions fits the whole sequence. Retrace one step at a time and ask if the method changed.'),
      t('Hay distintas formas de contar. En la próxima sesión vamos a reconstruir cada intento con fichas, sin prisa.','There are different ways to count. Next time we’ll rebuild each attempt with tiles, one step at a time.')
    ],
    equivalent:[
      t('Dos expresiones idénticas aquí.','Two rules coincide here.'),
      t('El marco y una franja tienen el mismo tamaño. Cambia el marco a cuatro y usa tres piezas por franja. Pide que compare dos franjas.','The frame and one strip have the same size. Change the frame to four and the strip to three. Ask about two strips.'),
      t('El borde y cada fila tienen el mismo número de piezas. Para mostrar qué se repite, usaremos cantidades distintas.','The frame and each row have the same number of tiles. We’ll try different amounts to show what repeats.')
    ],
    explain:[
      t('La cuenta coincide con el dibujo.','The count matches the drawing.'),
      t('Pide una explicación con palabras. Luego cambia las cantidades y pregunta cómo se adapta la regla.','Ask for an explanation in words. Then change both numbers and ask how the rule adapts.'),
      t('La cuenta coincide con este patrón. Prueben cambiar el tamaño de la fila y explicar qué parte de la regla cambia.','The count matches this pattern. Try a different row length and explain which part of the rule changes.')
    ],
    compare:[
      t('Compara con las piezas del dibujo.','Compare with the tiles.'),
      ({
        repeat:t('Al pasar de una a dos franjas, ¿necesitas otro marco? Rodéalo antes de contar.','When you go from one to two strips, do you need another frame? Circle it before counting.'),
        constant:t('Retira una fila y vuelve a colocarla. ¿Cuántas piezas se mueven?','Remove a row and put it back. How many tiles move?'),
        swap:t('Colorea el marco y una franja por separado. ¿Cuál de los dos grupos se repite?','Color the frame and one strip separately. Which of those groups repeats?'),
        strips:t('Quita las franjas. ¿Quedan piezas en la figura? Añade una franja y vuelve a contar.','Take the strips away. Are there any tiles left? Put one strip back and count again.')
      })[r.fit[0]]??compare,
      t('El siguiente paso es distinguir el marco de las filas. Pueden dibujar solo el borde y después agregar dos filas, una a la vez.','Next we’ll tell the border apart from the rows. Draw just the border, then add two rows one at a time.')
    ]
  }
  const [title,prompt,home]=text[r.kind]
  let reply=''
  if(attempt!==null) {
    const exact=predict('frame',b,s,last.x)
    reply=last.y===null?t('Sin respuesta en el ensayo. Se conservan las pistas anteriores.','Practice question skipped. Earlier clues are unchanged.')
      :last.y===exact?t(`Coincide con el mosaico. ${b} + ${s} × ${last.x} = ${exact}.`,`That fits the mosaic. ${b} + ${s} × ${last.x} = ${exact}.`)
      :t(`En el dibujo hay ${exact} piezas. ${b} + ${s} × ${last.x} = ${exact}.`,`There are ${exact} tiles in the drawing. ${b} + ${s} × ${last.x} = ${exact}.`)
  }
  const lastNote=last.y===null?t('La última figura quedó abierta.','The last pattern is still open.')
    :t(`En la última figura se contaron ${last.y} piezas.`,`The last count was ${last.y}.`)
  const nextStep=r.kind==='explain'?how:prompt
  return {
    item,facts,title,prompt,reply,
    handoff:`${facts}. ${nextStep}`,
    family:canShowFamily(id,checked)?`${lastNote} ${home}`:null
  }
}
