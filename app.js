let lang="ja"; try{lang=localStorage.getItem("kigyo-joho-lang")==="en"?"en":"ja";}catch(e){}
const I18N={
 ja:{sort:"並び順",addCompany:"企業を追加",edit:"編集",search:"企業を検索",notObtained:"未取得",
  tabs:{overview:"概要",business:"事業内容",press:"プレスリリース",jobs:"求人",hiring:"採用・働き方",tech:"技術・面接対策",links:"公式リンク"},
  overview:"会社概要",financials:"業績・財務サマリ",hq:"本社",founded:"設立",employees:"従業員数",capital:"資本金",representative:"代表",listing:"上場区分",industry:"業界",
  business:"事業内容",press:"プレスリリース一覧",jobs:"求人一覧",hiring:"採用情報",workstyle:"働き方指標",avgSalary:"平均年収",overtime:"残業",paidLeave:"有給",
  tech:"技術スタック・開発環境",memo:"面接対策メモ",links:"公式リンク集",corporate:"コーポレート",recruit:"採用",ir:"IR",pressLink:"プレスリリース",
  sortName:"名前順",sortIndustry:"業界順",sortEmployees:"従業員数順",noData:"データがありません",source:"出典",
  psSummary:"要約",psOutlook:"今後の展開",psUnique:"独自アプローチ",psSource:"公式ページを見る"},
 en:{sort:"Sort",addCompany:"Add company",edit:"Edit",search:"Search companies",notObtained:"Not obtained",
  tabs:{overview:"Overview",business:"Business",press:"Press releases",jobs:"Jobs",hiring:"Hiring & work style",tech:"Tech & interview",links:"Official links"},
  overview:"Company profile",financials:"Financial summary",hq:"Headquarters",founded:"Founded",employees:"Employees",capital:"Capital",representative:"Representative",listing:"Listing",industry:"Industry",
  business:"Business",press:"Press releases",jobs:"Job listings",hiring:"Hiring",workstyle:"Work-style indicators",avgSalary:"Average salary",overtime:"Overtime",paidLeave:"Paid leave",
  tech:"Tech stack / development environment",memo:"Interview preparation memo",links:"Official links",corporate:"Corporate",recruit:"Recruiting",ir:"IR",pressLink:"Press releases",
  sortName:"By name",sortIndustry:"By industry",sortEmployees:"By employees",noData:"No data",source:"Source",
  psSummary:"Summary",psOutlook:"Outlook",psUnique:"Unique approach",psSource:"View official page"}
};
const t=()=>I18N[lang];
const loc=(o,f)=>lang==="en"&&o[f+"_en"]?o[f+"_en"]:(o[f]||"");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let companies=(window.FALLBACK_COMPANIES||[]).slice();
let currentSlug=null,currentTab="overview",editingSlug=null;
try{const local=JSON.parse(localStorage.getItem("kigyo-joho-local")||"[]");for(const c of local){const i=companies.findIndex(x=>x.slug===c.slug);if(i>=0)companies[i]=c;else companies.push(c);}}catch(e){}

