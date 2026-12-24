import {questions,expressions,predict,evidence} from './docs/math.mjs'
import {writeFileSync} from 'node:fs'
const audit=[]
for(let b=1;b<=8;b++)for(let s=1;s<=8;s++){
  for(const x of questions)for(const rule of expressions){
    const y=predict(rule,b,s,x)
    const {fit,kind,best,all}=evidence(b,s,[{x,y}])
    const next=best?.x??x
    const after=q=>fit.filter(e=>predict(e,b,s,q)===predict(rule,b,s,q)).length
    const residual=after(next)
    audit.push([b,s,x,rule,y,fit.length,kind,best?.x??'',after((x+1)%7),residual,
      after(1),after(2),...all.map(t=>t.worst)])
  }
}
const header=['fixed','step','strips','generator','count','first','kind','probe','plus_one_mod7','chosen','always_one','always_two',...questions.map(x=>'worst_'+x)]
const tally=col=>audit.reduce((a,row)=>{const key=row[col];a[key]=(a[key]??0)+1;return a},{})
const stats={observations:audit.length,initial:tally(5),actions:tally(6),probes:tally(7),plusOne:tally(8),chosen:tally(9),one:tally(10),two:tally(11)}
console.log(JSON.stringify(stats,null,2))
if(process.argv.includes('--csv')) {
  writeFileSync(new URL('./outcomes.csv',import.meta.url),[header,...audit].map(r=>r.join(',')).join('\n')+'\n')
}
