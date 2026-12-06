// Xuất catalog máy nén đang nhúng trong Trạm 1 (RefrigDesignNH3.html) ra data/catalog/compressors.json.
// Bản nhúng trong Trạm 1 là bản chạy (dùng được offline); file JSON là bản trao đổi dùng chung:
// test tests/e2e/catalog.spec.js bắt buộc hai bản giống hệt nhau và đối chiếu với L02 DM_ThietBi Bảng 5.
// Cách chạy (từ thư mục gốc repo): python3 -m http.server 4174 &  rồi  NODE_PATH=$(npm root -g) node tools/catalog/export_catalog.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', '..', 'data', 'catalog', 'compressors.json');
(async () => {
  const b = await chromium.launch(process.env.PW_EXECUTABLE_PATH ? { executablePath: process.env.PW_EXECUTABLE_PATH } : {});
  const p = await b.newPage();
  await p.goto('http://localhost:4174/RefrigDesignNH3.html');
  await p.waitForFunction(() => window.RefrigDesignNH3 && RefrigDesignNH3.calc && RefrigDesignNH3.calc.DB);
  const db = await p.evaluate(() => ({ screwComps: RefrigDesignNH3.calc.DB.screwComps, pistonComps: RefrigDesignNH3.calc.DB.pistonComps }));
  await b.close();
  const meta = {
    nguon: 'RefrigDesignNH3.html — DB.screwComps / DB.pistonComps (số liệu hãng tại tEDes/tCDes)',
    don_vi: { sweptVol: 'm³/h', shaftPwr: 'kW', motorPwr: 'kW', qOil: 'kW', qNom: 'kW', tEDes: '°C', tCDes: '°C', tDis: '°C', ecoPortPe: 'MPa (tuyệt đối)' },
    doi_chieu_L02: 'tests/fixtures/regression/l02_dm_maynen.json (L02 DM_ThietBi Bảng 5); quy tắc ánh xạ model ở tests/e2e/catalog.spec.js',
    ngay_xuat: new Date().toISOString().slice(0, 10),
  };
  const line = (o) => '    ' + JSON.stringify(o);
  const txt = '{\n  "_meta": ' + JSON.stringify(meta) + ',\n'
    + '  "screwComps": [\n' + db.screwComps.map(line).join(',\n') + '\n  ],\n'
    + '  "pistonComps": [\n' + db.pistonComps.map(line).join(',\n') + '\n  ]\n}\n';
  fs.writeFileSync(OUT, txt);
  console.log('Đã ghi', OUT, db.screwComps.length, 'trục vít,', db.pistonComps.length, 'piston');
})();
