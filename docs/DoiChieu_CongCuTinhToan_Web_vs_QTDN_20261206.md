# Đối chiếu logic tính toán: công cụ web (IrsWorkflows) và công cụ CALC thuộc QT-01

Ngày lập: 06/12/2026. Người đề nghị: anh Dương Quốc Đệ (PGĐKD). Lập bởi: Claude (rà soát mã nguồn và công thức, chưa chạy thử dự án thật).

## 1. Kết luận

1. **Có 6 điểm lệch ảnh hưởng trực tiếp đến kết quả thiết kế**, trong đó 3 điểm ở mức nghiêm trọng (sai dữ liệu hoặc lệch hướng không an toàn), tập trung ở Trạm 1 và Trạm 2 trên web. Bộ Excel L02/L03/L04 nhất quán với nhau hơn (cùng bảng CoolProp, cùng áp suất thiết kế 13/18/12 barg, cùng vật liệu).
2. **Nghiêm trọng nhất:** bảng tính chất NH3 dùng chung ở Trạm 1 và Trạm 2 có cột enthalpy lỏng sai, làm nhiệt ẩn hóa hơi thấp hơn thực tế 6,4–11,3 %; và Trạm 1 tính khối lượng riêng hơi hút sai hướng (+20 đến +27 %). Hệ quả: lưu lượng thể tích hơi Vh gửi sang Trạm 2 thấp hơn thực tế khoảng 16 %, trong khi Trạm 2 lại cho vận tốc hơi cao gấp 2,2–2,7 lần L03. Hai lỗi cùng chiều làm **bình hạ áp (LPR) có thể bị chọn đường kính nhỏ, nguy cơ cuốn lỏng về máy nén**.
3. **Cùng một bình, web và Excel cho bề dày khác nhau đến 50 %** (ví dụ D ngoài 1.200 mm: web 8 mm, L04 12 mm; khối lượng thân 800 kg so với 1.195 kg) do khác ứng suất cho phép, hệ số mối hàn, áp suất thiết kế và trị số bù ăn mòn.
4. **Đề xuất:** lấy bộ Excel L02/L03/L04 làm chuẩn tham chiếu (đã có căn cứ ghi từng ô và được anh chốt), sửa web theo; tách toàn bộ hệ số dùng chung ra một bảng tham số duy nhất; thêm bộ test hồi quy so số web với Excel. Thứ tự ưu tiên ở Mục 5.

## 2. Phạm vi và cách làm

| Nhóm | File đã rà | Phiên bản / ngày |
|---|---|---|
| Web (repo `IrsWorkflows`, nhánh hiện hành) | `RefrigDesignNH3.html` (Trạm 1), `NH3_Vessel_Calculator.html` (Trạm 2), `Pressure_Vessel_Calculator.html` (Trạm 3), `BOQ_Cost_Estimate_Calculator.html` (Trạm 4) | commit `4a6e7ad` |
| Drive, `1.ThietKe_CongCu/1.Lanh_CN` | NASA-CALC-L01, L02, L03, L04 | L01 20261028, L02 20261103, L03 20261201, L04 20261201 (bản sửa 06/12/2026) |

Cách làm: đọc công thức ô Excel (openpyxl) và mã JS của từng trạm, so từng đại lượng; tính lại ví dụ số bằng script. **Chưa rà:** PM01, BOQ01–05, BM06 (chỉ so ở mức nguyên tắc với Trạm 4); nhóm C, H, P (web không có công cụ tương ứng).

Ánh xạ công cụ:

| Web | Excel tương ứng | Ghi chú |
|---|---|---|
| Trạm 1 — chu trình lạnh, chọn máy nén | L02 (Calc_MayNen, Calc_DanNgung, Calc_COP) | Tải lạnh Trạm 1 nhập tay theo danh sách dàn; L01 không có cầu nối sang web |
| Trạm 2 — sizing bình, mức phao, nạp gas | L03 (Calc_VH, Calc_MucPhao, Calc_NapGas) | |
| Trạm 3 — kiểm bền bình áp lực | L04 (Calc_TinhBen) | |
| Trạm 4 — khái toán | PM01 → BOQ01 → BM06 | Trạm 4 không tra giá PM01 |

## 3. Các điểm chưa thống nhất

Mức độ: **NT** nghiêm trọng (sai dữ liệu hoặc lệch theo hướng không an toàn); **C** cao (lệch lớn về kích thước, chi phí); **TB** trung bình; **T** thấp (trình bày, tên gọi).

### 3.1. Tính chất NH3 và chu trình (Trạm 1, Trạm 2 so với L02, L03)

| # | Nội dung | Web | Excel | Chênh lệch | Mức |
|---|---|---|---|---|---|
| 1 | Enthalpy lỏng bão hòa h' | Bảng `R717_TABLE` (ghi nguồn ASHRAE 2017, chú thích "h' = 200 kJ/kg tại 0 °C") nhưng số liệu h'(0 °C) = 306,67 kJ/kg | Bảng CoolProp 8.0, mốc IIR h'(0 °C) = 200,0 kJ/kg | h' lệch +104 đến +114 kJ/kg; nhiệt ẩn r thấp hơn 6,4 % (−50 °C) đến 11,3 % (+50 °C). Psat khớp (< 0,2 %) | NT |
| 2 | Khối lượng riêng lỏng, hơi ở nhiệt độ cao | ρ' (35 °C) = 560,6 kg/m³; ρ" (35 °C) = 10,00 kg/m³ | 587,6 kg/m³; 10,45 kg/m³ | −4,6 %; −4,3 % → thể tích lỏng nạp, khối lượng gas lệch theo | C |
| 3 | Khối lượng riêng hơi hút (có quá nhiệt) | `getRhoV(Te+Tsh, Pe)` bỏ qua Pe, trả ρ" bão hòa tại Te+5 K | L02 tính theo trạng thái hơi quá nhiệt tại Pe | ρ hút cao hơn thực 20,5 % (Te −10 °C) đến 26,9 % (Te −40 °C) theo hướng sai (hơi quá nhiệt ở cùng áp suất phải nhẹ hơn hơi bão hòa) | NT |
| 4 | Hiệu lạnh riêng q0 (1 cấp, Te −40 °C, Tc 35 °C) | 955,5 kJ/kg | 1.042,2 kJ/kg | −8,3 % → ṁ cao hơn 9 %; kết hợp #3: Vh = ṁ/ρ thấp hơn khoảng 16 % | NT |
| 5 | Công suất điện máy nén | Nhân công suất trục catalog với tỷ số hiệu chỉnh năng suất (f_ρ × f_q0), η động cơ 0,93 | Công nén đẳng entropy k = 1,30, η theo kiểu máy (0,84 / 0,75 / 0,74 / 0,73), λ 0,96–1,08, hiệu chỉnh theo số liệu chạy phần mềm MYCOM (lệch ±1,4–5,6 %) | Web không phản ánh đúng thay đổi công nén khi tỷ số nén khác điều kiện catalog | C |
| 6 | Nhiệt thải dàn ngưng Qk | Qk = Qact + P_điện − Q_dầu (P_điện = P_trục / 0,93) | L02 dùng công suất trục | Web cao hơn khoảng 7 % của công suất máy nén (tổn thất động cơ không vào môi chất); thiên an toàn | TB |
| 7 | Quá lạnh lỏng hệ 1 cấp | Lỏng lấy tại Tc, không quá lạnh | ΔTql = 5 K | Web thiên an toàn, lệch khoảng 2 % q0 | T |

