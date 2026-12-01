const KEY="neo_wifi_settings_v1", HIST="neo_wifi_history_v1", LAST="neo_wifi_last_v1";
export const storage={
  getSettings(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return{}}},
  saveSettings(v){localStorage.setItem(KEY,JSON.stringify(v))},
  getHistory(){try{return JSON.parse(localStorage.getItem(HIST)||"[]")}catch{return[]}},
  saveHistory(v){localStorage.setItem(HIST,JSON.stringify(v.slice(0,50)))},
  getLast(){try{return JSON.parse(localStorage.getItem(LAST)||"null")}catch{return null}},
  saveLast(v){localStorage.setItem(LAST,JSON.stringify(v))}
};
