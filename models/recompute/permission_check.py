"""第13章的一次选择和一次许可。程序只处理实验中的字符串，不向设备发送内容。"""
from itertools import product,combinations
from collections import Counter
import json

KEYS=((0,1),(0,0),(1,0),(0,1),(0,0))
CASES=(
    '选3 许3 选4 播4',
    '选3 许3 撤3 播3',
    '选3 许3 播3 撤3',
    '选3 许3 选4 选3 播3',
    '选3 许3 播3 播3',
    '选3 许3 选4 许4 播4',
    '选3 试3 播3',
)
def record(n):
    return [''.join(seq) for seq in product('01',repeat=n)]

def distance(a,b):
    if len(a)!=len(b): raise ValueError('记录长度须一致')
    return sum(x!=y for x,y in zip(a,b))

def play(seq,strict):
    """作品和接收者固定。严格条件再核对选次。一次许可只供消费一次。"""
    epoch=0
    current=None
    ledger={}
    trace=[]
    aired=[]
    for event in seq.split():
        what,version=event[:1],event[1:]
        if what not in ('选','许','试','播','撤') or not version.isnumeric():raise ValueError(event)
        if what=='选':
            epoch+=1
            current=version
        key=('A',version,'林','耳机' if what=='试' else '外播',epoch if strict else None)
        if what=='选':answer=f'选次 {epoch}'
        elif what in ('许','试'):
            ledger[key]=True
            answer='已登记'
        elif what=='撤':
            answer='已撤回' if ledger.pop(key,False) else '无余项可撤'
        elif version!=current:answer='未选此稿'
        elif ledger.pop(key,False):
            aired.append(version)
            answer='准播一次'
        else:answer='无相符许可'
        trace.append((event,answer))
    return dict(steps=trace,aired=aired)

def verify():
    templates=['11111',*(''.join(map(str,k))for k in zip(*KEYS))]
    assert templates==['11111','00100','10010']
    assert [distance(a,b)for a,b in combinations(templates,2)]==[4,3,3]
    near=[]
    for bits in record(5):
        scores=[distance(t,bits) for t in templates]
        fits=[i for i,d in enumerate(scores) if d<=1]
        assert len(fits)<=1
        near.append(dict(bits=bits,distances=scores,compatible=next(iter(fits),-1)))
    counts=Counter(x['compatible']for x in near)
    assert near[int('10100',2)]['compatible']==1
    assert counts=={0:6,1:6,2:6,-1:14}
    # 对4次选择能产生的任意三种不同记录，逐组核查最接近的两种记录。
    lower=Counter(min(distance(a,b) for a,b in combinations(g,2))for g in combinations(record(4),3))
    assert max(lower)==2 and sum(lower.values())==560
    runs=[[play(c,k)for k in (False,True)]for c in CASES]
    assert [[z['aired']for z in row]for row in runs]==[
        [[],[]],[[],[]],[['3'],['3']],[['3'],[]],[['3'],['3']],[['4'],['4']],[[],[]]]
    return dict(templates=templates,enumeration=near,unresolved=counts[-1],four=lower,events=runs)
if __name__=='__main__':
    print(json.dumps(verify(),ensure_ascii=False,indent=2))
