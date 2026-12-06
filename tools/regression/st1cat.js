const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://localhost:4174/RefrigDesignNH3.html');await p.waitForTimeout(1500);
const ids=['c-mycom-n160vld-l-m7','c-mycom-n200vsd-l-m5','c-mycom-n200vld-l-m8','c-mycom-n250vsd-l-m3','c-mycom-n200vmd-l-0'];
const r=await p.evaluate(ids=>ids.map(id=>{const c=RefrigDesignNH3.calc.findComp(id);return c&&{id,model:c.model,sweptVol:c.sweptVol,shaftPwr:c.shaftPwr,qOil:c.qOil,tEDes:c.tEDes,tCDes:c.tCDes,qNom:c.qNom,type:c.type};}),ids);
console.log(JSON.stringify(r));await b.close();})();
