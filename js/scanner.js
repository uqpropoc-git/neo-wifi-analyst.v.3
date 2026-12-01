import {storage} from "./storage.js";
export function normalizeNetworks(arr){
  return arr.map((n,i)=>({
    id:n.id||crypto.randomUUID?.()||String(Date.now()+i),
    ssid:n.ssid||"(Hidden SSID)",
    bssid:n.bssid||"N/A",
    rssi:Number(n.rssi??-90),
    channel:Number(n.channel??0),
    frequency:n.frequency??"",
    band:n.band||"",
    channelWidth:Number(n.channelWidth??20),
    security:n.security||"Unknown",
    standard:n.standard||"N/A",
    maxRate:n.maxRate||"N/A",
    vendor:n.vendor||"N/A",
    noise:n.noise??"N/A",
    source:n.source||"import"
  }));
}
export function demoNetworks(){
  return normalizeNetworks([
    {ssid:"Office-WiFi",bssid:"00:11:22:33:44:01",rssi:-48,channel:1,frequency:2412,band:"2.4 GHz",channelWidth:20,security:"WPA2/WPA3",standard:"802.11ax",maxRate:"574 Mbps",vendor:"AP Vendor",source:"demo"},
    {ssid:"Guest-WiFi",bssid:"00:11:22:33:44:02",rssi:-67,channel:6,frequency:2437,band:"2.4 GHz",channelWidth:20,security:"WPA2",standard:"802.11n",maxRate:"144 Mbps",source:"demo"},
    {ssid:"MeetingRoom",bssid:"00:11:22:33:44:03",rssi:-73,channel:11,frequency:2462,band:"2.4 GHz",channelWidth:20,security:"WPA2",standard:"802.11n",maxRate:"144 Mbps",source:"demo"},
    {ssid:"Office-5G",bssid:"00:11:22:33:44:04",rssi:-43,channel:44,frequency:5220,band:"5 GHz",channelWidth:80,security:"WPA2/WPA3",standard:"802.11ax",maxRate:"1201 Mbps",source:"demo"},
    {ssid:"Guest-5G",bssid:"00:11:22:33:44:05",rssi:-61,channel:48,frequency:5240,band:"5 GHz",channelWidth:80,security:"WPA2",standard:"802.11ac",maxRate:"866 Mbps",source:"demo"},
    {ssid:"Lobby-5G",bssid:"00:11:22:33:44:06",rssi:-78,channel:149,frequency:5745,band:"5 GHz",channelWidth:40,security:"WPA2",standard:"802.11n",maxRate:"300 Mbps",source:"demo"},
    {ssid:"WiFi-6E",bssid:"00:11:22:33:44:07",rssi:-50,channel:37,frequency:6135,band:"6 GHz",channelWidth:160,security:"WPA3",standard:"802.11ax",maxRate:"2402 Mbps",source:"demo"},
    {ssid:"IoT-6E",bssid:"00:11:22:33:44:08",rssi:-70,channel:53,frequency:6265,band:"6 GHz",channelWidth:80,security:"WPA3",standard:"802.11ax",maxRate:"1201 Mbps",source:"demo"},
    {ssid:"Printer",bssid:"00:11:22:33:44:09",rssi:-58,channel:6,frequency:2437,band:"2.4 GHz",channelWidth:20,security:"WPA2",standard:"802.11n",maxRate:"72 Mbps",source:"demo"},
    {ssid:"AP-Lobby",bssid:"00:11:22:33:44:10",rssi:-64,channel:44,frequency:5220,band:"5 GHz",channelWidth:80,security:"WPA2/WPA3",standard:"802.11ax",maxRate:"1201 Mbps",source:"demo"}
  ]);
}
export async function tryBrowserScan(){
  if(!navigator.wifi) throw new Error("Browser tidak menyediakan WiFi scanning API universal.");
  throw new Error("WiFi scanning API tersedia secara eksperimental namun belum diimplementasikan pada browser target.");
}
