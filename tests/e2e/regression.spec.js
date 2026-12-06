// Test so số web ↔ Excel QTDN (NASA-CALC-L02/L03/L04) bằng dữ liệu demo.
// Đáp án ở tests/fixtures/regression/*.json được sinh bằng tools/regression/*.py:
// nhập dữ liệu demo vào bản sao Excel, tính lại bằng LibreOffice, đọc kết quả.
// Khi sửa công thức web hoặc Excel: chạy lại script sinh đáp án, xem chênh lệch, rồi mới cập nhật fixture.
// Dung sai: lấy theo ngưỡng của chính file Excel khi Excel có ngưỡng (L02 δ_QoMN 5 %, Tham_LechPe 10 %);
// còn lại chỉ cho phép sai số làm tròn.

const { test, expect } = require('@playwright/test');
const L04 = require('../fixtures/regression/l04_tram3.json');
const L02 = require('../fixtures/regression/l02_tram1.json');
const L03 = require('../fixtures/regression/l03_tram2.json');
const L02B = require('../fixtures/regression/l02_tram1_2cap_booster.json');

const relErr = (a, e) => Math.abs(a - e) / Math.abs(e);

function watchErrors(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => {
    // 404 tài nguyên phụ (favicon…) của server tĩnh không liên quan tính toán.
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text());
  });
  return errs;
}

test.describe('So số Trạm 3 ↔ NASA-CALC-L04 (bề dày, nắp, khối lượng, thử thủy lực)', () => {
  for (const c of L04.cases) {
    test(c.input.name, async ({ page }) => {
      const errs = watchErrors(page);
      await page.goto('/Pressure_Vessel_Calculator.html');
      await page.waitForFunction(() => window.AppPV && window.AppPV.state && window.AppPV.state.db && document.getElementById('MaterialSel').options.length > 0);
      const r = await page.evaluate((i) => {
        const set = (id, v) => { document.getElementById(id).value = v; };
        set('OrientSel', i.orientation === 'Đứng' ? '1' : '2');
        set('MaterialSel', 'A516'); set('Inp1', i.Do_mm); set('Inp2', i.L_total_mm); set('Inp3', i.Do_mm / 4);
        set('InpDesignTemp', '20'); set('InpMinMetalTemp', i.Tmin_C);
        const P = i.P_barg_override ?? ({ 'Hạ áp': 13, 'Cao áp': 18, 'Trung áp': 12 })[i.side];
        set('InpPressure', P);
        AppPV.calc.runFullCalculation();
        const num = (id) => parseFloat(document.getElementById(id).textContent);
        return {
          unit: AppPV.state.units.pressure, f: num('result_f_MPa'), hoop: num('result_t_hoop'), long: num('result_t_long'),
          head: num('resultHeadThickness_min'), T: +document.getElementById('marketShellSel').value,
          Tn: +document.getElementById('marketHeadSel').value, Pt: num('result_Ptest'), m: AppPV.state.lastCalc.weightShellKg,
          mdmt: document.getElementById('mdmt_result').textContent,
        };
      }, c.input);
      const e = c.expected;
      expect(r.unit).toBe('bar');
      expect(r.f).toBeCloseTo(e.sigma, 2);
      expect(r.hoop).toBeCloseTo(e.t_req_hoop_Do, 2);
      expect(r.long).toBeCloseTo(e.t_req_long_Do, 2);
      expect(r.head).toBeCloseTo(e.t_head, 2);
      expect(r.T).toBe(e.T);
      expect(r.Tn).toBe(e.Tn);
      expect(r.Pt).toBeCloseTo(e.P_thu, 2);
      // Khối lượng vỏ: Trạm 3 tính nắp theo hệ số diện tích, L04 theo hiệu thể tích elipxoit; chấp nhận 2 %.
      expect(relErr(r.m, e.m_vo)).toBeLessThan(0.02);
      expect(r.mdmt).toContain(e.vatlieu === 'Đạt' ? 'Đạt' : 'KHÔNG');
      expect(errs).toEqual([]);
    });
  }
});

