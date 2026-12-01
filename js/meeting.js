try{
/* Meeting: founder-only "Meeting Setup" tab + "Meeting" sidebar tab for role holders.
   Self-contained (injects its own sidebar buttons, views and styles) and talks only to the illuminati-meeting edge function
   (served straight from Supabase until a Worker route exists; V.endpoint falls back to it automatically).
   Security: every rule is enforced by the server (Telegram initData check, founder-only writes, ban/lock checks).
   Hiding things here is cosmetic only. Invocations are kept minimal: one `me` call when a member opens the app, one when they open
   the Meeting tab, founder search is debounced, and nothing polls. */
(function(V){
const FN="illuminati-meeting";
const ROLES=["council","curator","member"];
const RLABEL={council:"Council",curator:"Curator",member:"Member"};
const S=V.config&&V.config.supabase;
const call=a=>async d=>{
 if(!S||!S.url)return{ok:false,error:"Meeting needs the live backend."};
 const ac=typeof AbortController==="function"?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),20000):0;
 try{
  const u=V.endpoint?V.endpoint(FN):S.url+"/functions/v1/"+FN+"?forceFunctionRegion=ap-south-1",r=await fetch(u,{method:"POST",...(ac?{signal:ac.signal}:{}),
   headers:V.hdr?V.hdr(u):{"Content-Type":"application/json",apikey:S.anonKey},
   body:JSON.stringify({action:a,initData:V.tg.initData,data:d})});
  const j=await r.json();
  try{if(j&&j.status==="locked"&&V.onlock)V.onlock(j)}catch(e){}
  return j}
 catch(e){return{ok:false,error:"Network error. Try again."}}
 finally{clearTimeout(tm)}};
const api={me:call("me"),list:call("founder_list"),set:call("founder_set"),revoke:call("founder_revoke"),regen:call("founder_regen")};

const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const MEETI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/></svg>';

const CSS=`
/* Meeting. Every class is prefixed mt so nothing else is touched. */
body[data-view=meeting] #cats button[data-go],body[data-view=mtset] #cats button[data-go]{display:flex!important}
body[data-view=meeting] #cats .msub,body[data-view=mtset] #cats .msub{display:flex}
body.ready[data-view=meeting] #menubtn,body.ready.owner[data-view=mtset] #menubtn{display:flex}
html body #cats button.mtbtn:not(.on){display:none!important}
html body.owner #cats button.mtbtn{display:none!important}
html body:not(.owner) #cats #mmt{display:none!important}
#cats button.mtbtn svg{width:22px;height:22px;flex:none;display:block}
.view[data-view=meeting] [hidden],.view[data-view=mtset] [hidden]{display:none!important}
.view[data-view=meeting] .sheet,.view[data-view=mtset] .sheet{max-height:calc(100% - var(--sat) - 64px)}
@media (min-width:700px){.view[data-view=meeting] .sheet,.view[data-view=mtset] .sheet{max-height:calc(100% - 24px)}}
.mt-card{margin:14px 0 0;padding:18px 16px;border:1px solid var(--line);border-radius:16px;background:rgba(0,0,0,.35);text-align:center}
.mt-role{display:inline-block;padding:5px 12px;border-radius:999px;border:1px solid rgba(255,194,122,.6);background:rgba(255,194,122,.08);font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase}
.mt-code{display:block;margin:16px 0 4px;font:600 19px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}
.mt-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--line)}
.mt-who{min-width:0;flex:1 1 150px}.mt-who b{display:block;font-size:14px;overflow-wrap:anywhere}.mt-who small{display:block;color:var(--dim);font-size:12px;overflow-wrap:anywhere}
.mt-who code{font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;color:var(--text)}
.mt-act{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.mt-act select{background:rgba(0,0,0,.4);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;font-size:13px}
.mt-act .lbt:disabled,.mt-act select:disabled{opacity:.4}
.mt-msg{margin:12px 0 0;font-size:13px;color:var(--dim);text-align:center}.mt-msg.bad{color:#ff8a8a}.mt-msg.ok{color:#8fe3a6}
`;

const VIEWS=`
<section class="view" data-view="meeting"><div class="glass sheet">
 <div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button><h2>Meeting</h2></div></div>
 <div class="mi-gate" id="mtGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Loading</p></div>
 <div id="mtApp" hidden>
  <p class="eyebrow" style="margin-top:18px">Your role</p>
  <div class="mt-card"><span class="mt-role" id="mtRole"></span><span class="mt-code" id="mtCode"></span>
   <button class="btn" id="mtCopy" type="button">Copy code</button></div>
  <p class="gl-p mi-lead" style="margin-top:14px">This is your personal meeting code. It belongs to you, so keep it to yourself.</p>
  <p class="mt-msg" id="mtMsg" role="status"></p>
 </div>
</div></section>
<section class="view" data-view="mtset"><div class="glass sheet">
 <div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button><h2>Meeting Setup</h2></div></div>
 <div class="mi-gate" id="mtsGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Verifying founder access</p></div>
 <div id="mtsApp" hidden>
  <p class="eyebrow" style="margin-top:18px">Meeting roles</p>
  <p class="gl-p mi-lead">Give a member one role: Council, Curator or Member. Only members with a role see the Meeting tab. Each gets one personal code. Changing a role keeps the code, removing a role deletes it, and New code replaces it. Only you can see and change this list.</p>
  <input class="lsearch" id="mtsQ" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Search members (2+ letters)" aria-label="Search members to give a meeting role">
  <p class="vt-sel" id="mtsCount"></p>
  <div id="mtsList"></div>
  <p class="mt-msg" id="mtsMsg" role="status"></p>
 </div>
</div></section>
`;

function inject(){
 if(document.getElementById("mtGate"))return;
 const cats=document.getElementById("cats"),main=document.getElementById("views")||document.querySelector("main");
 if(!cats||!main)return;
 const st=document.createElement("style");st.textContent=CSS;document.body.appendChild(st);
 const btn='<button class="mtbtn" data-go="meeting" aria-pressed="false"><span class="mi">'+MEETI+'</span>Meeting</button>';
 const vote=cats.querySelector("button.votebtn"),first=cats.querySelector('button[data-go="done"]');
 if(vote)vote.insertAdjacentHTML("beforebegin",btn);else if(first)first.insertAdjacentHTML("afterend",btn);else cats.insertAdjacentHTML("afterbegin",btn);
 const fb='<button class="mbtn own" id="mmt" type="button">Meeting Setup</button>';
 const anchor=document.getElementById("msec")||document.getElementById("mred");
 if(anchor)anchor.insertAdjacentHTML("afterend",fb);else cats.insertAdjacentHTML("beforeend",fb);
 document.body.insertAdjacentHTML("beforeend",'<button id="mtGoSet" data-go="mtset" type="button" hidden aria-hidden="true" tabindex="-1"></button>');
 const sec=document.querySelector('.view[data-view="security"]');
 if(sec)sec.insertAdjacentHTML("beforebegin",VIEWS);else main.insertAdjacentHTML("beforeend",VIEWS);
}

function boot(){
 inject();
 const $=id=>document.getElementById(id),body=document.body;
 if(!$("mtGate"))return;
 const hap=k=>{try{V.tg.haptic(k||"light")}catch(e){}};
 const gate=(g,a,h)=>{const e=$(g);e.hidden=false;e.innerHTML=h;$(a).hidden=true};
 const lockGate=(g,a,title,msg)=>{gate(g,a,'<div class="mi-gi">'+LOCK+'</div><h3></h3><p></p>');const e=$(g);e.querySelector("h3").textContent=title;e.querySelector("p").textContent=msg};
 const fmtCode=c=>String(c||"");
 const fmtDate=t=>{try{const d=new Date(t);return isNaN(d)?"":d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"})}catch(e){return""}};
 const copy=async(text,msgEl)=>{
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch(e){
   try{const t=document.createElement("textarea");t.value=text;t.setAttribute("readonly","");t.style.cssText="position:fixed;opacity:0;top:0;left:0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove()}catch(x){}}
  if(msgEl){msgEl.className="mt-msg"+(ok?" ok":" bad");msgEl.textContent=ok?"Copied.":"Could not copy. Press and hold the code to copy it."}
  if(ok)hap("medium");return ok};

 /* ---------------- member: sidebar tab + Meeting page ---------------- */
 let ME=null,asked=false,meBusy=false;
 const tab=()=>document.querySelector("#cats button.mtbtn");
 function paintTab(){const b=tab();if(b)b.classList.toggle("on",!!(ME&&ME.role)&&!body.classList.contains("owner"))}
 async function refreshMe(){
  if(meBusy||!body.classList.contains("member")||body.classList.contains("owner"))return;
  meBusy=true;let r;try{r=await api.me()}catch(e){r=null}meBusy=false;
  if(r&&r.ok){ME={role:ROLES.includes(r.role)?r.role:null,code:r.meeting_code?String(r.meeting_code):""};paintTab();return true}
  return false}
 function watch(){
  const go=()=>{
   if(body.classList.contains("owner"))return true;
   if(body.classList.contains("member")&&!asked){asked=true;refreshMe();return true}
   return asked};
  if(go())return;
  const mo=new MutationObserver(()=>{if(go())mo.disconnect()});
  mo.observe(body,{attributes:true,attributeFilter:["class"]})}
 function paintMe(){
  if(!ME||!ME.role){lockGate("mtGate","mtApp","Meeting","You do not have a meeting role.");return}
  $("mtGate").hidden=true;$("mtApp").hidden=false;
  $("mtRole").textContent=RLABEL[ME.role];$("mtCode").textContent=fmtCode(ME.code);$("mtMsg").textContent="";$("mtMsg").className="mt-msg"}
 async function enter(){
  if(body.classList.contains("owner")){lockGate("mtGate","mtApp","Meeting","Founders manage meeting roles from Meeting Setup.");return}
  if(ME&&ME.role)paintMe();else gate("mtGate","mtApp",'<div class="mi-sp"></div><p>Loading</p>');
  const r=await (async()=>{try{return await api.me()}catch(e){return null}})();
  if(body.dataset.view!=="meeting")return;
  if(r&&r.ok){ME={role:ROLES.includes(r.role)?r.role:null,code:r.meeting_code?String(r.meeting_code):""};paintTab();paintMe();return}
  if(ME&&ME.role){paintMe();return}
  lockGate("mtGate","mtApp","Meeting",(r&&r.error)||"We could not load this page. Check your connection and try again.")}
 function leave(){$("mtCode").textContent="";$("mtGate").hidden=false;$("mtApp").hidden=true}
 $("mtCopy").onclick=()=>{if(ME&&ME.code)copy(ME.code,$("mtMsg"))};

 /* ---------------- founder: Meeting Setup ---------------- */
 let ROWS=[],loaded=false,seq=0,timer=0,pending=new Set(),armed=null;
 const fmsg=(t,k)=>{const m=$("mtsMsg");m.textContent=t||"";m.className="mt-msg"+(k?" "+k:"")};
 function draw(q){
  const box=$("mtsList");box.textContent="";
  const n=ROWS.length;
  $("mtsCount").textContent=q?(n+" member"+(n===1?"":"s")+" found"):(n+" role holder"+(n===1?"":"s"));
  if(!n){const p=document.createElement("p");p.className="note";p.textContent=q?"No members found.":"No roles assigned yet. Search for a member above to give one.";box.appendChild(p);return}
  ROWS.forEach(m=>{
   const row=document.createElement("div");row.className="mt-row";row.dataset.uid=m.uid;
   const who=document.createElement("div");who.className="mt-who";
   const b=document.createElement("b");b.textContent=m.label||"Member";who.appendChild(b);
   const sub=[];if(m.tg)sub.push(String(m.tg));if(m.role&&m.since){const d=fmtDate(m.since);if(d)sub.push("since "+d)}
   if(sub.length){const s=document.createElement("small");s.textContent=sub.join(" \u00b7 ");who.appendChild(s)}
   if(m.role&&m.meeting_code){const c=document.createElement("code");c.textContent=fmtCode(m.meeting_code);who.appendChild(c)}
   row.appendChild(who);
   const act=document.createElement("div");act.className="mt-act";
   const busy=pending.has(String(m.uid));
   const sel=document.createElement("select");sel.setAttribute("aria-label","Role for "+(m.label||"member"));sel.disabled=busy;
   if(!m.role){const o=document.createElement("option");o.value="";o.textContent="Give role";o.disabled=true;o.selected=true;sel.appendChild(o)}
   ROLES.forEach(r=>{const o=document.createElement("option");o.value=r;o.textContent=RLABEL[r];if(m.role===r)o.selected=true;sel.appendChild(o)});
   sel.dataset.a="set";act.appendChild(sel);
   if(m.role){
    const cp=document.createElement("button");cp.type="button";cp.className="lbt";cp.dataset.a="copy";cp.textContent="Copy";act.appendChild(cp);
    const rg=document.createElement("button");rg.type="button";rg.className="lbt";rg.dataset.a="regen";rg.disabled=busy;rg.textContent=armed===m.uid+":regen"?"Tap again":"New code";act.appendChild(rg);
    const rv=document.createElement("button");rv.type="button";rv.className="lbt";rv.dataset.a="revoke";rv.disabled=busy;rv.textContent=armed===m.uid+":revoke"?"Tap again":"Remove";act.appendChild(rv)}
   row.appendChild(act);box.appendChild(row)})}
 async function load(){
  const q=$("mtsQ").value.trim(),my=++seq;
  if(q.length===1){fmsg("Type 2 or more letters to search.");return}
  fmsg("");let r;try{r=await api.list({q})}catch(e){r=null}
  if(my!==seq||body.dataset.view!=="mtset")return;
  if(r&&r.ok){ROWS=Array.isArray(r.members)?r.members.map(m=>({...m,uid:String(m.uid)})):[];loaded=true;$("mtsGate").hidden=true;$("mtsApp").hidden=false;draw(q);return}
  if(!loaded){lockGate("mtsGate","mtsApp","Founders only",(r&&r.error)||"We could not load this page. Check your connection and try again.");return}
  fmsg((r&&r.error)||"Could not load. Try again.","bad")}
 function upd(uid,patch){const i=ROWS.findIndex(x=>x.uid===uid);if(i>=0)ROWS[i]={...ROWS[i],...patch}}
 async function act(uid,a,val){
  if(pending.has(uid))return;pending.add(uid);armed=null;fmsg("Saving");draw($("mtsQ").value.trim());
  let r;
  try{r=a==="set"?await api.set({uid,role:val}):a==="regen"?await api.regen({uid}):await api.revoke({uid})}catch(e){r=null}
  pending.delete(uid);
  if(body.dataset.view!=="mtset")return;
  if(r&&r.ok){
   const q=$("mtsQ").value.trim();
   if(a==="revoke"){if(q)upd(uid,{role:null,meeting_code:null,since:null});else ROWS=ROWS.filter(x=>x.uid!==uid);fmsg("Role removed.","ok")}
   else{upd(uid,{role:r.role,meeting_code:r.meeting_code,since:new Date().toISOString()});fmsg(a==="regen"?"New code created.":(r.changed===false?"No change.":"Role saved."),"ok")}
   hap("medium");draw(q);return}
  fmsg((r&&r.error)||"Could not save. Try again.","bad");draw($("mtsQ").value.trim())}
 $("mtsList").onchange=e=>{
  const s=e.target.closest('select[data-a="set"]');if(!s||!s.value)return;
  const row=s.closest(".mt-row");if(row)act(row.dataset.uid,"set",s.value)};
 $("mtsList").onclick=e=>{
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;
  const row=b.closest(".mt-row");if(!row)return;const uid=row.dataset.uid,a=b.dataset.a;
  if(a==="copy"){const m=ROWS.find(x=>x.uid===uid);if(m&&m.meeting_code)copy(m.meeting_code,$("mtsMsg"));return}
  /* destructive actions need a second tap */
  if(armed!==uid+":"+a){armed=uid+":"+a;hap("light");draw($("mtsQ").value.trim());return}
  act(uid,a)};
 $("mtsQ").oninput=()=>{clearTimeout(timer);armed=null;timer=setTimeout(load,400)};
 async function fenter(){
  if(!body.classList.contains("owner")){lockGate("mtsGate","mtsApp","Founders only","This section is only available to the founder.");return}
  gate("mtsGate","mtsApp",'<div class="mi-sp"></div><p>Verifying founder access</p>');
  loaded=false;ROWS=[];armed=null;$("mtsQ").value="";fmsg("");await load()}
 function fleave(){clearTimeout(timer);seq++;loaded=false;ROWS=[];pending=new Set();armed=null;$("mtsQ").value="";$("mtsList").textContent="";$("mtsGate").hidden=false;$("mtsApp").hidden=true}
 /* sidebar entry (Founder section, owner only) opens the view through a hidden proxy so the normal view switch runs */
 const mm=$("mmt");if(mm)mm.onclick=()=>{if(body.classList.contains("owner")){const g=$("mtGoSet");if(g)g.click()}};

 if(V.tools){V.tools.hooks.meeting={enter,leave};V.tools.hooks.mtset={enter:fenter,leave:fleave}}
 watch();
}
if(document.readyState!=="loading")boot();else document.addEventListener("DOMContentLoaded",boot);
})(window.ILLUMINATI);
}catch(e){console.error(e)}
