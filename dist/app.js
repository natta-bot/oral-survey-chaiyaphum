function clayKind(title){if(/Cavity/.test(title))return "shield";if(/Caries|ปราศจาก/.test(title))return "caries";if(/White/.test(title))return "white-spot";if(/dmft|DMFT/.test(title))return "dmft";if(/ตกกระ/.test(title))return "fluorosis";if(/เหงือก/.test(title))return "gum";if(/2-2-2|2–2–2|แปรง/.test(title))return "brushing";if(/คู่สบ/.test(title))return "posterior";if(/ฟันเทียม/.test(title))return "denture";if(/20/.test(title))return "heart";if(/ฟันแท้|ฟันใช้งาน/.test(title))return "functional";if(/จำนวนเด็ก|ได้รับการตรวจ/.test(title))return "students";if(/จุดสำรวจ/.test(title))return "location";if(/อำเภอที่/.test(title))return "district";if(/คำนวณ/.test(title))return "valid-records";return "count"}
const TARGETS={"3":30,"12":20,"60-74":22};
const COLORS=["#a783ca","#eea899","#8cb9a2","#e2b85c"];
const state={view:"benchmark",age:"all",district:"",unit:"",query:""};
let DATA=[];
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("th-TH");
const pct=(num,den)=>den?100*num/den:null;
const val=(v,d=1,s="")=>v==null?"—":`${Number(v).toFixed(d)}${s}`;

