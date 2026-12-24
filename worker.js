// 企業情報どっとちょむ — Cloudflare Worker
const SUPABASE_URL = "https://ngsfugndmboqquyksnwr.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5nc2Z1Z25kbWJvcXF1eWtzbndyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NTQyNTgsImV4cCI6MjA5NDMzMDI1OH0.Bj6mvl_QskSnBOS8-GEB6eI9iqZxtfT9M_FTO6nPM6w";
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
function headers(extra={}){return {apikey:SUPABASE_KEY,authorization:"Bearer "+SUPABASE_KEY,"content-type":"application/json",...extra};}
async function sb(path,init={}){const res=await fetch(SUPABASE_URL+path,{...init,headers:headers(init.headers)});if(!res.ok)throw new Error("supabase "+res.status);return res.json();}
export default{
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==="/api/companies"&&request.method==="GET"){
      try{
        const [companies,press,jobs]=await Promise.all([
          sb("/rest/v1/company_research_companies?select=*&order=name.asc"),
          sb("/rest/v1/company_research_press?select=*&order=date.desc"),
          sb("/rest/v1/company_research_jobs?select=*&order=id.asc"),
        ]);
        for(const c of companies){
          c.links={corporate:c.url_corporate,recruit:c.url_recruit,ir:c.url_ir,press:c.url_press};
          c.press_releases=press.filter(p=>p.company_slug===c.slug);
          c.jobs=jobs.filter(j=>j.company_slug===c.slug);
        }
        return json({companies});
      }catch(e){return json({error:"supabase_error",companies:[]},502);}
    }
    if(url.pathname==="/api/companies"&&request.method==="POST"){
      try{
        const body=await request.json();
        const row={...body};delete row.press_releases;delete row.jobs;
        if(body.links){row.url_corporate=body.links.corporate;row.url_recruit=body.links.recruit;row.url_ir=body.links.ir;row.url_press=body.links.press;delete row.links;}
        const saved=await sb("/rest/v1/company_research_companies?on_conflict=slug",{method:"POST",headers:{prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify(row)});
        return json({company:saved[0]||row});
      }catch(e){return json({error:"supabase_error"},502);}
    }
    return env.ASSETS.fetch(request);
  }
};
