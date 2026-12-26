let lang="ja"; try{lang=localStorage.getItem("kigyo-joho-lang")==="en"?"en":"ja";}catch(e){}
const I18N={
 ja:{sort:"並び順",addCompany:"企業を追加",edit:"編集",search:"企業を検索",notObtained:"未取得",
  tabs:{overview:"概要",business:"事業内容",press:"プレスリリース",jobs:"求人",hiring:"採用・働き方",tech:"技術・面接対策",compare:"43社比較",links:"公式リンク"},
  overview:"会社概要",financials:"業績・財務サマリ",hq:"本社",founded:"設立",employees:"従業員数",capital:"資本金",representative:"代表",listing:"上場区分",industry:"業界",
  business:"事業内容",press:"プレスリリース一覧",jobs:"求人一覧",hiring:"採用情報",workstyle:"働き方指標",avgSalary:"平均年収",overtime:"残業",paidLeave:"有給",
  tech:"技術スタック・開発環境",memo:"面接対策メモ",links:"公式リンク集",corporate:"コーポレート",recruit:"採用",ir:"IR",pressLink:"プレスリリース",
  sortSales:"売上順",sortName:"名前順",sortIndustry:"業界順",sortEmployees:"従業員数順",noData:"データがありません",source:"出典",
  psSummary:"要約",psOutlook:"今後の展開",psUnique:"独自アプローチ",psSource:"公式ページを見る",revenue:"売上推移",profit:"営業利益推移",segments:"事業構成",highlights:"ポイント",kantoYes:"関東拠点あり",kantoNo:"関東拠点なし",detail:"詳しく読む",compareSalary:"平均年収 万円",compareOvertime:"月平均残業 時間",compareEmployees:"従業員数 人",compareNote:"詳細は各社ページ参照。",manYen:"万円",hours:"時間",jobSalary:"年収",jobReq:"必要条件",formal:"正式名称",salaryRef:"30代同職務の公開集計",salaryOfficial:"公式求人の年収"},
 en:{sort:"Sort",addCompany:"Add company",edit:"Edit",search:"Search companies",notObtained:"Not obtained",
  tabs:{overview:"Overview",business:"Business",press:"Press releases",jobs:"Jobs",hiring:"Hiring & work style",tech:"Tech & interview",compare:"Compare 43",links:"Official links"},
  overview:"Company profile",financials:"Financial summary",hq:"Headquarters",founded:"Founded",employees:"Employees",capital:"Capital",representative:"Representative",listing:"Listing",industry:"Industry",
  business:"Business",press:"Press releases",jobs:"Job listings",hiring:"Hiring",workstyle:"Work-style indicators",avgSalary:"Average salary",overtime:"Overtime",paidLeave:"Paid leave",
  tech:"Tech stack / development environment",memo:"Interview preparation memo",links:"Official links",corporate:"Corporate",recruit:"Recruiting",ir:"IR",pressLink:"Press releases",
  sortSales:"By revenue",sortName:"By name",sortIndustry:"By industry",sortEmployees:"By employees",noData:"No data",source:"Source",
  psSummary:"Summary",psOutlook:"Outlook",psUnique:"Unique approach",psSource:"View official page",revenue:"Revenue trend",profit:"Operating profit trend",segments:"Business mix",highlights:"Key points",kantoYes:"Kanto office",kantoNo:"No Kanto office",detail:"Read details",compareSalary:"Avg salary (¥10k)",compareOvertime:"Overtime (h/month)",compareEmployees:"Employees",compareNote:"See each company page.",manYen:"×¥10k",hours:"h",jobSalary:"Salary",jobReq:"Requirements",formal:"Formal name",salaryRef:"Public data, same role in 30s",salaryOfficial:"Official listing salary"}
};
const t=()=>I18N[lang];
const loc=(o,f)=>lang==="en"&&o[f+"_en"]?o[f+"_en"]:(o[f]||"");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cleanText=s=>String(s??"").split(/(?<=。)/).filter(p=>!p.includes("名古屋")&&!p.includes("Nagoya")).join("").replace(/https?:\/\/\S+/g,"").replace(/（([^（）]{1,60})）/g,"、$1").replace(/\(([^()]{1,60})\)/g,", $1").replace(/\s+/g," ").trim();
function bullets(text,max){
  const parts=String(text||"").split(/(?<=。)|(?<=\. )/).map(x=>cleanText(x)).filter(Boolean);
  const list=max?parts.slice(0,max):parts;
  return list.length?`<ul class="bullets">${list.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:"";
}
function sourceLabel(u,i){
  const x=String(u).toLowerCase();
  let label=lang==="en"?"Reference":"参考資料";
  if(/recruit|career|jobs|hiring/.test(x))label=lang==="en"?"Recruiting page":"採用ページ";
  else if(/\/ir\/|investor|financial|securities|10-k|annual/.test(x))label=lang==="en"?"IR material":"IR資料";
  else if(/press|news|release/.test(x))label=lang==="en"?"Press release":"プレスリリース";
  else if(/\.pdf/.test(x))label=lang==="en"?"Official document":"公式資料";
  else if(/openwork|en-hyouban|vorkers|doda|rikunabi|mynavi|levtech|jac-recruitment|offers\.jp|axxis/.test(x))label=lang==="en"?"Reference article":"参考記事";
  return label+" "+(i+1);
}
let companies=(window.FALLBACK_COMPANIES||[]).slice();
let currentSlug=null,currentTab="overview",editingSlug=null;
try{const local=JSON.parse(localStorage.getItem("kigyo-joho-local")||"[]");for(const c of local){const i=companies.findIndex(x=>x.slug===c.slug);if(i>=0)companies[i]=c;else companies.push(c);}}catch(e){}

async function loadFromSupabase(){
  try{
    const res=await fetch("/api/companies");
    if(!res.ok)throw new Error(res.status);
    const data=await res.json();
    if(Array.isArray(data.companies)&&data.companies.length){
      const fb={};(window.FALLBACK_COMPANIES||[]).forEach(f=>fb[f.slug]=f);
      companies=data.companies.map(c=>{const f=fb[c.slug]||{};const m={...f,...c,formal_name:f.formal_name};for(const k of Object.keys(f))if(k.endsWith("_en")&&!m[k])m[k]=f[k];return m;});
      document.getElementById("source-name").textContent="Supabase (job_post)";
    }
  }catch(e){document.getElementById("source-name").textContent="公式サイト調査データ";}
}
function sorted(){
  const mode=document.getElementById("sort-select").value;
  const q=document.getElementById("search-input").value.trim().toLowerCase();
  let list=companies.filter(c=>!q||(c.name+" "+(c.name_en||"")+" "+(c.industry||"")).toLowerCase().includes(q));
  if(mode==="sales")list.sort((a,b)=>salesYen(b)-salesYen(a));
  else if(mode==="industry")list.sort((a,b)=>(a.industry||"").localeCompare(b.industry||"","ja"));
  else if(mode==="employees")list.sort((a,b)=>num(b.employees)-num(a.employees));
  else if(mode==="salary")list.sort((a,b)=>((window.VIZ||{})[b.slug]?.salary??-1)-((window.VIZ||{})[a.slug]?.salary??-1));
  else list.sort((a,b)=>(a.name||"").localeCompare(b.name||"","ja"));
  return list;
}
const salesYen=c=>{const r=(window.VIZ||{})[c.slug]?.revenue;if(!r||!r.values?.length)return -1;const v=r.values[r.values.length-1];const u=String(r.unit);return u.includes("ドル")?v*161.87:u.includes("ユーロ")?v*173.68:v;};
const num=s=>{const m=String(s||"").replace(/,/g,"").match(/[\d.]+/);return m?parseFloat(m[0]):0;};
function current(){return companies.find(c=>c.slug===currentSlug)||companies[0];}
function renderList(){
  const list=sorted();
  if(!list.find(c=>c.slug===currentSlug)&&list[0])currentSlug=list[0].slug;
  document.getElementById("company-list").innerHTML=list.map((c,i)=>
    `<button class="company-button ${c.slug===currentSlug?"active":""}" data-slug="${esc(c.slug)}" type="button">
      <span class="company-rank">${String(i+1).padStart(2,"0")}</span>
      <span><strong>${esc(loc(c,"name"))}</strong><small>${esc(loc(c,"industry"))}</small></span></button>`).join("");
  document.querySelectorAll(".company-button").forEach(b=>b.onclick=()=>{currentSlug=b.dataset.slug;render();});
  const act=document.querySelector(".company-button.active");
  if(act&&window.innerWidth<=768)act.scrollIntoView({block:"nearest",inline:"center"});
}
function kv(label,value){return `<div class="kv"><small>${esc(label)}</small><strong>${esc(value||t().notObtained)}</strong></div>`;}
function panel(title,body){return `<section class="panel"><h2>${esc(title)}</h2>${body}</section>`;}
function textPanel(title,text){return panel(title,text?`<p>${esc(text)}</p>`:`<p class="empty">${t().notObtained}</p>`);}
const viz=c=>(window.VIZ||{})[c.slug]||{};
const COLORS=["#3282b8","#7db9dd","#bbe1fa","#5b8db8","#4a9bcb","#9fd3f2"];
const fmt=n=>Number(n).toLocaleString("ja-JP");
function barChart(title,d,cls){
  if(!d||!d.values||!d.values.length)return "";
  const max=Math.max(...d.values.map(Math.abs));
  const labels=lang==="en"&&d.labels_en?d.labels_en:d.labels;
  const unit=lang==="en"&&d.unit_en?d.unit_en:d.unit;
  return panel(title+"（"+unit+"）",`<div class="bars">${d.values.map((v,i)=>
    `<div class="bar-row"><span>${esc(labels[i]||"")}</span><div class="bar-track"><div class="bar-fill ${cls||""}" style="width:${Math.max(3,Math.abs(v)/max*100)}%"></div></div><span class="bar-val">${fmt(v)}</span></div>`).join("")}</div>`);
}
function donut(title,segs){
  if(!segs||!segs.length)return "";
  const total=segs.reduce((a,s)=>a+s[1],0);let acc=0;const R=60,C=2*Math.PI*R;
  const circles=segs.map((s,i)=>{const frac=s[1]/total;const el=`<circle cx="75" cy="75" r="${R}" fill="none" stroke="${COLORS[i%COLORS.length]}" stroke-width="26" stroke-dasharray="${frac*C} ${C}" stroke-dashoffset="${-acc*C}" transform="rotate(-90 75 75)"/>`;acc+=frac;return el;}).join("");
  const legend=segs.map((s,i)=>`<span><i style="background:${COLORS[i%COLORS.length]}"></i>${esc(s[0])} <strong>${total>150?fmt(s[1]):s[1]+"%"}</strong></span>`).join("");
  return panel(title,`<div class="donut-wrap"><svg class="donut" viewBox="0 0 150 150" role="img">${circles}</svg><div class="legend">${legend}</div></div>`);
}
function gauge(label,value,display,max){
  if(value==null)return `<div class="gauge"><small>${esc(label)}</small><div class="big">${t().notObtained}</div></div>`;
  return `<div class="gauge"><small>${esc(label)}</small><div class="big">${esc(display)}</div><div class="meter"><i style="width:${Math.min(100,value/max*100)}%"></i></div></div>`;
}
function fold(text){return text?`<details class="fold"><summary>${t().detail}</summary>${bullets(text)}</details>`:"";}
function hero(c){
  const v=viz(c);if(!v.photo)return "";
  const badge=v.kanto?`<span class="badge nagoya">📍 ${t().kantoYes}：${esc(lang==="en"?v.kantoNote_en:v.kantoNote)}</span>`
    :`<span class="badge no-nagoya">📍 ${t().kantoNo}</span>`;
  return `<section class="hero"><img src="./${esc(v.photo)}" alt="${esc(loc(c,"name"))}">
    <div class="hero-body"><div class="badges"><span class="badge">${esc(loc(c,"industry"))}</span>${badge}</div>
    <h2>${esc(loc(c,"name"))}</h2><div class="photo-label">${esc(lang==="en"?v.photoLabel_en:v.photoLabel)}</div></div></section>`;
}
function statCards(c){
  const v=viz(c);
  const cards=[
    [t().employees,v.employeesLabel?(lang==="en"?v.employeesLabel_en:v.employeesLabel):c.employees],
    [v.salaryNote?(lang==="en"?"Average salary (company median)":"平均年収（全社中央値）"):t().avgSalary,v.salary?fmt(v.salary)+t().manYen:null],
    [t().overtime,v.overtime?v.overtime+t().hours:null],
    [t().paidLeave,v.paidLeave?v.paidLeave+"%":null],
    [t().capital,c.capital],[t().founded,c.founded]
  ].filter(([,x])=>x);
  return `<div class="stat-grid">${cards.map(([l,x],i)=>`<div class="stat-card ${i%2?"alt":""}"><small>${esc(l)}</small><div class="big">${esc(x)}</div></div>`).join("")}</div>`;
}
function marginPanel(c){
  const v=viz(c);
  if(!v.revenue||!v.profit||v.marginOk===false||v.revenue.unit!==v.profit.unit)return "";
  const rev=v.revenue.values[v.revenue.values.length-1],pro=v.profit.values[v.profit.values.length-1];
  if(!rev||pro==null)return "";
  const margin=Math.round(pro/rev*1000)/10;
  const label=lang==="en"?"Operating margin, latest":"営業利益率 直近期";
  return panel(label,`<div class="gauge-grid">${gauge(label,margin,margin+"%",30)}</div>`);
}
function highlights(c){
  const v=viz(c);const items=lang==="en"?v.highlights_en:v.highlights;
  if(!items||!items.length)return "";
  return panel(t().highlights,`<div class="highlight-grid">${items.map(h=>`<div class="highlight-card">${esc(h)}</div>`).join("")}</div>`);
}
const ICONS={
 business:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
 tech:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg>',
 memo:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
 hiring:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 15.3c1.6.7 2.7 2.2 3 4.7"/></svg>'};
function iconCard(icon,title,text){
  return `<div class="icon-card"><div class="ic">${ICONS[icon]||""}</div><h3>${esc(title)}</h3>${bullets(text,2)||`<p class="empty">${t().notObtained}</p>`}${fold(text)}</div>`;
}
function comparePanel(title,key,unit){
  const rows=companies.map(c=>({c,v:viz(c)[key]})).filter(r=>r.v!=null).sort((a,b)=>b.v-a.v);
  const max=Math.max(...rows.map(r=>r.v));
  return panel(title,rows.map(r=>`<div class="compare-row"><button type="button" data-goto="${esc(r.c.slug)}">${esc(loc(r.c,"name"))}</button><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2,r.v/max*100)}%"></div></div><span class="bar-val">${fmt(r.v)}${unit}</span></div>`).join(""));
}
function renderContent(){
  const c=current(); if(!c){document.getElementById("content").innerHTML="";return;}
  document.getElementById("company-title").textContent=loc(c,"name");
  document.getElementById("company-subtitle").textContent=loc(c,"industry");
  const el=document.getElementById("content");
  const v=viz(c);
  if(currentTab==="overview"){
    el.innerHTML=hero(c)+statCards(c)+highlights(c)
      +`<div class="chart-grid">${barChart(t().revenue,v.revenue)}${barChart(t().profit,v.profit,"profit")}</div>`
      +donut(t().segments,lang==="en"?v.segments_en:v.segments)
      +marginPanel(c)
      +panel(t().overview,`<div class="grid">
      ${c.formal_name?kv(t().formal,c.formal_name):""}${kv(t().industry,loc(c,"industry"))}${kv(t().hq,c.hq)}${kv(t().founded,c.founded)}
      ${kv(t().employees,c.employees)}${kv(t().capital,c.capital)}${kv(t().representative,c.representative)}
      ${kv(t().listing,c.listing)}</div>`)
      +panel(t().financials,fold(loc(c,"financials"))||`<p class="empty">${t().notObtained}</p>`);
  }else if(currentTab==="business"){
    el.innerHTML=hero(c)+highlights(c)+donut(t().segments,lang==="en"?v.segments_en:v.segments)
      +`<div class="icon-cards">${iconCard("business",t().business,loc(c,"business"))}</div>`;
  }else if(currentTab==="press"){
    const items=c.press_releases||[];
    el.innerHTML=panel(t().press,items.length?`<div class="card-grid">${items.map(p=>{
      const sum=loc(p,"summary"),out=loc(p,"outlook"),uni=loc(p,"unique_approach");
      const body=sum?`<div><span class="ps-label">${esc(t().psSummary)}</span>${bullets(sum)}</div>
        ${out?`<div><span class="ps-label ps-outlook">${esc(t().psOutlook)}</span>${bullets(out)}</div>`:""}
        ${uni?`<div><span class="ps-label ps-unique">${esc(t().psUnique)}</span>${bullets(uni)}</div>`:""}`
        :`<p class="empty">${esc(t().notObtained)}</p>`;
      return `<article class="press-card">${v.photo?`<div class="thumb"><img src="./${esc(v.photo)}" alt=""><span class="date">${esc(p.date||"")}</span></div>`:""}
        <div class="body"><h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(loc(p,"title"))}</a></h3>
        <div class="press-summary">${body}</div>
        <a class="press-source" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(t().psSource)} ↗</a></div></article>`;}).join("")}</div>`
      :`<p class="empty">${t().noData}</p>`);
  }else if(currentTab==="jobs"){
    const seenJob=new Set();
    const items=(c.jobs||[]).filter(j=>{const loc=j.location||"";if(loc.includes("名古屋"))return false;const k=j.url.split("#")[0]+"|"+j.title;if(seenJob.has(k))return false;seenJob.add(k);return true;});
    const salaryHtml=j=>{
      const official=cleanText(j.salary);
      const ref=(window.JOB_SALARY_REF||{})[j.url];
      if(official&&official!==t().notObtained&&official!=="未取得")
        return `<div class="job-salary"><small>${t().jobSalary}</small><strong>${esc(official)}</strong></div>`;
      if(ref&&ref.range)
        return `<div class="job-salary"><small>${t().jobSalary}</small><strong>${esc(ref.range)}</strong><a class="salary-source" href="${esc(ref.source_url)}" target="_blank" rel="noopener">出典 ${esc(ref.source_name)} ↗</a></div>`;
      return `<div class="job-salary"><small>${t().jobSalary}</small><strong>${t().notObtained}</strong></div>`;
    };
    el.innerHTML=hero(c)+panel(t().jobs+" "+items.length+"件",items.length?`<div class="card-grid">${items.map(j=>
      `<article class="job-card"><h3><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(loc(j,"title"))}</a></h3>
       ${salaryHtml(j)}
       <div class="job-req"><small>${t().jobReq}</small>${bullets(loc(j,"requirements")||loc((window.JOB_REQ||{})[j.url]||{},"requirements")||t().notObtained)}</div>
       <div class="chips">${j.location?`<span class="chip">📍 ${esc(cleanText(j.location))}</span>`:""}</div></article>`).join("")}</div>`
      :`<p class="empty">${t().noData}</p>`);
  }else if(currentTab==="hiring"){
    el.innerHTML=hero(c)+panel(t().workstyle,`<div class="gauge-grid">
      ${gauge(v.salaryNote?(lang==="en"?"Average salary (company median)":"平均年収（全社中央値）"):t().avgSalary,v.salary,v.salary?fmt(v.salary)+t().manYen:"",Math.max(1400,v.salary||0))}
      ${gauge(t().overtime,v.overtime,v.overtime?v.overtime+t().hours:"",50)}
      ${gauge(t().paidLeave,v.paidLeave,v.paidLeave?v.paidLeave+"%":"",100)}</div>
      <div class="icon-cards" style="margin-top:14px">
      <div class="icon-card"><h3>${esc(t().avgSalary)}</h3>${bullets(loc(c,"avg_salary"),3)}</div>
      <div class="icon-card"><h3>${esc(t().overtime)}</h3>${bullets(c.overtime,3)}</div>
      <div class="icon-card"><h3>${esc(t().paidLeave)}</h3>${bullets(c.paid_leave,3)}</div></div>`)
      +`<div class="icon-cards">${iconCard("hiring",t().hiring,loc(c,"hiring"))}</div>`;
  }else if(currentTab==="tech"){
    el.innerHTML=hero(c)+`<div class="icon-cards">${iconCard("tech",t().tech,loc(c,"tech_stack"))}${iconCard("memo",t().memo,loc(c,"interview_memo"))}</div>`;
  }else if(currentTab==="compare"){
    el.innerHTML=comparePanel(t().compareSalary,"salary",t().manYen)
      +comparePanel(t().compareOvertime,"overtime",t().hours)
      +comparePanel(t().compareEmployees,"employees","")
      +`<p class="empty">${esc(t().compareNote)}</p>`;
    el.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{currentSlug=b.dataset.goto;currentTab="overview";render();});
  }else if(currentTab==="links"){
    const links=c.links||{};
    const cards=[["corporate",links.corporate],["recruit",links.recruit],["ir",links.ir],["pressLink",links.press]]
      .filter(([,u])=>u).map(([k,u])=>`<a class="link-card" href="${esc(u)}" target="_blank" rel="noopener">${esc(t()[k])}</a>`).join("");
    const sources=(c.sources||[]).map((u,i)=>`<div class="list-item"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(sourceLabel(u,i))} ↗</a></div>`).join("");
    el.innerHTML=hero(c)+panel(t().links,cards?`<div class="link-grid">${cards}</div>`:`<p class="empty">${t().noData}</p>`)
      +(sources?panel(t().source,`<div class="list">${sources}</div>`):"");
  }
}
function renderTabs(){
  document.getElementById("tabs").innerHTML=Object.entries(t().tabs).map(([k,v])=>
    `<button class="tab ${k===currentTab?"active":""}" data-tab="${k}" type="button" role="tab">${esc(v)}</button>`).join("");
  document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{currentTab=b.dataset.tab;renderTabs();renderContent();});
}
function applyLang(){
  document.documentElement.lang=lang;
  document.getElementById("lang-button-name").textContent=lang==="ja"?"English":"日本語";
  document.getElementById("brand-name").textContent=lang==="ja"?"企業情報どっとちょむ":"Kigyo Joho dot Chomu";
  document.title=lang==="ja"?"企業情報どっとちょむ":"Kigyo Joho dot Chomu";
  document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t()[el.dataset.i18n]);
  document.getElementById("search-input").placeholder=t().search;
  const sel=document.getElementById("sort-select");
  sel.options[0].textContent=t().sortSales;sel.options[1].textContent=t().sortName;sel.options[2].textContent=t().sortIndustry;sel.options[3].textContent=t().sortEmployees;
}
function render(){applyLang();renderList();renderTabs();renderContent();}
document.getElementById("lang-button").onclick=()=>{lang=lang==="ja"?"en":"ja";try{localStorage.setItem("kigyo-joho-lang",lang);}catch(e){}render();};
document.getElementById("sort-select").onchange=renderList;
document.getElementById("search-input").oninput=renderList;

