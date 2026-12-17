import sys, json, random
from slither import *
from rate import rate
seed=int(sys.argv[1])
rng = random.Random(seed)
inside = make_region(rng); on = loop_edges(inside)
full = {(r,c): sum(e in on for e in cell_edges(r,c)) for r in range(N) for c in range(N)}
clues = dict(full); order = list(clues); rng.shuffle(order)
order.sort(key=lambda p: 0 if full[p]==0 else (1 if full[p]==1 else 2))
for p in order:
    if len(clues) <= 27: break
    k = clues.pop(p)
    if len(solutions(clues)) != 1: clues[p]=k
print(rate(clues))
grid=[''.join(str(clues[(r,c)]) if (r,c) in clues else '.' for c in range(N)) for r in range(N)]
print('\n'.join(grid))
from collections import Counter; print(Counter(clues.values()))
# mom hints: removed cells most useful = among removed, choose 3s/0s first, else those reducing trials most
removed=[p for p in full if p not in clues]
best=[]
for p in removed:
    c2=dict(clues); c2[p]=full[p]; v,t=rate(c2); best.append((t,p,full[p]))
best.sort(); print(best[:6])
H=[[1 if hid(r,c) in on else 0 for c in range(N)] for r in range(N+1)]
V=[[1 if vid(r,c) in on else 0 for c in range(N+1)] for r in range(N)]
full_g=[''.join(str(full[(r,c)]) for c in range(N)) for r in range(N)]
json.dump({'clues':grid,'full':full_g,'h':H,'v':V,'hints':[[p[0],p[1]] for _,p,_ in best[:6]]},open(f'p_{seed}.json','w'))