test.describe('So số Trạm 1 ↔ NASA-CALC-L02 (tính chất NH3, Qo, công suất trục, Qk)', () => {
  test('5 máy nén demo ở Tc 35 °C và 40 °C', async ({ page }) => {
    const errs = watchErrors(page);
    await page.goto('/RefrigDesignNH3.html');
    await page.waitForFunction(() => window.RefrigDesignNH3 && window.RefrigDesignNH3.calc && window.RefrigDesignNH3.calc.runCalc);
    const res = {};
    for (const Tc of ['35', '40']) {
      res[Tc] = await page.evaluate(([cases, Tc]) => cases.map((c) => {
        const C = RefrigDesignNH3.calc;
        document.getElementById('slTc').value = Tc;
        C.stations = [{ id: 'st-reg', name: 'REG', code: 'REG', filterGroup: 'cold_storage_ice', enabled: true, Te: c.st1.tEDes,
          cycle: c.st1.type, comps: [{ compId: c.st1.id, qty: 1, note: '' }], loads: [] }];
        C.runCalc();
        const s = C.calcState.cSt[0], R = C.R717;
        return { Qact: s.Qact, Psh: s.Pshaft_comp, QRtot: C.calcState.totalQR, hV: R.getHv(c.Te), hL: R.getHl(+Tc), p: R.getPsat(c.Te) * 10 };
      }), [L02.Tc[Tc], Tc]);
    }
    for (const Tc of ['35', '40']) {
      L02.Tc[Tc].forEach((c, k) => {
        const r = res[Tc][k];
        const tag = `${c.st1.model} Tc ${Tc}`;
        expect(relErr(r.hV, c.hV_Te), tag + ' h"(Te)').toBeLessThan(1e-4);
        expect(relErr(r.hL, c.hL_Tc), tag + " h'(Tc)").toBeLessThan(1e-4);
        expect(relErr(r.p, c.p_Te_bar), tag + ' Psat(Te)').toBeLessThan(1e-4);
        expect(relErr(r.Qact, c.Qo_calc), tag + ' Qo').toBeLessThan(L02._nguong.dQo);
        expect(relErr(r.Psh, c.Pe_calc), tag + ' P trục').toBeLessThan(L02._nguong.dPe);
        // Qk dàn ngưng = Qo + P trục (L02 Calc_MayNen cột W, máy không chạy booster)
        expect(relErr(r.QRtot, r.Qact + r.Psh), tag + ' Qk').toBeLessThan(1e-6);
      });
    }
    // Xu hướng theo Tc phải giống L02: tỷ số Qo(40)/Qo(35) lệch không quá 0,5 %.
    L02.Tc['35'].forEach((c, k) => {
      const web = res['40'][k].Qact / res['35'][k].Qact;
      const xl = L02.Tc['40'][k].Qo_calc / c.Qo_calc;
      expect(Math.abs(web - xl), `${c.st1.model} Qo(40)/Qo(35)`).toBeLessThan(0.005);
    });
    expect(errs).toEqual([]);
  });
});

