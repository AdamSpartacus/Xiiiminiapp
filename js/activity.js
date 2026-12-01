try{
/* Member Activity (founder only).
   Shows which members have been active in the last 24, 48 or 72 hours (founder's choice) and which have not, using the backend action "inactive_list"
   (illuminati-portal, founder only, reads illuminati_members.last_seen_at). Nothing is stored or decided here: the server
   works out who is inactive and this file only shows it.
   - The founder picks the window: 24, 48 or 72 hours (default 24, reset every time the tab is left). The request asks for
     exactly that many days and the answer is refused unless the server confirms the same days and hours, so a wrong
     window can never be shown as if it were right.
   - The backend is only ever called when this device is the founder's. For anyone else nothing is sent at all
     (the server would log a non-founder call as a tampering attempt).
   - Remove (48 and 72 hour windows): next to each inactive member. Asks the founder to confirm, then the server re-checks the inactivity itself,
     kicks the member from every Telegram chat and deletes them from the portal, so they must pay the entry fee again to come back.
   - No timers and no polling: it loads when the tab opens and when the founder taps Refresh. Leaving the tab wipes everything. */
(function(V){
if(window.__actTab)return;window.__actTab=1;
const $=id=>document.getElementById(id);
const body=document.body;
const WINDOWS=[1,2,3],COOL=4000;   /* days offered: 24, 48, 72 hours */
let DAYS=1;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hap=k=>{try{V.tg.haptic(k||"light")}catch(e){}};
/* names come from Telegram: strip control and invisible direction characters so a name can't reorder or hide text */
const clean=(s,n)=>{try{return String(s==null?"":s).normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu," ").replace(/\s+/g," ").trim().slice(0,n||64)}catch(e){return String(s==null?"":s).replace(/[^\x20-\x7E]/g," ").trim().slice(0,n||64)}};
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

const CSS='/* Member Activity (founder only): data-view=activity. Every class is prefixed ac so nothing else is touched. */'
+'body.ready.owner[data-view=activity] #menubtn{display:flex}'
+'html body:not(.owner) #cats #mact{display:none!important}'
+'.view[data-view=activity] .sheet{height:calc(100% - var(--sat) - 60px);max-height:none}'
+'@media (min-width:700px){.view[data-view=activity] .sheet{height:calc(100% - 24px)}}'
+'.view[data-view=activity] [hidden]{display:none!important}'
+'.ac-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:14px 0}'
+'.ac-stats div{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:rgba(0,0,0,.3)}'
+'.ac-stats b{display:block;font:700 22px/1.1 var(--sans);color:var(--text)}'
+'.ac-stats small{display:block;margin-top:4px;font:600 10.5px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}'
+'.ac-stats .on b{color:#8fe3a6}.ac-stats .off b{color:#ffc27a}'
+'.ac-info{margin:0 0 12px;padding:12px 14px;border-left:2px solid rgba(255,194,122,.7);background:rgba(255,194,122,.06);border-radius:0 12px 12px 0;font-size:12.5px;line-height:1.55;color:var(--dim)}'
+'.ac-h{flex:none;font:600 12px var(--sans);color:var(--text);background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:99px;padding:6px 10px;white-space:nowrap}'
+'.ac-rows .lwho{min-width:0}.ac-rows .lwho b,.ac-rows .lwho small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}'
+'.ac-r{display:flex;align-items:center;gap:8px;flex:none}'
+'.ac-rm{font:600 12px var(--sans);color:#ff8f8f;background:rgba(255,90,90,.1);border:1px solid rgba(255,120,120,.45);border-radius:99px;padding:6px 12px;white-space:nowrap;cursor:pointer}'
+'.ac-rm:disabled{opacity:.45;cursor:default}'
+'#actRefresh:disabled{opacity:.5}';

const VIEW='<section class="view" data-view="activity"><div class="glass sheet">'
+'<div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button><h2>Member activity</h2></div></div>'
+'<div class="mi-gate" id="actGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Verifying founder access</p></div>'
+'<div id="actApp" hidden>'
+'<p class="gl-p mi-lead" style="margin-top:16px">Who has opened the portal within the time window you choose, and who has not. Only you can see this.</p>'
+'<div class="ac-stats" id="actStats"></div>'
+'<div class="ac-info" id="actInfo"></div>'
+'<div class="lchips" id="actWin" role="group" aria-label="Time window"><button type="button" class="lchip" data-d="1" aria-pressed="true">24 hours</button><button type="button" class="lchip" data-d="2" aria-pressed="false">48 hours</button><button type="button" class="lchip" data-d="3" aria-pressed="false">72 hours</button></div>'
+'<button class="btn" id="actRefresh" type="button">Refresh</button>'
+'<input class="lsearch" id="actQ" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Search members" aria-label="Search members by name">'
+'<p class="eyebrow" style="margin-top:18px" id="actH1"></p><div class="ac-rows" id="actInactive"></div>'
+'<p class="eyebrow" style="margin-top:22px" id="actH2"></p><div class="ac-rows" id="actUnseen"></div>'
+'<p class="note" id="actMsg" role="status"></p>'
+'</div></div></section>';

/* ---------------- backend ---------------- */
async function fetchReport(){
 const S=V.config&&V.config.supabase;
 if(!S||!S.url)return{ok:false,error:"Member activity needs the live backend."};
 const ac=typeof AbortController==="function"?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),20000):0;
 try{
  const u=V.endpoint();
  const r=await fetch(u,{method:"POST",...(ac?{signal:ac.signal}:{}),headers:V.hdr(u),
   body:JSON.stringify({action:"inactive_list",initData:V.tg.initData,data:{days:DAYS}})});
  const j=await r.json();
  try{if(j&&j.status==="locked"&&V.onlock)V.onlock(j)}catch(e){}
  return j}
 catch(e){return{ok:false,error:"Network error. Try again."}}
 finally{clearTimeout(tm)}}

