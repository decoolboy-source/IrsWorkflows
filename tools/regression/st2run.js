const {chromium}=require('playwright');const fs=require('fs');
const CASES=[
 {name:'Demo A Te-32 đứng',Te:-32,Q:60,Vevap:120,orient:'vertical',n:5,Lsuc:30,Lliq:30,Lpump:30},
 {name:'Demo B Te-40 nằm',Te:-40,Q:150,Vevap:600,orient:'horizontal',n:4,Lsuc:50,Lliq:30,Lpump:50},
 {name:'Demo C Te-10 đứng',Te:-10,Q:300,Vevap:900,orient:'vertical',n:5,Lsuc:40,Lliq:30,Lpump:40},
];
(async()=>{const b=await chromium.launch();const out=[];const errs=[];
for(const c of CASES){const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:4174/NH3_Vessel_Calculator.html');await p.waitForTimeout(1000);
 await p.click('#t_btnAddStation');await p.waitForTimeout(500);
 const r=await p.evaluate(async(c)=>{const set=(id,v)=>{const e=document.getElementById(id);if(!e)return 'MISSING '+id;e.value=v;e.dispatchEvent(new Event('change'));return null;};
  const miss=[];[['man_te_0',c.Te],['man_q_0',c.Q],['man_vevap_0',c.Vevap]].forEach(([i,v])=>{const m=set(i,v);if(m)miss.push(m)});
  AppNH3Vessel.calc.run(); AppNH3Vessel.ui.renderImportedStationConfig&&AppNH3Vessel.ui.renderImportedStationConfig();
  const sid='st-man-0';[['imp_orient_'+sid,c.orient],['imp_feed_'+sid,'pump'],['imp_feedRate_'+sid,c.n],['imp_Lsuc_'+sid,c.Lsuc],['imp_Lliq_'+sid,c.Lliq],['imp_Lpump_'+sid,c.Lpump]].forEach(([i,v])=>{const m=set(i,v);if(m)miss.push(m)});
  AppNH3Vessel.calc.run();
  const st=AppNH3Vessel.exportFullBackup().state;const s=st.calcState.cSt[0];const v=st.vessels.find(x=>x.id.startsWith('lpr'));
  return {miss,cycle:s.cycle,station:{Te:s.Te,mDot:s.mDot,Vh_m3h:s.Vh_m3h,vEvapTot:s.vEvapTot,rhoL:s.rhoL,rhoV:s.rhoV,feedType:s.feedType,feedRate:s.feedRate,lprOrient:s.lprOrient,nReturnLines:s.nReturnLines,pipeVol:s.pipeVol,pipeVolLiq:s.pipeVolLiq,pipeVolPump:s.pipeVolPump,dnSuc:s.nozzleCheck&&s.nozzleCheck.dn},
   vessel:{Do:v.Di,L:v.L,L_total_mm:v.L_total_mm,orientation:v.orientation,Pdes:v.Pdes,levels:v.levels,srfc:v.srfcCheck,ashrae:v.ashraeCheck}};
 },c);
 out.push({input:c,...r});await p.close();}
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,1));
for(const o of out) console.log(o.input.name,o.miss,o.cycle,'D',o.vessel.Do,'L',o.vessel.L_total_mm,o.vessel.orientation,'S?',o.vessel.srfc&&o.vessel.srfc.factor,'levels',JSON.stringify(o.vessel.levels),'srfc',JSON.stringify(o.vessel.srfc&&o.vessel.srfc.levels),'MaxSC',o.vessel.srfc&&o.vessel.srfc.h_MaxSC_mm,'ok',o.vessel.srfc&&o.vessel.srfc.hv_ok,'pipe',o.station.pipeVol.toFixed(1),o.station.pipeVolLiq.toFixed(1),o.station.pipeVolPump.toFixed(1),o.station.dnSuc);
console.log('errs',errs);await b.close();})();
