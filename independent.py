"""Cross-check every outcome without importing or executing the JS implementation."""
import csv, itertools, pathlib
from collections import Counter
def test(csv_path):
    names="frame repeat constant swap strips".split()
    rows=list(csv.DictReader(csv_path.open(encoding='utf8')))
    keys=set()
    counts=Counter()
    for row in rows:
        b,s,x=map(int,(row['fixed'],row['step'],row['strips']))
        key=b,s,x,row['generator']
        if key in keys: raise ValueError('repeated observation')
        keys.add(key)
        # Each candidate is represented by the seven entries in its multiplication table.
        a=(b,0,b+s,s,0)
        delta=(s,b+s,0,b,s)
        table=[[n+q*d for q in range(7)] for n,d in zip(a,delta)]
        generated=table[names.index(row['generator'])]
        y=generated[x]
        same=[line for line in table if line[x]==y]
        cf=lambda q: Counter(line[q] for line in same)
        options=[(max(cf(q).values()), -len(cf(q)), 7 if q==0 else q,q)
                 for q in range(7) if q!=x and len(cf(q))>1]
        pick=min(options)[3] if options else None
        kind='probe' if options else 'equivalent' if len(same)>1 else 'explain' if same[0]==table[0] else 'compare'
        expected=dict(count=y,first=len(same),kind=kind,probe='' if pick is None else pick,
                      plus_one_mod7=cf((x+1)%7)[generated[(x+1)%7]],always_one=cf(1)[generated[1]],
                      always_two=cf(2)[generated[2]],chosen=len(same) if pick is None else cf(pick)[generated[pick]])
        for q in range(7):
            expected['worst_'+str(q)]=max(cf(q).values())
        for field,v in expected.items():
            if str(v)!=row[field]: raise ValueError((key,field,v,row[field]))
            counts['fields']+=1
        if len({tuple(t) for t in same})>1:
            counts['distinguishable']+=1
            if expected['chosen']>1: counts['still_tied']+=1
        if expected['first']>1 and expected['chosen']==1: counts['unique_after_probe']+=1
        if expected['first']>1 and expected['always_two']==1: counts['unique_after_two']+=1
        if expected['first']>1 and expected['plus_one_mod7']==1: counts['unique_after_next']+=1
        if expected['chosen']!=expected['always_two']: counts['different_size_vs_two']+=1
    if keys!=set(itertools.product(range(1,9),range(1,9),range(7),names)): raise ValueError('incomplete domain')
    print(len(keys),'rows',dict(counts))
if __name__=='__main__':
    test(pathlib.Path(__file__).with_name('outcomes.csv'))
