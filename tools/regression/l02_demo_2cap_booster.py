"""Demo máy nén 2 cấp và booster qua NASA-CALC-L02 Calc_MayNen Bảng 6 (sơ tính theo thể tích quét).
Mỗi máy đặt đúng điểm catalog Trạm 1 (Te máy = tEDes, nhiệt độ đẩy = tCDes) để so cả công thức lẫn số liệu hãng.
Booster: L02 lấy nhiệt độ đẩy = Te Rack 05 (Nhap_DuAn B15) → đặt Rack 05 = tCDes catalog booster.
Chạy: NASA_CALC_DIR=... python3 l02_demo_2cap_booster.py st1cat_2cap_booster.json [dTe]
dTe: dịch Te bay hơi so với tEDes (K), ví dụ -5 để kiểm xu hướng ngoài điểm catalog."""
import os, sys, json, subprocess, openpyxl
cat = json.load(open(sys.argv[1]))
dTe = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
tag = '' if dTe == 0 else '_dTe%+d' % dTe
def l02_model(c):
    import re
    m = re.match(r'^N(\d{4})([A-Z]+)-', c['model'])
    if c['type'] == '2-stage': return f'MCN {m[1]}{m[2]}-L/51'
    m = re.match(r'^N(\d{3})V(S|M|L|LL)D-[LMH]B?$', c['model'])
    return f'MCN {m[1]}{m[2]}B(E)-L/51'
here = os.path.dirname(os.path.abspath(__file__))
wb = openpyxl.load_workbook(os.path.join(os.environ.get('NASA_CALC_DIR', 'calc'), 'L02.xlsx'))
nd = wb['Nhap_DuAn']; ct = wb['Nhap_ChonThietBi']
dT = nd['B34'].value
tc = {c['tCDes'] for c in cat if c['type'] == '2-stage'}; assert len(tc) <= 1
if tc: nd['B26'].value = tc.pop()
tb = {c['tCDes'] for c in cat if 'booster' in c['type']}; assert len(tb) <= 1
if tb: nd['B15'].value = tb.pop()
assert len(cat) <= 4
for i, c in enumerate(cat):
    nd.cell(11 + i, 2).value = c['tEDes'] + dTe + dT
    r = 16 + i
    for col, v in zip('BCDEFGHI', ['Rack %02d' % (i + 1), 1, 'MN-%d' % (i + 1), l02_model(c), None, 1, c['qNom'], c['shaftPwr']]):
        ct[col + str(r)].value = v
for r in range(16 + len(cat), 40):
    for col in 'BCDEFGHI': ct[col + str(r)].value = None
wb.save(f'L02_2cb_in{tag}.xlsx')
subprocess.run([sys.executable, os.path.join(here, 'recalc.py'), f'L02_2cb_in{tag}.xlsx', f'L02_2cb_out{tag}.xlsx'], check=True)
wv = openpyxl.load_workbook(f'L02_2cb_out{tag}.xlsx', data_only=True)['Calc_MayNen']
cols = {'kieu': 'E', 'Te': 'F', 'Tdis': 'G', 'Vsw': 'I', 'Pi': 'J', 'lam': 'K', 'v_Te': 'L', 'hV_Te': 'M', 'hL_dis': 'N', 'Qo_calc': 'O',
        'Qo_cat': 'P', 'dQo': 'Q', 'Qo_verdict': 'R', 'eta_s': 'S', 'p_Te_bar': 'T', 'w_isen': 'U', 'Pe_calc': 'V', 'Pe_cat': 'W', 'dPe': 'X', 'Pe_verdict': 'Y'}
out = []
for i, c in enumerate(cat):
    d = {'st1': c, 'l02_model': l02_model(c)}
    for k, col in cols.items(): d[k] = wv[col + str(128 + i)].value
    out.append(d); print({k: (round(v, 4) if isinstance(v, float) else v) for k, v in d.items() if k != 'st1'})
json.dump({'nguon': 'NASA-CALC-L02 Calc_MayNen Bảng 6, tính lại bằng LibreOffice', 'dT_suction_K': dT, 'dTe_K': dTe, 'cases': out},
          open(f'l02_expected_2cap_booster{tag}.json', 'w'), ensure_ascii=False, indent=1)