const dialog=document.getElementById("company-dialog"),form=document.getElementById("company-form");
function openDialog(company){
  editingSlug=company?company.slug:null;
  document.getElementById("dialog-title").textContent=company?"企業を編集":"企業を追加";
  form.reset();document.getElementById("form-note").textContent="";
  if(company){for(const el of form.elements){if(!el.name)continue;
    if(el.name.startsWith("url_"))el.value=(company.links||{})[el.name.slice(4)]||"";
    else el.value=company[el.name]||"";}}
  dialog.showModal();
}
document.getElementById("add-company").onclick=()=>openDialog(null);
document.getElementById("edit-company").onclick=()=>openDialog(current());
document.getElementById("dialog-cancel").onclick=()=>dialog.close();
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const fd=new FormData(form);const data={};
  for(const [k,v] of fd.entries()){if(!k.startsWith("url_"))data[k]=v||null;}
  data.links={corporate:fd.get("url_corporate")||null,recruit:fd.get("url_recruit")||null,ir:fd.get("url_ir")||null,press:fd.get("url_press")||null};
  const old=companies.find(c=>c.slug===editingSlug);
  data.slug=editingSlug||("company-"+Date.now());
  data.press_releases=old?old.press_releases||[]:[];data.jobs=old?old.jobs||[]:[];data.sources=old?old.sources||[]:[];
  let saved="local";
  try{
    const res=await fetch("/api/companies",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});
    if(res.ok)saved="supabase";
  }catch(err){}
  const i=companies.findIndex(c=>c.slug===data.slug);
  if(i>=0)companies[i]=data;else companies.push(data);
  currentSlug=data.slug;
  try{
    const local=JSON.parse(localStorage.getItem("kigyo-joho-local")||"[]");
    const j=local.findIndex(c=>c.slug===data.slug);if(j>=0)local[j]=data;else local.push(data);
    localStorage.setItem("kigyo-joho-local",JSON.stringify(local));
  }catch(err){}
  document.getElementById("form-note").textContent=saved==="supabase"?"Supabaseに保存しました":"このブラウザに保存しました（Supabase未接続）";
  render();setTimeout(()=>dialog.close(),700);
});
loadFromSupabase().then(render);
render();