Căn cứ đối chứng: bảng hơi bão hòa NH3 CoolProp 8.0 trong L03 `DM_TraCuu` Bảng 5 (chép từ L02 `DM_NH3`); số liệu web lấy trực tiếp từ mã nguồn. Đề nghị đối chiếu thêm một điểm với ASHRAE Handbook Fundamentals bản giấy trước khi thay bảng.

### 3.2. Sizing bình và mức phao (Trạm 2 so với L03)

| # | Nội dung | Web (Trạm 2) | Excel (L03) | Mức |
|---|---|---|---|---|
| 8 | Hệ số Souders-Brown K chọn đường kính tối thiểu | 0,12 m/s (đứng), 0,15 m/s (nằm) — dùng để xác định Di nhỏ nhất | 0,055 m/s (GPSA, bình không lưới tách, NASA-TC-01 mục 2.8.3) — chỉ dùng đối chứng | NT (web cho vận tốc hơi gấp 2,2–2,7 lần; cộng thêm Vh thấp 16 % ở #4) |
| 9 | Vận tốc tách lỏng ASHRAE R-717 | Bảng 250/610/910 mm, 5 mốc Te | Cùng bảng (L03 Bảng 4) | Khớp. Cả hai ghi "trích qua SRFC, chưa đối chiếu Handbook gốc" |
| 10 | Đệm hành trình van phao | 150 mm | 50 mm (anh chốt 16/11/2026) | TB |
| 11 | Mức H_min / H_LL bình đứng | 400 mm từ đáy | Di/4 + 150 mm (NASA-TC-01 v1.3 mục 2.5.3) | TB |
| 12 | Mức phao phương pháp 1 | Cố định 22 / 32 / 55 % Di (HL / HHL / MaxSC) | Tính theo thể tích (factor 0,75 + 0,03n, tối đa 0,90) | TB |
| 13 | Tỷ lệ lỏng bình cao áp khi vận hành | 25 % | 21 % (anh chốt 01/12/2026) | TB |
| 14 | Áp suất thiết kế | Pdes = max(1,2 MPa; Psat(Te) + 0,1) phía hạ áp; max(1,6 MPa; Psat(Tc) + 0,1) phía cao áp; Psat là áp suất tuyệt đối | 13 / 18 / 12 barg (hạ / cao / trung áp), giống L02 | C (Tc = 40 °C → web 1,7 MPa so với 1,8 MPa; không rõ web là barg hay bar abs) |
| 15 | Ứng suất cho phép, mối hàn, bù ăn mòn khi ước bề dày | σ = min(Rm/3,5; Re/1,5) = 138,6 MPa (A516-70); φ = 1,0; Cc = 1,5 mm; dãy tôn từ 6 mm | Theo L04 (xem 3.3) | C |

### 3.3. Kiểm bền bình áp lực (Trạm 3 so với L04)

| # | Nội dung | Web (Trạm 3) | Excel (L04) | Mức |
|---|---|---|---|---|
| 16 | Ứng suất cho phép | f = min(Rm/3,5; Re/1,5), có suy giảm theo nhiệt độ > 50 °C → 138,6 MPa (A516-70) | [σ] = σb/n, n = 4 (ghi "TCVN 8366: 3,5–4, giá trị NASA 4"), không xét giới hạn chảy → 121,3 MPa | C (lệch 14 %) |
| 17 | Hệ số bền mối hàn | Một hệ số η chọn từ bảng 14 kiểu (TCVN 8366 Bảng 3.5.1.7), mặc định 1,00, áp cho cả thân và nắp; không kiểm ứng suất dọc | φ chu vi 0,8; φ dọc 0,7; φ nắp 1,0; kiểm cả ứng suất chu vi và dọc | C |
| 18 | Áp suất thiết kế mặc định | 13,0 **kg/cm²** (= 12,75 barg) | 13 barg | T (nhưng dễ nhầm đơn vị) |
| 19 | Bù ăn mòn C | 2,0 mm (Trạm 2: 1,5 mm) | 2 mm | TB (lệch giữa Trạm 2 và Trạm 3) |
| 20 | Hệ số áp suất thử thủy lực | 1,5 × P | 1,3 × P (ghi căn cứ ASME VIII-1 UG-99) | C (cần chốt căn cứ, xem Mục 6) |
| 21 | Kiểm tra vật liệu ở nhiệt độ thấp (MDMT, thử va đập) | Không có kiểm tra; cho chọn SS400, Q235B cho bình NH3 hạ áp mà không cảnh báo | Có: SA-516 Gr.70N −46 °C; SS400 không dùng dưới 0 °C → "KHÔNG ĐẠT" | NT (an toàn vật liệu) |
| 22 | Kiểm tra áp suất ngoài (chân không) | Cùng công thức Windenburg–Trilling, FS = 3; chỉ chạy khi người dùng nhập P_ext > 0 (mặc định 0) | Tự bật khi nhiệt độ tối thiểu < −33,3 °C, P_ngoài = 0,101 MPa | TB |
| 23 | Danh mục vật liệu | SS400, SUS304, A516 Gr.70, Q235B, Q345R | SA-516 Gr.70N, SS400, A333 Gr.6, A106 Gr.B | TB |
| 24 | Khối lượng bình | Chỉ thân + 2 nắp (hệ số diện tích nắp 1,09·D²), không gờ thẳng | Thân + nắp + gờ thẳng 30 mm + chân, đai, pat, ống nối, rốn dầu, tấm chắn, ống xoắn, gia cố | C (Trạm 4 nhận khối lượng thiếu → chi phí gia công thấp) |
| 25 | Công thức bề dày thân, nắp elip | t = P·Do/(2fη + P); nắp ASME 1-4 theo D ngoài | S = P·Dt/(2[σ]φ − P) + C; nắp TCVN 8366 hệ số K tra bảng | Tương đương toán học — không phải điểm lệch |

Ví dụ số (bình hạ áp D ngoài 1.200 mm, thép A516-70, mỗi công cụ dùng giá trị mặc định của chính nó):

| Công cụ | P thiết kế | Ứng suất cho phép | Hệ số hàn | C | Bề dày yêu cầu | Bề dày chọn | Khối lượng thân dài 3,4 m |
|---|---|---|---|---|---|---|---|
| L04 | 1,30 MPa | 121,3 MPa | 0,8 / 0,7 | 2 mm | 10,10 mm | 12 mm | 1.195 kg |
| Trạm 2 | 1,20 MPa | 138,6 MPa | 1,0 | 1,5 mm | 6,72 mm | 8 mm | 800 kg |
| Trạm 3 | 1,275 MPa | 138,6 MPa | 1,0 | 2 mm | 7,49 mm | 8 mm | 800 kg |

Cùng bình nhưng lệch 4 mm bề dày và 395 kg thép (33 % khối lượng thân). Chi phí gia công tính theo kg ở Trạm 4 lệch tương ứng.

### 3.4. Khái toán (Trạm 4 so với PM01, BOQ01)

| # | Nội dung | Web (Trạm 4) | QT-01 | Mức |
|---|---|---|---|---|
| 26 | Nguồn đơn giá | Nhập tay từng dòng, không có Mã VT | PM01 tra theo Mã VT, cảnh báo chênh giá | C |
| 27 | Nhân công, vận chuyển | Nhập tay như hạng mục | PM01: nhân công 1,5 %, vận chuyển 1,2 % dạng công thức | TB |
| 28 | VAT | Một thuế suất chung, mặc định 8 % | BOQ01 theo từng dòng (`TS_VAT`) | C — mức 8 % là mức giảm tạm thời; theo tôi biết hiệu lực đến 31/12/2026 và không áp cho mọi mặt hàng. Cần kiểm tra văn bản hiện hành trước khi dùng cho báo giá năm 2027 |
| 29 | Dự phòng | 5 % trên tổng | Theo BM06 / HSCG01 | T |

### 3.5. Hợp đồng dữ liệu và tên gọi

| # | Nội dung | Mức |
|---|---|---|
| 30 | Trường `Di` trong bundle Trạm 2 → Trạm 3 thực chất là **đường kính ngoài** (mã nguồn ghi `Di_outer`); Trạm 3 gán đúng vào ô OD nhưng bảng xem trước lại ghi "Di (mm)". Excel L03/L04 ghi rõ "D ngoài". Dễ gây nhầm khi người khác sửa mã. | TB |
| 31 | Trạm 2 ghi Pdes theo MPa, Trạm 3 hiển thị kg/cm², Excel dùng barg. Không có trường nào ghi rõ gauge hay absolute. | TB |
| 32 | Ký hiệu bình: web dùng `hpr`, `lpr`, `inter`, `eco`, `ts`; Excel dùng chuẩn BOQ01 Bảng 5 (HR, LR, IT, ECO, TS…). | T |
| 33 | Dữ liệu catalog máy nén MYCOM nằm riêng ở Trạm 1 và L02 `DM_ThietBi` — hai nơi phải cập nhật song song. | TB |

## 4. Đánh giá độ tin cậy hiện tại

| Công cụ | Đánh giá | Lý do chính |
|---|---|---|
| L02, L03, L04 | Tin cậy cao hơn, dùng làm chuẩn | Cùng bảng CoolProp; hệ số ghi căn cứ từng ô; đã hiệu chỉnh với số liệu MYCOM; có kiểm MDMT, chân không, ứng suất dọc |
| Trạm 1 | Chưa dùng được để chốt số | #1, #3, #4, #5 |
| Trạm 2 | Chưa dùng được để chốt đường kính bình | #1, #8, #14, #15 và nhận Vh thấp từ Trạm 1 |
| Trạm 3 | Dùng tham khảo, không dùng để phát hành hồ sơ chế tạo | #16, #17, #20, #21, #24 |
| Trạm 4 | Dùng để khái toán sơ bộ | #24, #26, #28 |

## 5. Giải pháp đồng bộ đề xuất

### Phương án

| Phương án | Nội dung | Ưu | Nhược | Công sức ước tính |
|---|---|---|---|---|
| **A (đề xuất)** | Excel L02/L03/L04 là chuẩn. Sửa web theo Excel. Tách mọi hệ số và bảng tra dùng chung thành một file tham số `NASA-TS01` (JSON trong repo, xuất ra sheet `ThamSo_Chung` cho Excel). Thêm test hồi quy: cùng bộ đầu vào, web phải ra số khớp Excel trong dung sai. | Một nguồn sự thật; tận dụng phần Excel đã được anh chốt; phát hiện lệch tự động mỗi lần sửa | Phải viết lại một phần lõi tính Trạm 1–3 | 8–12 ngày công (ước tính, chưa gồm thời gian anh duyệt) |
| B | Giữ hai bộ độc lập, chỉ sửa lỗi dữ liệu (#1, #3, #21) và ghi cảnh báo "web chỉ để sơ bộ" | Nhanh | Vẫn lệch bề dày, áp suất; hai nơi cập nhật song song | 2–3 ngày công |
| C | Web trở thành chuẩn, Excel lấy số từ web | Giao diện liền mạch | Web hiện kém tin cậy hơn; bỏ phí phần Excel đã chốt | Không đề xuất |

### Thứ tự sửa (theo phương án A)

| Ưu tiên | Việc | Điểm xử lý |
|---|---|---|
| P0 — trước khi dùng web cho dự án thật | Thay `R717_TABLE` ở Trạm 1 và Trạm 2 bằng bảng CoolProp của L02 (bước 1 K, −60…+132 °C) | #1, #2, #4 |
| P0 | Sửa ρ hơi hút: tính hơi quá nhiệt tại Pe (bảng quá nhiệt hoặc hiệu chỉnh khí thực), không dùng ρ" bão hòa tại Te+Tsh | #3 |
| P0 | Trạm 2: K Souders-Brown lấy theo L03 (0,055 m/s) hoặc lấy ASHRAE làm điều kiện chọn Di, K chỉ đối chứng như L03 | #8 |
| P0 | Trạm 3: thêm kiểm MDMT theo bảng vật liệu L04; chặn SS400, Q235B cho bình có nhiệt độ tối thiểu < 0 °C; tự bật kiểm chân không khi Tmin < −33,3 °C | #21, #22 |
| P1 | Thống nhất áp suất thiết kế 13/18/12 barg (hoặc theo dự án) cho Trạm 2, Trạm 3; ghi rõ barg trong bundle | #14, #18, #31 |
| P1 | Thống nhất ứng suất cho phép, hệ số hàn (chu vi / dọc / nắp), C, dãy tôn, hệ số thử thủy lực theo quyết định ở Mục 6 | #15–#20 |
| P1 | Trạm 3 tính khối lượng đủ phụ kiện như L04 trước khi xuất sang Trạm 4 | #24 |
| P1 | Trạm 1: công suất máy nén theo k = 1,30 và η, λ theo kiểu máy như L02; Qk dùng công suất trục | #5, #6 |
| P2 | Mức phao, đệm phao, tỷ lệ lỏng HR theo L03 | #10–#13 |
| P2 | Trạm 4: VAT theo dòng, nhân công và vận chuyển dạng % như PM01; cho nhập file giá PM01 theo Mã VT | #26–#28 |
| P2 | Đổi tên trường `Di` → `Do_mm` (giữ đọc tên cũ để tương thích), ký hiệu bình theo BOQ01 Bảng 5; một catalog máy nén dùng chung | #30, #32, #33 |

### Biện pháp giữ đồng bộ lâu dài

1. **Bảng tham số chung `NASA-TS01`**: mọi hệ số (áp suất thiết kế, [σ], φ, C, hệ số thử, K, mức phao, tỷ lệ lỏng) có một dòng: giá trị, đơn vị, căn cứ, ngày anh chốt. Web đọc file này; Excel có sheet sao chép và một ô kiểm tra so khớp phiên bản.
2. **Test hồi quy số liệu**: 3–5 bộ dự án mẫu (ví dụ VD05126) chạy trên Excel, lưu kết quả làm "đáp án"; CI của repo chạy web với cùng đầu vào, báo lỗi nếu lệch quá dung sai (đề xuất ±1 % tính chất NH3, ±2 % lưu lượng, bằng nhau với bề dày chọn).
3. **Gắn nhãn trạng thái trên web**: trạm nào chưa qua test hồi quy hiển thị "SƠ BỘ — không dùng phát hành"; tránh dùng nhầm số web cho hồ sơ chế tạo.
4. **Quy trình sửa**: đổi hệ số → sửa `NASA-TS01` → cập nhật DM01 → chạy test → tăng phiên bản cả web và Excel trong cùng lần.

## 6. Việc cần anh chốt

**Anh Đệ đã chốt ngày 06/12/2026** (cả 4 mục theo phương án đề xuất):

| # | Quyết định | Việc kéo theo |
|---|---|---|
| 1 | Excel L02–L04 là chuẩn tham chiếu; sửa web theo Excel | Thực hiện theo thứ tự Mục 5 |
| 2 | Ứng suất cho phép [σ] = σb/4 như L04 (tạm thời, đến khi tra được công thức nguyên văn TCVN 8366) | Trạm 2, Trạm 3 đổi mặc định sang σb/4; cần bản TCVN 8366:2010 để kiểm lại |
| 3 | Hệ số thử thủy lực theo QCVN 01:2008/BLĐTBXH | Cần tra nguyên văn điều khoản; sau đó sửa cả L04 (đang 1,3) và Trạm 3 (đang 1,5) cho khớp |
| 4 | Áp suất thiết kế = Psat ở nhiệt độ đứng máy + biên, không thấp hơn 13/18/12 barg | Nhiệt độ đứng máy đã chốt: hạ áp 32 °C, cao áp 45 °C. Còn chốt biên; bundle ghi rõ đơn vị barg; sửa L02/L04 và Trạm 2, Trạm 3 cùng lần |

Bảng lựa chọn ban đầu:

| # | Câu hỏi | Lựa chọn | Đề xuất |
|---|---|---|---|
| 1 | Chuẩn tham chiếu khi web và Excel khác nhau | A. Excel L02–L04 / B. Web / C. Chốt từng điểm | A |
| 2 | Ứng suất cho phép bình NH3 | A. σb/4 (L04 hiện tại) / B. min(Rm/3,5; Re/1,5) theo ASME VIII-1 / C. Theo công thức TCVN 8366 nguyên văn (cần tra lại điều khoản) | C nếu có bản TCVN; tạm thời A vì thiên an toàn |
| 3 | Hệ số áp suất thử thủy lực | A. 1,3 (ASME VIII-1 UG-99) / B. 1,5 (web hiện tại) / C. Theo QCVN 01:2008/BLĐTBXH và TCVN 8366 | C — cần đối chiếu nguyên văn vì hồ sơ kiểm định trong nước theo QCVN; tôi chưa kiểm được điều khoản cụ thể |
| 4 | Áp suất thiết kế mặc định | A. 13/18/12 barg cố định / B. Psat tại nhiệt độ đứng máy + biên, tối thiểu 13/18/12 barg | B |

## 7. Phân biệt sự thật, giả định, ý kiến

- **Sự thật (đã kiểm trong mã và file):** các giá trị ở Mục 3 lấy trực tiếp từ mã nguồn web (commit `4a6e7ad`) và công thức ô Excel tải về ngày 06/12/2026.
- **Giả định:** bảng CoolProp trong L03 là đúng (chưa đối chiếu độc lập với ASHRAE bản giấy); khối lượng riêng hơi quá nhiệt ước theo khí lý tưởng khi định lượng #3.
- **Ý kiến:** xếp mức độ, phương án đề xuất, ước tính ngày công.
- **Chưa kiểm:** quy định về hệ số thử thủy lực trong QCVN 01:2008/BLĐTBXH; mức VAT áp dụng từ 01/01/2027; áp suất thiết kế tối thiểu theo IIAR 2 / ASHRAE 15 cho NH3 (nên đối chiếu khi chốt mục 6.4).

## 8. Kết quả thực hiện việc P0 (06/12/2026)

Thực hiện trên nhánh `claude/amazing-ramanujan-hddopc`; Hub Shell 1.5.0, cache PWA `IrsWorkflows-v6`.

| Việc P0 | Điểm | Đã làm | Kiểm tra |
|---|---|---|---|
| Bảng R717 Trạm 1, Trạm 2 | #1, #2, #4 | Thay bằng bảng CoolProp 8.0.0 mốc IIR của L02/L03, −60…+132 °C bước 1 K (193 dòng), dùng chung cho 2 trạm | Te −40 °C / Tc 35 °C: q0 = 1042,3 kJ/kg; Te −10 / Tc 35: 1084,4 kJ/kg; Tsat(Psat) trả đúng nhiệt độ |
| ρ hơi hút | #3 | `getRhoV(T, P)`: hơi quá nhiệt tại Pe = ρ"(Pe)·(Ts+273,15)/(T+273,15) | Te −40 °C, quá nhiệt 5 K: 0,630 kg/m³ (cách cũ ≈ 0,82 kg/m³, dư ~30 %) |
| K Souders-Brown Trạm 2 | #8 | LPR dùng K = 0,055 m/s như L03; TS, HPR giữ 0,12 m/s | Kiểm mã |
| MDMT và chân không Trạm 3 | #21, #22 | Ô "Nhiệt độ kim loại tối thiểu"; bảng vật liệu theo L04; tự kiểm áp suất ngoài ≥ 0,101 MPa khi Tmin < −33,3 °C; gate `pv.material.mdmt_check` trong bundle | SA-516 ở −40 °C: PASS; −50 °C: FAIL; SS400 ở −40 °C: FAIL; Q345R, SUS304 ở −40 °C: WARN (chưa có số liệu L04) |

Kiểm thử: 22/22 test e2e đạt trên Chromium và mobile-chrome; không có lỗi console. Mobile-safari (WebKit) không chạy được trong môi trường này, CI sẽ chạy.

**Giới hạn còn lại (giả định đã chấp nhận):**
- ρ hơi quá nhiệt dùng hiệu chỉnh khí lý tưởng từ trạng thái bão hòa tại Pe; sai số nhỏ ở quá nhiệt vài K, chưa đối chiếu bảng quá nhiệt CoolProp.
- SUS304, Q235B, Q345R chưa có MDMT trong L04 nên web chỉ báo WARN, không tự đặt số. Cần bổ sung vào L04 Bảng 4 nếu dùng.
- Trạm 3 chưa tự nhận Te từ Trạm 2 làm nhiệt độ kim loại tối thiểu; người dùng nhập tay (để trống = nhiệt độ thiết kế).

**Tìm căn cứ trên Drive:** không có bản PDF TCVN 8366:2010 và QCVN 01:2008/BLĐTBXH. File `tcvn8366calc.xlsx` tham chiếu AS 1210 Bảng 3.3.1(A) với f ≈ Rm/4, phù hợp quyết định [σ] = σb/4. Hệ số thử thủy lực giữ nguyên (L04 1,3; Trạm 3 1,5) đến khi có nguyên văn QCVN.

**Việc tiếp theo (P1):** áp suất thiết kế theo Psat 32/45 °C + biên (cần chốt biên); [σ] = σb/4 và hệ số hàn ở Trạm 2, Trạm 3; hệ số thử theo QCVN; khối lượng đủ phụ kiện Trạm 3.

## 9. Kết quả thực hiện việc P1 (06/12/2026)

Quyết định bổ sung của anh Đệ ngày 06/12/2026: **không cộng biên** áp suất; hệ số thử thủy lực **tạm 1,5**, chờ QCVN; Excel sửa bằng **danh sách ô** (file `DanhSach_SuaExcel_L02_L04_20261206.md`). Hub Shell 1.6.0, cache `IrsWorkflows-v7`.

| Điểm | Đã làm | Kiểm tra |
|---|---|---|
| #14, #18, #31 Áp suất thiết kế, đơn vị | Trạm 2: Pdes (MPa dư) = max(Psat(max(T đứng máy; T vận hành)) − 0,101325; 1,3/1,8/1,2). Trạm 3 mặc định 13 bar dư. Bundle ghi `barg` | Tc 35 °C → 1,80 MPa; Tc 50 °C → 1,94 MPa; Te −40 °C → 1,30 MPa; trung áp → 1,20 MPa |
| #15, #16 Ứng suất cho phép | σ = min(σb/4; σch/1,5) cả Trạm 2 và Trạm 3 | A516: 121,25 MPa = L04 |
| #17 Hệ số hàn, ứng suất dọc | Trạm 3: φ dọc 0,80 / vòng 0,70 / nắp 1,00; kiểm cả chu vi và dọc. Trạm 2: φ 0,8 | D1200, 13 barg: chu vi 10,10 mm, dọc 6,61 mm, chọn 12 mm — khớp L04 |
| #19 C | 2 mm cả Trạm 2, Trạm 3 | Kiểm mã |
| #20 Thử thủy lực | Giữ 1,5 ở web, ghi "tạm, chờ QCVN"; L04 cần sửa 1,3 → 1,5 (danh sách ô) | — |
| #24 Khối lượng | Trạm 3 thêm ô khối lượng phụ kiện; xuất Trạm 4 = vỏ + phụ kiện; WARN nếu chưa nhập | Kiểm mã |
| #5 Công nén | Trạm 1: công trục quy đổi theo w đẳng entropy k = 1,30 (L02) | w(−10/35 °C) = 224,1 kJ/kg; w(−40/35) / w(−35/35) = 1,116 |
| #6 Qk | Qk dùng công suất trục như L02 | Kiểm mã |

Kiểm thử: 22/22 test e2e đạt (Chromium, mobile-chrome), không lỗi console.

**Giả định và giới hạn:**
- Trung áp (TG, ECO) lấy nhiệt độ đứng máy 32 °C như hạ áp — giả định của tôi vì quyết định chỉ nêu hạ áp và cao áp; với sàn 12 barg kết quả không đổi (Psat 32 °C = 11,4 barg).
- Phía cao áp lấy max(45 °C; Tc): khi Tc > 47,4 °C, Psat vượt 18 barg và áp suất thiết kế tăng theo.
- Hệ số thử 1,5 là tạm. Theo tôi biết, QCVN 01:2008/BLĐTBXH đã được thay bằng QCVN 01:2016/BLĐTBXH — chưa kiểm được văn bản, cần anh xác nhận.
- Công suất trục fallback `motorPwr × 0,87` khi catalog thiếu `shaftPwr` là hệ số có sẵn trong mã, chưa có căn cứ; nên bổ sung `shaftPwr` cho mọi model trong catalog.
- Bộ phao, mức lỏng (#10–#13), Trạm 4 (#26–#29), đổi tên trường (#30, #32, #33) thuộc P2 — kết quả ở Mục 10; test so số ở Mục 11.

## 10. Kết quả thực hiện việc P2 (06/12/2026)

Hub Shell 1.7.0, cache `IrsWorkflows-v8`. Kiểm thử: 22/22 test e2e đạt (Chromium, mobile-chrome), không lỗi console.

| Điểm | Đã làm | Kiểm tra |
|---|---|---|
| #10 Đệm phao | 50 mm (L03) | Hiển thị "HHL + đệm phao 50 mm" |
| #11 H_LL bình đứng | Di_trong/4 + 150 mm; bình nằm 100 mm | Bình LPR đứng: H_LL = 326 mm |
| #12 Mức phao phương pháp 1 | HL, HHL theo thể tích; factor = min(0,75 + 0,03n; 0,90); MaxSC = H − 610 mm | Factor 0,90 khi n ≥ 5 |
| #13 Tỷ lệ lỏng bình cao áp | 21 % | HPR mẫu: HL = 162 mm |
| #26 Đơn giá PM01 | Nhập file PM01 .xlsx, tra theo Mã VT, cảnh báo chênh ≥ 10 % / mã ngừng dùng | BIN-TC-0265 → 251.000.000 VNĐ chưa VAT |
| #27 Nhân công, vận chuyển | 1,5 % và 1,2 % trên giá TB/VT (như PM01 cột M, N) | Giá TB/VT 271.000.000 → nhân công 4.065.000, vận chuyển 3.252.000 VNĐ chưa VAT |
| #28 VAT | Theo từng dòng; dòng trống dùng VAT mặc định; dự phòng chịu VAT bình quân gia quyền | Kiểm mã |
| #30 Tên trường | Bundle thêm `Do_mm` (giữ `Di`); Trạm 3 đọc `Do_mm ?? Di`, nhãn "D ngoài (mm)" | Xuất mẫu: LPR 720 mm, HPR 600 mm |
| #32 Ký hiệu bình | Bundle thêm `boq01Code` HR/LR/IT/ECO/TS | Xuất mẫu: LR, HR |
| Lỗi phát sinh | Biểu đồ CAPEX/OPEX Trạm 4 vẽ NaN (40 lỗi console) — đã chặn | 0 lỗi console |

**Chưa làm:**
- #29 Dự phòng: giữ 5 % trên tổng, chưa áp BM06/HSCG01 (mức ưu tiên thấp, cần anh chốt cách tính).
- #33 Catalog máy nén dùng chung: chưa làm. Đề xuất: tách catalog MYCOM ra một file JSON dùng chung cho Trạm 1, đối chiếu với L02 `DM_ThietBi`, bổ sung `shaftPwr` cho mọi model để bỏ hệ số fallback 0,87 chưa có căn cứ.

**Giả định và giới hạn:**
- Thể tích lỏng hồi khi dừng (ΣVi_hồi) lấy bằng tổng thể tích lỏng dàn bay hơi — giả định của tôi theo cách L03 dùng; nếu L03 có hệ số riêng cho đường ống thì cần đối chiếu lại.
- Nhân công, vận chuyển dạng % chỉ tự cộng khi BOQ chưa có dòng nhân công / vận chuyển nhập tay, để tránh tính hai lần.
- VAT mặc định 8 % là mức giảm tạm thời; kiểm tra văn bản hiện hành trước khi dùng cho báo giá năm 2027.
- Mã BOQ01 Bảng 5 chỉ ánh xạ 5 loại bình đang có ở Trạm 2; loại khác trả `null`.

## 11. Test so số web ↔ Excel bằng dữ liệu demo (06/12/2026)

**Kết luận:** sau khi sửa 6 lỗi do test phát hiện, cả 3 trạm khớp Excel trên 13 bộ dữ liệu demo. Test chạy tự động trong CI (`tests/e2e/regression.spec.js`, 9 test). Hub Shell 1.8.0, cache `IrsWorkflows-v9`. Toàn bộ 31/31 test e2e đạt (Chromium, mobile-chrome).

Cách làm: nhập dữ liệu demo vào bản sao Excel (bản Drive 06/12/2026), tính lại công thức bằng LibreOffice, lấy kết quả làm đáp án. Sau đó cho web chạy cùng đầu vào và so sánh. Script sinh lại đáp án ở `tools/regression/`. Dữ liệu demo do tôi lập, không phải dự án thật.

### 11.1. Dữ liệu demo và kết quả

| Cặp so | Dữ liệu demo | Đại lượng so | Dung sai (căn cứ) | Kết quả |
|---|---|---|---|---|
| Trạm 3 ↔ L04 | 5 bình A516: LR D1.200×3.400 (Te −40 °C), HR D800×3.000, IT đứng D900×2.400, LR D1.600×5.000 (Te −45 °C), HR D600×2.000 P riêng 20 barg | Bề dày yêu cầu chu vi/dọc/nắp, phôi T và Tn, P thử, khối lượng vỏ, MDMT | 0,01 mm; phôi đúng bằng; khối lượng 2 % | Đạt. Khối lượng lệch ≤ 0,4 % |
| Trạm 1 ↔ L02 | 5 máy nén 1 cấp (N160VLD-L, N200VSD-L, N200VLD-L, N250VSD-L, N200VMD-L), Te −8…0 °C, Tc 35 và 40 °C | h″, h′, Psat; Qo; công suất trục; Qk; tỷ số Qo(40)/Qo(35) | Tính chất 0,01 %; Qo 5 %, P trục 10 % (ngưỡng của chính L02: D8, Tham_LechPe); xu hướng 0,5 % | Đạt. Qo lệch 0,4–4,1 %, P trục 0,1–2,4 % |
| Trạm 2 ↔ L03 | 3 trạm hệ bơm: Te −32 °C bình đứng (60 kW, coil 120 L), Te −40 °C bình nằm (150 kW, 600 L), Te −10 °C bình đứng (300 kW, 900 L) | V khởi động, V hồi dâng, LL/HL/HHL/MaxSC, kết luận L03 | 1 mm; 0,1 L | Đạt. L03 kết luận ĐẠT cả 3 bình |

Catalog máy nén Trạm 1 cũng được kiểm theo cách L02 tự kiểm số liệu hãng: Qo catalog lệch sơ tính L02 0,4–4,3 % và P trục lệch 0,1–2,3 %, đều trong ngưỡng 5 % / 10 % (một phần việc #33).

### 11.2. Lỗi phát hiện và đã sửa

| # | Trạm | Lỗi | Ảnh hưởng trước khi sửa | Sửa theo |
|---|---|---|---|---|
| 1 | 1 | Hiệu chỉnh catalog máy 1 cấp tính q0 thiết kế bằng Tc thực, nên f_qo luôn = 1 | Qo không giảm khi Tc tăng. Ở Tc 40 °C dư khoảng 2,3 %, Tc càng cao càng dư | L02 Calc_MayNen Bảng 6 |
| 2 | 2 | Chọn bình LPR theo "thời gian lưu" 5 + 3 nhân lưu lượng lỏng/giây: HL chỉ cao hơn LL ~1 mm; tiêu chí L03 chỉ dùng để đối chứng | 3/3 bình demo L03 kết luận KHÔNG ĐẠT: HHL + đệm vượt MaxSC 73 mm (A) và 239 mm (B); bình C có HHL vượt cả chiều cao bình | L03 Calc_MucPhao |
| 3 | 2 | V khởi động cộng ống cấp lỏng cao áp bù thay vì ống bơm cấp dịch hạ áp | HL thấp hơn L03 | L03 dòng 31, 34 |
| 4 | 2 | V hồi dâng bỏ qua lỏng trong ống hồi (Zivi × 1,2) | HHL thấp hơn L03 | L03 dòng 30, 32, 35 |
| 5 | 2 | Thể tích 2 nắp elip 2:1 bị nhân đôi ((4/3)πR³ thay vì (2/3)πR³) trong V(h) bình nằm và V hình học mọi bình | Mức lỏng bình nằm thấp 15–30 mm, V bình dư | Hình học elipxoit; L03 dòng 18 |
| 6 | 3 | Nắp elip: K theo kích thước ngoài (= 1,00); phôi nắp chọn riêng | Bề dày nắp yêu cầu thấp hơn L04 4–8 %, phôi nắp mỏng hơn 2–6 mm | L04 dòng 18–25: K TCVN 8366 Bảng 3.12.5.1 theo Dt/(2Hn) làm tròn lên; Tn = T + 2 |

Thêm 2 điểm sửa kèm: Trạm 2 tính chiều cao trong bình đứng bằng L_thân + Di/2 như L03 (trước tính L_thân + D). Trạm 2 cũng bỏ tiêu chí khoảng hơi tối thiểu 400/900 mm, thay bằng khoảng tách ASHRAE 610 mm của L03.

### 11.3. Thay đổi kết quả cần biết

| Trường hợp | Trước | Sau |
|---|---|---|
| Trạm 2, trạm mặc định (Te −32 °C, 60 kW, coil 120 L, bình đứng) | LPR D720 × 1.760 mm; HPR D600 × 1.930; gas 320 kg | LPR D680 × 1.700 (đạt L03); HPR D620 × 1.990; gas 296 kg |
| Trạm 2, demo bình nằm Te −40 °C | D980 × 3.090 (L03: KHÔNG ĐẠT) | D1.140 × 3.570 (L03: ĐẠT) |
| Trạm 2, demo Te −10 °C, coil 900 L | D920 × 2.220 (L03: KHÔNG ĐẠT) | D1.160 × 2.820 (L03: ĐẠT) |
| Trạm 3, bình D1.200, 13 barg | Nắp 10 mm, khối lượng vỏ 1.231 kg | Nắp 14 mm, 1.329 kg (L04: 1.327 kg) |

Dự án đã chạy trên web trước ngày 06/12/2026 cần chạy lại Trạm 2 và Trạm 3. Trên dữ liệu demo, đường kính LPR thay đổi từ −6 % đến +26 %; coil càng lớn thì bình tăng càng nhiều. Phôi nắp tăng 2–6 mm.

### 11.4. Giả định và việc còn lại

- **Giả định:** K_start = K_defrost = 1 (mặc định L03 khi chưa có logic PLC). Ống cấp dịch hạ áp của hệ bơm lấy theo ống bơm tuần hoàn của Trạm 2. Bình nằm giả định 1 luồng hồi.
- Test Trạm 2 khóa D, L hiện tại của Trạm 2 (đã được L03 kiểm ĐẠT). Đổi thuật toán chọn bình thì phải sinh lại đáp án và kiểm lại bằng L03.
- Chưa test: Trạm 2 cho bình tràn dịch, DX, bình trung gian/economizer, bình cao áp; máy nén 2 cấp và booster ở Trạm 1; Trạm 4. Các loại này có công thức riêng trong L03/L02, nên mở rộng ở bước sau.
- Ô "thời gian HL/HHL" ở Trạm 2 không còn tác dụng với bình LPR. Đề xuất ẩn ô này ở bản sau.
- Khối lượng thân L04 (mục A, danh sách ô Excel) vẫn chờ anh xác nhận. Test khối lượng dùng dung sai 2 % nên chưa phụ thuộc kết luận này.

## 12. Mở rộng test so số, catalog máy nén dùng chung, dọn ô nhập thừa (06/12/2026)

**Kết luận:** cả 3 việc A, B, C đã xong. Test mở rộng phát hiện thêm 2 lỗi ở Trạm 2 (bình tràn dịch và bình trung gian/Eco không theo L03) và 3 lỗi dữ liệu/hiển thị, đều đã sửa. Hub Shell 1.9.0, cache `IrsWorkflows-v10`. Toàn bộ 36/36 test e2e đạt.

### 12.1. A — Mở rộng test so số

| Cặp so | Dữ liệu demo | Kết quả |
|---|---|---|
| Trạm 1 ↔ L02, máy 2 cấp | N2016LSC-LBL (Te −40 °C), N2520LSC-LBL (Te −30 °C); Tc 35 °C | Công thức sơ tính web = L02 (lệch ≤ 5·10⁻⁵). Tại điểm catalog web trả đúng số liệu hãng. Xu hướng khi Te giảm 5 K: lệch Qo ≤ 0,1 %, P trục ≤ 0,05 % |
| Trạm 1 ↔ L02, máy booster | N160VLD-LB (Te −35 °C), N200VSD-MB (Te −40 °C); nhiệt độ đẩy 2 °C | Như trên |
| Trạm 2 ↔ L03, tràn dịch (TD) | Te −30 °C, 100 kW, coil 300 L, bình nằm | Trước sửa: L03 KHÔNG ĐẠT. Sau sửa: D1.120 × 3.510, HL 367, HHL 432, MaxSC 490 mm = L03; L03 ĐẠT |
| Trạm 2 ↔ L03, DX | Te −10 °C, 80 kW, coil 100 L, bình đứng D620 × 1.530 | L03 ĐẠT. LL 301 mm và MaxSC 912 mm khớp. HL web 589 mm, L03 619 mm (giả định mức cấp dịch 40 %) |
| Trạm 2 ↔ L03, trung gian booster (IE) | Te −40 °C, Ti −5 °C, 150 kW | Trước sửa: MaxSC web 969 mm, L03 524 mm. Sau sửa: HL 287, MaxSC 524 mm = L03; L03 ĐẠT |

Kết quả L02 đáng chú ý: với số liệu hãng tại điểm catalog, L02 tự báo "Kiểm tra lại" cho N2520LSC-LBL (Qo lệch 5,3 %, P trục lệch 15,1 %) và N160VLD-LB (Qo lệch 5,5 %). Web tái tạo đúng các độ lệch này.

### 12.2. B — Catalog máy nén dùng chung (#33)

- Catalog Trạm 1 xuất ra `data/catalog/compressors.json` (280 dòng). Trạm 1 vẫn chạy bằng bản nhúng để dùng offline; test bắt buộc hai bản giống hệt nhau. Quy trình sửa catalog ghi ở PROJECT_DATA_CONTRACT.md.
- Thể tích quét của toàn bộ model trục vít khớp L02 DM_ThietBi Bảng 5 theo khung máy (N160VLD ↔ MCN 160L, N2016LSC ↔ MCN 2016LSC…). Máy piston N62MII không có trong L02.
- Đối chiếu số liệu hãng với sơ tính L02 Bảng 6 (ngưỡng của L02: Qo 5 %, P trục 10 %):

| Kiểu máy | Số dòng | Qo lệch | P trục lệch | Dòng vượt ngưỡng |
|---|---|---|---|---|
| 1 cấp không eco | 54 | −0,6…+4,5 % | −3,9…+1,5 % | 0 |
| 1 cấp eco | 77 | −2,2…+3,5 % | −4,7…+7,1 % | 0 |
| 2 cấp | 46 | +2,2…+8,6 % | +1,5…+15,3 % | Qo 16, P trục 27 |
| Booster | 102 | −0,8…+8,3 % | −9,7…+4,9 % | Qo 13, P trục 0 |

Test khóa số dòng vượt ngưỡng hiện có (chỉ được giảm). Nguyên nhân chưa xác định: có thể do hệ số λ/η của L02 (Bang_HeSoMN) cho 2 cấp/booster, hoặc do điều kiện catalog (quá lạnh trung gian, eco) khác giả định Bảng 6. Đây là ý kiến, cần anh xem lại hệ số L02.

Lỗi dữ liệu đã sửa:
- Dòng catalog có `model:'('` (Te −8 °C, 1 cấp eco). Số liệu khớp xu hướng N160VLD-L từng bước 1 K (P trục 107,3 → 107,0 kW; Qo 463,6 → 445,0 kW khi Te −7 → −8 °C), nên sửa thành N160VLD-L, 1 cấp không eco. Đây là suy luận từ số liệu, chưa đối chiếu phần mềm hãng. Id cũ vẫn tìm được để dự án đã lưu không lỗi.
- Hệ số `motorPwr × 0,87` khi catalog thiếu công suất trục: không có căn cứ, thay bằng sơ tính L02 Bảng 6. Hiện chỉ máy piston N62MII thiếu số liệu (Qo hãng = 0); kiểm toán Trạm 1 vẫn cảnh báo dòng này.

### 12.3. C — Ô nhập không còn tác dụng

| Trạm | Ô / mã | Xử lý |
|---|---|---|
| 2 | `t_HL`, `t_HHL` (phút) | Bỏ. Di ban đầu ước theo thể tích L03 (V_LL + V khởi động + V hồi dâng) |
| 4 | Tên dự án, khách hàng trên PDF | Lỗi: PDF đọc id không tồn tại nên luôn in "—". Đã sửa; khách hàng được lưu cùng dự án |
| 1 | Hàm `addToDb` (form `sc_*`, `pc_*`) | Bỏ; form không còn, thêm thiết bị qua bảng quản trị |
| 3 | 16 ô `Nh3*` tab bình NH3 | Giữ: đọc qua bảng ánh xạ `NH3_FIELD_MAP`, có tác dụng |
| 1 | `importProjectData` | Giữ: chủ ý không nhận dữ liệu từ trạm khác |

### 12.4. Phát hiện cần anh quyết định (chưa sửa)

| # | Trạm | Nội dung | Đề xuất |
|---|---|---|---|
| 1 | 2 | Ống hồi hệ tràn dịch chọn theo vận tốc 0,4 m/s (cài đặt `vWetReturn`) áp cho lưu lượng hơi: 100 kW ở −30 °C ra DN350 (ước theo hơi 15 m/s chỉ cần cỡ DN80). Thể tích ống hồi vì vậy rất lớn (2,6 m³) | Lấy căn cứ ASHRAE Refrigeration Handbook (bảng chọn ống hút ướt NH3) rồi sửa giá trị mặc định |
| 2 | 2 | DX: HL theo L03 = mức cấp dịch thiết kế (32–45 %); Trạm 2 chưa có ô này nên vẫn dùng HL kiểu bơm và xuất cả HHL (L03 DX không có HHL) | Thêm ô "mức cấp dịch DX" (mặc định 40 %?) và mức phao DX theo L03 |
| 3 | 2 | Bình Eco có ống xoắn quá lạnh nhưng chưa có chiều cao bó ống Hc → tạm Hc = 0, HL thấp hơn thực tế | Thêm ô Hc cho bình Eco/trung gian kiểu có ống xoắn |
| 4 | 2 | Lượng gas bình trung gian/Eco vẫn tính theo tỷ lệ 45 % thể tích | Đổi sang thể tích tại HL theo L03, nếu L03 Calc_NapGas làm như vậy (cần đối chiếu) |
| 5 | L02 | 2 cấp/booster: 29/148 dòng catalog vượt ngưỡng tự kiểm của L02 (mục 12.2) | Xem lại λ/η Bang_HeSoMN cho 2 cấp/booster |
| 6 | L02 | DM_ThietBi Bảng 5: 60 model dòng /61 (B518:B577) chưa có thể tích quét | Bổ sung số liệu hãng |

### 12.5. Chưa test và lý do

- Bình cao áp (HR): L03 kiểm dung tích nhốt dịch theo lượng nạp toàn hệ (Calc_NapGas), cần dựng cả hệ thống demo trong L03. Để bước sau.
- Trạm 4: chưa có bản Excel tương ứng đã chốt để so (NASA-BOQ01–05 là biểu mẫu dự toán, không cùng phạm vi khái toán của Trạm 4).
- Thay đổi kết quả: bình tràn dịch, bình trung gian và bình Eco của dự án cũ sẽ khác khi chạy lại (bình trung gian demo dài thêm 0 mm vì đã đủ cao; bình nhỏ có thể dài thêm để HL + 50 ≤ H − 610).
