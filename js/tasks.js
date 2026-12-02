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
 const btn='<button class="mbtn" id="mtasks" type="button"><span class="mi"><img alt="" src="data:image/png;base64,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3PhtIURbHMchAFimM909q1at+sbJkycLs7OzjctlBBJOX7169d8cOnToOy0tLdkwDEFrTabLAQRBMFcLFgQBOI5DSimdPJ+8FoYhJr8nlA2CALTWZFlWUoZLJuELjDEMggAzmQxGUcQ8zwPf96Fer+vbbrvt/EpgDgbttSiHLau7QQLyvBKnmQ2Wvb29FIahVS6XoVar+ceOHWtramo6efHixdc1NTU97Hne6nq93shms21xHIdSSnIcB6anp+9taWn5ChHZjz32mFpKpiHFRaM/RTFEXE76KRXGwsvFeq968xd4IcyOgiDQvu9DLpdrHD9+vLR69eqz58+fv72tre0fPc/rnJ2dHXccp8kQ7OOlUumvjHiKent71Q033MCXmiZ68skn7a6uLj0wMACVSoX19PRc1b6LponLon8vdJhWiBVhiXhfjIBL5jRYHjSMACDu6uqSCezt2LFj0eDgYGbdunWnLl68+I5isfiNTCazWgjBp6am/mOpVLrfRE3mkqU9PT1L/szjx4+rhx9+mF24cEEdOHDgJW+U+RIislYGdiIiYbDqf0dEFIZhHAQBRVGkTEq843IB5fmigogwadPe398vAABOnTp1fbVaPTE+Pv7Z5DNfLG7EZADwFZSKsU0o71NERCMjI3975syZPzl//vzXiIgmJyc/vtA+iyViF+Y/z5eT4U4nTvfs2SOJiCPi6WPHjr358OHDU6m8Gb3I068BXtH5NDLugr4chG5FOm18fNwDABgYGOArieEhojK6awwA4L777sNXMwwh0V3GlZiDZNAiekksUnNNC72esKkp3oNyufxiMCY6ud41oM+Pm2MTkdJaq3kct3JgT2Ly+75vAQAkWJAXAw66RrDnJUGV6UAlVxLGYvN1WtItwHAag0swAw4v/bSMuVkz8LMPD08yEPHlxCO7Uiws2TwTRNXzOs6wl8FBxb179yoTVsKfcWCPnAfsWRan4UIpg8ToMJ1xVkyMK5n2iene29vrVSqVv7xw4cIHr4Z1+QogWmR0Gl0Owiiu0Dlu7gRorVmSsvE8LzLicbnEw4GBAX7y5Ens7e3FoaEhOd9M37dvH9u/fz8iIjz33HN/0Nraeq/W+tdHR0fxoYce6uvp6QmulvHy02YIGQNEpzAibDlRfj0vkBkbDkm+bAwAsHr1alpJYHTdunWsVquxnp4e6OrqUj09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" style="width:22px"></span>Tasks</button>';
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