/* --- shiba roamer: walk/dash/sidewalk/sit/paw/jump/lie, random states --- */
(function(){
  const walker=document.querySelector(".shiba-walker");
  if(!walker||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const img=walker.querySelector("img");
  const GIFS=window.SHIBA_GIFS||(window.SHIBA_GIF?{walk:window.SHIBA_GIF}:{});
  let x=40,y=innerHeight-160,vx=0,vy=0,tx=x,ty=y,speed=140,state="walk",stateUntil=0,last=performance.now(),facing=1,jumpT=0;
  function setGif(name){if(GIFS[name]&&img.dataset.state!==name){img.src=GIFS[name];img.dataset.state=name;}}
  function pickTarget(){
    const w=img.clientWidth||110,h=img.clientHeight||92;
    tx=Math.random()*Math.max(10,innerWidth-w-8);
    ty=Math.random()*Math.max(10,innerHeight-h-8);
  }
  function nextState(now){
    const roll=Math.random();
    if(roll<0.34){state="walk";speed=100+Math.random()*90;pickTarget();}
    else if(roll<0.52){state="dash";speed=380+Math.random()*320;pickTarget();}
    else if(roll<0.64){state="side";speed=70+Math.random()*50;tx=x+(Math.random()<0.5?-1:1)*(140+Math.random()*220);ty=y;}
    else if(roll<0.76){state="sit";stateUntil=now+1800+Math.random()*2200;}
    else if(roll<0.86){state="paw";stateUntil=now+1800+Math.random()*1800;}
    else if(roll<0.94){state="jump";jumpT=0;stateUntil=now+900;pickTarget();}
    else{state="lie";stateUntil=now+2600+Math.random()*3000;}
    setGif(state==="side"?"walk":state);
  }
  nextState(performance.now());
  function frame(now){
    const dt=Math.min(0.05,(now-last)/1000);last=now;
    let bob=0,tilt=0;
    if(!document.hidden){
      if(state==="sit"||state==="paw"||state==="lie"){
        vx*=0.85;vy*=0.85;
        if(now>=stateUntil)nextState(now);
      }else{
        const dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy);
        if(dist<16){nextState(now);}
        else{
          const want=dist<90?speed*Math.max(0.35,dist/90):speed;
          const k=Math.min(1,dt*(state==="dash"?5:3.2));
          vx+=(dx/dist*want-vx)*k;vy+=(dy/dist*want-vy)*k;
          x+=vx*dt;y+=vy*dt;
          if(Math.abs(vx)>18)facing=vx>0?1:-1;
          if(state==="side")bob=Math.abs(Math.sin(now/90))*3;
          if(state==="jump"){jumpT+=dt;bob=-Math.sin(Math.min(1,jumpT/0.9)*Math.PI)*70;if(now>=stateUntil)nextState(now);}
          tilt=Math.max(-10,Math.min(10,vy*0.045))*facing;
        }
      }
    }
    const w=img.clientWidth||110,h=img.clientHeight||92;
    x=Math.max(0,Math.min(innerWidth-w,x));y=Math.max(0,Math.min(innerHeight-h,y));
    walker.style.transform=`translate(${x}px,${y+bob}px) scaleX(${facing}) rotate(${tilt}deg)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
