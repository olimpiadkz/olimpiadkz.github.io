import json, os
old=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'old_words.json'))); new=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'new_words.json')))
LAST=[13,18,35,49,63,76,94,108,114]
FIRST=[0]+[l+1 for l in LAST[:-1]]
def line_of(k):
    for i,l in enumerate(LAST):
        if k<=l: return i
OLD_CUTS=[0,7.32,10.28,18.18,25.46,33.78,40.34,50.52,58.65,61.962]
OLD_OFF=[1.0,1.5,2.4,3.0,4.0,4.7,5.5,6.4,7.6]
OLD_START=[0,8.82,11.78,20.58,28.46,38.48,45.84,56.92,65.4]; OLD_TOTAL=73.2
GAPS=[1.0,0.7,1.0,0.8,1.1,0.9,1.0,1.1,1.4]; TAIL=3.6; RAW=55.17
NEW_CUTS=[0]+[round((new[LAST[i]][2]+new[FIRST[i+1]][1])/2,3) for i in range(8)]+[RAW]
NEW_OFF=[]; acc=0
for g in GAPS: acc+=g; NEW_OFF.append(round(acc,3))
NEW_START=[0]
for i in range(1,9):
    fw=new[FIRST[i]][1]+NEW_OFF[i]; pe=new[LAST[i-1]][2]+NEW_OFF[i-1]
    lead=old[FIRST[i]][1]+OLD_OFF[i]-OLD_START[i]
    NEW_START.append(round(max(pe+0.15, fw-lead),3))
NEW_TOTAL=round(RAW+NEW_OFF[-1]+TAIL,2)
def pairs(i):
    """anchor pairs (old_local, new_local) for scene i"""
    os_,ns=OLD_START[i],NEW_START[i]
    oe=(OLD_START[i+1] if i<8 else OLD_TOTAL)-os_; ne=(NEW_START[i+1] if i<8 else NEW_TOTAL)-ns
    P=[(0,0)]
    for k in range(FIRST[i],LAST[i]+1):
        P.append((round(old[k][1]+OLD_OFF[i]-os_,3),round(new[k][1]+NEW_OFF[i]-ns,3)))
    P.append((round(old[LAST[i]][2]+OLD_OFF[i]-os_,3),round(new[LAST[i]][2]+NEW_OFF[i]-ns,3)))
    P.append((round(oe,3),round(ne,3)))
    # monotone clean
    out=[]
    for p in sorted(P):
        if out and (p[0]<=out[-1][0] or p[1]<=out[-1][1]): continue
        out.append(p)
    return out, round(ne,3)
if __name__=='__main__':
    print('cuts',NEW_CUTS); print('off',NEW_OFF); print('start',NEW_START,'total',NEW_TOTAL)
    for i in range(9): p,d=pairs(i); print(i,d,p[:4],p[-2:])
