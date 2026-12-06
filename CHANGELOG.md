# Changelog — Hub Shell

Theo dõi thay đổi của lớp điều phối `Hub_Shell.html`. Mỗi trạm (RefrigDesignNH3,
NH3 Vessel Calculator, Pressure Vessel Calculator, BOQ & Cost Estimate) tự quản
version riêng của mình (hiển thị ở footer/PDF của từng app) — **không** đổi theo
version Hub Shell dưới đây. Bảng snapshot cuối file ghi lại version từng trạm
tại các mốc quan trọng để tham chiếu.

## [1.9.0] — 2026-12-06

### Added — Mở rộng test so số và catalog máy nén dùng chung (cache `IrsWorkflows-v10`)
- **Catalog máy nén dùng chung (#33)**: `data/catalog/compressors.json` (280 dòng: 279 trục vít, 1 piston), xuất từ Trạm 1 bằng
  `tools/catalog/export_catalog.js`. `tests/e2e/catalog.spec.js`: bản nhúng Trạm 1 = JSON; thể tích quét = L02 DM_ThietBi Bảng 5
  (fixture `l02_dm_maynen.json`); số liệu hãng so sơ tính L02 Bảng 6 (1 cấp: 131/131 dòng đạt ngưỡng 5 %/10 %).
- **Trạm 1 ↔ L02 máy 2 cấp và booster**: 4 máy demo tại điểm catalog và tại Te − 5 K. Công thức sơ tính trong web lệch L02 ≤ 5·10⁻⁵;
  xu hướng Qo, P trục theo Te lệch ≤ 0,1 %.
- **Trạm 2 ↔ L03 bình tràn dịch (TD), DX, trung gian booster (IE)**: 3 bình demo, L03 kết luận ĐẠT; mức phao TD/IE khớp ≤ 1 mm.

### Fixed
- **Trạm 2 — bình tràn dịch theo L03 kiểu TD**: không có LL, HL = Di/3, bình luôn nằm, kiểm V_HL ≥ V khởi động; ô hướng đặt
  khóa "nằm" khi chọn tràn dịch. Trước: dùng logic bình bơm (LL 100 mm, HL 214 mm) → bình demo L03 KHÔNG ĐẠT (HHL 408 > MaxSC 370 mm).
- **Trạm 2 — bình trung gian và Eco theo L03 kiểu IE**: HL = Di/4 + 75 + Hc + 100 mm (Hc = 0, chưa mô hình ống xoắn); MaxSC = H − 610 mm;
  nới thân tới khi HL + 50 ≤ MaxSC. Trước: HL = 45 % thể tích, MaxSC = 85 % chiều cao (bình demo: MaxSC 969 mm, L03 524 mm).
- **Trạm 1 — dòng catalog lỗi tên** `model:'('` (Te −8 °C) sửa thành N160VLD-L, 1 cấp không eco (số liệu khớp xu hướng N160VLD-L
  từng bước 1 K); id cũ vẫn tìm được qua ánh xạ.
- **Trạm 1 — công suất trục khi catalog thiếu**: bỏ hệ số `motorPwr × 0,87` (không có căn cứ), thay bằng sơ tính L02 Bảng 6
  (λ, η theo Bang_HeSoMN; k = 1,30). Danh sách chọn máy dùng Tc catalog như phần tính chính. Thêm trường `shaftPwr` cho máy piston.
- **Trạm 4 — PDF**: tên dự án và khách hàng luôn in "—" do đọc sai id ô nhập; ô khách hàng nay được lưu cùng dự án.

### Removed
- **Trạm 2**: ô "t_HL / t_HHL (phút)" — không còn tác dụng sau khi chọn bình theo L03 (ước Di ban đầu theo thể tích L03).
- **Trạm 1**: hàm `addToDb` (form `sc_*`/`pc_*` không còn trong giao diện).

## [1.8.0] — 2026-12-06

### Added — Test so số web ↔ Excel QTDN bằng dữ liệu demo (cache `IrsWorkflows-v9`)
- `tests/e2e/regression.spec.js` (9 test) + đáp án `tests/fixtures/regression/` sinh từ NASA-CALC-L02/L03/L04 tính lại
  bằng LibreOffice; script sinh lại ở `tools/regression/` (xem README trong đó). CI chạy cả khi sửa fixture.
  - Trạm 3 ↔ L04: 5 bình demo (hạ/cao/trung áp, P riêng 20 barg) — bề dày yêu cầu, phôi thân/nắp, thử thủy lực, khối lượng.
  - Trạm 1 ↔ L02: 5 máy nén 1 cấp ở Tc 35 và 40 °C — tính chất NH3, Qo (≤ 5 %), công suất trục (≤ 10 %), Qk, xu hướng theo Tc.
  - Trạm 2 ↔ L03: 3 bình LPR hệ bơm (đứng/nằm) — V khởi động, V hồi dâng, LL/HL/HHL/MaxSC (≤ 1 mm), L03 kết luận ĐẠT.

### Fixed — Lỗi do test so số phát hiện
- **Trạm 1**: hiệu chỉnh catalog máy nén 1 cấp tính hiệu lạnh riêng thiết kế bằng Tc thực → f_qo luôn = 1, Qo không giảm
  khi Tc tăng (L02 giảm ~2,3 % từ 35 → 40 °C). Nay dùng Tc catalog.
- **Trạm 2 — chọn bình LPR theo tiêu chí L03**: bình được chọn khi V_LL + V khởi động + V hồi dâng nằm dưới MaxSC − đệm phao
  50 mm (trước: thời gian lưu 5 + 3 đơn vị nhân G lỏng/s, HL chỉ cao hơn LL ~1 mm, 3/3 bình demo L03 kết luận KHÔNG ĐẠT).
  Mức phao xuất đi lấy theo L03. Các ô "thời gian HL/HHL" không còn dùng cho bình LPR.
- **Trạm 2 — thể tích theo L03**: V khởi động dùng ống bơm cấp dịch (trước: ống cấp lỏng cao áp bù); V hồi dâng cộng lỏng
  trong ống hồi theo Zivi × 1,2 (trước: bỏ qua).
- **Trạm 2 — thể tích 2 nắp elip 2:1 của bình nằm và thể tích hình học bình**: trước tính gấp đôi ((4/3)πR³ thay vì (2/3)πR³).
  Ảnh hưởng: mức lỏng bình nằm, bình cao áp lớn hơn một bậc, lượng nạp gas giảm (trạm mặc định 320 → 296 kg).
- **Trạm 2 — chiều cao trong bình đứng** khi kiểm khoảng hơi: L_thân + Di/2 như L03 (trước L_thân + D).
- **Trạm 3 — nắp elip theo L04**: K tra TCVN 8366 Bảng 3.12.5.1 theo Dt/(2·Hn) làm tròn lên 0,1; S = P·Dt·K/(2[σ]φ − 0,2P) + C;
  phôi nắp Tn = T + 2 (bù mỏng khi dập). Trước: K theo kích thước ngoài (= 1,00), phôi nắp chọn riêng (mỏng hơn 2–6 mm).

## [1.7.0] — 2026-12-06

### Changed — Mức phao, Trạm 4 và tên trường theo NASA-CALC-L03 / PM01 / BOQ01 (việc P2, cache `IrsWorkflows-v8`)
Căn cứ: báo cáo đối chiếu Mục 3 (#10–#13, #26–#28, #30, #32), Mục 10.
- **Trạm 2 — mức lỏng (L03 Nhap_DuAn)**: đệm hành trình phao 50 mm (trước 150 mm); H_LL bình nằm 100 mm, bình
  đứng Di_trong/4 + 150 mm (trước 400 mm); khoảng tách 610 mm; HL/HHL tính theo thể tích (HL = V_LL + V lỏng hồi,
  HHL = V_HL + V xả), factor = min(0,75 + 0,03n; 0,90) — bỏ tỷ lệ cố định 22/32/55 % Di; tỷ lệ lỏng bình cao áp 21 %
  (trước 25 %).
- **Trạm 4**: VAT theo từng dòng (cột "VAT %", trống = mặc định); nhân công 1,5 % và vận chuyển 1,2 % trên giá thiết
  bị/vật tư (chỉ tự cộng khi không có dòng nhân công/vận chuyển nhập tay); nhập file NASA-PM01 (.xlsx), tra đơn giá
  theo Mã VT, cảnh báo khi giá chênh ≥ 10 % hoặc mã ngừng dùng (như QT-05). Sửa lỗi biểu đồ CAPEX/OPEX vẽ NaN.
- **Bundle Trạm 2 → Trạm 3**: thêm `Do_mm` (đường kính ngoài, giữ `Di` để tương thích) và `boq01Code`
  (HR/LR/IT/ECO/TS). Trạm 3 đọc `Do_mm ?? Di`, nhãn "D ngoài (mm)".

## [1.6.0] — 2026-12-06

### Changed — Đồng bộ hệ số tính bền và áp suất thiết kế với NASA-CALC-L02/L04 (việc P1, cache `IrsWorkflows-v7`)
Căn cứ: quyết định anh Đệ 06/12/2026 (báo cáo đối chiếu Mục 6, Mục 9). Danh sách ô Excel cần sửa theo:
`docs/DanhSach_SuaExcel_L02_L04_20261206.md`.
- **Trạm 2 — áp suất thiết kế (MPa dư)**: `designPressureMPa()` = max(Psat(max(T đứng máy; T vận hành)) − 0,101325;
  sàn 1,3 / 1,8 / 1,2 MPa) cho hạ áp / cao áp / trung áp; T đứng máy 32 / 45 / 32 °C; không cộng biên. Trước:
  max(1,2|1,6; Psat tuyệt đối + 0,1). Bundle ghi `designPressure` đơn vị `barg`, thêm `Pdes_unit: 'MPa(g)'`.
- **Trạm 2 — ước bề dày**: [σ] = min(σb/4; σch/1,5) (A516: 121,3 MPa), φ mặc định 0,8, C = 2 mm, dãy phôi theo L04.
- **Trạm 3**: SF theo Rm mặc định 4,0; ba hệ số hàn riêng (mối dọc 0,80 cho ứng suất chu vi, mối vòng 0,70 cho ứng
  suất dọc, nắp 1,00); bề dày yêu cầu chọn phôi theo L04 (D ngoài, mẫu 2[σ]φ − P và 4[σ]φ − P); đơn vị áp suất mặc
  định bar (dư), giá trị 13; thêm ô khối lượng phụ kiện (gate WARN khi bằng 0); nhiệt độ đứng máy mặc định tab Bình
  NH3 = 32 °C; bỏ cảnh báo "biên < 10 %" (không cộng biên). Hệ số thử thủy lực giữ 1,5, ghi "chờ QCVN".
- **Trạm 1**: công suất trục máy nén ở điều kiện thực = catalog × f_ρ × w_thực/w_catalog, w đẳng entropy k = 1,30 như
  L02 (trước nhân f_ρ × f_q0). Qk = Qo + công suất **trục** − Q dầu (trước dùng công điện = trục/0,93).
- Ô nhập không bắt buộc (`data-optional`) không còn bị báo "để trống" trong chẩn đoán Trạm 3.

## [1.5.0] — 2026-12-06

### Fixed — Đồng bộ lõi tính với NASA-CALC-L02/L03/L04 (việc P0, cache `IrsWorkflows-v6`)
Căn cứ: báo cáo `docs/DoiChieu_CongCuTinhToan_Web_vs_QTDN_20261206.md`, Excel L02–L04 là chuẩn tham chiếu.
- **Trạm 1 + Trạm 2 — bảng R717**: thay bảng cũ (5 K, mốc enthalpy lệch +104…+114 kJ/kg) bằng bảng CoolProp 8.0.0
  mốc IIR chép từ L02/L03, −60…+132 °C bước 1 K. Ví dụ Te −40 °C / Tc 35 °C: q0 = 1042,3 kJ/kg (khớp CoolProp).
- **Trạm 1 + Trạm 2 — ρ hơi hút**: `getRhoV(T, P)` tính hơi quá nhiệt tại Pe (hiệu chỉnh theo nhiệt độ tuyệt đối từ
  ρ" bão hòa tại Pe), không còn lấy ρ" bão hòa tại Te + ΔTsh. Te −40 °C, quá nhiệt 5 K: 0,630 kg/m³ (cách cũ ≈ 0,82 kg/m³,
  cao hơn ~30 % → lưu lượng khối lượng qua máy nén bị tính dư).
- **Trạm 2 — Souders-Brown**: K = 0,055 m/s theo L03 (GPSA) cho LPR; TS, HPR giữ 0,12 m/s truyền tường minh.
- **Trạm 3 — MDMT**: thêm ô "Nhiệt độ kim loại tối thiểu" (bỏ trống = lấy nhiệt độ thiết kế); kiểm theo bảng vật liệu L04:
  SA-516 Gr.70N MDMT −46 °C; SS400 không dùng dưới 0 °C (FAIL); vật liệu chưa có trong L04 báo WARN khi < 0 °C.
  Kết quả vào chẩn đoán và gate `pv.material.mdmt_check` của bundle xuất sang Trạm 4.
- **Trạm 3 — chân không**: khi nhiệt độ kim loại tối thiểu < −33,3 °C (NH3 sôi ở 101,325 kPa) tự kiểm áp suất ngoài
  với tối thiểu 0,101 MPa (chân không toàn phần, theo L04), kể cả khi ô áp suất ngoài để 0.

### Chưa làm (P1, chờ căn cứ)
- Áp suất thiết kế theo Psat ở 32 °C (hạ áp) / 45 °C (cao áp) + biên, tối thiểu 13/18/12 barg.
- [σ] = σb/4 và hệ số hàn ở Trạm 2, Trạm 3; hệ số thử thủy lực chờ tra nguyên văn QCVN 01:2008/BLĐTBXH.

## [1.4.0] — 2026-11-15

### Changed — Chuẩn hóa để chạy chung origin với các PWA khác (cache `IrsWorkflows-v5`)
- Service worker đăng ký bằng `register('./sw.js', { scope: './' })`.
- `manifest.webmanifest`: thêm `"id": "./Hub_Shell.html"`; giữ `"start_url": "./Hub_Shell.html"` (Hub là điểm vào,
  `index.html` chỉ chuyển hướng), `"scope": "./"`.
- Tên cache đổi từ `hubshell-v<số>` sang `IrsWorkflows-v<số>`. Khi kích hoạt chỉ xóa cache của chính suite này
  (cả tiền tố cũ), không đụng cache của app khác.
- Mọi khóa localStorage của Hub và 4 trạm có tiền tố `IrsWorkflows:` (trước là `hubshell_*`, `refrigdesign_nh3_*`,
  `nh3vessel_*`, `apppv_*`, `boq_*`). Mỗi file tự chép dữ liệu từ khóa cũ sang khóa mới lần đầu mở, giữ khóa cũ.
- CSDL IndexedDB của Trạm 1 (`refrigdesign_nh3_db`) và Trạm 3 (`apppv_idb_v1`) đổi tên có tiền tố `IrsWorkflows:`.
  Lần đầu mở, trạm tự chép toàn bộ bảng và bản ghi từ CSDL cũ sang. CSDL cũ được giữ nguyên.
- Test e2e đọc khóa localStorage mới.

### Changed — Sao lưu/Khôi phục toàn bộ theo chuẩn Xuất/Nhập chung
- Nút "Sao lưu ngay" tải file `IrsWorkflows_YYYYMMDD.json` = `{ app, schemaVersion: 1, exportedAt, projectCount, data }`,
  trong đó `data` là bản sao lưu Hub như cũ (`format: 'hubshell-full-backup'`). Vẫn nhận file `HubShell_FullBackup_*.json` cũ.
- "Khôi phục từ file sao lưu": kiểm tra file trước khi ghi, báo số dự án Trạm 1/Trạm 3, hỏi **Gộp** hay **Thay thế**, xác nhận.
  File sai định dạng báo lỗi tiếng Việt, không ghi gì.
- Trạm 1 (`restoreFullBackup`) và Trạm 3 (`importAllJSON`) nhận thêm tham số `mode`: gộp = ghi đè theo mã dự án, giữ dự án
  khác; thay thế = xóa dự án không có trong file. Trạm 2/4 chỉ có một bộ số liệu đang mở nên luôn lấy theo file.
- Test e2e sao lưu/khôi phục cập nhật theo luồng mới.

## [1.3.0] — 2026-08-21

### Changed — Hợp nhất "dự án" thành 1 nguồn duy nhất
- Trước đây Hub Shell tự tạo/lưu 1 danh sách dự án RIÊNG (`hubshell_projects`),
  song song và **độc lập** với CSDL đa dự án thật của Trạm 1 (IndexedDB) — 1
  dự án "Abc" ở Hub và "Abc" bên trong Trạm 1 là 2 bản ghi khác ID nhau, có
  thể lệch nhau (đổi tên/xoá 1 bên không ảnh hưởng bên kia). Giờ Trạm 1 là
  **nguồn sự thật duy nhất**: modal "Dự án" ở Tổng quan đọc/ghi thẳng qua
  `RefrigDesignNH3.db` (tạo/mở/đổi tên/xoá) — không còn danh sách riêng của
  Hub. Trạm 1 tự phát sự kiện `HUB:projectChanged` mỗi khi dự án đang mở đổi
  (kể cả khi thao tác trực tiếp trong modal "Quản lý Dự án" riêng của Trạm 1,
  không qua Tổng quan) để Hub luôn đồng bộ đúng tên/ID.
- Trạm 1 được mount ngầm (ẩn) ngay từ lúc Hub khởi động thay vì chỉ khi người
  dùng mở trạm đó, để CSDL dự án của nó luôn sẵn sàng tra cứu.
- Gỡ bỏ 2 nút "Xuất toàn bộ (.json)" / "Nhập dự án (.json)" trong modal Dự án
  — trước đây chỉ xuất/nhập đúng cái sổ ledger riêng (redundant) của Hub, dễ
  nhầm với "Sao lưu toàn bộ" (dữ liệu tính toán thật) vốn là cơ chế đúng cần
  dùng.

### Fixed
- **Lỗi hiển thị**: icon SVG (mũi tên liên kết, kẹp giấy...) trong cả 4 file
  trạm không có `width`/`height` nào cả (class Tailwind `w-3.5 h-3.5`... bị
  purge khỏi CSS build vì chỉ xuất hiện trong chuỗi JS) — trình duyệt vẽ ở
  kích thước mặc định (~300px), phủ gần kín màn hình, đặc biệt trên điện
  thoại. Nay icon luôn có `width`/`height` gán thẳng lên thẻ `<svg>`, không
  phụ thuộc CSS ngoài.
- `iframe.loading="lazy"` khiến Trạm 1 mount ngầm (display:none) **không bao
  giờ** tải xong — lazy-load gốc của trình duyệt dựa vào việc phần tử có gần
  viewport hay không, mà phần tử ẩn thì không bao giờ được coi là gần
  viewport. Gỡ thuộc tính này (Hub Shell đã tự quản lý việc mount theo nhu
  cầu ở tầng JS).
- `collectFullBackup()`/nút "Sao lưu ngay" không `await` `exportFullBackup()`
  của Trạm 1/3 (hàm async, đọc IndexedDB) — file backup tải về **âm thầm
  rỗng** cho đúng 2 trạm có dữ liệu quan trọng nhất. Trạm 2/4 (đồng bộ,
  không qua IndexedDB) không bị ảnh hưởng nên lỗi lọt qua khi trước đây chỉ
  test 2 trạm đó.
- CSDL Trạm 1 (IndexedDB) có thể được gọi (từ Hub, hoặc script bên ngoài)
  trước khi `init()` nội bộ của Trạm 1 mở kết nối xong — `db.open()` giờ tự
  nhớ lại promise cũ (idempotent) và mọi hàm CRUD (`get/put/getAll/del`) tự
  `await open()` trước, loại bỏ toàn bộ race "Cannot read properties of null
  (reading 'transaction')".

## [1.2.0] — 2026-08-20

### Added
- Bộ test e2e Playwright (`tests/e2e/`) bảo vệ cầu nối `HUB:export`/`HUB:import`
  — chạy trong CI mỗi khi có PR sửa `Hub_Shell.html` hoặc 1 trong 4 file trạm.
- Hiển thị version Hub Shell (`Hub Shell vX.Y.Z`) ở cuối sidebar (desktop).

### Fixed
- Pressure Vessel Calculator: footer PDF hiển thị sai version (`2607.20.01`,
  không khớp với 3 chỗ khác trong cùng file đều ghi `2606.05.01`) — sửa lại
  cho nhất quán trong chính file đó.

## [1.1.0] — 2026-08-20

### Added
- **Backup Center**: nút 💾 gom `exportFullBackup()` của mọi trạm đang mở
  thành 1 file `.json`, chấm trạng thái độ mới, nhắc định kỳ 15 phút, cảnh
  báo `beforeunload` khi Trạm 2/4 có dữ liệu chưa sao lưu, luồng khôi phục
  từ file trong modal Dự án.
- Autosave debounce thật (trước đó không tồn tại) cho NH3 Vessel Calculator
  và BOQ & Cost Estimate — 2 trạm này trước bản vá mất trắng dữ liệu khi F5.
- API `exportFullBackup()`/`importFullBackup()` thống nhất trên cả 4 trạm.

## [1.0.1] — 2026-08-20

### Fixed
- `actions/configure-pages` cần `enablement: true` để tự bật GitHub Pages ở
  lần deploy đầu tiên (mặc định action từ chối tạo Pages site nếu chưa có).

## [1.0.0] — 2026-08-20

### Added
- `Hub_Shell.html` ra mắt: gộp 4 trạm tính toán độc lập thành 1 app duy nhất
  (sidebar desktop / bottom-nav mobile), màn hình Tổng quan, chuyển tab tự
  động + điền sẵn dữ liệu khi 1 trạm xuất xong (`HUB:export`/`HUB:import`).
- PWA (`manifest.webmanifest`, `sw.js`, icon) — cài được lên điện thoại/máy
  tính, chạy offline sau lần mở đầu.
- `PROJECT_DATA_CONTRACT.md` — chính thức hoá hợp đồng dữ liệu giữa 4 trạm.
- GitHub Actions deploy tự động lên GitHub Pages khi push `main`.
- Vá tối thiểu 4 file trạm: hàm export nay `return bundle` + phát
  `HUB:export`/`HUB:import` — không đổi hành vi tải file/clipboard cũ.

---

## Snapshot version từng trạm (tham khảo, không phải version Hub Shell)

| Trạm | Version hiển thị trong chính app đó | Ghi tại |
|---|---|---|
| RefrigDesignNH3 | 2606.02.01 (footer/backup) · 26.07.02.01 (metadata bundle export) | 2026-08-20 |
| NH3 Vessel Calculator | 26.07.02.01 | 2026-08-20 |
| Pressure Vessel Calculator | 2606.05.01 (footer/backup/PDF) · 26.07.02.01 (metadata bundle export) | 2026-08-20 |
| BOQ & Cost Estimate | không tự ghi version | 2026-08-20 |

Ghi chú: 3/4 trạm đã tự đồng bộ version dùng cho `sourceAppVersion` trong
bundle bàn giao (`26.07.02.01`) — đây là version phục vụ khả năng tương
thích dữ liệu giữa các trạm (PROJECT_DATA_CONTRACT.md), tách biệt với version
hiển thị/release riêng của từng app. BOQ hiện chưa có version nào — nên bổ
sung nếu sau này cần truy vết report/PDF xuất ra từ bản nào.
