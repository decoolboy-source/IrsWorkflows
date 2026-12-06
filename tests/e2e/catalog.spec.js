// Catalog máy nén dùng chung (#33): bản nhúng trong Trạm 1 ↔ data/catalog/compressors.json ↔ L02 DM_ThietBi Bảng 5.
// - Bản nhúng Trạm 1 là bản chạy (offline); JSON là bản trao đổi. Sửa catalog ở Trạm 1 rồi chạy
//   tools/catalog/export_catalog.js để cập nhật JSON — test này bắt buộc hai bản giống hệt nhau.
// - Thể tích quét phải khớp L02 Bảng 5 theo khung máy (N160VLD ↔ MCN 160L, N2016LSC ↔ MCN 2016LSC…).
// - Qo và công suất trục hãng được kiểm theo cách L02 tự kiểm (Calc_MayNen Bảng 6, ngưỡng δ_QoMN 5 %, Tham_LechPe 10 %).

const { test, expect } = require('@playwright/test');
const CAT = require('../../data/catalog/compressors.json');
const L02 = require('../fixtures/regression/l02_dm_maynen.json');

const SIZE = { S: 'S', M: 'M', L: 'L', LL: 'LL' };
// Ánh xạ model Trạm 1 → model L02 (cùng khung máy, cùng thể tích quét).
function l02Model(c) {
  let m = /^N(\d{4})([A-Z]+)-/.exec(c.model);
  if (c.type === '2-stage' && m) return `MCN ${m[1]}${m[2]}-L/51`;
  m = /^N(\d{3})V(S|M|L|LL)D-[LMH]B?$/.exec(c.model);
  if (!m) return null;
  const suf = c.type.includes('booster') ? 'B(E)' : c.type === '1-stage-eco' ? 'E' : '';
  return `MCN ${m[1]}${SIZE[m[2]]}${suf}-L/51`;
}
// Model không có trong L02 Bảng 5 (đã biết): máy piston.
const KHONG_CO_TRONG_L02 = ['N62MII'];
// Dòng catalog thiếu số liệu hãng (đã biết) — Trạm 1 sơ tính P trục theo L02 Bảng 6, cảnh báo ở kiểm toán.
const THIEU_SO_LIEU = ['p-bitzer-4fes'];
// Số dòng vượt ngưỡng L02 hiện có (06/12/2026) — chỉ được giảm, không được tăng.
const LECH_TOI_DA = { '2-stage': { Qo: 16, Psh: 27 }, 'booster-eco': { Qo: 13, Psh: 0 } };

test.describe('Catalog máy nén dùng chung (#33)', () => {
  test('Trạm 1 ↔ JSON ↔ L02 Bảng 5; số liệu hãng ↔ sơ tính L02', async ({ page }) => {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto('/RefrigDesignNH3.html');
    await page.waitForFunction(() => window.RefrigDesignNH3 && RefrigDesignNH3.calc && RefrigDesignNH3.calc.DB && RefrigDesignNH3.calc.l02CompEstimate);
    const r = await page.evaluate(() => {
      const C = RefrigDesignNH3.calc;
      const all = [...C.DB.screwComps, ...C.DB.pistonComps];
      return {
        screw: C.DB.screwComps, piston: C.DB.pistonComps,
        est: all.map((c) => ({ id: c.id, type: c.type, qNom: c.qNom, shaftPwr: c.shaftPwr, ...C.l02CompEstimate(c, c.tEDes, c.tCDes) })),
        alias: (C.findComp('c-mycom-(-m8') || {}).model,
        pistonPsh: C.shaftPwrCatalog(C.findComp('p-bitzer-4fes')),
      };
    });

    // 1. Trạm 1 và JSON giống hệt nhau.
    expect(r.screw).toEqual(CAT.screwComps);
    expect(r.piston).toEqual(CAT.pistonComps);

    // 2. Thể tích quét khớp L02 Bảng 5.
    const l02 = new Map(L02.models.map((m) => [m.model, m]));
    const khongCo = new Set();
    for (const c of [...CAT.screwComps, ...CAT.pistonComps]) {
      const key = l02Model(c);
      if (!key) { khongCo.add(c.model); continue; }
      expect(l02.has(key), `${c.model} → ${key} có trong L02`).toBe(true);
      expect(c.sweptVol, `${c.model} thể tích quét = L02 ${key}`).toBe(l02.get(key).Vsw_1);
    }
    expect([...khongCo].sort()).toEqual(KHONG_CO_TRONG_L02);

    // 3. Đủ số liệu hãng (trừ danh sách đã biết); dòng lỗi tên cũ vẫn tìm được qua id cũ.
    const thieu = r.est.filter((e) => !(e.qNom > 0) || !(e.shaftPwr > 0)).map((e) => e.id);
    expect(thieu).toEqual(THIEU_SO_LIEU);
    expect(r.alias).toBe('N160VLD-L');
    expect(r.pistonPsh).toBeGreaterThan(0);

    // 4. Số liệu hãng ↔ sơ tính L02 Bảng 6.
    const lech = {};
    for (const e of r.est) {
      if (!(e.qNom > 0) || !(e.shaftPwr > 0)) continue;
      const dQ = Math.abs(e.Qo / e.qNom - 1), dP = Math.abs(e.Psh / e.shaftPwr - 1);
      const l = (lech[e.type] = lech[e.type] || { Qo: 0, Psh: 0 });
      if (dQ > 0.05) l.Qo++;
      if (dP > 0.10) l.Psh++;
    }
    for (const t of ['1-stage-no-eco', '1-stage-eco']) expect(lech[t], t).toEqual({ Qo: 0, Psh: 0 });
    for (const t in LECH_TOI_DA) {
      expect(lech[t].Qo, `${t} số dòng lệch Qo > 5 %`).toBeLessThanOrEqual(LECH_TOI_DA[t].Qo);
      expect(lech[t].Psh, `${t} số dòng lệch P trục > 10 %`).toBeLessThanOrEqual(LECH_TOI_DA[t].Psh);
    }
    expect(errs).toEqual([]);
  });
});
