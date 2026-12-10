# Changelog — Hub Shell

Theo dõi thay đổi của lớp điều phối `Hub_Shell.html`. Mỗi trạm (RefrigDesignNH3,
NH3 Vessel Calculator, Pressure Vessel Calculator, BOQ & Cost Estimate) tự quản
version riêng của mình (hiển thị ở footer/PDF của từng app) — **không** đổi theo
version Hub Shell dưới đây. Bảng snapshot cuối file ghi lại version từng trạm
tại các mốc quan trọng để tham chiếu.

## [1.0.0] — 2026-12-10 — phát hành chính thức lần đầu

Đánh số lại: Hub và cả 4 trạm cùng hiển thị `Ver 1.0.0` (trước đây Hub 1.5.0, các trạm
theo dạng 2606.xx.xx). Từ đây dùng `1.x.y` chung cho cả bộ. `sourceAppVersion` trong bundle
bàn giao giữa các trạm (`26.07.02.01`) là phiên bản hợp đồng dữ liệu, giữ nguyên.

## [1.5.0] — 2026-12-09

### Changed — Giao diện theo chuẩn chung nasa-ui v2 (cache `IrsWorkflows-v10`)
- Tên trạm hiển thị tiếng Việt + số trạm: Trạm 1 · Chu trình lạnh NH₃, Trạm 2 · Chọn cỡ bình NH₃,
  Trạm 3 · Kiểm bền bình áp lực, Trạm 4 · Khái toán chi phí (bản EN có tên tiếng Anh tương ứng).
  Sửa nhãn sai "TRẠM 4/6, 5/6, 6/6" còn sót ở Trạm 2–4. Tên file, namespace, khóa lưu trữ giữ nguyên.
- Cổng gửi/nhận thống nhất nhãn và icon Lucide: `send` "Gửi sang Trạm N", `inbox` "Nhận từ Trạm N",
  `circle-arrow-right` "Gửi và sang Trạm N" (Hub), `file-text` "Báo cáo PDF",
  `hard-drive-download` "Sao lưu", `archive-restore` "Khôi phục".
- Một màu chủ đạo (xanh NASA) cho cả Hub và 4 trạm; xanh lá/vàng/đỏ chỉ dùng cho Đạt/Cảnh báo/Không đạt.
- Sáng/tối theo hệ điều hành, chọn tay ở menu ⋯ của Hub (dùng chung khóa `nasa-ui:theme` với các công cụ khác).
- Font Be Vietnam Pro (chạy offline), chữ nhỏ nhất 13px, bỏ chữ in hoa toàn bộ.
- Hub: thanh công cụ dùng icon Lucide thay emoji; nút "Dự án" có chữ; menu ⋯ gồm Giao diện, Sao lưu,
  Khôi phục, Cài app, Các công cụ khác. Trên điện thoại thanh công cụ thu gọn để không tràn.
- Ngôn ngữ chọn một chỗ ở Hub: trạm chạy trong Hub ẩn nút VI/EN riêng, Hub tự chuyển ngôn ngữ cho trạm.
  Mở trạm riêng lẻ vẫn có nút VI/EN.
- Trạm 1: tab viết hoa đầu câu; "Tổng Quan" → "Thông số", "Đăng Kiểm AI" → "Kiểm tra thiết kế",
  "Quản Lý & Admin" → "Cơ sở dữ liệu", "Thông Tin" → "Giới thiệu".
- File dùng chung mới: `assets/nasa-ui/` (nasa-ui.js, icons.js, irs-theme.css, irs-station.js, fonts/).

## [1.4.4] — 2026-12-09

### Changed — Trạm 1 và Trạm 3 thống nhất hệ số với NASA-CALC L02, L04 (cache `IrsWorkflows-v9`, D142)
- Trạm 1: λ tương đương theo kiểu máy như L02 Nhap_ThamSo Bảng 1 (1 cấp 0,96; 1 cấp + eco 1,02; 2 cấp 1,08;
  Booster 1,03), thay cho ηv = 0,97 − 0,034·π (chỉ hiển thị, Qact vẫn quy đổi từ catalogue).
