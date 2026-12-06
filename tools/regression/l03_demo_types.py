"""Đưa bình Trạm 2 kiểu tràn dịch (TD), DX và bình trung gian booster (IE) vào NASA-CALC-L03, tính lại bằng LibreOffice.
Đầu vào: st2_types_out.json (từ st2run_types.js). Ra: l03_expected_types.json.
Giả định nhập (Trạm 2 chưa có ô tương ứng): DX mức cấp dịch thiết kế 40 % (L03 ghi 32–45 % Di);
IE chiều cao ống xoắn Hc = 0 (Trạm 2 không mô hình ống xoắn); IE lưu lượng hơi ghi đè = ṁ_trung gian Trạm 2 ÷ ρ″(Ti)."""
import os, sys, json, math, subprocess, openpyxl
here = os.path.dirname(os.path.abspath(__file__))
st2 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'st2_types_out.json'))
PIPE = {'DN15': 15.80, 'DN20': 20.93, 'DN25': 26.64, 'DN32': 35.05, 'DN40': 40.90, 'DN50': 52.50, 'DN65': 62.71, 'DN80': 77.93,
        'DN100': 102.26, 'DN125': 128.19, 'DN150': 154.05, 'DN200': 202.74}
def dn_from_vol(vol_L, L_m):
    idmm = math.sqrt(vol_L / 1000 / L_m / math.pi * 4) * 1000
    return min(PIPE, key=lambda k: abs(PIPE[k] - idmm))
def thk(D, P_MPa):  # cùng công thức L04 / Trạm 2: P·D/(2[σ]φ − P) + C, chọn phôi
    t = P_MPa * D / (2 * 121.25 * 0.8 - P_MPa) + 2
    return next(x for x in [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 30] if x >= t)
LABEL = {'TD': 'Tràn dịch (flooded)', 'DX': 'Tiết lưu trực tiếp (DX) — bình tách lỏng', 'IE': 'Bình trung gian / Economizer (B.Inter, B.Eco)'}
DX_FILL = 0.40
wb = openpyxl.load_workbook(os.path.join(os.environ.get('NASA_CALC_DIR', 'calc'), 'L03.xlsx'))
nd = wb['Nhap_DuAn']; pt = wb['Nhap_PhuTai']
cases = []; load_row = 7
for i, o in enumerate(st2):
    col = openpyxl.utils.get_column_letter(3 + i); inp = o['input']; s = o['station']; typ = inp['l03']
    v = o['inter'] if typ == 'IE' else o['lpr']
    S = thk(v['Do'], v['Pdes'])
    vals = {32: '%s-%d' % (typ, i + 1), 33: LABEL[typ], 34: 'Đứng' if v.get('orientation', 'vertical') == 'vertical' else 'Nằm',
            35: inp.get('ti', inp['Te']) if typ == 'IE' else inp['Te'], 36: 1, 37: v['Do'], 38: S, 39: v['L_total_mm']}
    if typ == 'IE':
        vals[34] = 'Đứng'; vals[53] = 0; vals[54] = v['mDot'] / v['rhoV'] * 3600
    else:
        dn_liq = dn_from_vol(s['pipeVolLiq'], inp['Lliq'])
        vals.update({40: 1, 41: 1, 42: 1, 43: dn_liq.replace('DN', '') + 'A', 44: inp['Lliq'], 45: s['dnSuc'].replace('DN', '') + 'A', 46: inp['Lsuc'], 47: s['nReturnLines']})
        if vals[34] == 'Nằm': vals[48] = '1 luồng: hồi 1 đầu - hút đầu kia'
        if typ == 'DX': vals[50] = DX_FILL
        pt['B%d' % load_row] = inp['name']; pt['C%d' % load_row] = i + 1; pt['D%d' % load_row] = 1
        pt['E%d' % load_row] = inp['Q']; pt['F%d' % load_row] = inp['Vevap']; load_row += 1
    for r, x in vals.items(): nd[col + str(r)] = x
    cases.append({'name': inp['name'], 'l03_type': typ, 'col': col, 'S_mm': S, 'nhap': {str(k): x for k, x in vals.items()}})
wb.save('L03_types_in.xlsx')
subprocess.run([sys.executable, os.path.join(here, 'recalc.py'), 'L03_types_in.xlsx', 'L03_types_out.xlsx'], check=True)
wv = openpyxl.load_workbook('L03_types_out.xlsx', data_only=True)['Calc_MucPhao']
labels = {r: wv['A%d' % r].value for r in range(7, 121)}
keep = [8, 10, 13, 16, 17, 18, 21, 22, 30, 34, 35, 41, 42, 43, 44, 52, 53, 54, 55] + list(range(59, 79))
for k, cs in enumerate(cases):
    cs['l03'] = {(labels[r] or str(r))[:70]: wv[cs['col'] + str(r)].value for r in keep if labels.get(r)}
    o = st2[k]; cs['st2'] = o['inter'] if cs['l03_type'] == 'IE' else o['lpr']
json.dump(cases, open('l03_expected_types.json', 'w'), ensure_ascii=False, indent=1, default=str)
for cs in cases:
    print('=====', cs['name'], 'S', cs['S_mm'], 'St2 levels', cs['st2']['levels'])
    for k, x in cs['l03'].items(): print('  ', k, '=>', round(x, 2) if isinstance(x, float) else x)