async function removeMember(uid,days){
 const S=V.config&&V.config.supabase;
 if(!S||!S.url)return{ok:false,error:"Removing a member needs the live backend."};
 const ac=typeof AbortController==="function"?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),30000):0;
 try{
  const u=V.endpoint("illuminati-members");
  const r=await fetch(u,{method:"POST",...(ac?{signal:ac.signal}:{}),headers:V.hdr(u),
   body:JSON.stringify({action:"member_remove",initData:V.tg.initData,data:{uid:uid,days:days}})});
  const j=await r.json();
  try{if(j&&j.status==="locked"&&V.onlock)V.onlock(j)}catch(e){}
  return j}
 catch(e){return{ok:false,error:"Network error. Nothing was confirmed: refresh the list and check before trying again."}}
 finally{clearTimeout(tm)}}

/* ---------------- state ---------------- */
let R=null,tok=0,wired=false,coolT=0,inflight=false,removing=false;

const gate=h=>{const g=$("actGate");g.hidden=false;g.innerHTML=h;$("actApp").hidden=true};
const msg=t=>{const m=$("actMsg");if(m)m.textContent=t||""};
const num=v=>{v=+v;return Number.isFinite(v)&&v>=0?Math.floor(v):0};
function when(t){try{const d=new Date(t);return isNaN(d)?"":d.toLocaleString(undefined,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
function day(t){try{const d=new Date(t);return isNaN(d)?"":d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"})}catch(e){return""}}
function span(h){h=num(h);return h<48?h+" h":Math.floor(h/24)+" d "+(h%24)+" h"}
function who(m){
 const un=clean(m.username,32),nm=clean(m.tg_name,64);
 if(un)return{a:"@"+un,b:nm};
 if(nm)return{a:nm,b:""};
 return{a:"Member \u00b7 "+String(m.uid||"").replace(/\D/g,"").slice(-4),b:""}}
/* the answer is only used when it is exactly the report for the chosen window; anything else is refused, never shown */
function valid(r){
 return !!r&&r.ok===true&&r.days===DAYS&&r.hours===DAYS*24&&Array.isArray(r.inactive)&&Array.isArray(r.not_seen_yet)
  &&Number.isFinite(+r.members)&&Number.isFinite(+r.inactive_count)&&Number.isFinite(+r.not_seen_yet_count)}

function draw(){
 if(!R)return;
 const H=num(R.hours),total=num(R.members),ina=num(R.inactive_count),uns=num(R.not_seen_yet_count),act=Math.max(0,total-ina-uns);
 $("actStats").innerHTML=
  '<div class="on"><b>'+act+'</b><small>Active ('+H+' h)</small></div>'
  +'<div class="off"><b>'+ina+'</b><small>Inactive '+H+' h+</small></div>'
  +'<div><b>'+uns+'</b><small>Not seen yet</small></div>'
  +'<div><b>'+total+'</b><small>Members</small></div>';
 const since=R.tracking_since?new Date(R.tracking_since):null,okSince=since&&!isNaN(since);
 let info="Window: "+H+" hours. Last seen is recorded when a member opens the portal and is accurate to about an hour. Banned accounts and the founder are not counted.";
 if(R.ready!==true&&okSince){
  const full=new Date(since.getTime()+H*3600e3);
  info="Activity tracking started "+when(since)+". The full "+H+" hour picture is ready from "+when(full)+". Until then, members who have not opened the portal since tracking started appear under Not seen yet. "+info}
 if(DAYS>=2)info+=" Remove kicks a member out of all three Telegram chats and deletes them from the portal. To come back they have to pay the entry fee again.";
 $("actInfo").textContent=info;
 const q=$("actQ").value.trim().toLowerCase();
 const hit=m=>{if(!q)return true;const w=who(m);return(w.a+" "+w.b).toLowerCase().includes(q)};
 const A=R.inactive.filter(hit),B=R.not_seen_yet.filter(hit);
 $("actH1").textContent="Inactive for "+H+" hours or more ("+ina+")";
 $("actH2").textContent="Not seen since tracking began ("+uns+")";
 $("actInactive").innerHTML=(A.length?A.map(m=>{const w=who(m);
   return '<div class="lrow"><div class="lwho"><b>'+esc(w.a)+'</b><small>'+(w.b?esc(w.b)+" \u00b7 ":"")+'Last seen '+esc(when(m.last_seen_at))+'</small></div><div class="ac-r"><span class="ac-h">'+esc(span(m.hours_inactive))+'</span>'+(DAYS>=2&&/^\d{1,18}$/.test(String(m.uid))?'<button type="button" class="ac-rm" data-u="'+esc(String(m.uid))+'">Remove</button>':"")+'</div></div>'}).join(""):'<p class="note">'+(R.inactive.length?"No match.":"No inactive members.")+'</p>')
  +(!q&&ina>R.inactive.length?'<p class="note">Showing the '+R.inactive.length+' longest inactive of '+ina+'.</p>':"");
 $("actUnseen").innerHTML=(B.length?B.map(m=>{const w=who(m);
   return '<div class="lrow"><div class="lwho"><b>'+esc(w.a)+'</b><small>'+(w.b?esc(w.b)+" \u00b7 ":"")+'Joined '+esc(day(m.created_at))+'</small></div>'+(DAYS>=2&&R.ready===true&&/^\d{1,18}$/.test(String(m.uid))?'<div class="ac-r"><button type="button" class="ac-rm" data-u="'+esc(String(m.uid))+'">Remove</button></div>':"")+'</div>'}).join(""):'<p class="note">'+(R.not_seen_yet.length?"No match.":"Everyone has been seen.")+'</p>')
  +(!q&&uns>R.not_seen_yet.length?'<p class="note">Showing the first '+R.not_seen_yet.length+' of '+uns+'.</p>':"")}

async function load(first,force){
 if(inflight&&!force)return;
 if(!body.classList.contains("owner")){return}
 inflight=true;const my=++tok;msg(first?"":"Refreshing\u2026");
 let r;try{r=await fetchReport()}catch(e){r=null}
 if(my!==tok)return;                       /* left the tab while waiting: drop the answer */
 inflight=false;
 if(valid(r)){R=r;$("actGate").hidden=true;$("actApp").hidden=false;msg("");draw();return}
 R=null;
 const why=(r&&r.ok===true)?"The server did not return the "+(DAYS*24)+" hour report, so nothing is shown.":(r&&r.error)||"We could not load this page. Check your connection and try again.";
 if(first){gate('<div class="mi-gi">'+LOCK+'</div><h3>Member activity</h3><p></p><button class="btn solid" type="button" id="actRetry">Try again</button>');
  $("actGate").querySelector("p").textContent=why;$("actRetry").onclick=()=>enter()}
 else msg(why)}

function chips(){Array.prototype.forEach.call($("actWin").querySelectorAll("[data-d]"),b=>b.setAttribute("aria-pressed",String(Number(b.dataset.d)===DAYS)))}
async function doRemove(btn){
 if(removing||DAYS<2||!R||!btn)return;
 const uid=String(btn.dataset.u||"");
 if(!/^\d{1,18}$/.test(uid))return;
 const m=(R.inactive||[]).concat(R.not_seen_yet||[]).find(x=>String(x.uid)===uid);if(!m)return;
 const w=who(m);
 if(!confirm("Remove "+w.a+" for good?\n\nThey will be kicked from all three Telegram chats and deleted from the portal. To come back they must pay the entry fee again.\n\nThis cannot be undone."))return;
 removing=true;hap("medium");
 ["actInactive","actUnseen"].forEach(i=>Array.prototype.forEach.call($(i).querySelectorAll(".ac-rm"),b=>{b.disabled=true}));
 msg("Removing\u2026");
 let r;try{r=await removeMember(uid,DAYS)}catch(e){r=null}
 removing=false;
 if(!body.classList.contains("owner")||!R)return;
 if(r&&r.ok===true){hap("success");await load(false,true);msg("Member removed.");return}
 ["actInactive","actUnseen"].forEach(i=>Array.prototype.forEach.call($(i).querySelectorAll(".ac-rm"),b=>{b.disabled=false}));
 msg((r&&r.error)||"Could not remove this member. Try again.")}
function wire(){
 if(wired)return;wired=true;
 $("actInactive").onclick=$("actUnseen").onclick=e=>{const b=e.target.closest(".ac-rm");if(b)doRemove(b)};
 $("actQ").oninput=draw;
 $("actWin").onclick=e=>{
  const b=e.target.closest("[data-d]");if(!b)return;
  const d=Number(b.dataset.d);if(!WINDOWS.includes(d)||d===DAYS)return;
  DAYS=d;chips();hap("light");R=null;
  ["actStats","actInactive","actUnseen"].forEach(i=>{$(i).innerHTML=""});$("actH1").textContent="";$("actH2").textContent="";
  load(false,true)};
 $("actRefresh").onclick=()=>{
  const b=$("actRefresh");if(b.disabled)return;
  b.disabled=true;clearTimeout(coolT);coolT=setTimeout(()=>{b.disabled=false},COOL);
  hap("light");load(false)}}

function enter(){
 wire();
 if(!body.classList.contains("owner")){
  gate('<div class="mi-gi">'+LOCK+'</div><h3>Founders only</h3><p>This section is only available to the founder.</p>');return}
 gate('<div class="mi-sp"></div><p>Loading member activity</p>');
 DAYS=1;chips();$("actQ").value="";load(true)}

/* leaving wipes everything that was loaded */
function leave(){
 tok++;inflight=false;removing=false;R=null;DAYS=1;clearTimeout(coolT);
 if($("actWin"))chips();
 const b=$("actRefresh");if(b)b.disabled=false;
 ["actStats","actInactive","actUnseen"].forEach(i=>{const e=$(i);if(e)e.innerHTML=""});
 const i=$("actInfo");if(i)i.textContent="";msg("");
 const g=$("actGate");if(g){g.hidden=false;g.innerHTML='<div class="mi-sp"></div><p>Verifying founder access</p>'}
 const a=$("actApp");if(a)a.hidden=true}

/* ---------------- mount: sidebar entry (Founder section), hidden proxy, view, styles ---------------- */
function mount(){
 if($("actGate"))return true;
 const cats=$("cats"),main=document.querySelector("main");
 if(!cats||!main)return false;
 const st=document.createElement("style");st.textContent=CSS;document.body.appendChild(st);
 const btn='<button class="mbtn own" id="mact" type="button">Member activity</button>';
 const after=$("msec")||$("mred");
 if(after)after.insertAdjacentHTML("afterend",btn);else cats.insertAdjacentHTML("beforeend",btn);
 const px='<button id="actGoView" data-go="activity" type="button" hidden aria-hidden="true" tabindex="-1"></button>';
 const pa=$("secGoView")||$("redGoSet");
 if(pa)pa.insertAdjacentHTML("afterend",px);else document.body.insertAdjacentHTML("beforeend",px);
 main.insertAdjacentHTML("beforeend",VIEW);
 const m=$("mact");
 if(m)m.onclick=()=>{if(body.classList.contains("owner")){const g=$("actGoView");if(g)g.click()}};
 return true}

if(mount()&&V.tools)V.tools.hooks.activity={enter,leave};
})(window.ILLUMINATI);
}catch(e){console.error(e)}
