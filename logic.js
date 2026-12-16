(function(g){
const P=[[2,4],[2,5],[3,5],[3,6],[3,7],[4,7],[4,8]],L=[];
[[2,0],[3,0],[4,0],[5,0],[5,1],[5,2],[5,3],[6,3],[7,3],[8,3],[8,4],[8,5],[8,6],[9,6],[10,6]].forEach(a=>L.push({len:a[0],p:a[1]}));
for(let m=11;m<=20;m++)L.push({len:m,p:6});
const lvl=(len,p)=>{let r=0;L.forEach((l,i)=>{if(l.len<=len&&l.p<=p)r=i+1});return r};
// day key with 04:00 rollover
const dk=(n=new Date())=>{const d=new Date(n-4*36e5),z=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const add=(k,n)=>{const [y,m,d]=k.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)};
const newState=()=>({C:1,LM:1,cap:15,raw:1,day:{},last:null,log:[]});
function ev(s,k){const t=s.day[k]||0,y=s.day[add(k,-1)]||0,p=s.C;let c;
 if(t&&y){const m=Math.min(t,y);c=m>=p?Math.max(Math.max(t,y),m+1):Math.max(t,y)}else c=Math.max(p,t);
 s.raw=c;s.C=Math.min(c,s.cap);s.LM=Math.max(s.LM,s.C);return s.C}
// fill days without a counted session: previous day's level minus 1 (floor 1)
// fill days without a counted session. Planned days (s.sdays, weekdays 0=Sun; empty = every day) that were missed:
// previous day's level minus 1 (floor 1). Days off in the plan: carry the previous level, no level change.
function gaps(s,upTo){if(!s.last)return;const pd=s.sdays&&s.sdays.length?s.sdays:null;for(let k=add(s.last,1);k<=upTo;k=add(k,1)){
 if(!s.day[k]){const pv=s.day[add(k,-1)]||1;if(pd&&!pd.includes(wday(k)))s.day[k]=pv;else{s.day[k]=Math.max(1,pv-1);ev(s,k)}}s.last=k}}
const sPlanned=(s,k)=>!(s.sdays&&s.sdays.length)||s.sdays.includes(wday(k));
function record(s,k,level){gaps(s,add(k,-1));s.day[k]=Math.max(s.day[k]||0,level);ev(s,k);s.last=k}
function extend(s){s.cap=Math.min(25,s.cap+1);s.C=Math.min(s.raw,s.cap);s.LM=Math.max(s.LM,s.C)}
// breath list: warm-up steps through paces from 2/4, 30 s per step, max 50% of session
function plan(len,p){const T=len*60,w=Math.min(p*30,T/2),sd=p?w/p:0,o=[];let t=0;
 while(t<T){const i=p&&t<w?Math.floor(t/sd):p,[a,b]=P[i];o.push({t,i:a,o:b});t+=a+b}return o}
// PB: more than 20% above the first PB of the last 28 days is only a warning, never a cap
function pbAccept(list,sec,today){const w=list.filter(e=>(new Date(today)-new Date(e.d))/864e5<28);
 return w.length&&sec>w[0].s*1.2?{sec,over:true,base:w[0].s}:{sec,over:false,base:null}}
// user picks a level freely: new baseline for current and highest, history cleared
function setLevel(s,n){s.C=s.LM=s.raw=n;s.cap=Math.max(s.cap,n);s.day={};s.last=null}
// ---- freediving CO2 table (rest before each hold: 2:00 down to 0:15)
const co2Rest=i=>120-15*(i-1);
const o2Hold=(pb,top,i)=>Math.round(pb*(0.5+(top/100-0.5)*(i-1)/7));      // O2 table: 50% of PB rising to top% (rest 2:00)
const fdNew=()=>({pct:50,o2top:80,okStreak:0,o2ok:0,failStreak:0,succ:0,o2succ:0,last:null,since:null,td:null,days:[],slots:[],did:[],through:null});
// PB re-test is due 4 weeks after the last measured PB (automatic lowerings do not count); returns weeks, or 0
const pbDue=(list,today)=>{const l=list.filter(e=>!e.auto).pop();if(!l)return 0;const d=(new Date(today)-new Date(l.d))/864e5;return d>=28?Math.floor(d/7):0};
// CO2 and O2 are not done on the same day: the table that was not done today is locked
const fdLocked=(f,today)=>f.td&&f.td.d==today?(f.td.t=='co2'?'o2':'co2'):null;
const fdFix=f=>Object.assign(fdNew(),f);
const fdWeeks=(f,today)=>f.since?Math.floor((new Date(today)-new Date(f.since))/6048e5):0;
const wday=k=>new Date(k+'T12:00:00Z').getUTCDay();
function fdSlots(f,today){const y=add(today,-1);
 if(f.days.length&&f.through)for(let k=add(f.through,1);k<=y;k=add(k,1))if(f.days.includes(wday(k)))f.slots.push({d:k,done:f.did.includes(k)});
 f.through=y}
// missed = open scheduled slots before today; a session on a non-scheduled day fills the oldest one
function fdStart(f,today){fdSlots(f,today);let n=f.slots.filter(s=>!s.done&&s.d<today).length;
 if(n&&!f.days.includes(wday(today)))n--;
 return n>=6?{n,rePB:true}:n>=4?{n,d:-5}:n>=2?{n,d:-2.5}:{n,noRise:n==1}}
function fdApply(f,r,today){if(r.d){f.pct=Math.max(50,f.pct+r.d);f.o2top=Math.max(60,f.o2top+r.d)}f.slots.forEach(s=>{if(!s.done&&s.d<today)s.done=true})}
function fdFinish(f,o){if(!f.did.includes(o.today))f.did=[...f.did,o.today].slice(-60);
 const t=o.table=='o2'?'o2':'co2';f.last=t;if(!f.since&&o.today)f.since=o.today;
 if(o.success){f.failStreak=0;if(t=='o2')f.o2succ++;else f.succ++;
  if(!o.noRise){if(t=='o2'){if(++f.o2ok>=2){f.o2top=Math.min(80,f.o2top+2.5);f.o2ok=0}}else if(++f.okStreak>=2){f.pct=Math.min(70,f.pct+2.5);f.okStreak=0}}}
 else{f.okStreak=0;f.o2ok=0;f.failStreak++}
 return f.failStreak>=6?'auto':f.failStreak==3?'prompt':null}
// notices for the home screens: what happens if the user starts now (never changes the real state)
function fdNext(f,today){for(let i=1;i<=7;i++){const k=add(today,i);if(f.days.includes(wday(k)))return{wd:wday(k),in:i}}return null}
function fdPreview(f,today){const r=fdStart(JSON.parse(JSON.stringify(f)),today);
 return{...r,todayPlanned:f.days.includes(wday(today)),done:f.did.includes(today),next:fdNext(f,today)}}
// ---- voice clips
// ids of the scuba clips (the freedive clips are the FC list in index.html); all of them are stored on the phone
const CLIPS_SC=[...Array.from({length:7},(_,i)=>'intro_'+i),'warmup','ready','n3','n2','n1','target','praise_1','praise_2','praise_3',...Array.from({length:20},(_,i)=>'min_'+(i+1)),'end'];
// seconds into each praise clip where the spoken breath cue starts: praise_1 "Breathe in", praise_2 "Quiet breath in",
// praise_3 "Slow, soft breath out" (NL: "Adem in", "Rustig in", "Langzaam en zacht uit").
// Measured on the clips of 16 Dec 2026 (pauses between phrases, ffmpeg silencedetect). Measure again if a clip is regenerated.
const CUE={en_f:{praise_1:2.74,praise_2:3.44,praise_3:2.09},en_m:{praise_1:2.42,praise_2:3.03,praise_3:1.89},nl_f:{praise_1:2.67,praise_2:2.83,praise_3:1.98},nl_m:{praise_1:2.10,praise_2:2.45,praise_3:1.77}};
// when (seconds after the first breath) to start a praise clip so its cue lands on the start of an in-breath (out=false) or out-breath (out=true).
// after = earliest allowed start, dur = clip length, end = end of the last breath. Falls back to "after" when there is no room before the end.
function cueStart(pl,off,out,after,dur,end,lead=.15){for(const b of pl){const s=b.t+(out?b.i:0)-off-lead;if(s>=after)return s+dur<=end+.3?s:after}return after}
// ---- one freedive session: which rest and hold come next, and what a hold's result does (moved out of index.html so it can be tested)
// tb = 'co2' | 'o2'; f = freedive state (pct, o2top). ptr = table step reached; down = O2 stepped back after a failed hold; last = last successful O2 hold
const fdSess=(tb,pb,f)=>({o2:tb=='o2',pb,pct:f.pct,top:f.o2top,ptr:1,miss:0,last:0,down:false,retried:false,pbre:false});
const fdRestFor=q=>q.o2?120:co2Rest(q.ptr);
const fdHoldFor=q=>q.down&&q.last?q.last:(q.o2?o2Hold(q.pb,q.top,q.ptr):Math.round(q.pb*q.pct/100));
// a hold of a seconds against target H: under 90% is failed. CO2: the step stays. O2: step back to the last successful hold; a failed first hold gets one retry, a second failure asks for a PB re-test
function fdAfter(q,H,a){const bad=a<H*.9;
 if(bad){q.miss++;if(q.o2){if(q.ptr==1){if(q.retried)q.pbre=true;q.retried=true}else q.down=true}}
 else if(!q.o2)q.ptr++;else if(q.down)q.down=false;else{q.ptr++;q.last=H}
 return bad}
const fdOk=(q,out)=>out=='o_fin'&&q.miss==0&&q.ptr==9;
g.Logic={fdSess,fdRestFor,fdHoldFor,fdAfter,fdOk,CLIPS_SC,CUE,cueStart,sPlanned,wday,P,L,lvl,dk,add,newState,ev,gaps,record,extend,plan,pbAccept,setLevel,co2Rest,fdNew,fdStart,fdApply,fdFinish,fdPreview,o2Hold,fdFix,fdWeeks,pbDue,fdLocked};
if(typeof module!=='undefined')module.exports=g.Logic;
})(typeof window!=='undefined'?window:globalThis);