test.describe('So số Trạm 1 ↔ NASA-CALC-L02 (máy 2 cấp và booster)', () => {
  test('2 máy 2 cấp + 2 máy booster: tại điểm catalog và Te − 5 K', async ({ page }) => {
    const errs = watchErrors(page);
    await page.goto('/RefrigDesignNH3.html');
    await page.waitForFunction(() => window.RefrigDesignNH3 && window.RefrigDesignNH3.calc && window.RefrigDesignNH3.calc.l02CompEstimate);
    const run = (cases) => page.evaluate((cases) => cases.map((c) => {
      const C = RefrigDesignNH3.calc;
      document.getElementById('slTc').value = '35';
      C.stations = [{ id: 'st-reg', name: 'REG', code: 'REG', filterGroup: 'cold_storage_ice', enabled: true, Te: c.Te,
        cycle: c.st1.type, tiLocal: c.Tdis, comps: [{ compId: c.st1.id, qty: 1, note: '' }], loads: [] }];
      C.runCalc();
      const s = C.calcState.cSt[0];
      return { Qact: s.Qact, Psh: s.Pshaft_comp, est: C.l02CompEstimate(c.st1, c.Te, c.Tdis) };
    }), cases);
    const a = await run(L02B.catalog), b = await run(L02B.Te_tru_5K);
    L02B.catalog.forEach((c, k) => {
      const tag = `${c.st1.model} (${c.kieu}, Te ${c.Te})`;
      // Công thức sơ tính Bảng 6 trong web (λ/η theo Bang_HeSoMN, h′ tại nhiệt độ đẩy, k = 1,30) = L02.
      for (const [r, x] of [[a[k], c], [b[k], L02B.Te_tru_5K[k]]]) {
        expect(relErr(r.est.Qo, x.Qo_calc), tag + ' Qo sơ tính').toBeLessThan(1e-3);
        expect(relErr(r.est.Psh, x.Pe_calc), tag + ' P trục sơ tính').toBeLessThan(1e-3);
      }
      // Tại điểm catalog Trạm 1 trả đúng số liệu hãng; độ lệch so sơ tính L02 = đúng độ lệch L02 tự báo.
      expect(relErr(a[k].Qact, c.st1.qNom), tag + ' Qo = catalog').toBeLessThan(1e-6);
      expect(relErr(a[k].Psh, c.st1.shaftPwr), tag + ' P trục = catalog').toBeLessThan(1e-6);
      expect(Math.abs((c.Qo_calc - a[k].Qact) / a[k].Qact - c.dQo), tag + ' δQo như L02').toBeLessThan(1e-3);
      expect(Math.abs((c.Pe_calc - a[k].Psh) / a[k].Psh - c.dPe), tag + ' δPe như L02').toBeLessThan(1e-3);
      // Ngoài điểm catalog: hiệu chỉnh của web theo Te phải cùng xu hướng sơ tính L02 (lệch tỷ số ≤ 0,5 %).
      const x = L02B.Te_tru_5K[k];
      expect(Math.abs(b[k].Qact / a[k].Qact - x.Qo_calc / c.Qo_calc), tag + ' xu hướng Qo').toBeLessThan(L02B._nguong.xu_huong);
      expect(Math.abs(b[k].Psh / a[k].Psh - x.Pe_calc / c.Pe_calc), tag + ' xu hướng P trục').toBeLessThan(L02B._nguong.xu_huong);
    });
    expect(errs).toEqual([]);
  });
});

test.describe('So số Trạm 2 ↔ NASA-CALC-L03 (bình LPR hệ bơm, mức phao)', () => {
  for (const c of L03.cases) {
    test(c.input.name, async ({ page }) => {
      const errs = watchErrors(page);
      await page.goto('/NH3_Vessel_Calculator.html');
      await page.waitForFunction(() => window.AppNH3Vessel && window.AppNH3Vessel.calc);
      await page.click('#t_btnAddStation');
      const r = await page.evaluate((c) => {
        const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change')); };
        set('man_te_0', c.Te); set('man_q_0', c.Q); set('man_vevap_0', c.Vevap);
        AppNH3Vessel.calc.run();
        const sid = 'st-man-0';
        set('imp_orient_' + sid, c.orient); set('imp_feed_' + sid, 'pump'); set('imp_feedRate_' + sid, c.n);
        set('imp_Lsuc_' + sid, c.Lsuc); set('imp_Lliq_' + sid, c.Lliq); set('imp_Lpump_' + sid, c.Lpump);
        AppNH3Vessel.calc.run();
        const v = AppNH3Vessel.exportFullBackup().state.vessels.find((x) => x.id.startsWith('lpr'));
        return { Do: v.Di, L: v.L_total_mm, levels: v.levels, srfc: v.srfcCheck };
      }, c.input);
      const e = c.expected;
      // Kích thước bình: khóa theo kết quả đã được L03 kiểm ĐẠT (đổi thì phải kiểm lại bằng L03).
      expect(r.Do).toBe(c.vessel_l03_input.Do_mm);
      expect(r.L).toBe(c.vessel_l03_input.L_total_mm);
      expect(e.ket_luan).toBe('ĐẠT');
      expect(r.srfc.hv_ok).toBe(true);
      expect(r.srfc.factor).toBeCloseTo(e.factor, 6);
      expect(r.srfc.fracReturn).toBeCloseTo(e.fracReturn, 3);
      expect(r.srfc.V_lg_L).toBeCloseTo(e.V_start_L, 1);
      expect(r.srfc.V_d_L).toBeCloseTo(e.V_surge_L, 1);
      // Mức phao xuất đi (mm từ đáy trong): sai số làm tròn ≤ 1 mm.
      expect(Math.abs(r.levels.LL.h_mm - e.h_LL)).toBeLessThanOrEqual(1);
      expect(Math.abs(r.levels.HL.h_mm - e.h_HL)).toBeLessThanOrEqual(1);
      expect(Math.abs(r.levels.HHL.h_mm - e.h_HHL)).toBeLessThanOrEqual(1);
      expect(Math.abs(r.levels.MaxSC.h_mm - e.h_MaxSC)).toBeLessThanOrEqual(1);
      expect(Math.abs(r.levels.HHL.V_L - e.V_HHL)).toBeLessThanOrEqual(1);
      expect(errs).toEqual([]);
    });
  }
});

