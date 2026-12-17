import random, itertools, json, sys
import pycosat

N = 5

def hid(r, c): return 1 + r * N + c                      # (N+1) x N horizontal edges
def vid(r, c): return 1 + (N + 1) * N + r * (N + 1) + c   # N x (N+1) vertical edges
NV = (N + 1) * N * 2

def cell_edges(r, c): return [hid(r, c), hid(r + 1, c), vid(r, c), vid(r, c + 1)]

def vert_edges(r, c):
    e = []
    if c > 0: e.append(hid(r, c - 1))
    if c < N: e.append(hid(r, c))
    if r > 0: e.append(vid(r - 1, c))
    if r < N: e.append(vid(r, c))
    return e

def card(vars_, allowed):
    cl = []
    for bits in itertools.product([0, 1], repeat=len(vars_)):
        if sum(bits) not in allowed:
            cl.append([-v if b else v for v, b in zip(vars_, bits)])
    return cl

BASE = []
for r in range(N + 1):
    for c in range(N + 1):
        BASE += card(vert_edges(r, c), {0, 2})

def cycles(on):
    on = set(on)
    adj = {}
    for r in range(N + 1):
        for c in range(N + 1):
            for e in vert_edges(r, c):
                if e in on: adj.setdefault(e, []).append((r, c))
    # edge -> its two vertices ; walk components
    seen, comps = set(), []
    for e in on:
        if e in seen: continue
        stack, comp = [e], []
        while stack:
            x = stack.pop()
            if x in seen: continue
            seen.add(x); comp.append(x)
            for v in adj[x]:
                for y in vert_edges(*v):
                    if y in on and y not in seen: stack.append(y)
        comps.append(comp)
    return comps

def solutions(clues, limit=2):
    cnf = list(BASE)
    for (r, c), k in clues.items():
        cnf += card(cell_edges(r, c), {k})
    cnf.append(list(range(1, NV + 1)))  # at least one edge
    found = []
    while len(found) < limit:
        sol = pycosat.solve(cnf)
        if sol == 'UNSAT': break
        on = [x for x in sol if x > 0]
        comps = cycles(on)
        if len(comps) == 1:
            found.append(sorted(on))
            cnf.append([-x for x in on])
        else:
            for comp in comps:
                cnf.append([-x for x in comp])
    return found

def make_region(rng):
    while True:
        inside = {(rng.randrange(N), rng.randrange(N))}
        target = rng.randint(30, 40)
        tries = 0
        while len(inside) < target and tries < 4000:
            tries += 1
            r, c = rng.choice(list(inside))
            dr, dc = rng.choice([(0, 1), (1, 0), (0, -1), (-1, 0)])
            n = (r + dr, c + dc)
            if not (0 <= n[0] < N and 0 <= n[1] < N) or n in inside: continue
            cand = inside | {n}
            if ok_region(cand): inside = cand
        if len(inside) >= target: return inside

def ok_region(inside):
    # outside cells must all reach the border
    out = {(r, c) for r in range(N) for c in range(N)} - inside
    seen = set(); stack = [p for p in out if p[0] in (0, N - 1) or p[1] in (0, N - 1)]
    while stack:
        p = stack.pop()
        if p in seen: continue
        seen.add(p)
        for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            q = (p[0] + d[0], p[1] + d[1])
            if q in out and q not in seen: stack.append(q)
    if seen != out: return False
    # no pinch points (diagonal touches)
    for r in range(N - 1):
        for c in range(N - 1):
            a, b, cc, d = (r, c) in inside, (r, c + 1) in inside, (r + 1, c) in inside, (r + 1, c + 1) in inside
            if a == d and b == cc and a != b: return False
    return True

def loop_edges(inside):
    on = set()
    for r in range(N + 1):
        for c in range(N):
            if ((r - 1, c) in inside) != ((r, c) in inside): on.add(hid(r, c))
    for r in range(N):
        for c in range(N + 1):
            if ((r, c - 1) in inside) != ((r, c) in inside): on.add(vid(r, c))
    return on

def main(seed, target):
    rng = random.Random(seed)
    inside = make_region(rng)
    on = loop_edges(inside)
    full = {(r, c): sum(e in on for e in cell_edges(r, c)) for r in range(N) for c in range(N)}
    clues = dict(full)
    order = list(clues); rng.shuffle(order)
    removed = []
    for p in order:
        if len(clues) <= target: break
        k = clues.pop(p)
        if len(solutions(clues)) == 1: removed.append(p)
        else: clues[p] = k
    sols = solutions(clues)
    assert len(sols) == 1 and set(sols[0]) == on
    return inside, on, full, clues, removed

if __name__ == '__main__':
    seed = int(sys.argv[1]); target = int(sys.argv[2])
    inside, on, full, clues, removed = main(seed, target)
    grid = [''.join(str(clues[(r, c)]) if (r, c) in clues else '.' for c in range(N)) for r in range(N)]
    print('\n'.join(grid)); print(len(clues), 'clues')
    H = [[1 if hid(r, c) in on else 0 for c in range(N)] for r in range(N + 1)]
    V = [[1 if vid(r, c) in on else 0 for c in range(N + 1)] for r in range(N)]
    full_g = [''.join(str(full[(r, c)]) for c in range(N)) for r in range(N)]
    json.dump({'clues': grid, 'full': full_g, 'h': H, 'v': V}, open(f'/home/claude/gen/p_{seed}.json', 'w'))
