import sys, json, random
from slither import *
from rate import rate
res=[]
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    try:
        rng = random.Random(seed)
        inside = make_region(rng)
        on = loop_edges(inside)
        full = {(r,c): sum(e in on for e in cell_edges(r,c)) for r in range(N) for c in range(N)}
        if len(solutions(full)) != 1: continue
        clues = dict(full)
        order = list(clues); rng.shuffle(order)
        order.sort(key=lambda p: 0 if full[p]==0 else (1 if full[p]==1 else 2))
        for p in order:
            if len(clues) <= 27: break
            k = clues.pop(p)
            if len(solutions(clues)) != 1: clues[p]=k
        verdict, trials = rate(clues)
        zeros = sum(1 for k in clues.values() if k==0)
        print(seed, len(clues), verdict, trials, 'zeros', zeros, flush=True)
        res.append((seed,len(clues),verdict,trials,zeros))
    except Exception as ex: print(seed, 'err', ex)