async function loadFromSupabase(){
  try{
    const res=await fetch("/api/companies");
    if(!res.ok)throw new Error(res.status);
    const data=await res.json();
    if(Array.isArray(data.companies)&&data.companies.length){
      companies=data.companies;
      document.getElementById("source-name").textContent="Supabase (job_post)";
    }
  }catch(e){document.getElementById("source-name").textContent="公式サイト調査データ";}
}
function sorted(){
  const mode=document.getElementById("sort-select").value;
  const q=document.getElementById("search-input").value.trim().toLowerCase();
  let list=companies.filter(c=>!q||(c.name+" "+(c.name_en||"")+" "+(c.industry||"")).toLowerCase().includes(q));
  if(mode==="industry")list.sort((a,b)=>(a.industry||"").localeCompare(b.industry||"","ja"));
  else if(mode==="employees")list.sort((a,b)=>num(b.employees)-num(a.employees));
  else list.sort((a,b)=>(a.name||"").localeCompare(b.name||"","ja"));
  return list;
}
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
function renderContent(){
  const c=current(); if(!c){document.getElementById("content").innerHTML="";return;}
  document.getElementById("company-title").textContent=loc(c,"name");
  document.getElementById("company-subtitle").textContent=loc(c,"industry");
  const el=document.getElementById("content");
  if(currentTab==="overview"){
    el.innerHTML=panel(t().overview,`<div class="grid">
      ${kv(t().industry,loc(c,"industry"))}${kv(t().hq,c.hq)}${kv(t().founded,c.founded)}
      ${kv(t().employees,c.employees)}${kv(t().capital,c.capital)}${kv(t().representative,c.representative)}
      ${kv(t().listing,c.listing)}</div>`)
      +textPanel(t().financials,loc(c,"financials"));
  }else if(currentTab==="business"){
    el.innerHTML=textPanel(t().business,loc(c,"business"));
  }else if(currentTab==="press"){
    const items=c.press_releases||[];
    el.innerHTML=panel(t().press,items.length?`<div class="list">${items.map(p=>{
      const sum=loc(p,"summary"),out=loc(p,"outlook"),uni=loc(p,"unique_approach");
      const body=sum?`<div class="press-summary">
        <p><span class="ps-label">${esc(t().psSummary)}</span>${esc(sum)}</p>
        ${out?`<p><span class="ps-label ps-outlook">${esc(t().psOutlook)}</span>${esc(out)}</p>`:""}
        ${uni?`<p><span class="ps-label ps-unique">${esc(t().psUnique)}</span>${esc(uni)}</p>`:""}
        </div>`:`<div class="press-summary"><p class="empty">${esc(t().notObtained)}</p></div>`;
      return `<div class="list-item"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(loc(p,"title"))}</a><div class="meta">${esc(p.date||"")}</div>${body}<a class="press-source" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(t().psSource)} ↗</a></div>`;}).join("")}</div>`
      :`<p class="empty">${t().noData}</p>`);
  }else if(currentTab==="jobs"){
    const items=c.jobs||[];
    el.innerHTML=panel(t().jobs,items.length?`<div class="list">${items.map(j=>
      `<div class="list-item"><a href="${esc(j.url)}" target="_blank" rel="noopener">${esc(loc(j,"title"))}</a>
       <div class="meta">${esc(j.location||"")}${j.salary?" ／ "+esc(j.salary):""}</div></div>`).join("")}</div>`
      :`<p class="empty">${t().noData}</p>`);
  }else if(currentTab==="hiring"){
    el.innerHTML=panel(t().workstyle,`<div class="grid">${kv(t().avgSalary,c.avg_salary)}${kv(t().overtime,c.overtime)}${kv(t().paidLeave,c.paid_leave)}</div>`)
      +textPanel(t().hiring,loc(c,"hiring"));
  }else if(currentTab==="tech"){
    el.innerHTML=textPanel(t().tech,loc(c,"tech_stack"))+textPanel(t().memo,loc(c,"interview_memo"));
  }else if(currentTab==="links"){
    const links=c.links||{};
    const cards=[["corporate",links.corporate],["recruit",links.recruit],["ir",links.ir],["pressLink",links.press]]
      .filter(([,u])=>u).map(([k,u])=>`<a class="link-card" href="${esc(u)}" target="_blank" rel="noopener">${esc(t()[k])}</a>`).join("");
    const sources=(c.sources||[]).map(u=>`<div class="list-item"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></div>`).join("");
    el.innerHTML=panel(t().links,cards?`<div class="link-grid">${cards}</div>`:`<p class="empty">${t().noData}</p>`)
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
  sel.options[0].textContent=t().sortName;sel.options[1].textContent=t().sortIndustry;sel.options[2].textContent=t().sortEmployees;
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
