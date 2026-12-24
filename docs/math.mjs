// Finite examples for discussing evidence with a tutor. No student records.
export const expressions = Object.freeze(['frame','repeat','constant','swap','strips'])
export const questions = Object.freeze([0,1,2,3,4,5,6])

export function checkSize(base, step) {
  if (![base, step].every(n => Number.isInteger(n) && n >= 1 && n <= 8)) {
    throw RangeError('Choose 1 to 8 tiles')
  }
}

export function predict(rule, base, step, strips) {
  checkSize(base, step)
  if (!questions.includes(strips)) throw RangeError('Choose 0 to 6 strips')
  switch (rule) {
    case 'frame': return base + strips * step
    case 'repeat': return (base + step) * strips
    case 'constant': return base + step
    case 'swap': return step + strips * base
    case 'strips': return step * strips
    default: throw RangeError('Unknown expression')
  }
}

export function parseCount(raw) {
  if (typeof raw !== 'string' || !/^(0|[1-9]\d{0,2})$/.test(raw.trim())) {
    throw TypeError('Whole tiles, 0 to 999')
  }
  return Number(raw.trim())
}

export function evidence(base, step, work) {
  checkSize(base, step)
  if (!Array.isArray(work)) throw TypeError('A list of attempts is required')
  let fit = [...expressions], answered = 0, matches = 0
  const asked = new Set()
  for (const entry of work) {
    if (!entry || !questions.includes(entry.x)) throw TypeError('Unknown question')
    if (entry.y === null) continue
    if (!Number.isInteger(entry.y) || entry.y < 0 || entry.y > 999) throw TypeError('Invalid count')
    const {x,y} = entry
    asked.add(x)
    answered++
    if (predict('frame',base,step,x) === y) matches++
    fit = fit.filter(rule => predict(rule,base,step,x) === y)
  }
  const all = questions.map(x => {
    const groups = new Map()
    for (const rule of fit) {
      const y = predict(rule,base,step,x)
      if (!groups.has(y)) groups.set(y,[])
      groups.get(y).push(rule)
    }
    const branches = [...groups].sort(([a],[b])=>a-b).map(([y,rules])=>({y,rules}))
    return {x,branches,worst: Math.max(0,...branches.map(b=>b.rules.length))}
  })
  // Minimize the largest remaining group. Prefer more distinct outcomes,
  // then the shortest positive example. Use zero last if the split is identical.
  const best = all.filter(q=>!asked.has(q.x) && q.branches.length > 1).sort((a,b)=>
    a.worst-b.worst || b.branches.length-a.branches.length || (a.x || 7)-(b.x || 7)
  )[0] ?? null
  const kind = !answered ? 'ask' : !fit.length ? 'mixed' : best ? 'probe'
    : fit.length > 1 ? 'equivalent' : fit[0] === 'frame' ? 'explain' : 'compare'
  return {fit,answered,matches,all,best,kind}
}

// Paired observations make it possible to demonstrate misleading totals.
// Each item is a fictional work sample. The right to share is simulated too.
const examples = [
  ['A',4,3,[[1,7]], true],
  ['B',4,3,[[1,7],[2,14]], true],
  ['C',4,3,[[1,7],[2,10]], true],
  ['D',4,3,[[1,7],[2,11]], true],
  ['E',4,3,[[1,7],[2,7]], true],
  ['F',4,3,[[1,7],[2,6]], true],
  ['G',4,3,[[1,null]], true],
  ['H',4,3,[[1,3],[2,6]], false],
  ['I',3,3,[[1,6],[2,9]], true],
  ['J',3,3,[[2,6]], true],
  ['K',6,2,[[1,8],[1,8]], true],
  ['L',4,3,[[1,7],[2,10],[3,12]], false]
]
export const samples=Object.freeze(examples.map(([id,base,step,rows,share])=>Object.freeze({
  id,base,step,share,work:Object.freeze(rows.map(([x,y])=>Object.freeze({x,y})))
})))

export function trial(id,attempt=null) {
  const original=samples.find(s=>s.id===id)
  if (!original) throw RangeError('Unknown sample')
  const work=[...original.work]
  if (attempt!==null) {
    if (!attempt || typeof attempt!=='object') throw TypeError('Bad attempt')
    work.push({x:attempt.x,y:attempt.y})
  }
  const report=evidence(original.base,original.step,work)
  return {...original,work,report}
}

export function canShowFamily(id,checked) {
  const s=samples.find(row=>row.id===id)
  return Boolean(s && s.share===true && checked===true)
}
