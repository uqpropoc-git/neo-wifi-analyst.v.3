const nonOverlap24=[1,6,11];
export function getBand(n){
  if(n.band) return n.band;
  const f=Number(n.frequency||0);
  if(f>=5925) return "6 GHz";
  if(f>=4900) return "5 GHz";
  return "2.4 GHz";
}
export function signalClass(rssi){
  const r=Number(rssi);
  if(r>=-50)return"excellent"; if(r>=-60)return"good"; if(r>=-70)return"fair"; if(r>=-80)return"weak"; return"very-weak";
}
export function signalLabel(rssi){
  return {excellent:"Excellent",good:"Good",fair:"Fair",weak:"Weak","very-weak":"Very Weak"}[signalClass(rssi)];
}
function channelDistance(a,b){return Math.abs(Number(a)-Number(b))}
export function channelScore(channel, networks, band){
  const same=networks.filter(n=>getBand(n)===band && Number(n.channel)===Number(channel));
  let penalty=same.length*18;
  networks.filter(n=>getBand(n)===band).forEach(n=>{
    const d=channelDistance(channel,n.channel);
    const width=Number(n.channelWidth||20);
    const overlapRange=band==="2.4 GHz" ? Math.max(1,width/20) : Math.max(.5,width/40);
    if(d<=overlapRange && d>0) penalty += Math.max(0,12-d*4);
    penalty += Math.max(0,(-Number(n.rssi||-90)-55)/4);
  });
  const score=Math.max(0,Math.min(100,Math.round(100-penalty)));
  return {channel,score,sameCount:same.length};
}
export function recommend(networks,band){
  const candidates=band==="2.4 GHz"?nonOverlap24:
    band==="5 GHz"?[36,40,44,48,52,56,60,64,100,104,108,112,116,120,124,128,132,136,140,149,153,157,161,165]:
    [1,5,9,13,17,21,25,29,33,37,41,45,49,53,57,61,65,69,73,77,81,85,89,93,97,101,105,109,113,117,121,125,129,133,137,141,145,149,153,157,161,165];
  return candidates.map(c=>channelScore(c,networks,band)).sort((a,b)=>b.score-a.score).slice(0,3);
}
export function analyze(networks){
  const groups={"2.4 GHz":[],"5 GHz":[],"6 GHz":[]};
  networks.forEach(n=>{n.band=getBand(n); n.signalQuality=signalLabel(n.rssi); groups[n.band]?.push(n)});
  const rec={};
  Object.keys(groups).forEach(b=>rec[b]=recommend(networks,b));
  const avg=networks.length?networks.reduce((s,n)=>s+Number(n.rssi||-90),0)/networks.length:-90;
  const densityPenalty=Math.min(50,networks.length*2);
  const health=Math.max(0,Math.min(100,Math.round(((avg+90)/60*100)-densityPenalty+35)));
  return {groups,recommendations:rec,health};
}
