import os
import openpyxl, json, subprocess, sys
DEMO=[ # ký hiệu, tên, hướng, D, L, phía, P riêng, Tmin
 ('LR','Demo LR-01 hạ áp','Nằm ngang',1200,3400,'Hạ áp',None,-40),
 ('HR','Demo HR-01 cao áp','Nằm ngang',800,3000,'Cao áp',None,35),
 ('IT','Demo IT-01 trung áp','Đứng',900,2400,'Trung áp',None,-10),
 ('LR','Demo LR-02 hạ áp lớn','Nằm ngang',1600,5000,'Hạ áp',None,-45),
 ('HR','Demo HR-02 P riêng 20 barg','Nằm ngang',600,2000,'Cao áp',20,35),
]
wb=openpyxl.load_workbook(os.environ.get('NASA_CALC_DIR','calc')+'/L04.xlsx')
ws=wb['Nhap_BinhAp']
# Quyết định 06/12/2026: hệ số thử 1,5 (bản sao test; file gốc chưa sửa)
wb['Nhap_DuAn']['C25']=1.5
print('Hướng đặt hợp lệ?', ws['D10'].data_type)
for i,(code,name,ori,D,L,side,P,T) in enumerate(DEMO):
    c=openpyxl.utils.get_column_letter(4+i)
    ws[c+'8']=code; ws[c+'9']=name; ws[c+'10']=ori; ws[c+'11']=D; ws[c+'12']=L; ws[c+'13']=side
    if P is not None: ws[c+'14']=P
    ws[c+'15']=T
wb.save('L04_demo_in.xlsx')
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'recalc.py'),'L04_demo_in.xlsx','L04_demo_out.xlsx'],check=True)
wv=openpyxl.load_workbook('L04_demo_out.xlsx',data_only=True)['Calc_TinhBen']
rows={'P_barg':11,'sigma':13,'t_req_hoop_Do':15,'t_req_long_Do':16,'T':17,'Tn':18,'Dt':19,'K':22,'t_hoop':23,'t_long':24,'t_head':25,'ketluan':26,
      'V_head':28,'V_shell':29,'V':30,'m_shell':32,'m_head':33,'m_vo':34,'m_tong':43,'MDMT':46,'vatlieu':47,'chankhong':48,'Pa_ext':49,'kl_ext':50,'P_thu':51}
res=[]
for i,d in enumerate(DEMO):
    c=openpyxl.utils.get_column_letter(4+i)
    r={'input':dict(zip(['code','name','orientation','Do_mm','L_total_mm','side','P_barg_override','Tmin_C'],d))}
    for k,row in rows.items(): r[k]=wv[c+str(row)].value
    res.append(r)
json.dump({'source':'NASA-CALC-L04 (Drive 06/12/2026), tính lại bằng LibreOffice; C25 = 1,5 theo quyết định 06/12/2026','material':wb['Nhap_DuAn']['C16'].value,'cases':res},open('l04_expected.json','w'),ensure_ascii=False,indent=1)
for r in res: print({k:(round(v,3) if isinstance(v,float) else v) for k,v in r.items() if k!='input'})
