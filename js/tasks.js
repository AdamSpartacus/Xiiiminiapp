try{
/* Member Tasks. One new task every alternate day: Cryptic Crossword, Node Sync Trial or Cryptic Trial, each worth the reward the server reports.
   Everything that matters is decided by the backend (illuminati-portal Worker, route /tasks): which task you get, the timing, the answer check, merits,
   penalties and removal. This file only shows what the server returns and sends your answer back. No answers are ever sent to the device.
   - Members see their task, week status, merits and history. The founder sees the controls (switches, generate now, weekly run, restore) and gets no tasks.
   - No polling. State loads when the tab opens and after each action. The only timer is the visual countdown of a timed task while it is running;
     the server measures the real time. Leaving the tab clears everything. */
(function(V){
if(window.__tkTab)return;window.__tkTab=1;
const $=id=>document.getElementById(id);
const body=document.body;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hap=k=>{try{V.tg.haptic(k||"light")}catch(e){}};
const clean=(s,n)=>{try{return String(s==null?"":s).normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu," ").replace(/\s+/g," ").trim().slice(0,n||80)}catch(e){return String(s==null?"":s).replace(/[^\x20-\x7E]/g," ").trim().slice(0,n||80)}};
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const KIND={crossword:"Cryptic Crossword",nodesync:"Node Sync Trial",cryptic:"Cryptic Trial"};
const STAT={completed:"Completed",failed:"Failed",expired:"Missed",issued:"Open"};
const int=(v,a,b)=>{v=+v;return Number.isFinite(v)&&Math.floor(v)===v&&v>=a&&v<=b};
const num=v=>{v=+v;return Number.isFinite(v)?Math.trunc(v):0};
const sgn=v=>{v=num(v);return(v<0?"\u2212":"")+Math.abs(v).toLocaleString("en-US")};
function when(ms){try{const d=new Date(+ms);return isNaN(d)?"":d.toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
function day(ms){try{const d=new Date(+ms);return isNaN(d)?"":d.toLocaleDateString(undefined,{month:"short",day:"numeric"})}catch(e){return""}}
function left(ms){ms=Math.max(0,num(ms));const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+"d "+h+"h":h?h+"h "+m+"m":m+"m"}

const CSS='/* Member Tasks: data-view=tasks. Every class is prefixed tk so nothing else is touched. */'
+'html body:not(.member):not(.owner) #cats #mtasks{display:none!important}'
+'.view[data-view=tasks] .sheet{height:calc(100% - var(--sat) - 60px);max-height:none}'
+'@media (min-width:700px){.view[data-view=tasks] .sheet{height:calc(100% - 24px)}}'
+'.view[data-view=tasks] [hidden]{display:none!important}'
+'.tk-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:14px 0}'
+'.tk-stats div{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:rgba(0,0,0,.3)}'
+'.tk-stats b{display:block;font:700 20px/1.15 var(--sans);color:var(--text)}'
+'.tk-stats small{display:block;margin-top:4px;font:600 10.5px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}'
+'.tk-stats .ok b{color:#8fe3a6}.tk-stats .bad b{color:#ff8a8a}.tk-stats .warn b{color:#ffc27a}'
+'.tk-card{border:1px solid var(--line);border-radius:16px;padding:16px;margin:0 0 14px;background:rgba(0,0,0,.3)}'
+'.tk-card h3{margin:0 0 6px;font:700 17px var(--sans);color:var(--text)}'
+'.tk-card p{margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--dim)}'
+'.tk-info{margin:0 0 12px;padding:12px 14px;border-left:2px solid rgba(255,194,122,.7);background:rgba(255,194,122,.06);border-radius:0 12px 12px 0;font-size:12.5px;line-height:1.55;color:var(--dim)}'
+'.tk-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:10px 0 14px}.tk-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#8fe3a6,#ffc27a);transform-origin:left}'
+'.tk-time{font:700 15px var(--sans);color:var(--text);margin:0 0 6px}'
+'.tk-prompt{font:600 16px/1.5 var(--sans);color:var(--text);margin:0 0 14px;word-break:break-word}'
+'.tk-opts{display:grid;gap:8px}.tk-opt{min-height:48px;text-align:left;font:600 15px var(--sans);color:var(--text);background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer}'
+'.tk-opt:disabled{opacity:.5}'
+'.tk-nodes{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:6px 0 12px}'
+'.tk-node{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font:700 22px var(--sans);color:var(--text);background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:18px;cursor:pointer;padding:0}'
+'.tk-node.e{visibility:hidden}.tk-node.t{background:rgba(143,227,166,.18);border-color:rgba(143,227,166,.6);color:#8fe3a6}.tk-node:disabled{cursor:default}'
+'.tk-grid{display:grid;gap:4px;margin:6px auto 14px;width:max-content;max-width:100%}'
+'.tk-c{position:relative;width:38px;height:38px}.tk-c.x{visibility:hidden}'
+'.tk-c input{width:100%;height:100%;box-sizing:border-box;text-align:center;text-transform:uppercase;font:700 18px var(--sans);color:var(--text);background:rgba(0,0,0,.45);border:1px solid var(--line);border-radius:8px;padding:0;-webkit-appearance:none;appearance:none}'
+'.tk-c input:focus{outline:none;border-color:rgba(255,255,255,.55)}'
+'.tk-c sup{position:absolute;top:1px;left:3px;font:600 9px var(--sans);color:var(--dim);pointer-events:none}'
+'.tk-cl{margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--text)}.tk-cl b{display:block;margin:6px 0 2px;font:600 10.5px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}'
+'.tk-res{text-align:center;padding:6px 0}.tk-res b{display:block;font:700 22px var(--sans);margin:4px 0 8px}.tk-res.ok b{color:#8fe3a6}.tk-res.no b{color:#ff8a8a}'
+'.tk-h .lrow small{display:block;color:var(--dim)}'
+'.tk-pill{flex:none;font:600 12px var(--sans);color:var(--text);background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:99px;padding:6px 10px;white-space:nowrap}'
+'.tk-pill.completed{color:#8fe3a6}.tk-pill.failed,.tk-pill.expired{color:#ff8a8a}'
+'.tk-sw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line);font-size:13.5px;color:var(--text)}'
+'.tk-in{display:block;width:100%;min-height:44px;box-sizing:border-box;font:16px var(--sans);color:var(--text);background:rgba(0,0,0,.35);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:8px 0}'
+'.tk-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.tk-row .lchip,.tk-row .btn{flex:1 1 auto}'
+'.tk-pre{white-space:pre-wrap;word-break:break-word;font:12px/1.5 ui-monospace,monospace;color:var(--dim);margin:6px 0}'
/* match the app skin (same metal tokens as Merits, .lchip and .nstabs) */
+'html body .tk-stats div,html body .tk-card{border:1px solid rgba(255,255,255,.26);border-radius:20px;background:var(--mt-grain),linear-gradient(180deg,#0e0e10,#050506);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.08),0 6px 16px rgba(0,0,0,.5)}'
+'html body .tk-stats b{font:500 24px var(--serif);color:#fff}'
+'html body .tk-stats small{font-size:9.5px;letter-spacing:.22em}'
+'html body .tk-stats .ok b{color:#8fe3a6}html body .tk-stats .bad b{color:#ff8a8a}html body .tk-stats .warn b{color:#ffc27a}'
+'html body .tk-card .tk-prompt{font:600 16px/1.5 var(--sans);color:var(--text)}'
+'html body .tk-card h3{font:500 22px var(--serif);color:#fff}'
+'html body .tk-opt,html body .tk-node{background:var(--mt-sheen),var(--mt-grain),var(--mt-dark);border:1px solid var(--mt-edge);box-shadow:var(--mt-bevel)}'
+'html body .tk-node.t{background:rgba(143,227,166,.18);border-color:rgba(143,227,166,.6);box-shadow:none}'
+'html body .tk-row .lchip[aria-pressed=true],html body .tk-sw .lchip[aria-pressed=true]{color:#1a1b1d;text-shadow:0 1px 0 rgba(255,255,255,.45);border:1px solid rgba(255,255,255,.9);background:var(--mt-chrome);box-shadow:var(--mt-bevel-on)}'
+'html body .view[data-view=tasks] .tk-c input{border-radius:9px!important}';

const VIEW='<section class="view" data-view="tasks"><div class="glass sheet">'
+'<div class="fhead"><div class="frow"><button class="fback" type="button" data-go="done" aria-label="Back to profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button><h2>Tasks</h2></div></div>'
+'<div class="mi-gate" id="tkGate" role="status" aria-live="polite"><div class="mi-sp"></div><p>Loading tasks</p></div>'
+'<div id="tkApp" hidden></div></div></section>';

/* ---------------- backend ---------------- */
async function api(action,data){
 const S=V.config&&V.config.supabase;
 if(!S||!S.url)return{ok:false,error:"Tasks need the live backend."};
 const ac=typeof AbortController==="function"?new AbortController():null,tm=ac?setTimeout(()=>ac.abort(),20000):0;
 try{
  const u=V.endpoint("illuminati-tasks");
  const r=await fetch(u,{method:"POST",...(ac?{signal:ac.signal}:{}),headers:V.hdr(u),body:JSON.stringify({action:action,initData:V.tg.initData,data:data||{}})});
  const j=await r.json();
  try{if(j&&j.status==="locked"&&V.onlock)V.onlock(j)}catch(e){}
  return j}
 catch(e){return{ok:false,error:"Network error. Try again."}}
 finally{clearTimeout(tm)}}

/* ---------------- state ---------------- */
let tok=0,busy=false,wired=false,tick=0,run=null;   /* run = the timed task currently on screen */
const gate=h=>{const g=$("tkGate");g.hidden=false;g.innerHTML=h;$("tkApp").hidden=true};
const show=h=>{$("tkGate").hidden=true;const a=$("tkApp");a.hidden=false;a.innerHTML=h};
const stopTick=()=>{if(tick){clearInterval(tick);tick=0}};

/* ---------------- shape checks: anything unexpected is refused, never drawn ---------------- */
function okState(r){
 if(!r||r.ok!==true)return false;
 if(r.enabled!==true)return true;
 if(!int(r.merits,-1000000,1000000000)||!r.week||typeof r.week.done!=="boolean"||!Array.isArray(r.history))return false;
 const t=r.task;if(t===null||t===undefined)return true;
 return typeof t.id==="string"&&/^[0-9a-f-]{36}$/i.test(t.id)&&Object.prototype.hasOwnProperty.call(KIND,t.kind)&&int(t.attempts,0,9)&&int(t.max,1,3)}
function okCross(R){
 return R&&int(R.rows,1,15)&&int(R.cols,1,15)&&Array.isArray(R.mask)&&R.mask.length===R.rows&&R.mask.every(x=>typeof x==="string"&&x.length===R.cols&&/^[.#]+$/.test(x))
  &&Array.isArray(R.nums)&&Array.isArray(R.across)&&Array.isArray(R.down)}
function okCryptic(R){
 return R&&typeof R.prompt==="string"&&Array.isArray(R.options)&&R.options.length>=2&&R.options.length<=6&&R.options.every(o=>o&&typeof o.id==="string"&&/^[0-9a-f]{8}$/.test(o.id)&&typeof o.text==="string")}
function okNodes(R){
 return R&&Array.isArray(R.nodes)&&R.nodes.length>=2&&R.nodes.length<=9&&R.nodes.every(n=>n&&typeof n.id==="string"&&/^[0-9a-f]{6}$/.test(n.id)&&int(n.v,0,999)&&int(n.slot,0,8))}

/* ---------------- member: overview ---------------- */
function draw(r){
 stopTick();run=null;
 const w=r.week,t=r.task,mer=num(r.merits),neg=mer<0;
 const nextAt=int(r.next_ms,1,9e15)?when(r.next_ms):"";
 let h='<p class="gl-p mi-lead" style="margin-top:16px">One task every other day. Complete at least one each week to avoid a penalty.</p>'
  +'<div class="tk-stats"><div class="'+(neg?"bad":"")+'"><b>'+sgn(mer)+'</b><small>Your merits</small></div>'
  +'<div class="'+(w.done?"ok":"warn")+'"><b>'+(w.done?"Safe":"Not yet")+'</b><small>This week</small></div></div>';
 if(neg)h+='<div class="tk-info">Your merits are below zero. At '+sgn(r.removal_at)+' you are removed from the Society, and only the founder can restore you.</div>';
 if(t){
  h+='<div class="tk-card"><h3>'+esc(KIND[t.kind])+'</h3><p>Reward: +'+num(r.reward)+' merits. Expires in '+esc(left(num(t.expires_ms)-num(r.now_ms)))+'.'
   +(t.kind==="crossword"?" One attempt, exact match only.":t.kind==="cryptic"?" One attempt, 30 seconds once you start.":" Attempt "+Math.min(num(t.attempts)+1,num(t.max))+" of "+num(t.max)+". You will have about 3 seconds once you start.")+'</p>'
   +'<button class="btn solid" type="button" id="tkOpen">'+(t.kind==="crossword"?"Open crossword":"Start")+'</button></div>';
 }else{
  h+='<div class="tk-card"><h3>No task right now</h3><p>'+(nextAt?"Your next task arrives around "+esc(nextAt)+".":"Your next task will arrive soon.")+'</p></div>';
 }
 h+='<p class="eyebrow" style="margin-top:18px">Week ends</p><p class="note" style="margin-top:4px;text-align:left">'+esc(when(w.end_ms))+'</p>';
 const H=r.history.slice(0,8);
 h+='<p class="eyebrow" style="margin-top:18px">Recent tasks</p><div class="tk-h">'+(H.length?H.map(x=>{
   const k=Object.prototype.hasOwnProperty.call(KIND,x&&x.kind)?x.kind:null,st=STAT[x&&x.status]?x.status:"expired";
   return k?'<div class="lrow"><div class="lwho"><b>'+esc(KIND[k])+'</b><small>'+esc(day(x.issued_ms))+'</small></div><span class="tk-pill '+st+'">'+esc(STAT[st])+'</span></div>':""}).join(""):'<p class="note">No tasks yet.</p>')+'</div>'
  +'<div class="tk-info" style="margin-top:16px">+'+num(r.reward)+' merits per completed task. \u2212'+num(r.penalty)+' merits for a week with no completed task. Removal at '+sgn(r.removal_at)+'.</div>'
  +'<p class="note" id="tkMsg" role="status"></p>';
 show(h);
 const b=$("tkOpen");if(b)b.onclick=()=>openTask(t)}

async function load(first){
 if(busy)return;busy=true;const my=++tok;
 if(first)gate('<div class="mi-sp"></div><p>Loading tasks</p>');
 const r=await api("tasks_state");
 if(my!==tok){return}
 busy=false;
 if(r&&r.founder===true){founder();return}
 if(!okState(r)){
  gate('<div class="mi-gi">'+LOCK+'</div><h3>Tasks</h3><p></p><button class="btn solid" type="button" id="tkRetry">Try again</button>');
  $("tkGate").querySelector("p").textContent=(r&&r.error)||"We could not load your tasks. Check your connection and try again.";
  $("tkRetry").onclick=()=>load(true);return}
 if(r.enabled!==true){gate('<div class="mi-gi">'+LOCK+'</div><h3>Tasks open soon</h3><p>Member tasks have not opened yet. Check back later.</p>');return}
 draw(r)}

/* ---------------- member: running a task ---------------- */
function msg(t){const m=$("tkMsg");if(m)m.textContent=t||""}
function back(label){return '<button class="btn" type="button" id="tkBack">'+esc(label||"Back to tasks")+'</button>'}
function done(ok,title,text){
 stopTick();run=null;
 show('<div class="tk-card tk-res '+(ok?"ok":"no")+'"><b>'+esc(title)+'</b><p>'+esc(text)+'</p>'+back("Continue")+'</div>');
 $("tkBack").onclick=()=>load(false);hap(ok?"medium":"heavy")}
function outcome(r){
 if(!r||r.ok!==true){done(false,"Not submitted",(r&&r.error)||"Something went wrong. Check your tasks and try again.");return}
 if(r.correct===true){done(true,"Correct","+"+num(r.reward)+" merits. You now have "+sgn(r.merits)+".");return}
 const why=r.why==="late"?"Time ran out.":r.why==="fast"?"That was too fast to be real.":"That was not correct.";
 done(false,r.failed?"Task failed":"Not quite",why+(r.failed?" This task is closed.":" You have "+num(r.attempts_left)+" attempt"+(num(r.attempts_left)===1?"":"s")+" left."))}

async function openTask(t){
 if(busy)return;
 if(t.kind==="crossword"){const r=await api("tasks_state");if(!okState(r)||!r.task||r.task.id!==t.id||!okCross(r.task.run)){load(true);return}crossword(r.task);return}
 busy=true;const my=++tok;gate('<div class="mi-sp"></div><p>Starting</p>');
 const r=await api("tasks_start",{id:t.id});
 busy=false;if(my!==tok)return;
 if(!r||r.ok!==true||!r.run){done(false,"Could not start",(r&&r.error)||"Try again from the tasks page.");return}
 const lim=num(r.limit_ms),el=Math.max(0,num(r.elapsed_ms));
 if(t.kind==="cryptic"){if(!okCryptic(r.run)){done(false,"Could not start","The task could not be shown. Try again.");return}cryptic(t,r.run,lim,el)}
 else{if(!okNodes(r.run)){done(false,"Could not start","The task could not be shown. Try again.");return}nodes(t,r.run,lim,el)}}

/* a visual countdown only; the server decides what is on time */
function timer(lim,el,onEnd){
 stopTick();
 const t0=Date.now()-el,bar=$("tkBarI"),txt=$("tkTime");
 run={t0:t0,lim:lim};
 const step=()=>{
  const rem=Math.max(0,lim-(Date.now()-t0));
  if(bar)bar.style.transform="scaleX("+(lim?rem/lim:0)+")";
  if(txt)txt.textContent=(rem/1000).toFixed(1)+" s";
  if(rem<=0){stopTick();onEnd()}};
 step();if(run)tick=setInterval(step,100)}
const timerBox='<div class="tk-time" id="tkTime"></div><div class="tk-bar"><i id="tkBarI"></i></div>';

function cryptic(t,R,lim,el){
 let sent=false;
 show('<div class="tk-card"><h3>Cryptic Trial</h3>'+timerBox+'<p class="tk-prompt" id="tkPrompt"></p><div class="tk-opts" id="tkOpts"></div></div>');
 $("tkPrompt").textContent=clean(R.prompt,300);
 $("tkOpts").innerHTML=R.options.map(o=>'<button class="tk-opt" type="button" data-id="'+esc(o.id)+'">'+esc(clean(o.text,80))+'</button>').join("");
 const lock=()=>{Array.prototype.forEach.call($("tkOpts").querySelectorAll("button"),b=>{b.disabled=true})};
 $("tkOpts").onclick=async e=>{
  const b=e.target.closest("[data-id]");if(!b||sent)return;sent=true;lock();hap("light");stopTick();
  outcome(await api("tasks_submit",{id:t.id,answer:{choice:b.dataset.id}}))};
 timer(lim,el,()=>{if(sent)return;sent=true;lock();done(false,"Time is up","The task ended. Check your tasks page.")})}

function nodes(t,R,lim,el){
 let sent=false;const seq=[],need=R.nodes.length;
 const bySlot={};R.nodes.forEach(n=>{bySlot[n.slot]=n});
 let g="";for(let i=0;i<9;i++){const n=bySlot[i];g+=n?'<button class="tk-node" type="button" data-id="'+esc(n.id)+'">'+num(n.v)+'</button>':'<button class="tk-node e" type="button" tabindex="-1" aria-hidden="true" disabled></button>'}
 show('<div class="tk-card"><h3>Node Sync Trial</h3><p>Tap every node from the lowest number to the highest.</p>'+timerBox+'<div class="tk-nodes" id="tkNodes">'+g+'</div></div>');
 const lock=()=>{Array.prototype.forEach.call($("tkNodes").querySelectorAll("button"),b=>{b.disabled=true})};
 $("tkNodes").onclick=async e=>{
  const b=e.target.closest("[data-id]");if(!b||sent||b.classList.contains("t"))return;
  seq.push(b.dataset.id);b.classList.add("t");hap("light");
  if(seq.length<need)return;
  sent=true;lock();stopTick();
  outcome(await api("tasks_submit",{id:t.id,answer:{seq:seq.slice()}}))};
 timer(lim,el,()=>{if(sent)return;sent=true;lock();done(false,"Time is up","The task ended. Check your tasks page.")})}

function crossword(t){
 const R=t.run,cell={};
 R.nums.forEach(n=>{if(n&&int(n.r,0,14)&&int(n.c,0,14)&&int(n.n,1,99))cell[n.r+","+n.c]=n.n});
 let g="";
 for(let r=0;r<R.rows;r++)for(let c=0;c<R.cols;c++){
  if(R.mask[r][c]==="#"){g+='<div class="tk-c x"></div>';continue}
  const nn=cell[r+","+c];
  g+='<div class="tk-c">'+(nn?'<sup>'+nn+'</sup>':"")+'<input type="text" inputmode="text" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" data-r="'+r+'" data-c="'+c+'" aria-label="Row '+(r+1)+' column '+(c+1)+'"></div>'}
 const cl=(a,title)=>a.length?'<b>'+title+'</b>'+a.map(x=>x&&int(x.n,1,99)?'<div>'+x.n+'. '+esc(clean(x.clue,140))+' ('+num(x.len)+')</div>':"").join(""):"";
 show('<div class="tk-card"><h3>Cryptic Crossword</h3><p>Fill every square. One attempt, and the whole grid must be exact.</p>'
  +'<div class="tk-grid" id="tkGrid" style="grid-template-columns:repeat('+R.cols+',38px)">'+g+'</div>'
  +'<div class="tk-cl">'+cl(R.across,"Across")+cl(R.down,"Down")+'</div>'
  +'<button class="btn solid" type="button" id="tkSend">Submit grid</button><p class="note" id="tkMsg" role="status" style="margin-top:10px"></p></div>');
 const G=$("tkGrid"),inputs=()=>Array.prototype.slice.call(G.querySelectorAll("input"));
 G.oninput=e=>{const i=e.target;if(!i||i.tagName!=="INPUT")return;i.value=(i.value.match(/[A-Za-z]/)||[""])[0].toUpperCase();
  if(i.value){const L=inputs(),k=L.indexOf(i);if(k>-1&&L[k+1])L[k+1].focus()}};
 let sent=false,armed=false;
 $("tkSend").onclick=async()=>{
  if(sent)return;
  const L=inputs();if(L.some(i=>!i.value)){msg("Fill every square first.");return}
  if(!armed){armed=true;$("tkSend").textContent="Tap again to confirm. This is your only attempt.";msg("");return}
  sent=true;$("tkSend").disabled=true;
  const grid=[];for(let r=0;r<R.rows;r++){const row=[];for(let c=0;c<R.cols;c++){if(R.mask[r][c]==="#")row.push("#");else{const i=G.querySelector('input[data-r="'+r+'"][data-c="'+c+'"]');row.push(i?i.value:"#")}}grid.push(row)}
  outcome(await api("tasks_submit",{id:t.id,answer:{grid:grid}}))}}

/* ---------------- founder: controls ---------------- */
const SW=[["members_visible","Members can see tasks"],["penalties_enabled","Weekly penalties on"],["removal_enabled","Automatic removal on"]];
function drawFounder(r){
 const s=r.settings||{},mode=["off","test","all"].includes(s.generation_mode)?s.generation_mode:"off";
 const tu=Array.isArray(s.test_uids)?s.test_uids.filter(x=>/^\d{1,20}$/.test(String(x))):[];
 let h='<p class="gl-p mi-lead" style="margin-top:16px">Founder controls. You receive no tasks and no penalties. Settings are saved by the server and take effect at the next run.</p>'
  +'<div class="tk-info">Changes need a login under 1 hour old. If a change is refused, close the app, reopen it from Telegram and try again.</div>'
  +'<p class="eyebrow">Generation</p><div class="tk-row" id="tkMode">'+["off","test","all"].map(m=>'<button type="button" class="lchip" data-m="'+m+'" aria-pressed="'+(m===mode)+'">'+(m==="off"?"Off":m==="test"?"Test members only":"All members")+'</button>').join("")+'</div>'
  +'<p class="eyebrow" style="margin-top:14px">Test members ('+tu.length+'/20)</p>'
  +'<div class="tk-pre">'+(tu.length?esc(tu.join(", ")):"None")+'</div>'
  +'<input class="tk-in" id="tkUid" type="text" inputmode="numeric" autocomplete="off" placeholder="Telegram user ID to add or remove" aria-label="Telegram user ID">'
  +'<div class="tk-row"><button class="btn" type="button" id="tkAdd">Add test member</button><button class="btn" type="button" id="tkDel">Remove from test</button></div>'
  +'<p class="eyebrow" style="margin-top:14px">Switches</p>'
  +SW.map(x=>'<div class="tk-sw"><span>'+esc(x[1])+'</span><button type="button" class="lchip" data-sw="'+x[0]+'" aria-pressed="'+(s[x[0]]===true)+'">'+(s[x[0]]===true?"On":"Off")+'</button></div>').join("")
  +'<p class="eyebrow" style="margin-top:14px">Run now</p><div class="tk-row"><button class="btn" type="button" id="tkGen">Generate today</button><button class="btn" type="button" id="tkWeek">Weekly run</button></div>'
  +'<p class="eyebrow" style="margin-top:14px">Restore a removed member</p>'
  +'<input class="tk-in" id="tkRid" type="text" inputmode="numeric" autocomplete="off" placeholder="Telegram user ID" aria-label="Telegram user ID to restore">'
  +'<button class="btn" type="button" id="tkRest">Restore (merits reset to 0)</button>'
  +'<p class="eyebrow" style="margin-top:14px">Removed by tasks ('+(Array.isArray(r.removed)?r.removed.length:0)+')</p>'
  +'<div class="tk-pre">'+esc((Array.isArray(r.removed)?r.removed:[]).slice(0,20).map(x=>String(x.uid).replace(/\D/g,"")+" ("+num(x.merits_at)+")").join("\n")||"None")+'</div>'
  +'<p class="eyebrow" style="margin-top:14px">Recent job log</p>'
  +'<div class="tk-pre">'+esc((Array.isArray(r.log)?r.log:[]).slice(0,10).map(x=>(x.at||"").slice(0,16).replace("T"," ")+" "+clean(x.job,20)+" "+clean(JSON.stringify(x.detail||{}),120)).join("\n")||"No runs yet")+'</div>'
  +'<p class="note" id="tkMsg" role="status"></p>';
 show(h);
 const set=async patch=>{msg("Saving\u2026");const x=await api("tasks_admin_set",patch);if(x&&x.ok===true&&x.settings){drawFounder(x);msg("Saved.")}else msg((x&&x.error)||"Could not save.")};
 $("tkMode").onclick=e=>{const b=e.target.closest("[data-m]");if(!b||b.dataset.m===mode)return;hap("light");set({generation_mode:b.dataset.m})};
 Array.prototype.forEach.call($("tkApp").querySelectorAll("[data-sw]"),b=>{b.onclick=()=>{hap("light");const k=b.dataset.sw,v=!(s[k]===true);
  if((k==="penalties_enabled"||k==="removal_enabled")&&v&&!window.confirm(k==="removal_enabled"?"Turn on automatic removal? Members who reach the removal level are removed from the Society.":"Turn on weekly penalties? Members with no completed task in a week lose merits."))return;
  set({[k]:v})}});
 const uidv=id=>{const v=($(id).value||"").trim();return/^\d{1,20}$/.test(v)?v:""};
 $("tkAdd").onclick=()=>{const v=uidv("tkUid");if(!v){msg("Enter a numeric Telegram ID.");return}if(tu.length>=20){msg("Test list is full (20).");return}set({test_uids:tu.concat([v]).filter((x,i,a)=>a.indexOf(x)===i)})};
 $("tkDel").onclick=()=>{const v=uidv("tkUid");if(!v){msg("Enter a numeric Telegram ID.");return}set({test_uids:tu.filter(x=>x!==v)})};
 const act=async(btn,action,data,okText)=>{btn.disabled=true;msg("Working\u2026");const x=await api(action,data);btn.disabled=false;msg(x&&x.ok===true?okText(x):((x&&x.error)||"Could not run."))};
 $("tkGen").onclick=()=>act($("tkGen"),"tasks_admin_generate",{},x=>{const q=x.result||{};return q.skipped?"Nothing to generate ("+clean(q.skipped,40)+").":"Generated "+num(q.inserted)+" of "+num(q.offered)+" tasks."});
 $("tkWeek").onclick=()=>{if(!window.confirm("Run the weekly check now? If penalties are on, they are applied for the last finished week."))return;act($("tkWeek"),"tasks_admin_weekly",{},()=>"Weekly run finished. See the job log.")};
 $("tkRest").onclick=()=>{const v=uidv("tkRid");if(!v){msg("Enter a numeric Telegram ID.");return}if(!window.confirm("Restore this member and reset merits to 0?"))return;act($("tkRest"),"tasks_restore",{uid:v},x=>x.error?x.error:"Member restored.")}}

async function founder(){
 const r=await api("tasks_admin_get");
 if(r&&r.ok===true&&r.owner===true&&r.settings){drawFounder(r);return}
 gate('<div class="mi-gi">'+LOCK+'</div><h3>Tasks</h3><p></p><button class="btn solid" type="button" id="tkRetry">Try again</button>');
 $("tkGate").querySelector("p").textContent=(r&&r.error)||"We could not load the task settings.";$("tkRetry").onclick=()=>load(true)}

/* ---------------- enter / leave ---------------- */
function enter(){
 if(!body.classList.contains("member")&&!body.classList.contains("owner")){
  gate('<div class="mi-gi">'+LOCK+'</div><h3>Members only</h3><p>This section is only available to members.</p>');return}
 busy=false;load(true)}
function leave(){
 tok++;busy=false;stopTick();run=null;
 const a=$("tkApp");if(a){a.innerHTML="";a.hidden=true}
 const g=$("tkGate");if(g){g.hidden=false;g.innerHTML='<div class="mi-sp"></div><p>Loading tasks</p>'}}

/* ---------------- mount: sidebar entry (members), hidden proxy, view, styles ---------------- */
function mount(){
 if($("tkGate"))return true;
 const cats=$("cats"),main=document.querySelector("main");
 if(!cats||!main)return false;
 const st=document.createElement("style");st.textContent=CSS;document.body.appendChild(st);
 const btn='<button class="mbtn" id="mtasks" type="button">Tasks</button>';
 const after=cats.querySelector('button[data-go="merits"]');
 if(after)after.insertAdjacentHTML("afterend",btn);else cats.insertAdjacentHTML("beforeend",btn);
 document.body.insertAdjacentHTML("beforeend",'<button id="tkGoView" data-go="tasks" type="button" hidden aria-hidden="true" tabindex="-1"></button>');
 main.insertAdjacentHTML("beforeend",VIEW);
 const m=$("mtasks");
 if(m)m.onclick=()=>{if(body.classList.contains("member")||body.classList.contains("owner")){const g=$("tkGoView");if(g)g.click()}};
 return true}

if(mount()&&V.tools)V.tools.hooks.tasks={enter,leave};
})(window.ILLUMINATI);
}catch(e){console.error(e)}
