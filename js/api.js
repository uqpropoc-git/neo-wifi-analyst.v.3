import {storage} from "./storage.js";
export async function api(action,payload={}){
  const s=storage.getSettings();
  if(!s.apiUrl) throw new Error("API URL belum dikonfigurasi.");
  const body=JSON.stringify({action,token:s.apiToken||"",payload});
  const res=await fetch(s.apiUrl,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body});
  const data=await res.json();
  if(!data.success) throw new Error(data.error||"API error");
  return data;
}
export async function ping(){
  const s=storage.getSettings();
  if(!s.apiUrl) return {success:false,error:"API URL belum dikonfigurasi."};
  try{return await api("ping")}catch(e){return{success:false,error:e.message}}
}
