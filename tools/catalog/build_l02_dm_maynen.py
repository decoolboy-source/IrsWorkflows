"""Đọc NASA-CALC-L02 DM_ThietBi Bảng 5 (máy nén) ra tests/fixtures/regression/l02_dm_maynen.json.
Chạy: NASA_CALC_DIR=<thư mục chứa L02.xlsx> python3 tools/catalog/build_l02_dm_maynen.py"""
import json, os, openpyxl
SRC = os.path.join(os.environ.get('NASA_CALC_DIR', 'calc'), 'L02.xlsx')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tests', 'fixtures', 'regression', 'l02_dm_maynen.json')
ws = openpyxl.load_workbook(SRC, data_only=True)['DM_ThietBi']
assert ws['A456'].value == 'BẢNG 5. MÁY NÉN', ws['A456'].value
rows = []
for r in range(458, 610):
    model = ws.cell(r, 2).value
    if not model:
        continue
    rows.append({'row': r, 'model': model, 'Vsw_1': ws.cell(r, 3).value, 'Vsw_2': ws.cell(r, 4).value,
                 'loai': ws.cell(r, 5).value, 'booster': ws.cell(r, 6).value == 'Booster'})
json.dump({'nguon': 'NASA-CALC-L02 DM_ThietBi Bảng 5 (B458:H609), thể tích quét m³/h', 'models': rows},
          open(OUT, 'w'), ensure_ascii=False, indent=1)
print(OUT, len(rows))
