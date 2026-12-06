# Danh sách ô cần sửa trong Excel NASA-CALC-L02 / L04 (đồng bộ với web, việc P1)

Ngày lập: 06/12/2026. Căn cứ: quyết định anh Đệ ngày 06/12/2026 (Mục 6 báo cáo `DoiChieu_CongCuTinhToan_Web_vs_QTDN_20261206.md`).
Bản Excel đối chiếu: file tải từ Drive ngày 06/12/2026.

## Kết luận

- **L04: 1 ô phải sửa giá trị** (hệ số thử thủy lực 1,3 → 1,5) và 4 ô sửa ghi chú.
- **L04: 1 công thức cần anh xác nhận**: khối lượng thân có thể tính dư 120 mm chiều dài (khoảng 2 % khối lượng vỏ).
- **L02: không phải sửa số.** Công nén k = 1,30, η và λ theo kiểu máy, Qk theo công suất trục đã đúng; web đã sửa theo L02. Bản L02 hiện tại không còn ô áp suất thiết kế 13/18/12 barg (đã kiểm toàn bộ sheet), nên ghi chú ở L04 E32 "cùng NASA-CALC-L02" cần sửa.

## Bảng ô cần sửa

| # | File | Sheet | Ô | Hiện tại | Sửa thành | Căn cứ |
|---|---|---|---|---|---|---|
| 1 | L04 | Nhap_DuAn | C25 | 1,3 | **1,5** | Quyết định 06/12/2026: tạm dùng 1,5, chờ tra nguyên văn QCVN 01 hiện hành của BLĐTBXH (bản 2008 hoặc bản thay thế). Web Trạm 3 đang dùng 1,5 |
| 2 | L04 | Nhap_DuAn | E25 | "ASME VIII-1 UG-99 (1,3 × P thiết kế)" | "Tạm 1,5 × P (anh Đệ chốt 06/12/2026), chờ tra nguyên văn QCVN 01 hiện hành của BLĐTBXH (bản 2008 hoặc bản thay thế)" | Như trên |
| 3 | L04 | Nhap_DuAn | E32 | "Giá trị mặc định NASA (cùng NASA-CALC-L02 Nhap_DuAn Bảng 2); xác nhận theo dự án" | "Sàn hạ áp. P thiết kế = max(Psat(32 °C) − 1,013 bar = 11,4 barg; 13 barg), không cộng biên (anh Đệ chốt 06/12/2026)" | Quyết định 4, chi tiết bổ sung 06/12/2026 |
| 4 | L04 | Nhap_DuAn | E33 | "Giá trị mặc định NASA (cùng NASA-CALC-L02)" | "Sàn cao áp. P thiết kế = max(Psat(max(45 °C; Tc)) gauge = 16,8 barg ở 45 °C; 18 barg). Tc > 47,4 °C thì Psat vượt 18 barg và P thiết kế tăng theo" | Như trên |
| 5 | L04 | Nhap_DuAn | E34 | "Bình trung gian / economizer — mặc định NASA (cùng NASA-CALC-L02)" | "Sàn trung áp (TG, ECO). P thiết kế = max(Psat(32 °C) gauge = 11,4 barg; 12 barg)" | Như trên |

Ghi chú: Psat lấy từ bảng CoolProp 8.0 (L02 DM_NH3 / L03 DM_TraCuu Bảng 5): 32 °C → 1,2375 MPa abs; 45 °C → 1,7816 MPa abs. Với nhiệt độ đứng máy đã chốt, giá trị sàn 13/18/12 barg vẫn quyết định, nên **ô C32:C34 giữ nguyên**.

## Công thức cần anh xác nhận (chưa sửa)

| # | File | Sheet | Ô | Vấn đề | Đề xuất |
|---|---|---|---|---|---|
| A | L04 | Calc_TinhBen | D32:… (khối lượng thân) | Thể tích thân (D29) dùng chiều dài L − D/2 − 60 (trừ 2 gờ thẳng 30 mm vì gờ đã tính trong thể tích nắp D28). Khối lượng thân (D32) lại dùng L − D/2 **+ 60**. Nếu L là chiều dài tổng thì thân + 2 gờ chỉ dài L − D/2, tức D32 tính dư 120 mm. Ví dụ D 1.200 mm, T 12 mm: dư khoảng 21 kg (≈ 2 % vỏ) | Đổi `(D10-D9/2+60)` thành `(D10-D9/2)` cho mọi cột, nếu anh xác nhận L trong Calc_DauVao là chiều dài tổng gồm nắp. Web Trạm 3 hiện tính theo L − 2·h nắp (không cộng 120 mm) |

## Điểm web đã sửa theo Excel (để đối chiếu khi sửa Excel)

| Nội dung | Web sau sửa | Excel |
|---|---|---|
| [σ] | min(σb/4; σch/1,5) — thêm σch/1,5 chỉ làm σ nhỏ hơn | σb/4 (L04 C24) |
| φ mối dọc / vòng / nắp | 0,80 / 0,70 / 1,00 mặc định | L04 C20:C22 |
| Bề dày yêu cầu để chọn phôi | P·D_ngoài/(2[σ]φ − P) + C và P·D_ngoài/(4[σ]φ − P) + C | L04 Calc_TinhBen dòng 15–16 |
| Dãy phôi | 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 30 mm (Trạm 2) | L04 DS_BeDayPhoi |
| C | 2 mm (Trạm 2, Trạm 3) | L04 C23 |
| Công suất trục máy nén ở điều kiện thực | catalog × f_ρ × w_thực/w_catalog, w theo k = 1,30 | L02 Calc_MayNen dòng 169 |
| Qk | Qo + P_trục − Q_dầu trục vít | L02 dùng công suất trục |

Ví dụ kiểm: bình D ngoài 1.200 mm, A516 Gr.70, 13 barg — web Trạm 2 và Trạm 3 cùng ra bề dày yêu cầu 10,10 mm, chọn 12 mm, khớp L04.
