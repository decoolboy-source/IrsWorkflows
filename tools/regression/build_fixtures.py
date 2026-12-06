# Gom kết quả các bước l04_demo / l02_demo / st2run + l03_demo thành fixture cho tests/e2e/regression.spec.js.
# Chạy trong thư mục làm việc chứa các file *_expected*.json và st2_out.json; ghi vào tests/fixtures/regression/.
import json, os, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tests', 'fixtures', 'regression')
def rnd(x, n=4): return round(x, n) if isinstance(x, float) else x

d = json.load(open('l04_expected.json'))
cases = [{'input': c['input'], 'expected': {k: rnd(c[k]) for k in ['P_barg','sigma','t_req_hoop_Do','t_req_long_Do','T','Tn','Dt','K','t_head','ketluan','V','m_shell','m_head','m_vo','MDMT','vatlieu','chankhong','kl_ext','P_thu']}} for c in d['cases']]
json.dump({'_nguon': 'NASA-CALC-L04 nhập 5 bình demo ở Nhap_BinhAp, tính lại bằng LibreOffice. Nhap_DuAn C25 (hệ số thử) đặt 1,5 theo quyết định 06/12/2026.',
           '_ghi_chu': 'Dữ liệu demo, không phải dự án thật. m_shell của L04 tính chiều dài L − D/2 + 60 mm (đang chờ xác nhận, xem docs/DanhSach_SuaExcel_L02_L04_20261206.md mục A).',
           'vat_lieu': d['material'], 'cases': cases}, open(os.path.join(OUT, 'l04_tram3.json'), 'w'), ensure_ascii=False, indent=1)

out = {'_nguon': 'NASA-CALC-L02 Calc_MayNen Bảng 6 (sơ tính theo thể tích quét), 5 máy nén demo, tính lại bằng LibreOffice ở Tc 35 và 40 °C. Qo hãng/Pe hãng nhập = catalog Trạm 1.',
       '_nguong': {'dQo': 0.05, 'dPe': 0.10, '_can_cu': 'L02 Calc_MayNen D8 (δ_QoMN = 5 %) và Nhap_ThamSo B12 (Tham_LechPe = 10 %)'}, 'Tc': {}}
for Tc in (35, 40):
    d = json.load(open(f'l02_expected_Tc{Tc}.json'))
    out['Tc'][str(Tc)] = [{'st1': c['st1'], 'l02_model': c['l02_model'], **{k: rnd(c[k], 5) for k in ['Te','Tc','Vsw','Pi','lam','v_Te','hV_Te','hL_Tc','Qo_calc','eta_s','p_Te_bar','w_isen','Pe_calc']}} for c in d['cases']]
json.dump(out, open(os.path.join(OUT, 'l02_tram1.json'), 'w'), ensure_ascii=False, indent=1)

st2 = json.load(open('st2_out.json')); l3 = json.load(open('l03_expected.json'))
cases = []
for a, b in zip(st2, l3):
    l = b['l03']; g = lambda k: next(v for kk, v in l.items() if kk.startswith(k))
    cases.append({'input': a['input'],
                  'vessel_l03_input': {'Do_mm': a['vessel']['Do'], 'L_total_mm': a['vessel']['L_total_mm'], 'S_mm': b['S_mm'], 'dn_pump': b['dn_pump'], 'dn_suc': b['dn_suc']},
                  'expected': {'Di_i_mm': g('Đường kính trong'), 'H_mm': g('Chiều cao trong H'), 'factor': g('factor'), 'fracReturn': rnd(g('Tỷ lệ lỏng ống hồi')),
                               'V_start_L': rnd(g('V_Startup')), 'V_surge_L': rnd(g('V_Surge')), 'h_LL': rnd(g('H_LL')), 'h_HL': rnd(g('H_HL')),
                               'h_HHL': rnd(g('H_HHL')), 'h_MaxSC': rnd(g('H_MaxSC')), 'V_LL': rnd(g('V_LL')), 'V_HL': rnd(g('V_HL')), 'V_HHL': rnd(g('V_HHL')),
                               'ket_luan': g('KẾT LUẬN')}})
