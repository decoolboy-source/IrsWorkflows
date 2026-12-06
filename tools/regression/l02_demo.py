import os
import openpyxl, json, subprocess, sys
cat=json.load(open('st1cat.json'))
MAP={'N160VLD-L':'MCN 160L-L/51','N200VSD-L':'MCN 200S-L/51','N200VLD-L':'MCN 200L-L/51','N250VSD-L':'MCN 250S-L/51','N200VMD-L':'MCN 200M-L/51'}
wb=openpyxl.load_workbook(os.environ.get('NASA_CALC_DIR','calc')+'/L02.xlsx')
nd=wb['Nhap_DuAn']; ct=wb['Nhap_ChonThietBi']
TCARG=float(sys.argv[1]) if len(sys.argv)>1 else None
if TCARG is not None: nd['B26'].value=TCARG
dT=nd['B34'].value; Tc=nd['B26'].value
for i,c in enumerate(cat):
    nd.cell(11+i,2).value=c['tEDes']+dT   # Te rack = Te máy nén + tổn thất hút
    r=16+i
    for col,v in zip('BCDEFGHI',['Rack %02d'%(i+1),1,'MN-%d'%(i+1),MAP[c['model']],None,1,c['qNom'],c['shaftPwr']]):
        ct[col+str(r)].value=v
wb.save(f'L02_demo_in_{Tc}.xlsx')
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'recalc.py'),f'L02_demo_in_{Tc}.xlsx',f'L02_demo_out_{Tc}.xlsx'],check=True)
wv=openpyxl.load_workbook(f'L02_demo_out_{Tc}.xlsx',data_only=True)['Calc_MayNen']
cols={'Te':'F','Tc':'G','Vsw':'I','Pi':'J','lam':'K','v_Te':'L','hV_Te':'M','hL_Tc':'N','Qo_calc':'O','Qo_cat':'P','dQo':'Q','Qo_verdict':'R','eta_s':'S','p_Te_bar':'T','w_isen':'U','Pe_calc':'V','Pe_cat':'W','dPe':'X','Pe_verdict':'Y'}
out=[]
for i,c in enumerate(cat):
    r=128+i; d={'st1':c,'l02_model':MAP[c['model']]}
    for k,col in cols.items(): d[k]=wv[col+str(r)].value
    out.append(d); print({k:(round(v,4) if isinstance(v,float) else v) for k,v in d.items() if k!='st1'})
json.dump({'source':'NASA-CALC-L02 Calc_MayNen Bảng 6 (sơ tính theo thể tích quét), tính lại bằng LibreOffice','Tc':Tc,'dT_suction_K':dT,'cases':out},open(f'l02_expected_Tc{int(Tc)}.json','w'),ensure_ascii=False,indent=1)