function sum(rows){const out={};for(const row of rows)for(const [k,v] of Object.entries(row))if(typeof v==="number")out[k]=(out[k]||0)+v;return out}
function filtered(ignoreAge=false){return DATA.filter(r=>(ignoreAge||state.age==="all"||r.age===state.age)&&(!state.district||r.district===state.district)&&(!state.unit||r.unit===state.unit)&&(!state.query||[r.district,r.unit].some(v=>String(v||"").toLocaleLowerCase("th").includes(state.query))))}
function options(el,values,current){el.innerHTML='<option value="">ทั้งหมด</option>'+[...new Set(values)].sort((a,b)=>a.localeCompare(b,"th")).map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");el.value=current&&[...el.options].some(o=>o.value===current)?current:"";return el.value}
function refreshFilterOptions(){const base=DATA.filter(r=>state.age==="all"||r.age===state.age);state.district=options($("#districtFilter"),base.map(r=>r.district),state.district);const d=base.filter(r=>!state.district||r.district===state.district);state.unit=options($("#unitFilter"),d.map(r=>r.unit),state.unit)}
function kpi(title,value,note,action=""){const kind=clayKind(title);const attrs=action?` role="button" tabindex="0" data-indicator="${action}" aria-label="เปิดรายละเอียด ${esc(title)}"`:"";return `<article class="card kpi tone-${kind}${action?" kpi-clickable":""}"${attrs}><span class="kpi-icon-shell"><img class="clay-icon" src="assets/clay/${kind}.svg" alt="" width="36" height="36"></span><div class="kpi-label">${title}</div><div class="kpi-value">${value}</div><div class="kpi-note">${note}${action?'<span class="click-hint">คลิกเพื่อดูรายละเอียดรายพื้นที่</span>':""}</div></article>`}
function aggregateBy(rows,key){const m=new Map();for(const r of rows){const k=r[key];if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return [...m].map(([name,items])=>({name,rows:items,total:sum(items)}))}

function verticalCaries(rows){const groups=aggregateBy(rows.filter(r=>r.age==="3"||r.age==="12"),"district").map(g=>{const a3=sum(g.rows.filter(r=>r.age==="3")),a12=sum(g.rows.filter(r=>r.age==="12"));return {name:g.name,v3:pct(a3.caries,a3.dental_den)||0,n3:a3.dental_den||0,f3:a3.caries||0,v12:pct(a12.caries,a12.dental_den)||0,n12:a12.dental_den||0,f12:a12.caries||0}}).sort((a,b)=>b.v3-a.v3);
  if(!groups.length)return '<div class="empty">ไม่มีข้อมูลตามตัวกรอง</div>';
  return `<div class="bar-chart"><div class="y-axis"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div class="plot">${groups.map(g=>`<div class="bar-group"><button class="bar purple" style="height:${Math.max(0,g.v3)}%" data-age="3" data-district="${esc(g.name)}" title="${esc(g.name)} · เด็ก 3 ปี\nจำนวนทั้งหมด: ${g.n3} คน\nจำนวนที่พบ: ${g.f3} คน\nร้อยละ: ${g.v3.toFixed(1)}%"><span class="bar-label">${g.v3.toFixed(1)}%</span></button><button class="bar peach" style="height:${Math.max(0,g.v12)}%" data-age="12" data-district="${esc(g.name)}" title="${esc(g.name)} · เด็ก 12 ปี\nจำนวนทั้งหมด: ${g.n12} คน\nจำนวนที่พบ: ${g.f12} คน\nร้อยละ: ${g.v12.toFixed(1)}%"><span class="bar-label">${g.v12.toFixed(1)}%</span></button></div>`).join("")}</div><div></div><div class="x-labels">${groups.map(g=>`<div class="x-label"><span title="${esc(g.name)}">${esc(g.name)}</span></div>`).join("")}</div></div>`}
function donut(rows){const s=sum(rows.filter(r=>r.age==="60-74")),den=s.pair_den||0,items=[["0–3 คู่",s.pair_0||0],["≥4 คู่ ฟันแท้ล้วน",s.pair_1||0],["≥4 คู่ แท้+เทียม",s.pair_2||0],["≥4 คู่ เทียม+เทียม",s.pair_3||0]];if(!den)return '<div class="empty">ไม่มีข้อมูลตามตัวกรอง</div>';let start=0;const stops=items.map((x,i)=>{const end=start+100*x[1]/den,part=`${COLORS[i]} ${start}% ${end}%`;start=end;return part}).join(",");let angle=0;const labels=items.map(x=>{const value=100*x[1]/den,mid=(angle+value/2)*Math.PI/50;angle+=value;return x[1]?`<span class="slice-label" style="left:${50+38*Math.sin(mid)}%;top:${50-38*Math.cos(mid)}%">${value.toFixed(1)}%</span>`:""}).join("");return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops})" title="จำนวนทั้งหมด ${den} คน">${labels}</div><div class="donut-legend">${items.map((x,i)=>`<div class="donut-row" title="จำนวนทั้งหมด: ${den} คน · จำนวนที่พบ: ${x[1]} คน · ร้อยละ: ${(100*x[1]/den).toFixed(1)}%"><i style="background:${COLORS[i]}"></i><span>${x[0]} <strong>${(100*x[1]/den).toFixed(1)}%</strong> (${fmt(x[1])})</span></div>`).join("")}</div></div>`}
function coverageRows(rows){const m=new Map();for(const r of rows){const k=[r.district,r.unit].join("|");if(!m.has(k))m.set(k,{district:r.district,unit:r.unit,"3":0,"12":0,"60-74":0});m.get(k)[r.age]+=r.n}return [...m.values()].sort((a,b)=>a.district.localeCompare(b.district,"th")||a.unit.localeCompare(b.unit,"th"))}
function statusIsComplete(status,current,target){const label=String(status||"").trim();if(label.startsWith("ยังไม่ครบ")||label.startsWith("ยังไม่มีข้อมูล"))return false;if(label.includes("ครบเป้าหมาย"))return true;const match=label.match(/\(([\d,]+)\s*\/\s*([\d,]+)\)/);if(match)return Number(match[1].replaceAll(",",""))>=Number(match[2].replaceAll(",",""));const currentNumber=Number(current),targetNumber=Number(target);return Number.isFinite(currentNumber)&&Number.isFinite(targetNumber)&&currentNumber>=targetNumber}
function badge(age,n){const target=Number(TARGETS[age]),current=Number(n),txt=current>=target?"ครบเป้าหมาย":current>0?"ยังไม่ครบ":"ยังไม่มีข้อมูล",cls=statusIsComplete(txt,current,target)?"status-complete":"status-incomplete";return `<span class="status-badge ${cls}">${txt} (${fmt(current)}/${target})</span>`}
function coverageTable(rows,age=null){const data=coverageRows(rows);if(age){const unitLabel=age==="3"?"ศพด./โรงเรียน/พื้นที่สุ่ม":age==="12"?"โรงเรียน/พื้นที่สุ่ม":"ชมรมผู้สูงอายุ/พื้นที่สุ่ม";return `<div class="table-wrap"><table class="age-detail-table"><thead><tr><th>อำเภอ</th><th>${unitLabel}</th><th>สถานะ/ผลสำรวจ ${age==="60-74"?"60–74":age} ปี</th></tr></thead><tbody>${data.map(r=>`<tr><td>${esc(r.district)}</td><td>${esc(r.unit)}</td><td>${badge(age,r[age])}</td></tr>`).join("")||'<tr><td colspan="3">ไม่มีข้อมูลตามตัวกรอง</td></tr>'}</tbody></table></div>`}return `<div class="table-wrap"><table><thead><tr><th>อำเภอ</th><th>โรงเรียน/พื้นที่สุ่ม</th><th>3 ปี</th><th>12 ปี</th><th>60–74 ปี</th></tr></thead><tbody>${data.map(r=>`<tr><td>${esc(r.district)}</td><td>${esc(r.unit)}</td><td>${badge("3",r["3"])}</td><td>${badge("12",r["12"])}</td><td>${badge("60-74",r["60-74"])}</td></tr>`).join("")||'<tr><td colspan="5">ไม่มีข้อมูลตามตัวกรอง</td></tr>'}</tbody></table></div>`}
function overview(){const rows=filtered(true),s=sum(rows),s3=sum(rows.filter(r=>r.age==="3")),s12=sum(rows.filter(r=>r.age==="12")),s60=sum(rows.filter(r=>r.age==="60-74"));return `<section class="kpis">${kpi("กลุ่มตัวอย่างสะสมทั้งหมด",fmt(s.n),`3 ปี ${fmt(s3.n)} / 12 ปี ${fmt(s12.n)} / 60–74 ปี ${fmt(s60.n)}`)}${kpi("เด็ก 3 ปีปราศจากฟันผุ",val(s3.dental_den?100-pct(s3.caries,s3.dental_den):null,1,"%"),`ตัวหาร n=${fmt(s3.dental_den)}`)}${kpi("DMFT เฉลี่ย เด็ก 12 ปี",val(s12.dental_den?s12.dental_sum/s12.dental_den:null),`ตัวหาร n=${fmt(s12.dental_den)}`)}${kpi("ผู้สูงอายุมีฟันแท้ ≥20 ซี่",val(pct(s60.teeth20,s60.teeth_den),1,"%"),`ตัวหาร n=${fmt(s60.teeth_den)}`)}</section><section class="section-grid"><article class="card"><h2>ความชุกโรคฟันผุ จำแนกรายอำเภอ</h2><div class="legend"><i class="dot purple"></i><span>เด็ก 3 ปี</span><i class="dot peach"></i><span>เด็ก 12 ปี</span><span class="hint">• คลิกที่แท่งกราฟเพื่อดูข้อมูลเฉพาะกลุ่มวัยและพื้นที่นั้น</span></div>${verticalCaries(rows)}</article><article class="card"><h2>คู่สบฟันหลังของผู้สูงอายุ</h2>${donut(rows)}</article></section><article class="card table-card"><div class="table-head"><h2>สรุปพื้นที่และความครอบคลุม</h2><button class="secondary" id="csvBtn">ส่งออก CSV</button></div>${coverageTable(rows)}</article>`}
function metricRows(items){return `<div class="metric-chart">${items.sort((a,b)=>(b[1]??-1)-(a[1]??-1)).map(([name,v])=>`<div class="metric-row"><span>${name}</span><div class="track"><div class="fill" style="width:${Math.max(0,Math.min(100,v||0))}%"></div></div><strong>${val(v,1,"%")}</strong></div>`).join("")}</div>`}
function countRows(items){const maximum=Math.max(1,...items.map(x=>x[1]||0));return `<div class="metric-chart">${items.sort((a,b)=>b[1]-a[1]).map(([name,v])=>`<div class="metric-row"><span>${name}</span><div class="track"><div class="fill" style="width:${100*v/maximum}%"></div></div><strong>${fmt(v)}</strong></div>`).join("")}</div>`}
function ageView(age){
  const rows=filtered(true).filter(r=>r.age===age),s=sum(rows),name=age==="3"?"เด็กปฐมวัย 3 ปี":age==="12"?"เด็ก 12 ปี":"ผู้สูงอายุ 60–74 ปี";
  const cariesFree=s.dental_den?100-pct(s.caries,s.dental_den):null;
  const cavityFree=pct(s.cavity_free,s.cavity_den);
  let cards,metrics;
  if(age==="3"){
    cards=[
      kpi("Caries Free (ปราศจากฟันผุ)",val(cariesFree,1,"%"),`dmft = 0 • ตัวหาร n=${fmt(s.dental_den)}`,"caries"),
      kpi("Cavity Free (ไม่มีรูผุ)",val(cavityFree,1,"%"),`d + m = 0 • ตัวหาร n=${fmt(s.cavity_den)}`,"cavity"),
      kpi("White Spot",val(pct(s.white_num,s.white_den),1,"%"),`มีรอยสีขาวขุ่น • ตัวหาร n=${fmt(s.white_den)}`,"white"),
      kpi("dmft เฉลี่ย",val(s.dental_den?s.dental_sum/s.dental_den:null,1," ซี่"),`ตัวหาร n=${fmt(s.dental_den)}`),
      kpi("จำนวนเด็กที่ตรวจ",fmt(s.n),`${coverageRows(rows).length} ศูนย์/หน่วยสำรวจ`)
    ];
    metrics=[["Caries Free",cariesFree],["Cavity Free",cavityFree],["White Spot",pct(s.white_num,s.white_den)]];
  }else if(age==="12"){
    cards=[
      kpi("Caries Free (ปราศจากฟันผุ)",val(cariesFree,1,"%"),`DMFT = 0 • ตัวหาร n=${fmt(s.dental_den)}`,"caries"),
      kpi("Cavity Free (ไม่มีรูผุ)",val(cavityFree,1,"%"),`D + M = 0 • ตัวหาร n=${fmt(s.cavity_den)}`,"cavity"),
      kpi("DMFT เฉลี่ย",val(s.dental_den?s.dental_sum/s.dental_den:null,1," ซี่"),`ตัวหาร n=${fmt(s.dental_den)}`),
      kpi("ฟันตกกระ",val(pct(s.fluor_num,s.fluor_den),1,"%"),`ตัวหาร n=${fmt(s.fluor_den)}`,"fluor"),
      kpi("เหงือกอักเสบ",val(pct(s.gum_num,s.gum_den),1,"%"),`ตัวหาร n=${fmt(s.gum_den)}`,"gum"),
      kpi("แปรงฟัน 2-2-2 ครบถ้วน",val(pct(s.brush_num,s.brush_den),1,"%"),`ตัวหาร n=${fmt(s.brush_den)}`)
    ];
    metrics=[["Caries Free",cariesFree],["Cavity Free",cavityFree],["ฟันตกกระ",pct(s.fluor_num,s.fluor_den)],["เหงือกอักเสบ",pct(s.gum_num,s.gum_den)],["ทำ 2-2-2 ครบ",pct(s.brush_num,s.brush_den)]];
  }else{
    cards=[kpi("ผู้สูงอายุที่ได้รับการตรวจ",fmt(s.n),`${coverageRows(rows).length} หน่วยสำรวจ`),kpi("ฟันแท้ใช้งานเฉลี่ย",val(s.teeth_den?s.teeth_sum/s.teeth_den:null,1," ซี่"),`n=${fmt(s.teeth_den)}`),kpi("มีฟันใช้งาน ≥20 ซี่",val(pct(s.teeth20,s.teeth_den),1,"%"),`n=${fmt(s.teeth_den)}`),kpi("มีคู่สบฟันหลัง ≥4 คู่",val(pct((s.pair_1||0)+(s.pair_2||0)+(s.pair_3||0),s.pair_den),1,"%"),`n=${fmt(s.pair_den)}`)];
    metrics=[["ฟันใช้งาน ≥20 ซี่",pct(s.teeth20,s.teeth_den)],["คู่สบฟันหลัง ≥4 คู่",pct((s.pair_1||0)+(s.pair_2||0)+(s.pair_3||0),s.pair_den)],["พบฟันเทียมหลวม",pct(s.loose_num,s.loose_den)]];
  }
  return `<section class="kpis">${cards.join("")}</section><section class="section-grid"><article class="card"><h2>ตัวชี้วัดสำคัญ · ${name}</h2>${metricRows(metrics)}</article><article class="card"><h2>จำนวนผู้สำรวจรายอำเภอ</h2>${countRows(aggregateBy(rows,"district").map(g=>[g.name,g.total.n]))}</article></section><article class="card table-card"><h2>รายละเอียดระดับหน่วยสำรวจ</h2>${coverageTable(rows,age)}</article>`
}
function indicatorConfig(age,key){const configs={caries:{title:"Caries Free (ปราศจากฟันผุ)",formula:age==="3"?"d + m + f = 0":"D + M + F = 0",den:"dental_den",found:r=>(r.dental_den||0)-(r.caries||0)},cavity:{title:"Cavity Free (ไม่มีรูผุ)",formula:age==="3"?"d + m = 0":"D + M = 0",den:"cavity_den",found:r=>r.cavity_free||0},white:{title:"White Spot (รอยสีขาวขุ่น)",formula:"พบ White Spot = 1",den:"white_den",found:r=>r.white_num||0},fluor:{title:"ฟันตกกระ",formula:"พบฟันตกกระ = 1",den:"fluor_den",found:r=>r.fluor_num||0},gum:{title:"เหงือกอักเสบ",formula:"พบเหงือกอักเสบ = 1",den:"gum_den",found:r=>r.gum_num||0}};return configs[key]}
function indicatorDetailRows(age,key){const cfg=indicatorConfig(age,key);return filtered(true).filter(r=>r.age===age&&r[cfg.den]).map(r=>{const total=r[cfg.den],found=cfg.found(r);return {district:r.district,tambon:r.tambon,unit:r.unit,year:r.year,total,found,rate:100*found/total}}).sort((a,b)=>b.rate-a.rate||a.district.localeCompare(b.district,"th"))}
function exportIndicatorDetail(rows,age,key){const cfg=indicatorConfig(age,key),head=["อำเภอ","ตำบล","หน่วยสำรวจ","ปี พ.ศ.","จำนวนทั้งหมด",`จำนวน ${cfg.title}`,"ร้อยละ"],csv=[head,...rows.map(r=>[r.district,r.tambon,r.unit,r.year,r.total,r.found,r.rate.toFixed(1)])].map(row=>row.map(x=>`"${String(x??"").replaceAll('"','""')}"`).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download=`${key}-${age}-years.csv`;a.click();URL.revokeObjectURL(a.href)}
function openIndicatorDetail(age,key){const cfg=indicatorConfig(age,key),all=indicatorDetailRows(age,key),ageTitle=age==="3"?"เด็กปฐมวัย 3 ปี":"เด็ก 12 ปี",modal=document.createElement("div");modal.className="modal-backdrop";modal.innerHTML=`<section class="modal" role="dialog" aria-modal="true" aria-labelledby="indicatorTitle"><div class="modal-head"><div><h2 id="indicatorTitle">รายละเอียด ${cfg.title} · ${ageTitle}</h2><p>เกณฑ์ ${cfg.formula} • ข้อมูลสรุปแบบไม่ระบุตัวบุคคล</p></div><button class="modal-close" aria-label="ปิด">✕</button></div><div class="modal-tools"><input type="search" placeholder="ค้นหาอำเภอ ตำบล หรือหน่วยสำรวจ" aria-label="ค้นหารายละเอียด"><button class="secondary export-detail">ส่งออก CSV</button></div><div class="detail-summary"></div><div class="table-wrap detail-table"></div></section>`;document.body.appendChild(modal);const input=modal.querySelector("input"),table=modal.querySelector(".detail-table"),summary=modal.querySelector(".detail-summary");let shown=all;const draw=()=>{const q=input.value.trim().toLocaleLowerCase("th");shown=all.filter(r=>[r.district,r.tambon,r.unit,r.year].some(v=>String(v).toLocaleLowerCase("th").includes(q)));const total=shown.reduce((n,r)=>n+r.total,0),found=shown.reduce((n,r)=>n+r.found,0);summary.textContent=`พบ ${cfg.title} ${fmt(found)} คน จากข้อมูลที่ใช้คำนวณ ${fmt(total)} คน (${val(pct(found,total),1,"%")})`;table.innerHTML=`<table><thead><tr><th>อำเภอ</th><th>ตำบล</th><th>หน่วยสำรวจ</th><th>ปี พ.ศ.</th><th>ทั้งหมด</th><th>จำนวนที่พบ</th><th>ร้อยละ</th></tr></thead><tbody>${shown.map(r=>`<tr class="${r.found?"highlight":""}"><td>${esc(r.district)}</td><td>${esc(r.tambon)}</td><td>${esc(r.unit)}</td><td>${esc(r.year)}</td><td>${fmt(r.total)}</td><td>${fmt(r.found)}</td><td>${r.rate.toFixed(1)}%</td></tr>`).join("")||'<tr><td colspan="7">ไม่พบข้อมูล</td></tr>'}</tbody></table>`};draw();input.addEventListener("input",draw);modal.querySelector(".export-detail").onclick=()=>exportIndicatorDetail(shown,age,key);const close=()=>modal.remove();modal.querySelector(".modal-close").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close()});modal.addEventListener("keydown",e=>{if(e.key==="Escape")close()});input.focus()}
function policy(){const rows=filtered(true).filter(r=>state.age==="all"||r.age===state.age),s=sum(rows),s3=sum(rows.filter(r=>r.age==="3")),s12=sum(rows.filter(r=>r.age==="12")),s60=sum(rows.filter(r=>r.age==="60-74"));const scope=state.age==="all"?"ทั้ง 3 กลุ่มวัย":state.age+" ปี";const what=state.age==="3"?[`ตรวจเด็ก 3 ปี ${fmt(s3.n)} คน`,`ปราศจากฟันผุ ${val(s3.dental_den?100-pct(s3.caries,s3.dental_den):null,1,"%")}`,`พบ White Spot ${val(pct(s3.white_num,s3.white_den),1,"%")}`]:state.age==="12"?[`ตรวจเด็ก 12 ปี ${fmt(s12.n)} คน`,`DMFT เฉลี่ย ${val(s12.dental_den?s12.dental_sum/s12.dental_den:null)}`,`ทำพฤติกรรม 2-2-2 ครบ ${val(pct(s12.brush_num,s12.brush_den),1,"%")}`]:state.age==="60-74"?[`ตรวจผู้สูงอายุ ${fmt(s60.n)} คน`,`ฟันแท้ใช้งานเฉลี่ย ${val(s60.teeth_den?s60.teeth_sum/s60.teeth_den:null,1," ซี่")}`,`มีฟันใช้งาน ≥20 ซี่ ${val(pct(s60.teeth20,s60.teeth_den),1,"%")}`]:[`ข้อมูลสะสม ${fmt(s.n)} คน`,`เด็ก 3 ปีปราศจากฟันผุ ${val(s3.dental_den?100-pct(s3.caries,s3.dental_den):null,1,"%")}`,`เด็ก 12 ปี DMFT เฉลี่ย ${val(s12.dental_den?s12.dental_sum/s12.dental_den:null)}`,`ผู้สูงอายุมีฟันใช้งาน ≥20 ซี่ ${val(pct(s60.teeth20,s60.teeth_den),1,"%")}`];return `<div class="hint">ขอบเขต: ${scope} • อำเภอ ${state.district||"ทั้งหมด"}</div><section class="policy-stack"><article class="card insight what"><h2>■ WHAT? สถานการณ์และข้อมูลสำคัญที่พบ</h2><ul>${what.map(x=>`<li>${x}</li>`).join("")}</ul></article><article class="card insight so"><h2>● SO WHAT? การตีความและผลกระทบ</h2><ul><li>ข้อมูลช่วยชี้พื้นที่และกลุ่มวัยที่ควรได้รับการติดตามก่อน โดยพิจารณาทั้งภาระโรคและความครบถ้วนของข้อมูล</li><li>ควรใช้พฤติกรรมและสภาพแวดล้อมร่วมกับผลตรวจ เพื่อกำหนดมาตรการที่ตรงกับบริบทของพื้นที่</li><li>ผลเป็นสถิติเชิงพรรณนาจากผู้ที่ได้รับการสำรวจ ไม่ได้ยืนยันเหตุและผล</li></ul></article><article class="card insight now"><h2>▶ NOW WHAT? ข้อเสนอแนะเชิงนโยบายและการขับเคลื่อน</h2><ul><li>จัดทำบัญชีพื้นที่เสี่ยงและติดตามตัวชี้วัดรายไตรมาสในระดับอำเภอ</li><li>เร่งมาตรการแปรงฟันคุณภาพ ลดหวาน และส่งต่อผู้ที่พบปัญหาเข้าสู่บริการ</li><li>ตรวจความครบถ้วนของข้อมูลก่อนใช้ประกอบการจัดสรรทรัพยากรหรือประเมินผล</li></ul></article></section>`}
function dataCenter(){return `<article class="card notice"><h2>ศูนย์จัดการข้อมูลและส่งออก</h2><p>เว็บไซต์นี้เผยแพร่เฉพาะข้อมูลสรุปแบบไม่ระบุตัวบุคคลจากฐานข้อมูลล่าสุด เพื่อการติดตามผลและนำเสนอผู้บริหาร</p><p>การนำเข้าไฟล์ Excel การตรวจข้อมูลซ้ำ และการแก้ไขข้อมูลต้นฉบับ ให้ดำเนินการผ่านโปรแกรม Oral Survey บนเครื่อง แล้วจึงเผยแพร่เว็บไซต์ฉบับใหม่</p><button class="primary" id="csvBtn">ส่งออกข้อมูลสรุป CSV</button></article>`}
let benchmarkMetric=0,benchmarkAge="all";
const benchmarkGroup=()=>benchmarkAge==="3"?BENCHMARKS:BENCHMARKS.age_groups[benchmarkAge];
function benchmarkData(){
  const group=benchmarkGroup();
  const total=sum(DATA.filter(r=>r.age===benchmarkAge&&r.year===BENCHMARKS.current_year));
  const dental=total.dental_den||0,decay=total.untreated_den||0,affected=total.caries||0;
  const teeth=total.teeth_den||0,pairs=total.pair_den||0;
  const current=benchmarkAge==="60-74"
    ? [[pct(total.teeth20||0,teeth),teeth],[pct((total.pair_1||0)+(total.pair_2||0)+(total.pair_3||0),pairs),pairs],[teeth?(total.teeth_sum||0)/teeth:null,teeth]]
    : [[pct(affected,dental),dental],[pct(dental-affected,dental),dental],[pct(total.untreated_num||0,decay),decay],[dental?(total.dental_sum||0)/dental:null,dental]];
  const levels=[BENCHMARKS.current_level,...group.levels];
  const metrics=group.metrics.map((m,i)=>({...m,values:[current[i][0],...m.values],n:current[i][1]}));
  return {metrics,levels,count:total.n||0};
}
const benchmarkFormat=(value,unit)=>value==null?'ไม่มีค่าเทียบ':new Intl.NumberFormat('th-TH',{minimumFractionDigits:1,maximumFractionDigits:2}).format(value)+unit;
function benchmarkPlot(metric,levels){
  const vmax=metric.unit==='%'?100:Math.max(1,Math.ceil(Math.max(...metric.values.filter(v=>v!=null))));
  return `<div class="bench-plot" role="img" aria-label="${esc(metric.name+': '+levels.map((l,i)=>l.name+' '+benchmarkFormat(metric.values[i],metric.unit)).join(', '))}">
    <div class="bench-axis" aria-hidden="true">${[4,3,2,1,0].map(n=>`<span>${vmax*n/4}${metric.unit==='%'?'%':''}</span>`).join('')}</div>
    <div class="bench-columns" aria-hidden="true" style="grid-template-columns:repeat(${levels.length},minmax(0,1fr))">${metric.values.map((v,i)=>`<div class="bench-column"><div class="bench-bar" style="--height:${v==null?0:100*v/vmax}%"><strong>${v===null?'—':benchmarkFormat(v,metric.unit)}</strong></div><small>${esc(levels[i].name)}</small></div>`).join('')}</div></div>`;
}
function benchmarkBrief(levels,metrics,count,ageName,actions){
  const experience=metrics[0];
  const difference=(reference,i)=>{
    const current=experience.values[0];
    if(current==null||reference==null)return `${esc(levels[i+1].name)}: ไม่มีค่าเทียบ`;
    const delta=Number((current-reference).toFixed(2));
    const relation=delta<0?'ต่ำกว่า':delta>0?'สูงกว่า':'เท่ากับ';
    return `${relation} ${esc(levels[i+1].name)} ${Math.abs(delta).toFixed(2)} จุดร้อยละ`;
  };
  const items=metrics.slice(0,3).map(m=>`<div class="bench-brief-stat"><span>${esc(m.name)}</span><strong>${benchmarkFormat(m.values[0],m.unit)}</strong><small>ตัวหาร n=${fmt(m.n)}</small></div>`).join('');
  return `<section class="bench-card bench-brief" aria-labelledby="benchBriefTitle">
    <div class="bench-brief-head"><div><div class="bench-kicker" id="benchBriefTitle">สรุปผลการสำรวจ</div><p>สุขภาพช่องปาก${esc(ageName)} · ${esc(levels[0].name)}</p></div><span class="bench-brief-count">สำรวจ ${fmt(count)} คน</span></div>
    <div class="bench-brief-stats">${items}</div>
    <div class="bench-brief-grid">
      <div><h3>ผลเทียบค่าอ้างอิง</h3><p>${esc(experience.name)} ใน ${esc(levels[0].name)}:</p><ul>${experience.values.slice(1).map((ref,i)=>`<li>${difference(ref,i)}</li>`).join('')}</ul></div>
      <div><h3>ข้อเสนอเพื่อพิจารณา</h3><ol>${actions.map(action=>`<li>${esc(action)}</li>`).join('')}</ol></div>
    </div>
    <p class="bench-brief-note">ผลนี้สะท้อนเฉพาะเด็กที่สำรวจ แต่ละตัวชี้วัดนับเฉพาะข้อมูลที่ใช้คำนวณได้ การสำรวจต่างปีและวิธีเก็บตัวอย่างอาจต่างกัน จึงใช้เทียบเชิงพรรณนาเท่านั้น</p>
  </section>`;
}
function ageOverviewData(age){
  const config=AGE_OVERVIEW.groups.find(g=>g.age===age);
  const total=sum(DATA.filter(r=>r.age===age&&r.year===AGE_OVERVIEW.year));
  const metric=spec=>{
    const n=total[`ov_${spec.id}_den`]||0,found=total[`ov_${spec.id}_num`]||0;
    return {...spec,n,found,value:pct(found,n)};
  };
  const risks=config.risks.map(metric).sort((a,b)=>(a.value==null)-(b.value==null)||(b.value||0)-(a.value||0));
  return {...config,count:total.n||0,primary:config.primary.map(metric),risks,combined:config.combined?metric(config.combined):null};
}
function benchmarkAgeSwitch(){
  return `<div class="bench-card bench-toolbar"><strong>มุมมองผลสำรวจ</strong><div class="bench-tabs" role="group" aria-label="เลือกมุมมองแดชบอร์ด">${[['all','ภาพรวม 3 กลุ่มอายุ'],['3','เด็ก 3 ปี'],['12','เด็ก 12 ปี'],['60-74','ผู้สูงอายุ 60–74 ปี']].map(([age,name])=>`<button type="button" data-bench-age="${age}" aria-pressed="${age===benchmarkAge}">${name}</button>`).join('')}</div></div>`;
}
const overviewPercent=v=>v==null?'ไม่มีข้อมูล':v.toFixed(2)+'%';
function overviewNumbers(m){
  return `${fmt(m.found)} / ${fmt(m.n)} คน`;
}
function cavityHistory(){
  const history=AGE_OVERVIEW.cavity_history;
  return `<section class="bench-card cavity-history-heading"><h2>${esc(history.title)}</h2><p>${esc(history.note)}</p></section>
    <div class="cavity-history-grid">${history.groups.map(g=>{
      const current=ageOverviewData(g.age).primary.find(m=>m.id==='cavity');
      const values=[...g.references,current.value];
      return `<section class="bench-card cavity-history-card"><h3>${esc(g.title)}</h3>${benchmarkPlot({name:'Cavity Free • '+g.title,unit:'%',values},history.levels)}
        <div class="cavity-history-values">${history.levels.map((l,i)=>`<div><span>${esc(l.name)}</span><b>${overviewPercent(values[i])}</b></div>`).join('')}</div>
        <p>ชัยภูมิ ปี 2569: ${overviewNumbers(current)} • ${esc(current.formula)}</p>
        <p class="bench-note">${esc(g.source)}</p></section>`;
    }).join('')}</div>`;
}
function benchmarkOverview(){
  return `<div class="bench-dashboard age-overview">${benchmarkAgeSwitch()}
    <section class="bench-card age-overview-heading"><div><div class="bench-kicker">ชัยภูมิ ปี ${AGE_OVERVIEW.year}</div><h2>${AGE_OVERVIEW.title}</h2><p>ตัวชี้วัดสุขภาพช่องปากด้านบน · สภาวะและพฤติกรรมเสี่ยงด้านล่าง</p></div></section>
    <div class="age-overview-grid">${AGE_OVERVIEW.groups.map(group=>{
      const g=ageOverviewData(group.age);
      return `<section class="bench-card age-overview-card" data-overview-age="${g.age}">
        <header class="age-overview-card-head"><img src="assets/clay/${g.icon}.svg" alt="" width="48" height="48"><div><h2>${esc(g.title)}</h2><p>${esc(g.subtitle)}</p></div><span>สำรวจ ${fmt(g.count)} คน</span></header>
        <div class="age-overview-kpis">${g.primary.map(m=>`<div class="age-overview-kpi"><h3>${esc(m.label)}</h3><strong>${overviewPercent(m.value)}</strong><span>${overviewNumbers(m)}</span><small>${esc(m.formula)}</small></div>`).join('')}</div>
        ${g.combined?`<div class="age-overview-joint"><span>${esc(g.combined.label)}</span><b>${overviewPercent(g.combined.value)}</b><small>${overviewNumbers(g.combined)}</small></div>`:''}
        <div class="age-overview-risks"><h3>${esc(g.risk_title)}</h3>${g.risks.map(m=>`<div class="age-overview-risk${m.id==='white'?' white-spot-risk':''}"><div><span>${esc(m.label)}</span><b>${overviewPercent(m.value)}</b></div><div class="age-overview-track" role="img" aria-label="${esc(m.label)} ${overviewPercent(m.value)} • จำนวนที่พบ ${fmt(m.found)} คน จาก ${fmt(m.n)} คน"><i style="width:${m.value??0}%"></i></div><small>พบ ${fmt(m.found)} คน • ตัวหาร n=${fmt(m.n)}</small></div>`).join('')}</div>
        <div class="age-overview-scale" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
        <button class="secondary age-overview-detail" type="button" data-overview-detail="${g.age}">ดูผลเปรียบเทียบ${esc(g.title)}</button>
      </section>`;
    }).join('')}</div>
    ${cavityHistory()}
    <section class="bench-card age-overview-notes"><h3>นิยามและการอ่านข้อมูล</h3><p>Caries Free = ผุ ถอน อุด รวมเป็น 0 • Cavity Free ใช้เกณฑ์เดิมของระบบ คือ ผุ + ถอน = 0 (อนุญาตให้มีฟันอุด) • คู่สบฟันหลัง ≥4 คู่รวมคู่สบฟันเทียม</p><p>${AGE_OVERVIEW.note}</p></section>
  </div>`;
}
function benchmark(){
  if(benchmarkAge==="all")return benchmarkOverview();
  const {levels,metrics,count}=benchmarkData(),main=metrics[0],metric=metrics[benchmarkMetric];
  const group=benchmarkGroup(),ageName=group.label||'เด็กอายุ 3 ปี',elderly=benchmarkAge==='60-74';
  const mainValue=main.values[0],share=elderly?mainValue:metrics[1].values[0];
  const other=elderly?(share==null?null:100-share):mainValue;
  const shareLabel=elderly?'มีฟันใช้งาน ≥20 ซี่':'ปราศจากฟันผุ',otherLabel=elderly?'มีฟันใช้งาน <20 ซี่':'มีประสบการณ์ฟันผุ';
  const actions=group.actions||['ให้หน่วยสำรวจติดตามเด็กที่พบฟันผุแต่ยังไม่ได้รักษา และรายงานผลแยกรายอำเภอ','ใช้ข้อมูลรายหน่วยเพื่อจัดลำดับพื้นที่ป้องกัน โดยดูความครบถ้วนและจำนวนผู้ตรวจควบคู่กัน'];
  const notes=benchmarkAge==='3'?['ฟันผุที่ยังไม่ได้รักษาใช้ d > 0 โดยนับเฉพาะค่า d ที่เป็นจำนวนเต็ม 0–20',...group.notes]:group.notes;
  return `<div class="bench-dashboard">
    ${benchmarkAgeSwitch()}
    ${benchmarkBrief(levels,metrics,count,ageName,actions)}
    <section class="bench-card bench-toolbar"><div><h2>สุขภาพช่องปาก${esc(ageName)}</h2><p>${levels.map(l=>esc(l.name)).join(' → ')}</p></div>
      <div class="bench-tabs" role="group" aria-label="เลือกตัวชี้วัดสำหรับกราฟแท่ง">${metrics.map((m,i)=>`<button type="button" data-bench-metric="${i}" aria-pressed="${i===benchmarkMetric}">${esc(m.tab||m.name)}</button>`).join('')}</div></section>
    <div class="bench-mosaic">
      <section class="bench-card bench-main"><div class="bench-kicker">เปรียบเทียบชัยภูมิ ปี 2569 กับค่าอ้างอิง</div><h2>${metric.name}</h2>${benchmarkPlot(metric,levels)}<p class="bench-note">— หมายถึงไม่มีค่าเทียบ</p></section>
      <section class="bench-card bench-share"><div class="bench-kicker">${esc(levels[0].name)}</div><h2>${elderly?'สัดส่วนผู้มีฟันแท้ใช้งาน ≥20 ซี่':'สัดส่วนประสบการณ์ฟันผุ'}</h2>
        <div class="bench-ring${share==null?' bench-ring-empty':''}" style="--share:${other??0}%" role="img" aria-label="${shareLabel} ${benchmarkFormat(share,'%')} • ${otherLabel} ${benchmarkFormat(other,'%')}"><span><strong>${share==null?'—':benchmarkFormat(share,'%')}</strong></span></div>
        <div class="bench-legend"><div><i></i> ${shareLabel} <b>${benchmarkFormat(share,'%')}</b></div><div><i></i> ${otherLabel} <b>${benchmarkFormat(other,'%')}</b></div></div><p class="bench-note">ตัวหาร n=${fmt(main.n)}</p></section>
      <section class="bench-card bench-feature"><div class="bench-kicker">${esc(levels[0].name)}</div><h2>${esc(metrics[2].name)}</h2><div class="bench-hero-value"><small>${esc(ageName)}</small><strong>${metrics[2].values[0]==null?'—':benchmarkFormat(metrics[2].values[0],metrics[2].unit)}</strong></div><p class="bench-note">ตัวหาร n=${fmt(metrics[2].n)}</p></section>
      <section class="bench-card bench-data"><div class="bench-kicker">ข้อมูลในระบบและรายงานอ้างอิง</div><h2>ตารางเปรียบเทียบตัวชี้วัด</h2>
        <div class="bench-table"><table><thead><tr><th scope="col">ตัวชี้วัด</th>${levels.map((l,i)=>`<th scope="col">${l.name}<small>${esc(l.year)}${i===0?' • '+fmt(count)+' คน':''}</small></th>`).join('')}</tr></thead><tbody>${metrics.map(m=>`<tr><th scope="row">${m.name}</th>${m.values.map((v,i)=>`<td>${benchmarkFormat(v,m.unit)}${i===0?'<small>n='+fmt(m.n)+'</small>':''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      <section class="bench-card bench-gap"><div class="bench-kicker">ส่วนต่างจากชัยภูมิ ปี 2569</div><h2>${esc(main.name)} เทียบค่าอ้างอิง</h2>
        ${main.values.slice(1).map((v,i)=>{
          const gap=mainValue==null||v==null?null:Number((mainValue-v).toFixed(2));
          const name=levels[i+1].name;
          return `<div class="bench-difference"><strong>${gap==null?'—':Math.abs(gap).toFixed(2)}</strong><span>${gap==null?name+': ไม่มีค่าเทียบ':`จุดร้อยละ<br>${gap<0?'ต่ำกว่า':gap>0?'สูงกว่า':'เท่ากับ'}${name}`}</span></div>`;
        }).join('')}
        <p class="bench-note">เปรียบเทียบข้อมูลคนละปี</p></section>
    </div>
    <details class="bench-card bench-sources"><summary>แหล่งข้อมูลและข้อควรอ่าน</summary><ol>${levels.map(l=>`<li>${l.name}: ${l.source}</li>`).join('')}</ol><ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></details>
  </div>`;
}
function bindBenchmark(){
  document.querySelectorAll('[data-bench-age],[data-overview-detail]').forEach(button=>button.addEventListener('click',()=>{
    benchmarkAge=button.dataset.benchAge||button.dataset.overviewDetail;
    benchmarkMetric=0;
    render();
    document.querySelector('[data-bench-age][aria-pressed="true"]')?.focus({preventScroll:true});
  }));
  document.querySelectorAll('[data-bench-metric]').forEach(button=>button.addEventListener('click',()=>{
    benchmarkMetric=Number(button.dataset.benchMetric);
    const {metrics,levels}=benchmarkData(),metric=metrics[benchmarkMetric];
    document.querySelector('.bench-main h2').textContent=metric.name;
    document.querySelector('.bench-plot').outerHTML=benchmarkPlot(metric,levels);
    document.querySelectorAll('[data-bench-metric]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }));
}
function render(){const titles={benchmark:"แดชบอร์ดวิเคราะห์ข้อมูล",overview:"ภาพรวมระดับพื้นที่",policy:"สรุปผลเชิงนโยบาย",coverage:"การมีข้อมูลแต่ละอำเภอ",age3:"เด็กปฐมวัย 3 ปี",age12:"เด็ก 12 ปี",age60:"ผู้สูงอายุ 60–74 ปี",data:"ศูนย์จัดการข้อมูลและส่งออก"},ageMap={overview:"all",age3:"3",age12:"12",age60:"60-74"};if(ageMap[state.view])state.age=ageMap[state.view];$("#pageTitle").textContent=titles[state.view];$("#ageFilter").value=state.age;$(".filters").classList.toggle("benchmark-hidden",state.view==="benchmark");$("#ageFilter").disabled=false;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===state.view));const views={benchmark,overview,policy,coverage:()=>`<article class="card"><h2>ความครบถ้วนของข้อมูลแต่ละพื้นที่</h2><div class="hint">เขียว = ครบเป้าหมาย • แดง = ยังไม่ครบหรือยังไม่มีข้อมูล</div>${coverageTable(filtered(true))}</article>`,age3:()=>ageView("3"),age12:()=>ageView("12"),age60:()=>ageView("60-74"),data:dataCenter};$("#content").innerHTML=views[state.view]();bindDynamic();if(state.view==="benchmark")bindBenchmark()}
function exportCsv(){const rows=coverageRows(filtered(true)),head=["อำเภอ","หน่วยสำรวจ","3 ปี","12 ปี","60-74 ปี"],csv=[head,...rows.map(r=>[r.district,r.unit,r["3"],r["12"],r["60-74"]])].map(row=>row.map(x=>`"${String(x).replaceAll('"','""')}"`).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="oral-survey-summary.csv";a.click();URL.revokeObjectURL(a.href)}
function bindDynamic(){document.querySelectorAll(".bar[data-age]").forEach(b=>b.addEventListener("click",()=>{state.age=b.dataset.age;state.district=b.dataset.district;$("#ageFilter").value=state.age;refreshFilterOptions();state.view=state.age==="3"?"age3":"age12";render()}));document.querySelectorAll(".kpi[data-indicator]").forEach(card=>{const open=()=>openIndicatorDetail(state.view==="age3"?"3":"12",card.dataset.indicator);card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}})});$("#csvBtn")?.addEventListener("click",exportCsv)}
async function init(){const payload=await fetch("data.json").then(r=>{if(!r.ok)throw new Error("โหลดข้อมูลไม่สำเร็จ");return r.json()});DATA=payload.buckets;$("#updatedAt").textContent=`อัปเดต ${new Date(payload.generated_at).toLocaleString("th-TH")}`;for(let n=25;n<=125;n+=5)$("#zoom").add(new Option(`${n}%`,n));$("#zoom").value="60";$("#zoom").onchange=e=>{localStorage.setItem("oralZoom",e.target.value);document.documentElement.style.fontSize=`${16*e.target.value/100}px`};$("#zoom").onchange({target:$("#zoom")});$("#nav").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(!b)return;state.view=b.dataset.view;const ageMap={overview:"all",age3:"3",age12:"12",age60:"60-74"};if(ageMap[state.view])state.age=ageMap[state.view];render()});$("#printBtn").onclick=()=>window.print();$("#ageFilter").onchange=e=>{state.age=e.target.value;state.view={all:"overview","3":"age3","12":"age12","60-74":"age60"}[state.age];refreshFilterOptions();render()};for(const [id,key] of [["districtFilter","district"],["unitFilter","unit"]])$("#"+id).onchange=e=>{state[key]=e.target.value;if(key==="district")state.unit="";refreshFilterOptions();render()};$("#searchFilter").oninput=e=>{state.query=e.target.value.trim().toLocaleLowerCase("th");render()};$("#resetFilters").onclick=()=>{state.view="overview";state.age="all";state.district="";state.unit="";state.query="";$("#ageFilter").value="all";$("#searchFilter").value="";refreshFilterOptions();render()};refreshFilterOptions();render()}
init().catch(error=>{$("#content").innerHTML=`<div class="card empty">${esc(error.message)}</div>`});