- Trạm 1: nhiệt thải như L02 Calc_MayNen W27, W24: máy Booster Qđẩy = Qo + Pe − Qoil; máy khác Qc = Qo + Pe;
  tổng dàn ngưng = ∑Qc máy không booster + ∑Qoil máy booster (bỏ cách cộng/trừ theo kiểu bôi trơn).
- Trạm 3: hệ số thử thủy lực mặc định 1,3 (trước 1,5); danh mục tôn mặc định 4–30 mm như L04
  (chỉ áp cho cơ sở dữ liệu mới); nắp tự chọn ≥ T vỏ + 2 mm.

## [1.4.3] — 2026-12-08

### Changed — Trạm 2 bình thấp áp thống nhất quy ước NASA-CALC-L03 (cache `IrsWorkflows-v8`)
- Mức LL: bình nằm 100 mm; bình đứng Di/4 + 150 mm (trước đây 200 mm, và 100 / 400 mm ở đối chứng SRFC).
- Đệm hành trình van phao 50 mm (trước đây 150 mm).
- Vận tốc hơi bình nằm tính trên tiết diện ngang phía trên mặt lỏng (hơi đi dọc bình), thay cho mặt thoáng dây cung × L.
- Chọn kích thước LPR: ống hồi / hút ướt chỉ cộng phần lỏng (Zivi × 1,2 hệ bơm; 27 % tràn dịch; 0 % DX) thay cho
  100 % thể tích ống; chiều cao trong bình đứng = thân + Di/2; bình phải đạt mức phao L03
  (HHL + đệm ≤ MaxSC, vận tốc ≤ c_ASHRAE), không đạt thì tăng Di.
- 4 mức phao hiển thị của LPR lấy theo L03 (trùng phép đối chứng PP1); t_HL / t_HHL chỉ còn dùng để chọn thể tích bình.

## [1.4.2] — 2026-12-08

### Changed — Trạm 2 mức phao theo thể tích như NASA-CALC-L03 (cache `IrsWorkflows-v7`)
- Đối chứng Phương pháp 1 (ASHRAE): HL = LL + V cấp dịch khởi động, HHL = HL + V hồi dịch dâng,
  MaxSC = H − khoảng tách hơi; bỏ tỷ lệ cố định 22 / 32 / 55 % Di. Kiểm HHL + đệm van phao ≤ MaxSC
  và vận tốc hơi lớn nhất tại HL / HHL / MaxSC; c_ASHRAE nội suy theo Te và theo khoảng tách 250–910 mm.
- Thêm lượng lỏng ống hồi / hút ướt theo Zivi × 1,2 (hệ bơm, n > 1) vào V hồi dịch dâng của cả hai phép đối chứng.
- Đối chứng SRFC bình đứng: chiều cao trong = thân + Di/2 (2 đáy elip 2:1), trước đây tính thân + Di.

## [1.4.1] — 2026-12-08

### Changed — Trạm 1/2/3 thống nhất với bảng tính NASA-CALC L02–L04 (cache `IrsWorkflows-v6`)
- Trạm 2: áp suất thiết kế mặc định cao áp 18 / hạ áp 13 / trung áp 12 barg; chỉ lấy Psat + 0,1 MPa khi lớn hơn.
- Trạm 2: ứng suất cho phép [σ] = Rm/4 (TCVN 8366, SFu mặc định 4), ăn mòn Cc mặc định 2 mm.
- Trạm 2: hệ số nạp dàn bay hơi (0,75 + 0,03n) giới hạn tối đa 0,9.
- Trạm 3: hệ số an toàn theo Rm mặc định 4.
- Trạm 1: ghi rõ COP hệ thống (gồm quạt, bơm) và COP máy nén; sửa nhãn PDF "COP hệ thống (chỉ máy nén)" bị ngược nghĩa.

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
