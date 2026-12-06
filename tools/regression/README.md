# Sinh đáp án test so số web ↔ Excel QTDN

Bộ test `tests/e2e/regression.spec.js` so kết quả 3 trạm web với NASA-CALC-L02/L03/L04 trên dữ liệu **demo** (không phải dự án thật). Đáp án nằm ở `tests/fixtures/regression/`. Sinh lại khi sửa công thức Excel hoặc web.

## Cần có
- Python 3 + `openpyxl`; LibreOffice (`soffice`, module Python `uno`) để tính lại công thức.
- Bản Excel L02.xlsx, L03.xlsx, L04.xlsx (tải từ Drive) trong một thư mục, đặt `NASA_CALC_DIR` trỏ tới thư mục đó.
- Node + Playwright, server tĩnh ở cổng 4174 tại thư mục gốc repo: `python3 -m http.server 4174`.

## Các bước (chạy trong một thư mục làm việc trống)
| Bước | Lệnh | Kết quả |
|---|---|---|
| 1 | `python3 .../l04_demo.py` | `l04_expected.json` — 5 bình demo qua L04 (C25 đặt 1,5) |
| 2 | `node .../st1cat.js > st1cat.json` | catalog 5 máy nén Trạm 1 dùng làm Qo/Pe hãng |
| 3 | `python3 .../l02_demo.py 35` và `... 40` | `l02_expected_Tc35.json`, `l02_expected_Tc40.json` |
| 4 | `node .../st2run.js st2_out.json` | bình LPR Trạm 2 chọn cho 3 trạm demo |
| 5 | `python3 .../l03_demo.py` | `l03_expected.json` — đưa đúng bình đó vào L03 |
| 6 | `node .../st2run_types.js st2_types_out.json` | bình Trạm 2 kiểu tràn dịch, DX, trung gian booster |
| 7 | `python3 .../l03_demo_types.py` | `l03_expected_types.json` — đưa 3 bình đó vào L03 (TD, DX, IE) |
| 8 | lọc catalog thành `st1cat_2cap_booster.json` (4 máy), rồi `python3 .../l02_demo_2cap_booster.py st1cat_2cap_booster.json` và `... -5` | máy 2 cấp/booster tại điểm catalog và Te − 5 K |
| 9 | `python3 .../build_fixtures.py` | ghi các file fixture (bước 6–8 có thì ghi thêm) |

Catalog máy nén dùng chung: `tools/catalog/export_catalog.js` (Trạm 1 → `data/catalog/compressors.json`) và `tools/catalog/build_l02_dm_maynen.py` (L02 DM_ThietBi Bảng 5 → fixture).

Node cần `NODE_PATH=$(npm root -g)` nếu Playwright cài toàn cục.

## Lưu ý
- Bước 4 lấy kết quả **hiện tại** của Trạm 2. Chỉ cập nhật fixture khi bước 5 cho L03 kết luận ĐẠT, và đã xem chênh lệch so với fixture cũ.
- Dung sai trong test: theo ngưỡng của Excel khi có (L02: Qo 5 %, Pe 10 %); còn lại chỉ sai số làm tròn (≤ 1 mm mức phao, 0,01 mm bề dày); khối lượng vỏ 2 % (hai cách tính nắp khác nhau).
