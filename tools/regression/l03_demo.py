import os
import openpyxl, json, subprocess, sys, math
st2=json.load(open('st2_out.json'))
PIPE={'DN15':15.80,'DN20':20.93,'DN25':26.64,'DN32':35.05,'DN40':40.90,'DN50':52.50,'DN65':62.71,'DN80':77.93,'DN100':102.26,'DN125':128.19,'DN150':154.05,'DN200':202.74}
def dn_from_vol(vol_L,L_m):
    idmm=math.sqrt(vol_L/1000/L_m/math.pi*4)*1000
    return min(PIPE,key=lambda k:abs(PIPE[k]-idmm))
def thk(D):  # cùng công thức L04 / Trạm 2 (P1): P·D/(2[σ]φ − P) + C, chọn phôi
    t=1.3*D/(2*121.25*0.8-1.3)+2
    return next(x for x in [4,6,8,10,12,14,16,18,20,22,25,28,30] if x>=t)
wb=openpyxl.load_workbook(os.environ.get('NASA_CALC_DIR','calc')+'/L03.xlsx'); nd=wb['Nhap_DuAn']; pt=wb['Nhap_PhuTai']
cases=[]
for i,o in enumerate(st2):
    c=openpyxl.utils.get_column_letter(3+i); inp=o['input']; s=o['station']; v=o['vessel']
    dn_pump=dn_from_vol(s['pipeVolPump'],inp['Lpump']); dn_suc=s['dnSuc']
    S=thk(v['Do'])
    vals={32:'LR-%d'%(i+1),33:'Bơm tuần hoàn cấp đáy (LPR)',34:'Đứng' if v['orientation']=='vertical' else 'Nằm',35:inp['Te'],36:1,37:v['Do'],38:S,39:v['L_total_mm'],
          40:inp['n'],41:1,42:1,43:dn_pump.replace('DN','')+'A',44:inp['Lpump'],45:dn_suc.replace('DN','')+'A',46:inp['Lsuc'],47:s['nReturnLines']}
    if v['orientation']!='vertical': vals[48]='1 luồng: hồi 1 đầu - hút đầu kia'
    for r,x in vals.items(): nd[c+str(r)]=x
    r=7+i; pt['B%d'%r]=inp['name']; pt['C%d'%r]=i+1; pt['D%d'%r]=1; pt['E%d'%r]=inp['Q']; pt['F%d'%r]=inp['Vevap']
    cases.append({'name':inp['name'],'col':c,'S_mm':S,'dn_pump':dn_pump,'dn_suc':dn_suc})
wb.save('L03_demo_in.xlsx')
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'recalc.py'),'L03_demo_in.xlsx','L03_demo_out.xlsx'],check=True)
wv=openpyxl.load_workbook('L03_demo_out.xlsx',data_only=True)['Calc_MucPhao']
labels={r:wv['A%d'%r].value for r in range(7,121)}
keep=[13,16,17,21,22,30,31,32,33,34,35,41,42,43,44,52,53,54,55]+list(range(59,80))
for k,cs in enumerate(cases):
    cs['l03']={ (labels[r] or str(r))[:70]: wv[cs['col']+str(r)].value for r in keep if labels.get(r)}
    cs['st2']=st2[k]['vessel']
json.dump(cases,open('l03_expected.json','w'),ensure_ascii=False,indent=1,default=str)
for cs in cases:
    print('=====',cs['name'],'S',cs['S_mm'],cs['dn_pump'],cs['dn_suc'])
    for k,x in cs['l03'].items(): print('  ',k,'=>',round(x,2) if isinstance(x,float) else x)
