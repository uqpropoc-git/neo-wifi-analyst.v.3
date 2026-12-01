import {storage} from "./storage.js";
import {api,ping} from "./api.js";
import {demoNetworks,normalizeNetworks,tryBrowserScan} from "./scanner.js";
import {analyze,signalClass,signalLabel} from "./wifi-analyzer.js";

let networks=[], analysis=null, charts={};

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];

function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200)}
function navigate(page){
  $$(".page").forEach(x=>x.classList.remove("active")); $(`#page-${page}`).classList.add("active");
  $$(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===page));
  $("#pageTitle").textContent=page==="dashboard"?"Dashboard":page.replaceAll("-"," ").replace(/\b\w/g,c=>c.toUpperCase());
  $("#sidebar").classList.remove("open");
  if(page==="device")renderDevice();
  if(page==="reports")renderReport();
}
function setNetworks(data,source="local"){
  networks=normalizeNetworks(data); analysis=analyze(networks);
  storage.saveLast({id:crypto.randomUUID?.()||String(Date.now()),timestamp:new Date().toISOString(),networks,analysis,source});
  const h=storage.getHistory(); h.unshift({id:storage.getLast().id,timestamp:storage.getLast().timestamp,networks,analysis});
  storage.saveHistory(h);
  renderAll(); toast(`Scan selesai: ${networks.length} network`);
}
function renderAll(){
  $("#statTotal").textContent=networks.length;
  $("#stat24").textContent=analysis?.groups["2.4 GHz"].length||0;
  $("#stat5").textContent=analysis?.groups["5 GHz"].length||0;
  $("#stat6").textContent=analysis?.groups["6 GHz"].length||0;
  $("#statBest24").textContent=analysis?.recommendations["2.4 GHz"]?.[0]?.channel||"—";
  $("#healthScore").textContent=analysis?.health??"—";
  renderBest(); renderNetworks(); renderChannels("2.4 GHz"); renderRecommendations(); renderHistory(); renderReport(); renderCharts();
  const last=storage.getLast(); $("#latestSummary").innerHTML=last?`<div><b>${new Date(last.timestamp).toLocaleString("id-ID")}</b></div><div class="muted">${networks.length} network teranalisis • health ${analysis.health}/100</div>`:"No scan yet.";
}
function renderBest(){
  const bands=["2.4 GHz","5 GHz","6 GHz"];
  $("#bestChannels").innerHTML=bands.map(b=>{
    const r=analysis?.recommendations[b]?.[0]; return `<div class="rec-row"><div><span>${b}</span><strong>Channel ${r?.channel??"—"}</strong></div><b>${r?.score??0}/100</b></div>`
  }).join("");
}
function renderNetworks(){
  const q=($("#networkSearch")?.value||"").toLowerCase(), band=$("#bandFilter")?.value||"all";
  const rows=networks.filter(n=>(band==="all"||n.band===band)&&(`${n.ssid} ${n.bssid}`).toLowerCase().includes(q));
  $("#networkTable").innerHTML=rows.map(n=>`<tr><td><b>${esc(n.ssid)}</b></td><td>${esc(n.bssid)}</td><td class="signal ${signalClass(n.rssi)}">${n.rssi} dBm</td><td>${n.channel||"—"}</td><td>${n.band}</td><td>${n.channelWidth} MHz</td><td>${esc(n.security)}</td><td class="signal ${signalClass(n.rssi)}">${signalLabel(n.rssi)}</td></tr>`).join("")||`<tr><td colspan="8">No networks found.</td></tr>`;
}
function renderChannels(band){
  const rows=analysis?.groups[band]||[];
  const max=Math.max(1,...rows.map(n=>Math.abs(n.rssi)));
  $("#channelCards").innerHTML=(analysis?.recommendations[band]||[]).map((r,i)=>`<div class="card"><div class="eyebrow">${i===0?"BEST":"ALTERNATIVE"}</div><h3>Channel ${r.channel}</h3><div class="channel-number">${r.score}</div><div class="muted">Recommendation score / 100</div><p class="reason">${r.sameCount} network menggunakan channel ini. Lower density and overlap is preferred.</p></div>`).join("");
  renderRFChart(band);
}
function renderRecommendations(){
  const bands=["2.4 GHz","5 GHz","6 GHz"];
  $("#recommendationCards").innerHTML=bands.map(b=>analysis?.recommendations[b]?.map((r,i)=>`<div class="recommend-card ${i===0?"best":""}"><div class="eyebrow">${b} • ${i===0?"BEST":"ALTERNATIVE"}</div><h3>Channel</h3><div class="channel-number">${r.channel}</div><div class="score">${r.score}/100</div><div class="reason">${r.sameCount} same-channel network(s). Recommendation is calculated from current scan density, signal and overlap heuristics.</div></div>`).join("")).join("");
}
function renderHistory(){
  $("#historyTable").innerHTML=storage.getHistory().map(h=>`<tr><td>${h.id.slice(0,8)}</td><td>${new Date(h.timestamp).toLocaleString("id-ID")}</td><td>${h.networks.length}</td><td>${h.analysis.groups["2.4 GHz"].length}</td><td>${h.analysis.groups["5 GHz"].length}</td><td>${h.analysis.groups["6 GHz"].length}</td><td>${h.analysis.recommendations["2.4 GHz"][0]?.channel||"—"}</td><td><button class="text-btn" data-history="${h.id}">View</button></td></tr>`).join("")||`<tr><td colspan="8">No history.</td></tr>`;
}
function renderDevice(){
  const c=navigator.connection;
  const items={
    "Browser":navigator.userAgent,
    "Platform":navigator.platform,
    "Language":navigator.language,
    "Online":navigator.onLine?"Online":"Offline",
    "Screen":`${screen.width} × ${screen.height}`,
    "Viewport":`${innerWidth} × ${innerHeight}`,
    "Device Pixel Ratio":devicePixelRatio,
    "Connection":c?.effectiveType||"N/A",
    "Downlink":c?.downlink?`${c.downlink} Mbps`:"N/A",
    "Save Data":c?.saveData?"Yes":"No",
    "Cookies":navigator.cookieEnabled?"Enabled":"Disabled",
    "Timezone":Intl.DateTimeFormat().resolvedOptions().timeZone
  };
  $("#deviceGrid").innerHTML=Object.entries(items).map(([k,v])=>`<div class="info-item"><label>${k}</label><strong>${esc(String(v))}</strong></div>`).join("");
}
function renderReport(){
  const a=analysis||{health:0,groups:{"2.4 GHz":[],"5 GHz":[],"6 GHz":[]},recommendations:{"2.4 GHz":[],"5 GHz":[],"6 GHz":[]}};
  const rec=b=>a.recommendations[b]?.[0]?.channel??"—";
  $("#reportPreview").innerHTML=`<div class="report-header"><div class="eyebrow">NEO WIFI ANALYST</div><h2>Wireless Network Analysis Report</h2><p>Generated ${new Date().toLocaleString("id-ID")}</p></div>
  <div class="report-section"><h3>Executive Summary</h3><p>Current dataset contains <b>${networks.length}</b> networks. Wireless Health Score: <b>${a.health}/100</b>.</p></div>
  <div class="grid-3"><div class="stat-card"><span>2.4 GHz</span><strong>${a.groups["2.4 GHz"].length}</strong></div><div class="stat-card"><span>5 GHz</span><strong>${a.groups["5 GHz"].length}</strong></div><div class="stat-card"><span>6 GHz</span><strong>${a.groups["6 GHz"].length}</strong></div></div>
  <div class="report-section"><h3>Recommended Channels</h3><ul><li>2.4 GHz: Channel ${rec("2.4 GHz")}</li><li>5 GHz: Channel ${rec("5 GHz")}</li><li>6 GHz: Channel ${rec("6 GHz")}</li></ul></div>
  <div class="report-section"><h3>Network Inventory</h3><table><thead><tr><th>SSID</th><th>RSSI</th><th>Channel</th><th>Band</th><th>Width</th></tr></thead><tbody>${networks.map(n=>`<tr><td>${esc(n.ssid)}</td><td>${n.rssi} dBm</td><td>${n.channel}</td><td>${n.band}</td><td>${n.channelWidth} MHz</td></tr>`).join("")}</tbody></table></div>`;
}
function renderCharts(){
  if(typeof Chart==="undefined")return;
  const counts=[1,6,11].map(c=>networks.filter(n=>n.band==="2.4 GHz"&&n.channel===c).length);
  charts.channel?.destroy(); charts.channel=new Chart($("#channelChart"),{type:"bar",data:{labels:["Ch 1","Ch 6","Ch 11"],datasets:[{label:"Networks",data:counts}]},options:{responsive:true,plugins:{legend:{display:false}}}});
  const bins={Excellent:0,Good:0,Fair:0,Weak:0,"Very Weak":0}; networks.forEach(n=>bins[signalLabel(n.rssi)]++);
  charts.rssi?.destroy(); charts.rssi=new Chart($("#rssiChart"),{type:"doughnut",data:{labels:Object.keys(bins),datasets:[{data:Object.values(bins)}]},options:{responsive:true}});
}
function renderRFChart(band){
  if(typeof Chart==="undefined")return;
  charts.rf?.destroy();
  const rows=analysis?.groups[band]||[];
  charts.rf=new Chart($("#rfChart"),{type:"scatter",data:{datasets:rows.map(n=>({label:n.ssid,data:[{x:n.channel,y:n.rssi}],pointRadius:Math.max(5,Math.min(16,Number(n.channelWidth||20)/5))}))},options:{responsive:true,scales:{x:{title:{display:true,text:"Channel"}},y:{title:{display:true,text:"RSSI (dBm)"},min:-100,max:-20}}}});
}
function esc(v){return String(v).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}

