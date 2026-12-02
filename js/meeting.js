try{
/* Meeting: "Meeting" tab (role holders + founder) and founder-only "Meeting Setup".
   Rules (all enforced by the illuminati-meeting edge function + database, hiding things here is cosmetic):
   - Founder gives members (and himself) one role: Council, Curator or Member.
   - Only Council can start a meeting. Starting issues a brand-new code to every role holder, valid for that meeting only.
   - Council or the founder can end it; ending retires every code. Next meeting = new codes.
   Invocations stay low: one `me` call at app open, one on opening the Meeting tab, a light 25s refresh only while the tab is open and visible. */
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
const api={me:call("me"),start:call("start"),end:call("end"),history:call("history"),verify:call("verify"),
 list:call("founder_list"),set:call("founder_set"),revoke:call("founder_revoke"),regen:call("founder_regen")};

const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const MEETI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/></svg>';
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

const CSS=`
/* Meeting. Every class is prefixed mt so nothing else is touched. */
body[data-view=meeting] #cats button[data-go],body[data-view=mtset] #cats button[data-go]{display:flex!important}
body[data-view=meeting] #cats .msub,body[data-view=mtset] #cats .msub{display:flex}
body.ready[data-view=meeting] #menubtn,body.ready.owner[data-view=mtset] #menubtn{display:flex}
html body #cats button.mtbtn:not(.on){display:none!important}
html body:not(.owner) #cats #mmt{display:none!important}
#cats button.mtbtn svg{width:22px;height:22px;flex:none;display:block}
.view[data-view=meeting] [hidden],.view[data-view=mtset] [hidden]{display:none!important}
.view[data-view=meeting] .sheet,.view[data-view=mtset] .sheet{max-height:calc(100% - var(--sat) - 64px)}
@media (min-width:700px){.view[data-view=meeting] .sheet,.view[data-view=mtset] .sheet{max-height:calc(100% - 24px)}}
.mt-card{margin:14px 0 0;padding:18px 16px;border:1px solid var(--line);border-radius:16px;background:rgba(0,0,0,.35);text-align:center}
.mt-role{display:inline-block;padding:5px 12px;border-radius:999px;border:1px solid rgba(255,194,122,.6);background:rgba(255,194,122,.08);font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase}
.mt-pill{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;border:1px solid var(--line);font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}
.mt-pill.live{color:#8fe3a6;border-color:rgba(143,227,166,.55);background:rgba(143,227,166,.08)}
.mt-pill.live:before{content:"";width:7px;height:7px;border-radius:50%;background:#8fe3a6;box-shadow:0 0 8px #8fe3a6}
.mt-title{margin:12px 0 2px;font-size:18px;overflow-wrap:anywhere}
.mt-sub{margin:6px 0 0;font-size:13px;color:var(--dim);overflow-wrap:anywhere}
.mt-code{display:block;margin:16px 0 4px;font:600 19px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}
.mt-wait{display:block;margin:14px 0 4px;font-size:13px;color:var(--dim)}
.mt-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--line)}
.mt-who{min-width:0;flex:1 1 150px}.mt-who b{display:block;font-size:14px;overflow-wrap:anywhere}.mt-who small{display:block;color:var(--dim);font-size:12px;overflow-wrap:anywhere}
.mt-who code{font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em;color:var(--text)}
.mt-act{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.mt-act select{background:rgba(0,0,0,.4);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;font-size:13px}
.mt-act .lbt:disabled,.mt-act select:disabled{opacity:.4}
.mt-box{margin-top:12px;display:flex;flex-direction:column;gap:10px}
.mt-box .btn:disabled{opacity:.45}
.mt-msg{margin:12px 0 0;font-size:13px;color:var(--dim);text-align:center}.mt-msg.bad{color:#ff8a8a}.mt-msg.ok{color:#8fe3a6}
.mt-vout{margin:2px 0 0;font-size:13px;text-align:center;color:var(--dim)}.mt-vout.ok{color:#8fe3a6}.mt-vout.bad{color:#ff8a8a}
.mt-banner{margin:10px 0 0;padding:10px 12px;border:1px solid var(--line);border-radius:12px;font-size:13px;color:var(--dim);background:rgba(0,0,0,.25)}
.mt-banner.live{color:#8fe3a6;border-color:rgba(143,227,166,.45)}
.mt-badge{display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;border:1px solid rgba(255,194,122,.5);font:600 10px/1.3 var(--sans);letter-spacing:.1em;text-transform:uppercase;vertical-align:middle}
`;

const VIEWS=`
<section class="view" data-view="meeting"><div class="glass sheet">
 <div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile">${BACK}<span>Back</span></button><h2>Meeting</h2></div></div>
 <div class="mi-gate" id="mtGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Loading</p></div>
 <div id="mtApp" hidden>
  <p class="eyebrow" style="margin-top:18px">Meeting status</p>
  <div class="mt-card" id="mtLive"></div>

  <div id="mtYourSec" hidden>
   <p class="eyebrow" style="margin-top:22px">Your code for this meeting</p>
   <div class="mt-card" id="mtYour"></div>
   <p class="gl-p mi-lead" style="margin-top:12px">This code is for this meeting only and belongs to you. A new meeting means a new code.</p>
  </div>

  <div id="mtCtlSec" hidden>
   <p class="eyebrow" style="margin-top:22px">Run the meeting</p>
   <div class="mt-box">
    <div class="mt-box" id="mtStartBox" hidden style="margin-top:0">
     <input class="lsearch" id="mtTitle" type="text" maxlength="80" autocomplete="off" spellcheck="false" placeholder="Meeting title (optional)" aria-label="Meeting title">
     <button class="btn solid" id="mtStart" type="button">Start meeting</button>
    </div>
    <button class="btn" id="mtEnd" type="button" hidden>End meeting</button>
    <p class="gl-p mi-lead" id="mtNote" hidden></p>
   </div>
  </div>

  <div id="mtVerSec" hidden>
   <p class="eyebrow" style="margin-top:22px">Check a code</p>
   <div class="mt-box">
    <input class="lsearch" id="mtVerIn" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="MT-XXXX-XXXX-XXXX" aria-label="Meeting code to check">
    <button class="btn" id="mtVerBtn" type="button">Check code</button>
    <p class="mt-vout" id="mtVerOut" role="status"></p>
   </div>
  </div>

  <div id="mtRosSec" hidden>
   <p class="eyebrow" style="margin-top:22px">Role holders</p>
   <div id="mtRoster"></div>
  </div>

  <div id="mtHistSec" hidden>
   <p class="eyebrow" style="margin-top:22px">Past meetings</p>
   <div id="mtHist"></div>
  </div>

  <div class="mt-box"><button class="btn" id="mtRefresh" type="button">Refresh</button></div>
  <p class="mt-msg" id="mtMsg" role="status"></p>
 </div>
</div></section>
<section class="view" data-view="mtset"><div class="glass sheet">
 <div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile">${BACK}<span>Back</span></button><h2>Meeting Setup</h2></div></div>
 <div class="mi-gate" id="mtsGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Verifying founder access</p></div>
 <div id="mtsApp" hidden>
  <p class="eyebrow" style="margin-top:18px">Meeting roles</p>
  <p class="gl-p mi-lead">Give any member one role: Council, Curator or Member. You can give yourself a role too, and your own row is always first. Only Council can start a meeting, and each meeting gets brand-new codes for every role holder. Changing a role keeps the code, Remove takes the role away, and New code replaces a code during a live meeting. Only you can see and change this list.</p>
  <div class="mt-banner" id="mtsLive" role="status"></div>
  <input class="lsearch" id="mtsQ" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Search members (2+ letters)" aria-label="Search members to give a meeting role" style="margin-top:12px">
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
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 const isOwner=()=>body.classList.contains("owner");
 const isMember=()=>body.classList.contains("member")||isOwner();
 const gate=(g,a,h)=>{const e=$(g);e.hidden=false;e.innerHTML=h;$(a).hidden=true};
 const lockGate=(g,a,title,msg)=>{gate(g,a,'<div class="mi-gi">'+LOCK+'</div><h3></h3><p></p>');const e=$(g);e.querySelector("h3").textContent=title;e.querySelector("p").textContent=msg};
 const fmtCode=c=>String(c||"");
 const fmtDate=t=>{try{const d=new Date(t);return isNaN(d)?"":d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"})}catch(e){return""}};
 const fmtDT=t=>{try{const d=new Date(t);return isNaN(d)?"":d.toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}catch(e){return""}};
 const copy=async(text,msgEl)=>{
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch(e){
   try{const t=document.createElement("textarea");t.value=text;t.setAttribute("readonly","");t.style.cssText="position:fixed;opacity:0;top:0;left:0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove()}catch(x){}}
  if(msgEl){msgEl.className="mt-msg"+(ok?" ok":" bad");msgEl.textContent=ok?"Copied.":"Could not copy. Press and hold the code to copy it."}
  if(ok)hap("medium");return ok};

 /* ---------------- Meeting tab ---------------- */
 let ME=null,asked=false,meBusy=false,tick=0,armEnd=0,busy=false;
 const tab=()=>document.querySelector("#cats button.mtbtn");
 const hasAccess=()=>isOwner()||!!(ME&&(ME.role||ME.owner));
 function paintTab(){const b=tab();if(b)b.classList.toggle("on",hasAccess())}
 function setMe(r){ME={role:ROLES.includes(r.role)?r.role:null,code:r.meeting_code?String(r.meeting_code):"",
  canStart:!!r.can_start,canEnd:!!r.can_end,owner:!!r.is_owner,meeting:r.meeting&&typeof r.meeting==="object"?r.meeting:null,
  roster:Array.isArray(r.roster)?r.roster:[]}}
 async function refreshMe(){
  if(meBusy||!isMember())return false;
  meBusy=true;let r;try{r=await api.me()}catch(e){r=null}meBusy=false;
  if(r&&r.ok){setMe(r);paintTab();return true}
  return false}
 function watch(){
  if(isOwner())paintTab();
  const go=()=>{
   if(isMember()&&!asked){asked=true;refreshMe();paintTab();return true}
   return asked};
  if(go())return;
  const mo=new MutationObserver(()=>{if(go())mo.disconnect()});
  mo.observe(body,{attributes:true,attributeFilter:["class"]})}

 function paintMe(){
  if(!hasAccess()||!ME){lockGate("mtGate","mtApp","Meeting","You do not have a meeting role.");return}
  $("mtGate").hidden=true;$("mtApp").hidden=false;
  const m=ME.meeting,runner=ME.canStart||ME.canEnd;

  /* live status */
  const lv=$("mtLive");lv.textContent="";
  lv.appendChild(el("span","mt-pill"+(m?" live":""),m?"Live now":"No live meeting"));
  if(m){
   lv.appendChild(el("h3","mt-title",m.title||"Council meeting"));
   const sub=[];if(m.started_by)sub.push("Started by "+m.started_by);const d=fmtDT(m.started_at);if(d)sub.push(d);if(m.attendees!=null)sub.push(m.attendees+" invited");
   lv.appendChild(el("p","mt-sub",sub.join(" \u00b7 ")))}
  else lv.appendChild(el("p","mt-sub",ME.canStart?"Start a meeting below. Everyone with a role gets a new code for it.":"Waiting for Council to start the next meeting. Your code appears here when it starts."));

  /* my code */
  $("mtYourSec").hidden=!(ME.role||ME.code);
  const yc=$("mtYour");yc.textContent="";
  if(ME.role||ME.code){
   yc.appendChild(el("span","mt-role",RLABEL[ME.role]||RLABEL.member));
   if(m&&ME.code){yc.appendChild(el("span","mt-code",fmtCode(ME.code)));const cb=el("button","btn","Copy code");cb.type="button";cb.dataset.a="copy";yc.appendChild(cb)}
   else yc.appendChild(el("span","mt-wait",m?"Your code is being issued. Tap Refresh.":"No code yet. A new one is issued when Council starts a meeting."))}

  /* run the meeting */
  $("mtCtlSec").hidden=!(runner||isOwner());
  $("mtStartBox").hidden=!(ME.canStart&&!m);
  const eb=$("mtEnd");eb.hidden=!(ME.canEnd&&m);if(!eb.hidden){eb.disabled=busy;eb.textContent=armEnd?"Tap again to end":"End meeting"}
  const nt=$("mtNote");
  if(isOwner()&&!ME.canStart&&!m){nt.hidden=false;nt.textContent="Only Council can start a meeting. You get a code for every meeting. To start one yourself, give yourself the Council role in Meeting Setup."}
  else if(isOwner()&&!ME.canStart&&m){nt.hidden=false;nt.textContent="You can end this meeting as founder. Only Council can start one."}
  else nt.hidden=true;

  /* verify (council + founder, only while live) */
  $("mtVerSec").hidden=!(runner&&m);

  /* roster (council) */
  $("mtRosSec").hidden=!(ME.role==="council"&&ME.roster.length);
  const ro=$("mtRoster");ro.textContent="";
  if(!$("mtRosSec").hidden)ME.roster.forEach(x=>{
   const row=el("div","mt-row"),who=el("div","mt-who");who.appendChild(el("b",null,String(x.label||"Member")));
   who.appendChild(el("small",null,RLABEL[x.role]||""));row.appendChild(who);ro.appendChild(row)});

  /* history (council + founder) */
  $("mtHistSec").hidden=!runner&&!isOwner()}

 async function loadHist(){
  if(!(ME&&(ME.canStart||ME.canEnd||isOwner())))return;
  let r;try{r=await api.history()}catch(e){r=null}
  if(body.dataset.view!=="meeting")return;
  const box=$("mtHist");box.textContent="";
  if(!(r&&r.ok&&Array.isArray(r.meetings))){$("mtHistSec").hidden=true;return}
  $("mtHistSec").hidden=false;
  if(!r.meetings.length){box.appendChild(el("p","note","No meetings yet."));return}
  r.meetings.forEach(h=>{
   const row=el("div","mt-row"),who=el("div","mt-who");
   who.appendChild(el("b",null,h.title||"Meeting #"+h.id));
   const sub=[h.status==="live"?"Live":"Ended"];const a=fmtDT(h.started_at);if(a)sub.push(a);if(h.attendees!=null)sub.push(h.attendees+" invited");if(h.started_by)sub.push("by "+h.started_by);
   who.appendChild(el("small",null,sub.join(" \u00b7 ")));row.appendChild(who);box.appendChild(row)})}

 const mmsg=(t,k)=>{const m=$("mtMsg");m.textContent=t||"";m.className="mt-msg"+(k?" "+k:"")};
 async function pull(first){
  let r;try{r=await api.me()}catch(e){r=null}
  if(body.dataset.view!=="meeting")return;
  if(r&&r.ok){setMe(r);paintTab();paintMe();return}
  if(ME&&hasAccess()){paintMe();if(!first)return;mmsg((r&&r.error)||"Could not refresh.","bad");return}
  lockGate("mtGate","mtApp","Meeting",(r&&r.error)||"We could not load this page. Check your connection and try again.")}
 async function enter(){
  mmsg("");$("mtVerOut").textContent="";
  if(ME&&hasAccess())paintMe();else gate("mtGate","mtApp",'<div class="mi-sp"></div><p>Loading</p>');
  await pull(true);
  if(body.dataset.view!=="meeting")return;
  clearInterval(tick);tick=setInterval(()=>{if(body.dataset.view==="meeting"&&!document.hidden)pull(false);else if(body.dataset.view!=="meeting")clearInterval(tick)},25000);
  loadHist()}
 function leave(){
  clearInterval(tick);armEnd=0;$("mtYour").textContent="";$("mtVerIn").value="";$("mtVerOut").textContent="";$("mtTitle").value="";
  $("mtGate").hidden=false;$("mtApp").hidden=true}

 $("mtYour").onclick=e=>{const b=e.target.closest('button[data-a="copy"]');if(b&&ME&&ME.code)copy(ME.code,$("mtMsg"))};
 $("mtRefresh").onclick=async()=>{mmsg("Refreshing");await pull(false);loadHist();mmsg("")};

 $("mtStart").onclick=async()=>{
  if(busy||!ME||!ME.canStart)return;busy=true;const b=$("mtStart");b.disabled=true;mmsg("Starting meeting");
  let r;try{r=await api.start({title:$("mtTitle").value.trim()})}catch(e){r=null}
  busy=false;b.disabled=false;
  if(body.dataset.view!=="meeting")return;
  if(r&&r.ok){$("mtTitle").value="";hap("medium");await pull(false);loadHist();mmsg("Meeting started. "+(r.attendees||0)+" new code"+(r.attendees===1?"":"s")+" issued.","ok");return}
  mmsg((r&&r.error)||"Could not start the meeting. Try again.","bad");pull(false)};

 $("mtEnd").onclick=async()=>{
  if(busy)return;
  if(!armEnd){armEnd=setTimeout(()=>{armEnd=0;if(ME)paintMe()},4000);hap("light");paintMe();return}
  clearTimeout(armEnd);armEnd=0;busy=true;paintMe();mmsg("Ending meeting");
  let r;try{r=await api.end()}catch(e){r=null}
  busy=false;
  if(body.dataset.view!=="meeting")return;
  if(r&&r.ok){hap("medium");await pull(false);loadHist();mmsg("Meeting ended. All codes are now retired.","ok");return}
  mmsg((r&&r.error)||"Could not end the meeting. Try again.","bad");pull(false)};

 $("mtVerBtn").onclick=async()=>{
  const c=$("mtVerIn").value.trim(),o=$("mtVerOut");
  if(c.length<6){o.className="mt-vout bad";o.textContent="Enter the full code.";return}
  o.className="mt-vout";o.textContent="Checking";
  let r;try{r=await api.verify({code:c})}catch(e){r=null}
  if(body.dataset.view!=="meeting")return;
  if(r&&r.ok){
   if(r.valid){o.className="mt-vout ok";o.textContent="Valid for this meeting: "+(r.label||"Member")+" ("+(RLABEL[r.role]||"")+")";hap("medium")}
   else{o.className="mt-vout bad";o.textContent="Not valid for the live meeting."}return}
  o.className="mt-vout bad";o.textContent=(r&&r.error)||"Could not check the code. Try again."};

 /* ---------------- founder: Meeting Setup ---------------- */
 let ROWS=[],LIVE=null,loaded=false,seq=0,timer=0,pending=new Set(),armed=null;
 const fmsg=(t,k)=>{const m=$("mtsMsg");m.textContent=t||"";m.className="mt-msg"+(k?" "+k:"")};
 function paintLive(){
  const b=$("mtsLive");b.className="mt-banner"+(LIVE?" live":"");
  b.textContent=LIVE?("Meeting live now"+(LIVE.title?": "+LIVE.title:"")+". Codes are active."):"No live meeting. New codes are issued when Council starts one."}
 function draw(q){
  const box=$("mtsList");box.textContent="";paintLive();
  const n=ROWS.length;
  $("mtsCount").textContent=q?(n+" member"+(n===1?"":"s")+" found"):(n+" role holder"+(n===1?"":"s")+" (and you)");
  if(!n){const p=document.createElement("p");p.className="note";p.textContent=q?"No members found.":"No roles assigned yet. Search for a member above to give one.";box.appendChild(p);return}
  ROWS.forEach(m=>{
   const row=document.createElement("div");row.className="mt-row";row.dataset.uid=m.uid;
   const who=document.createElement("div");who.className="mt-who";
   const b=document.createElement("b");b.textContent=m.label||"Member";who.appendChild(b);
   const sub=[];if(m.tg)sub.push(String(m.tg));if(m.role&&m.since){const d=fmtDate(m.since);if(d)sub.push("since "+d)}
   if(sub.length){const s=document.createElement("small");s.textContent=sub.join(" \u00b7 ");who.appendChild(s)}
   if(m.meeting_code){const c=document.createElement("code");c.textContent=fmtCode(m.meeting_code);who.appendChild(c)}
   row.appendChild(who);
   const act=document.createElement("div");act.className="mt-act";
   const bz=pending.has(String(m.uid));
   const sel=document.createElement("select");sel.setAttribute("aria-label","Role for "+(m.label||"member"));sel.disabled=bz;
   if(!m.role){const o=document.createElement("option");o.value="";o.textContent="Give role";o.disabled=true;o.selected=true;sel.appendChild(o)}
   ROLES.forEach(r=>{const o=document.createElement("option");o.value=r;o.textContent=RLABEL[r];if(m.role===r)o.selected=true;sel.appendChild(o)});
   sel.dataset.a="set";act.appendChild(sel);
   if(m.role||m.meeting_code){
    if(m.meeting_code){const cp=document.createElement("button");cp.type="button";cp.className="lbt";cp.dataset.a="copy";cp.textContent="Copy";act.appendChild(cp)}
    if(LIVE){const rg=document.createElement("button");rg.type="button";rg.className="lbt";rg.dataset.a="regen";rg.disabled=bz;rg.textContent=armed===m.uid+":regen"?"Tap again":"New code";act.appendChild(rg)}
    if(m.role){const rv=document.createElement("button");rv.type="button";rv.className="lbt";rv.dataset.a="revoke";rv.disabled=bz;rv.textContent=armed===m.uid+":revoke"?"Tap again":"Remove";act.appendChild(rv)}}
   row.appendChild(act);box.appendChild(row)})}
 async function load(){
  const q=$("mtsQ").value.trim(),my=++seq;
  if(q.length===1){fmsg("Type 2 or more letters to search.");return}
  fmsg("");let r;try{r=await api.list({q})}catch(e){r=null}
  if(my!==seq||body.dataset.view!=="mtset")return;
  if(r&&r.ok){ROWS=Array.isArray(r.members)?r.members.map(m=>({...m,uid:String(m.uid)})):[];LIVE=r.live&&typeof r.live==="object"?r.live:null;loaded=true;$("mtsGate").hidden=true;$("mtsApp").hidden=false;draw(q);return}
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
   const q=$("mtsQ").value.trim(),mine=(ROWS.find(x=>x.uid===uid)||{}).is_owner;
   if(a==="revoke"){if(q||mine)upd(uid,{role:null,meeting_code:null,since:null});else ROWS=ROWS.filter(x=>x.uid!==uid);fmsg("Role removed.","ok")}
   else{upd(uid,{role:r.role,meeting_code:r.meeting_code||null,since:new Date().toISOString()});fmsg(a==="regen"?"New code created.":(r.changed===false?"No change.":"Role saved."),"ok")}
   if(mine){ME=null;asked=false;refreshMe()}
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
  if(!isOwner()){lockGate("mtsGate","mtsApp","Founders only","This section is only available to the founder.");return}
  gate("mtsGate","mtsApp",'<div class="mi-sp"></div><p>Verifying founder access</p>');
  loaded=false;ROWS=[];LIVE=null;armed=null;$("mtsQ").value="";fmsg("");await load()}
 function fleave(){clearTimeout(timer);seq++;loaded=false;ROWS=[];LIVE=null;pending=new Set();armed=null;$("mtsQ").value="";$("mtsList").textContent="";$("mtsGate").hidden=false;$("mtsApp").hidden=true}
 /* sidebar entry (Founder section, owner only) opens the view through a hidden proxy so the normal view switch runs */
 const mm=$("mmt");if(mm)mm.onclick=()=>{if(isOwner()){const g=$("mtGoSet");if(g)g.click()}};

 if(V.tools){V.tools.hooks.meeting={enter,leave};V.tools.hooks.mtset={enter:fenter,leave:fleave}}
 watch();
}
if(document.readyState!=="loading")boot();else document.addEventListener("DOMContentLoaded",boot);
})(window.ILLUMINATI);
}catch(e){console.error(e)}
