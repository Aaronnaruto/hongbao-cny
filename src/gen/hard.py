import sys, json, random
from slither import *
from rate import propagate, rate
from collections import Counter

def rate2(clues, budget=60):
    """depth-1 trials, and if stuck, depth-2 (trial within trial). returns (verdict, d1, d2)"""
    st = {e: None for e in range(1, NV+1)}
    if not propagate(st, clues): return 'bad',0,0
    d1=d2=0
    def contra1(s):  # does s lead to contradiction with depth-1 lookahead?
        if not propagate(s, clues): return True
        for e in [e for e in s if s[e] is None]:
            if s[e] is not None: continue
            bad=0
            for val in (1,0):
                t=dict(s); t[e]=val
                if not propagate(t, clues): bad+=1
                else: break
            if bad==2: return True
        return False
    while any(v is None for v in st.values()):
        prog=False
        for e in [e for e in st if st[e] is None]:
            if st[e] is not None: continue
            for val in (1,0):
                t=dict(st); t[e]=val
                if not propagate(t, clues):
                    st[e]=1-val; d1+=1; prog=True; propagate(st, clues); break
        if prog: continue
        for e in [e for e in st if st[e] is None]:
            for val in (1,0):
                t=dict(st); t[e]=val
                if contra1(t):
                    st[e]=1-val; d2+=1; prog=True; propagate(st, clues); break
            if prog: break
        if not prog: return 'deeper',d1,d2
        if d2>budget: return 'deeper',d1,d2
    return 'ok',d1,d2

seed=int(sys.argv[1])
rng=random.Random(seed)
inside=make_region(rng); on=loop_edges(inside)
full={(r,c): sum(e in on for e in cell_edges(r,c)) for r in range(N) for c in range(N)}
if len(solutions(full))!=1: print(seed,'skip'); sys.exit()
clues=dict(full); order=list(clues); rng.shuffle(order)
for p in order:
    k=clues.pop(p)
    if len(solutions(clues))!=1: clues[p]=k
v,d1,d2=rate2(clues)
cnt=Counter(clues.values())
print(seed,len(clues),v,'d1',d1,'d2',d2,dict(cnt),flush=True)
grid=[''.join(str(clues[(r,c)]) if (r,c) in clues else '.' for c in range(N)) for r in range(N)]
H=[[1 if hid(r,c) in on else 0 for c in range(N)] for r in range(N+1)]
V=[[1 if vid(r,c) in on else 0 for c in range(N+1)] for r in range(N)]
json.dump({'clues':grid,'full':[''.join(str(full[(r,c)]) for c in range(N)) for r in range(N)],'h':H,'v':V,'rate':[v,d1,d2]},open(f'hard_{seed}.json','w'))