json.dump({'_nguon': 'Bình LPR do Trạm 2 chọn cho 3 trạm demo (hệ bơm), nhập kích thước và đường ống tương ứng vào NASA-CALC-L03 Nhap_DuAn/Nhap_PhuTai, tính lại bằng LibreOffice.',
           '_ghi_chu': 'Dữ liệu demo. D, L là kết quả Trạm 2; test yêu cầu L03 kết luận ĐẠT.', 'cases': cases},
          open(os.path.join(OUT, 'l03_tram2.json'), 'w'), ensure_ascii=False, indent=1)
# Máy 2 cấp và booster (l02_demo_2cap_booster.py, chạy 2 lần: dTe 0 và −5).
if os.path.exists('l02_expected_2cap_booster.json'):
    keys = ['kieu','Te','Tdis','Vsw','Pi','lam','v_Te','hV_Te','hL_dis','Qo_calc','Qo_cat','dQo','Qo_verdict','eta_s','p_Te_bar','w_isen','Pe_calc','Pe_cat','dPe','Pe_verdict']
    pack = lambda f: [{'st1': c['st1'], 'l02_model': c['l02_model'], **{k: rnd(c[k], 6) for k in keys}} for c in json.load(open(f))['cases']]
    json.dump({'_nguon': 'NASA-CALC-L02 Calc_MayNen Bảng 6, 2 máy 2 cấp + 2 máy booster tại đúng điểm catalog Trạm 1 (Tc 35 °C; Rack 05 = 2 °C là nhiệt độ đẩy booster) và tại Te − 5 K. Tính lại bằng LibreOffice.',
               '_nguong': {'dQo': 0.05, 'dPe': 0.10, 'xu_huong': 0.005},
               'catalog': pack('l02_expected_2cap_booster.json'), 'Te_tru_5K': pack('l02_expected_2cap_booster_dTe-5.json')},
              open(os.path.join(OUT, 'l02_tram1_2cap_booster.json'), 'w'), ensure_ascii=False, indent=1)
# Bình tràn dịch (TD), DX, trung gian booster (IE): st2run_types.js → l03_demo_types.py.
if os.path.exists('l03_expected_types.json'):
    st2 = json.load(open('st2_types_out.json')); l3 = json.load(open('l03_expected_types.json'))
    cases = []
    for a, b in zip(st2, l3):
        l = b['l03']; g = lambda k: next(v for kk, v in l.items() if kk.startswith(k))
        num = lambda x: rnd(x) if isinstance(x, (int, float)) else None
        v = b['st2']
        cases.append({'input': a['input'], 'l03_type': b['l03_type'], 'l03_nhap': b['nhap'],
                      'vessel_st2': {'Do_mm': v['Do'], 'L_total_mm': v['L_total_mm'], 'orientation': v.get('orientation')},
                      'expected': {'H_mm': g('Chiều cao trong H'), 'h_LL': num(g('H_LL')), 'h_HL': num(g('H_HL')), 'h_HHL': num(g('H_HHL')),
                                   'h_MaxSC': num(g('H_MaxSC')), 'V_start_L': num(g('V_Startup')), 'V_surge_L': num(g('V_Surge')), 'ket_luan': g('KẾT LUẬN')}})
    json.dump({'_nguon': 'Bình Trạm 2 kiểu tràn dịch, DX, trung gian booster nhập vào NASA-CALC-L03 (kiểu TD, DX, IE), tính lại bằng LibreOffice.',
               '_gia_dinh': 'DX: mức cấp dịch thiết kế 40 % (Trạm 2 chưa có ô nhập); IE: Hc = 0 (Trạm 2 không mô hình ống xoắn); IE: lưu lượng hơi ghi đè = ṁ trung gian Trạm 2 ÷ ρ″(Ti).',
               'cases': cases}, open(os.path.join(OUT, 'l03_tram2_types.json'), 'w'), ensure_ascii=False, indent=1)

print('Đã ghi fixture vào', os.path.abspath(OUT))
