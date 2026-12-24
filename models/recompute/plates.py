"""Independent, standard-library reconstruction of the nineteen interactive plates."""
from pathlib import Path
from fractions import Fraction as F
import math, sys, json, itertools
ROOT=Path(__file__).resolve().parent
sys.path[0:0]=[str(ROOT/'assembly'),str(ROOT/'generator')]
import assembler as a
import model, compare, probes, oscillations

def display(s,t):
    if not 0<t<1 or s<=0: raise ValueError("positive width and a relative threshold between zero and one")
    r=s*math.sqrt(2*math.log(1/t))
    return [r,4*math.pi*r**3/3]

def reset(mask,weights):
    total=sum(weights)
    if total<=0 or min(weights)<0 or len(weights)!=4:raise ValueError("use four nonnegative weights of positive sum")
    p=[F(x,total) for x in weights]
    q=[sum(x for x,t in zip(p,mask) if t==k) for k in '01']
    return [str(q[1]),str(sum(t*t for t in q)),str(sum(t*t for t in p))]

def hearing(s,protect=0):
    maps={'P':[2,2,2,3],'Q':[1,1,3,3]}
    queue=[(s,'')];seen=set()
    for u,path in queue:
        if u==3:return path
        if u in seen:continue
        seen.add(u)
        for key,move in maps.items():
            v=move[u]
            if not (v^s)&protect: queue.append((v,path+key))

def lost(smell,feel):
    records=[('柑橘' if i<2 else '松脂','粗' if i%2 else '细')for i in range(4)]
    keep=lambda pair:tuple(x for x,carry in zip(pair,(smell,feel))if carry)
    return ['甲乙丙丁'[i]+'甲乙丙丁'[j] for i,j in itertools.combinations(range(4),2)if keep(records[i])==keep(records[j])]

def trace(word):
    code='量表@'+bytes(map(int,word)).hex()
    return a.concentration_check(code)

def compare_all():
    out=[]
    for n in (1,2,3):
        pool=compare.match(n)
        score,xs,distances=pool[0]
        assert score==(n,10+2*n)
        out.append(dict(count=len(pool),first=xs,score=score,distances=distances))
    assert out[-1]['distances']==(5,8,3)
    return out

def observe():
    s=display(1,math.exp(-.5));z=display(2,math.exp(-.5))
    assert math.isclose(z[1]/s[1],8)
    rho=reset('0001',[1]*4)
    assert rho==['1/4','5/8','1/4']
    phase=[a.eraser_check('标组@'+s)for s in ['5A0A32320A5A3232','5A0A32325A0A3232']]
    assert [p['ok'] for p in phase]==[True,False]
    assert trace('25424331252876')['pulses']==[2,5,10,12]
    assert trace('25424331252878')['confirmed']==[14]
    choices=[hearing(x)for x in range(4)]
    assert choices==['PQ','PQ','Q',''] and hearing(1,1) is None
    cloth=[lost(j&1,j&2)for j in range(4)]
    assert list(map(len,cloth))==[6,2,2,0]
    return {'volume':s+z,'prepare':rho,'lamp':[trace('2542433125287'+s)for s in '68'],'eraser':phase,'edit':choices,'missing':cloth}

def next_examples():
    sys.path.insert(0,str(ROOT))
    import cognition, dream, hybrid, coupling, channels_clinical
    sys.path.insert(0,str(ROOT/'sleep'))
    import sleep_record
    study=json.loads((ROOT/'sleep/SC4001.json').read_text(encoding='utf8'))
    compile_log=json.loads((ROOT/'assembly/tables/chip.json').read_text(encoding='utf8'))
    counts={k:sum(p['cz'] for p in compile_log['predicates'] if p['route']==k) for k in ('ab','direct')}
    selected=compile_log['layouts']['selected']
    assert compile_log['summary']['physicalExecution'] is False
    assert len(compile_log['predicates'])==194 and len(compile_log['layouts']['states'])==54
    cost=sum(selected[p['truth']]['cz'] for p in compile_log['predicates'] if p['route']=='direct')
    assert cost==compile_log['layouts']['cost']==844
    assert counts==dict(ab=3448,direct=1168)
    assert len(compile_log['phase'])==260 and sum(q['n']for q in compile_log['phase'])==910
    assert all(q['gates'].get('cz',0)==2 for q in compile_log['protected'])
    return dict(coupling=coupling.verify(),mark=hybrid.verify(),dreams=dream.verify(),
                sleep=sleep_record.validate(study),clinical=channels_clinical.verify(),
                transfer=[cognition.transmit(x,u,k,bool(b))for x,u,k,b in itertools.product([0,1],[0,1],('通','抹','封','锁'),[0,1])],
                compilation=dict(counts,selected=cost))

if __name__=='__main__':
    res=observe()
    res.update(next_examples())
    from permission_check import verify as permissions
    res["audit"]=permissions()
    for name,task in [('model',model.audit),('probes',probes.check),('period',oscillations.audit),('compare',compare_all)]:
        data=task()
        res[name]=data
    print(json.dumps(res,ensure_ascii=False,indent=2,default=str))
