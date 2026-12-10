/* irs-station.js — nạp ở đầu mỗi trạm IRS.
   Khi trạm chạy bên trong Hub (iframe), gắn class "in-hub" lên <html> để ẩn phần Hub đã làm chung
   (chọn ngôn ngữ, …). Mở trạm riêng lẻ thì giữ nguyên đầy đủ. */
(function () {
  var inHub = false;
  try { inHub = window.top !== window && /Hub_Shell\.html/i.test(window.top.location.pathname); } catch (e) { inHub = false; }
  if (inHub) document.documentElement.classList.add("in-hub");
})();

/* Ghi chú dài ở cột trái (giải thích công thức, nguồn số liệu, …) thu vào nút ⓘ cạnh nhãn:
   bấm mới hiện, đỡ rối mắt. Giữ nguyên phần tử gốc (id t_*) nên đổi ngôn ngữ vẫn cập nhật chữ. */
(function () {
  var MIN_LEN = 45;
  function isNote(el) {
    if (el.closest(".irs-note-skip")) return false;
    var st = el.getAttribute("style") || "";
    var byId = /^t_\w*Note$/.test(el.id || "");
    var byStyle = /color:\s*var\(--t3\)/.test(st) && /font-size:\s*1[0-3]px/.test(st);
    if (!byId && !byStyle) return false;
    if (el.querySelector("input,select,button,textarea")) return false;
    return (el.textContent || "").trim().length >= MIN_LEN;
  }
  function collapse() {
    var side = document.querySelector(".sidebar, .rd-sidebar");
    if (!side) return;
    var vi = (document.documentElement.lang || "vi").indexOf("en") !== 0;
    side.querySelectorAll("div,p").forEach(function (el) {
      if (el.dataset.irsNote || !isNote(el)) return;
      el.dataset.irsNote = "1";
      el.classList.add("irs-note");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "irs-note-btn";
      btn.textContent = "ⓘ";
      btn.title = vi ? "Xem ghi chú" : "Show note";
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var open = el.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      // Nút nổi bên phải dòng nhãn gần nhất phía trên (không chèn vào trong nhãn vì đổi
      // ngôn ngữ ghi đè textContent của nhãn); không có nhãn thì đặt ngay trước ghi chú.
      var SEL = ".flabel,label,.sec-title";
      var prev = el.previousElementSibling, lab = null;
      for (var i = 0; prev && i < 4 && !lab; i++, prev = prev.previousElementSibling) {
        if (prev.matches(SEL)) lab = prev;
        else { var all = prev.querySelectorAll(SEL); if (all.length) lab = all[0]; }
      }
      if (lab) { btn.classList.add("irs-note-btn--float"); lab.parentNode.insertBefore(btn, lab); }
      else el.parentNode.insertBefore(btn, el);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", collapse);
  else collapse();
})();