async function runScan(mode="demo"){
  $("#scannerState").textContent="● Scanning...";
  $("#scanHeadline").textContent="Analyzing wireless environment...";
  $("#scanProgress").style.width="10%";
  await new Promise(r=>setTimeout(r,350)); $("#scanProgress").style.width="45%";
  try{
    let data;
    if(mode==="browser") data=await tryBrowserScan();
    else if(mode==="import") return;
    else data=demoNetworks();
    await new Promise(r=>setTimeout(r,400)); $("#scanProgress").style.width="80%";
    setNetworks(data,mode); $("#scanProgress").style.width="100%"; $("#scanHeadline").textContent="Scan complete";
  }catch(e){toast(e.message);$("#scanHeadline").textContent="Scan unavailable";$("#scanProgress").style.width="0%"}
  finally{$("#scannerState").textContent="● Scanner Ready"}
}
async function saveSettings(){
  storage.saveSettings({apiUrl:$("#apiUrl").value.trim(),apiToken:$("#apiToken").value.trim(),regDomain:$("#regDomain").value,theme:$("#theme").value});
  applyTheme(); toast("Settings saved.");
}
function applyTheme(){const t=storage.getSettings().theme||"light";document.body.classList.toggle("dark",t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))}
async function testApi(){const r=await ping();toast(r.success?"API connection OK":"API: "+r.error);$("#backendStatus").textContent=r.success?"Backend online":"Backend offline"}
function init(){
  const s=storage.getSettings(); $("#apiUrl").value=s.apiUrl||"";$("#apiToken").value=s.apiToken||"";$("#regDomain").value=s.regDomain||"Indonesia";$("#theme").value=s.theme||"light";applyTheme();
  $$(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.page));
  $$("[data-page-jump]").forEach(b=>b.onclick=()=>navigate(b.dataset.pageJump));
  $("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("open");
  $("#scanBtn").onclick=()=>navigate("scanner");
  $("#demoScanBtn").onclick=()=>runScan("demo");
  $("#scannerStart").onclick=()=>runScan("browser");
  $("#scannerDemo").onclick=()=>runScan("demo");
  $("#importBtn").onclick=()=>$("#jsonFile").click();
  $("#jsonFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{setNetworks(JSON.parse(await f.text()),"import")}catch{toast("JSON tidak valid.")}};
  $("#networkSearch").oninput=renderNetworks;$("#bandFilter").onchange=renderNetworks;
  $$("#channelTabs .tab").forEach(b=>b.onclick=()=>{$$("#channelTabs .tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderChannels(b.dataset.band)});
  $("#saveSettings").onclick=saveSettings;$("#testApi").onclick=testApi;$("#pdfBtn").onclick=()=>window.print();
  renderAll();renderDevice();testApi();
}
init();
