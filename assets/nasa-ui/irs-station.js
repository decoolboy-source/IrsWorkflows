/* irs-station.js — nạp ở đầu mỗi trạm IRS.
   Khi trạm chạy bên trong Hub (iframe), gắn class "in-hub" lên <html> để ẩn phần Hub đã làm chung
   (chọn ngôn ngữ, …). Mở trạm riêng lẻ thì giữ nguyên đầy đủ. */
(function () {
  var inHub = false;
  try { inHub = window.top !== window && /Hub_Shell\.html/i.test(window.top.location.pathname); } catch (e) { inHub = false; }
  if (inHub) document.documentElement.classList.add("in-hub");
})();