const L03T = require('../fixtures/regression/l03_tram2_types.json');

test.describe('So số Trạm 2 ↔ NASA-CALC-L03 (bình tràn dịch TD, DX, trung gian IE)', () => {
  for (const c of L03T.cases) {
    test(c.input.name, async ({ page }) => {
      const errs = watchErrors(page);
      await page.goto('/NH3_Vessel_Calculator.html');
      await page.waitForFunction(() => window.AppNH3Vessel && window.AppNH3Vessel.calc);
      await page.click('#t_btnAddStation');
      const r = await page.evaluate((c) => {
        const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change')); };
        set('man_te_0', c.Te); set('man_q_0', c.Q); set('man_vevap_0', c.Vevap); set('man_cycle_0', c.cycle); set('man_ti_0', c.ti ?? -5);
        AppNH3Vessel.calc.run();
        const sid = 'st-man-0';
        set('imp_orient_' + sid, c.orient); set('imp_feed_' + sid, c.feed); set('imp_Lsuc_' + sid, c.Lsuc); set('imp_Lliq_' + sid, c.Lliq);
        if (c.feed === 'pump') { set('imp_feedRate_' + sid, c.n); set('imp_Lpump_' + sid, c.Lpump); }
        AppNH3Vessel.calc.run();
        const v = AppNH3Vessel.exportFullBackup().state.vessels.find((x) => x.id.startsWith(c.l03 === 'IE' ? 'inter' : 'lpr'));
        return { Do: v.Di, L: v.L_total_mm, orientation: v.orientation, levels: v.levels, srfc: v.srfcCheck };
      }, c.input);
      const e = c.expected;
      const near = (a, b, tag) => expect(Math.abs(a - b), tag).toBeLessThanOrEqual(1);
      expect(e.ket_luan).toBe('ĐẠT');
      expect(r.Do).toBe(c.vessel_st2.Do_mm);
      expect(r.L).toBe(c.vessel_st2.L_total_mm);
      near(r.levels.MaxSC.h_mm, e.h_MaxSC, 'MaxSC');
      if (c.l03_type === 'TD') {
        expect(r.orientation).toBe('horizontal'); // L03: bình tràn dịch luôn nằm
        expect(r.levels.LL).toBeUndefined();     // L03: tràn dịch không có LL
        near(r.levels.HL.h_mm, e.h_HL, 'HL = Di/3');
        near(r.levels.HHL.h_mm, e.h_HHL, 'HHL');
      }
      if (c.l03_type === 'IE') {
        near(r.levels.HL.h_mm, e.h_HL, 'HL = Di/4 + 75 + Hc + 100');
        expect(r.levels.HHL).toBeUndefined();
      }
      if (c.l03_type === 'DX') near(r.levels.LL.h_mm, e.h_LL, 'LL'); // HL DX phụ thuộc mức cấp dịch — chưa có ô nhập ở Trạm 2
      if (c.l03_type !== 'IE') {
        expect(r.srfc.V_lg_L).toBeCloseTo(e.V_start_L, 1);
        expect(r.srfc.V_d_L).toBeCloseTo(e.V_surge_L, 1);
      }
      expect(errs).toEqual([]);
    });
  }
});
