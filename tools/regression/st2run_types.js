// Trạm 2: chạy 3 trạm demo cho các kiểu bình ngoài LPR hệ bơm — tràn dịch (L03 TD), DX (L03 DX),
// bình trung gian của hệ booster (L03 IE). Ghi kết quả bình để l03_demo_types.py đưa vào L03.
// Chạy: python3 -m http.server 4174 (gốc repo) rồi node st2run_types.js st2_types_out.json
const { chromium } = require('playwright'); const fs = require('fs');
const CASES = [
  { name: 'Demo TD Te-30 tràn dịch', l03: 'TD', Te: -30, Q: 100, Vevap: 300, cycle: '1-stage-eco', orient: 'horizontal', feed: 'flooded', Lsuc: 30, Lliq: 30 },
  { name: 'Demo DX Te-10', l03: 'DX', Te: -10, Q: 80, Vevap: 100, cycle: '1-stage-eco', orient: 'vertical', feed: 'dx', Lsuc: 30, Lliq: 30 },
  { name: 'Demo IE booster Te-40 Ti-5', l03: 'IE', Te: -40, Q: 150, Vevap: 400, cycle: 'booster-eco', ti: -5, orient: 'vertical', feed: 'pump', n: 4, Lsuc: 40, Lliq: 30, Lpump: 40 },
];
(async () => {
  const b = await chromium.launch(process.env.PW_EXECUTABLE_PATH ? { executablePath: process.env.PW_EXECUTABLE_PATH } : {});
  const out = [], errs = [];
  for (const c of CASES) {
    const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:4174/NH3_Vessel_Calculator.html');
    await p.waitForFunction(() => window.AppNH3Vessel && window.AppNH3Vessel.calc);
    await p.click('#t_btnAddStation');
    const r = await p.evaluate((c) => {
      const set = (id, v) => { const e = document.getElementById(id); if (!e) return id; e.value = v; e.dispatchEvent(new Event('change')); return null; };
      const miss = [];
      [['man_te_0', c.Te], ['man_q_0', c.Q], ['man_vevap_0', c.Vevap], ['man_cycle_0', c.cycle], ['man_ti_0', c.ti ?? -5]].forEach(([i, v]) => { const m = set(i, v); if (m) miss.push(m); });
      AppNH3Vessel.calc.run();
      const sid = 'st-man-0';
      [['imp_orient_' + sid, c.orient], ['imp_feed_' + sid, c.feed], ['imp_Lsuc_' + sid, c.Lsuc], ['imp_Lliq_' + sid, c.Lliq]].forEach(([i, v]) => { const m = set(i, v); if (m) miss.push(m); });
      if (c.feed === 'pump') [['imp_feedRate_' + sid, c.n], ['imp_Lpump_' + sid, c.Lpump]].forEach(([i, v]) => { const m = set(i, v); if (m) miss.push(m); });
      AppNH3Vessel.calc.run();
      const st = AppNH3Vessel.exportFullBackup().state; const s = st.calcState.cSt[0];
      const pick = (v) => v && { id: v.id, Do: v.Di, L_total_mm: v.L_total_mm, orientation: v.orientation, Pdes: v.Pdes, levels: v.levels, srfc: v.srfcCheck, Ti_v: v.Ti_v, mDot: v.mDot, rhoV: v.rhoV, rhoL: v.rhoL };
      return { miss, cycle: s.cycle,
        station: { Te: s.Te, Qreq: s.Qreq, mDot: s.mDot, vEvapTot: s.vEvapTot, feedType: s.feedType, lprOrient: s.lprOrient, nReturnLines: s.nReturnLines,
          pipeVol: s.pipeVol, pipeVolLiq: s.pipeVolLiq, pipeVolPump: s.pipeVolPump, dnSuc: s.nozzleCheck && s.nozzleCheck.dn },
        lpr: pick(st.vessels.find((x) => x.id.startsWith('lpr'))), inter: pick(st.vessels.find((x) => x.id.startsWith('inter'))) };
    }, c);
    out.push({ input: c, ...r }); await p.close();
  }
  fs.writeFileSync(process.argv[2] || 'st2_types_out.json', JSON.stringify(out, null, 1));
  for (const o of out) console.log(o.input.name, 'miss', o.miss, o.cycle, 'LPR', o.lpr && [o.lpr.Do, o.lpr.L_total_mm, o.lpr.orientation, JSON.stringify(o.lpr.levels)], 'INTER', o.inter && [o.inter.Do, o.inter.L_total_mm, JSON.stringify(o.inter.levels)]);
  console.log('errs', errs); await b.close();
})();
