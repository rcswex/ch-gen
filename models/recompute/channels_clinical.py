"""第11章的两个工程反例。只演算试件，不读取人体资料。
用 Python 3.10 或更新版本运行 python -B channels_clinical.py。
"""
from fractions import Fraction as F
import json

def decision(generation,lag,act=3,rule='all'):
    """第0格宣布改作第3次，迟 lag 格收到，同格先收后动。"""
    if generation not in (1,2) or min(lag,act)<0:raise ValueError('次序或时格')
    if rule not in ('all','goal','stop'):raise ValueError('核对办法')
    key={1:(3,1,1),2:(3,0,2),3:(3,1,3)}
    current=key[3] if lag<=act else key[generation]
    same=[int(i==j)for i,j in zip(key[generation],current)]
    granted=(all(same) if rule=='all'else all(same[:2]) if rule=='goal'else False)
    return dict(current=current[2],match=same,granted=granted,mayReopen=rule!='stop')

def fit(left,right,held=0):
    """两端先拟合。中间的回答单独留验。单位厘米。"""
    b=F(left+right,2);gain=F(right-left,40)
    return b,gain,F(held)-b

def verify():
    n=0
    for generation in (1,2):
        for lag in range(7):
            for act in range(7):
                for rule in ('all','goal','stop'):
                    q=decision(generation,lag,act,rule)
                    assert q['granted']==(rule!='stop' and (lag>act or rule=='goal' and generation==1))
                    assert q['mayReopen']==(rule!='stop')
                    n+=1
    nn=0
    for left in range(-12,13):
        for right in range(-12,13):
            for held in range(-12,13):
                b,c,e=fit(left,right,held)
                assert b+20*c==right and b-20*c==left and b+e==held
                nn+=1
    assert fit(-8,8)==(0,F(2,5),0)
    assert fit(8,8,8)==(8,0,0) and fit(-8,8,5)==(0,F(2,5),5)
    # 两个地址各读一次，独立的来历只有一个。
    events=[('0205','a'),('0252','a'),('0201','b')]
    assert len({k for _,k in events})==2
    return dict(hand=n,location=nn,deadline=[decision(2,d)['granted']for d in range(7)],
                sites=[list(map(str,fit(*a)))for a in [(-8,8,0),(8,8,8),(-8,8,5)]])

if __name__=='__main__':print(json.dumps(verify(),ensure_ascii=False,indent=2))
