import random, json
def count(g, t):
    R, C = len(g), len(g[0]); out = []
    for r0 in range(R):
        for r1 in range(r0, R):
            for c0 in range(C):
                for c1 in range(c0, C):
                    s = 0; ok = True
                    for r in range(r0, r1 + 1):
                        for c in range(c0, c1 + 1):
                            v = g[r][c]
                            if v == 'X': ok = False; break
                            s += v or 0
                        if not ok: break
                    if ok and s == t: out.append([r0, c0, r1, c1])
    return out
def make(seed, R, C, lo, hi, empty, gaps, t_range, a_range):
    rng = random.Random(seed)
    for _ in range(20000):
        g = [[rng.randint(lo, hi) for _ in range(C)] for _ in range(R)]
        for _ in range(empty):
            r, c = rng.randrange(R), rng.randrange(C); g[r][c] = None
        for _ in range(gaps):
            r, c = rng.randrange(R), rng.randrange(C); g[r][c] = 'X'
        t = rng.randint(*t_range)
        rs = count(g, t)
        if a_range[0] <= len(rs) <= a_range[1]: return {'g': g, 't': t, 'a': len(rs), 'R': rs}
    raise Exception('none')
P = [
  make(1, 3, 3, 1, 6, 0, 0, (8, 12), (6, 9)),
  make(2, 4, 4, 0, 6, 3, 0, (10, 14), (9, 13)),
  make(3, 4, 4, 1, 7, 2, 1, (12, 16), (10, 15)),
  make(4, 4, 5, -3, 6, 2, 1, (6, 9), (12, 18)),
  make(5, 4, 5, -4, 5, 4, 1, (0, 0), (14, 22)),
]
D = make(9, 3, 3, 1, 5, 0, 0, (6, 7), (4, 6))
for p in P + [D]:
    print('target', p['t'], 'answer', p['a'])
    for row in p['g']: print('  ' + ' '.join(('##' if v == 'X' else ' .' if v is None else f'{v:2d}') for v in row))
json.dump({'P': P, 'D': D}, open('rects.json', 'w'), separators=(',', ':'))
