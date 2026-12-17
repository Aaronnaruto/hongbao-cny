import json
from rects import count, make
specs = [  # (seed, R, C, lo, hi, empty, gaps, target range, answer range)
  (11, 3, 3, 1, 6, 0, 0, (6, 9),  (4, 5)),
  (12, 3, 3, 1, 6, 0, 0, (7, 10), (6, 7)),
  (13, 3, 4, 1, 7, 0, 0, (8, 11), (7, 8)),
  (14, 4, 4, 0, 6, 0, 0, (9, 12), (8, 9)),
  (15, 4, 4, 0, 6, 3, 0, (10, 13),(9, 10)),
  (16, 4, 4, 1, 7, 2, 1, (11, 14),(10, 12)),
  (17, 4, 5, 1, 7, 2, 2, (12, 15),(12, 13)),
  (18, 4, 5, -2, 6, 1, 1, (7, 10), (14, 16)),
  (19, 4, 5, -4, 6, 3, 1, (4, 7),  (17, 19)),
  (20, 5, 5, -4, 5, 4, 2, (0, 0),  (19, 24)),
]
P = [make(*s) for s in specs]
D = make(9, 3, 3, 1, 5, 0, 0, (6, 7), (4, 6))
for i, p in enumerate(P):
    print(f'Q{i+1}: {len(p["g"])}x{len(p["g"][0])} target {p["t"]} answer {p["a"]}')
    for row in p['g']: print('   ' + ' '.join(('##' if v == 'X' else ' .' if v is None else f'{v:2d}') for v in row))
assert all(P[i]['a'] < P[i+1]['a'] for i in range(9))
for p in P + [D]: assert len(count(p['g'], p['t'])) == p['a']
json.dump({'P': P, 'D': D}, open('rects10.json', 'w'), separators=(',', ':'))
