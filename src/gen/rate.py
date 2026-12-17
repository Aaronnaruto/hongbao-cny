import sys, json, random
from slither import *

def propagate(st, clues):
    # st: dict edge -> 1/0/None ; returns False on contradiction
    changed = True
    while changed:
        changed = False
        groups = [(cell_edges(r,c), {k}) for (r,c),k in clues.items()]
        groups += [(vert_edges(r,c), {0,2}) for r in range(N+1) for c in range(N+1)]
        for es, allowed in groups:
            on = sum(1 for e in es if st[e]==1); un = [e for e in es if st[e] is None]
            if allowed == {0,2}:
                if on > 2 or (on == 1 and not un): return False
                if on == 2 and un: 
                    for e in un: st[e]=0
                    changed=True
                elif on == 1 and len(un)==1: st[un[0]]=1; changed=True
                elif on == 0 and len(un)==1: st[un[0]]=0; changed=True
            else:
                k = next(iter(allowed))
                if on > k or on+len(un) < k: return False
                if un and on == k:
                    for e in un: st[e]=0
                    changed=True
                elif un and on+len(un) == k:
                    for e in un: st[e]=1
                    changed=True
        # loop closing rule
        onset = [e for e in st if st[e]==1]
        comps = cycles(onset)
        closed = [c for c in comps if all(len([y for y in vert_edges(*v) if st[y]==1])==2 for v in ends(c))]
        if len(closed) > 1 or (closed and len(comps) > 1): return False
        if closed and len(comps)==1:
            for e in st:
                if st[e] is None: st[e]=0; changed=True
        else:
            # an unknown edge joining two endpoints of same path -> off
            for comp in comps:
                ep = [v for v in ends(comp) if len([y for y in vert_edges(*v) if st[y]==1])==1]
                if len(ep)==2 and len(comps)>1:
                    a,b = ep
                    for e in set(vert_edges(*a)) & set(vert_edges(*b)):
                        if st[e] is None: st[e]=0; changed=True
    return True

def verts_of(e):
    vs=[]
    for r in range(N+1):
        for c in range(N+1):
            if e in vert_edges(r,c): vs.append((r,c))
    return vs
VO = {e: verts_of(e) for e in range(1, NV+1)}
def ends(comp):
    s=set()
    for e in comp: s.update(VO[e])
    return s

def rate(clues):
    st = {e: None for e in range(1, NV+1)}
    if not propagate(st, clues): return 'bad', 0
    trials = 0
    while any(v is None for v in st.values()):
        progress = False
        for e in [e for e in st if st[e] is None]:
            if st[e] is not None: continue
            for val in (1,0):
                t = dict(st); t[e]=val
                if not propagate(t, clues):
                    st[e] = 1-val; trials += 1; progress = True
                    if not propagate(st, clues): return 'bad', trials
                    break
        if not progress: return 'deep', trials
    return 'ok', trials
