const L=require('./logic.js');
function run(seq){const s=L.newState(),out=[];seq.forEach((v,i)=>{const k=L.add('2026-01-01',i);if(v)L.record(s,k,v);else L.gaps(s,k);out.push(s.C)});return [out,s.LM]}
const cases=[[[10,8,10,10],[10,10,10,11],11],[[10,8,8,10,10],[10,10,8,10,11],11],[[8,0,8,8],[8,8,8,9],9],[[8,0,3],[8,8,7],8],[[8,0,0,0],[8,8,7,6],8]];
let bad=0;cases.forEach(([s,c,lm],i)=>{const [o,m]=run(s);const ok=JSON.stringify(o)==JSON.stringify(c)&&m==lm;if(!ok)bad++;console.log(ok?'ok':'FAIL',i+1,o.join(','),'LM',m)});
console.log('level(10min,4/8)=',L.lvl(10,6),'level(2min,4/8)=',L.lvl(2,6),'level(10min,2/4)=',L.lvl(10,0));
const pa=(l,x,d)=>JSON.stringify(L.pbAccept(l,x,d));const l1=[{d:'2026-12-01',s:100}];
[[pa([],300,'2026-12-09'),'{"sec":300,"over":false,"base":null}'],[pa(l1,150,'2026-12-09'),'{"sec":150,"over":true,"base":100}'],[pa(l1,110,'2026-12-09'),'{"sec":110,"over":false,"base":null}'],[pa(l1,150,'2027-01-05'),'{"sec":150,"over":false,"base":null}']].forEach(([a,b],i)=>{if(a!=b){bad++;console.log('FAIL pb',i+1,a)}else console.log('ok pb',i+1)});
{const s=L.newState();L.record(s,'2026-01-01',9);L.setLevel(s,20);L.record(s,'2026-02-01',20);const ok=s.C==20&&s.LM==20&&s.cap>=20;if(!ok)bad++;console.log(ok?'ok':'FAIL','setLevel',s.C,s.LM,s.cap)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
chk('co2 rests',[1,2,3,4,5,6,7,8].map(L.co2Rest),[120,105,90,75,60,45,30,15]);
let f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');chk('3 missed Mondays',L.fdStart(f,'2026-01-26'),{n:3,d:-2.5});
f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');chk('5 missed',L.fdStart(f,'2026-02-09'),{n:5,d:-5});
f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');chk('6 missed',L.fdStart(f,'2026-02-16'),{n:6,rePB:true});
f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');chk('off-day fills one',L.fdStart(f,'2026-01-27'),{n:3,d:-2.5});
f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');L.fdFinish(f,{today:'2026-01-05',success:true});chk('trained Monday, nothing missed',L.fdStart(f,'2026-01-12'),{n:0,noRise:false});
f=L.fdNew();[1,2,3,4].forEach(()=>L.fdFinish(f,{success:true}));chk('4 successes: 55%',f.pct,55);
f=L.fdNew();L.fdFinish(f,{success:true,noRise:true});L.fdFinish(f,{success:true});chk('noRise session does not count',[f.pct,f.okStreak],[50,1]);
f=L.fdNew();const rs=[1,2,3,4,5,6].map(()=>L.fdFinish(f,{success:false}));chk('fail streak',rs,[null,null,'prompt',null,null,'auto']);
f=L.fdNew();f.pct=52.5;L.fdApply(f,{d:-5},'2026-01-01');chk('floor 50%',f.pct,50)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
let f=L.fdNew();f.days=[1];L.fdStart(f,'2026-01-05');const before=JSON.stringify(f);
const p=L.fdPreview(f,'2026-01-26');chk('preview Monday: 3 missed, -2.5, planned today',[p.n,p.d,p.todayPlanned,p.done],[3,-2.5,true,false]);
chk('preview does not change the real state',JSON.stringify(f),before);
const q=L.fdPreview(f,'2026-01-27');chk('preview Tuesday: next planned day is Monday in 6 days',q.next,{wd:1,in:6});
L.fdFinish(f,{today:'2026-01-26',success:true});chk('done today flag',L.fdPreview(f,'2026-01-26').done,true);
chk('no days chosen: nothing to preview',L.fdPreview(L.fdNew(),'2026-01-26').next,null)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
chk('o2 holds PB 3:00, top 80%',[1,2,3,4,5,6,7,8].map(i=>L.o2Hold(180,80,i)),[90,98,105,113,121,129,136,144]);
chk('o2 holds with top 60%',[1,8].map(i=>L.o2Hold(100,60,i)),[50,60]);
let f=L.fdNew();f.o2top=62.5;L.fdApply(f,{d:-5},'2026-01-01');chk('o2 top floor 60%, co2 floor 50%',[f.o2top,f.pct],[60,50]);
f=L.fdNew();L.fdApply(f,{d:-2.5},'2026-01-01');chk('missed sessions lower both levels',[f.pct,f.o2top],[50,77.5]);
f=L.fdNew();f.o2top=70;L.fdFinish(f,{today:'2026-01-01',table:'o2',success:true});L.fdFinish(f,{today:'2026-01-02',table:'o2',success:true});chk('two o2 successes raise the top, co2 untouched',[f.o2top,f.pct,f.o2succ,f.succ],[72.5,50,2,0]);
f=L.fdNew();[1,2,3,4,5,6,7,8,9,10].forEach((i)=>L.fdFinish(f,{today:'2026-01-'+String(i).padStart(2,'0'),table:'co2',success:true}));chk('gate: 10 successes and weeks since the first session',[f.succ,L.fdWeeks(f,'2026-01-22'),L.fdWeeks(f,'2026-01-10')],[10,3,1]);
chk('old saved state gets new fields',L.fdFix({pct:55,days:[1]}).o2top,80)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
// 2026-01-05 is a Monday. Plan: Mon, Wed, Fri
let s=L.newState();s.sdays=[1,3,5];L.record(s,'2026-01-05',8);L.record(s,'2026-01-07',8);chk('planned Mon+Wed at level: up one, rest day costs nothing',[s.C,s.day['2026-01-06']],[9,8]);
s=L.newState();s.sdays=[1,3,5];L.record(s,'2026-01-05',8);L.gaps(s,'2026-01-11');chk('missed Wed and Fri: two steps down, weekend kept',[s.day['2026-01-06'],s.day['2026-01-07'],s.day['2026-01-09'],s.day['2026-01-10']],[8,7,6,6]);
s=L.newState();L.record(s,'2026-01-05',8);L.gaps(s,'2026-01-07');chk('no plan: every day counts as before',[s.day['2026-01-06'],s.day['2026-01-07']],[7,6]);
chk('planned check',[L.sPlanned({sdays:[1]},'2026-01-05'),L.sPlanned({sdays:[1]},'2026-01-06'),L.sPlanned({sdays:[]},'2026-01-06')],[true,false,true])}
{const fs=require('fs'),html=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
const v1=(html.match(/const APPV='v(\d+)'/)||[])[1],v2=(sw.match(/bt-v(\d+)/)||[])[1];
const c=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok':'FAIL',n,x)};
c('index.html and sw.js carry the same version',v1&&v1==v2,v1+' / '+v2);
c('sw.js is not empty and handles fetches',sw.length>400&&sw.includes("addEventListener('fetch'"),sw.length+' bytes');
c('settings footer and log header use the one constant',html.includes('app ${APPV}</p>')&&html.includes("'app '+APPV+' · '")&&!/app v\d+/.test(html.replace("// one place for the version label (Settings footer and log header)","")))}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
chk('PB re-test not due after 27 days',L.pbDue([{d:'2026-01-01',s:60}],'2026-01-28'),0);
chk('PB re-test due after 28 days (4 weeks)',L.pbDue([{d:'2026-01-01',s:60}],'2026-01-29'),4);
chk('automatic PB lowering does not restart the clock',L.pbDue([{d:'2026-01-01',s:60},{d:'2026-01-20',s:55,auto:true}],'2026-02-12'),6);
chk('no PB, nothing due',L.pbDue([],'2026-02-12'),0);
let f=L.fdNew();f.td={d:'2026-03-02',t:'co2'};chk('CO2 done today locks O2',L.fdLocked(f,'2026-03-02'),'o2');
f.td={d:'2026-03-02',t:'o2'};chk('O2 done today locks CO2',L.fdLocked(f,'2026-03-02'),'co2');
chk('lock ends the next day',L.fdLocked(f,'2026-03-03'),null);chk('no table today, no lock',L.fdLocked(L.fdNew(),'2026-03-02'),null)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
const fs=require('fs'),html=fs.readFileSync(__dirname+'/index.html','utf8'),csv=fs.readFileSync(__dirname+'/clips.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')[0]);
const FC=JSON.parse(html.match(/const FC=(\{.*?\});/)[1]);
chk('every clip the app preloads exists in clips.csv',[...L.CLIPS_SC,...Object.keys(FC)].filter(id=>!csv.includes(id)),[]);
chk('every clip in clips.csv is preloaded',csv.filter(id=>![...L.CLIPS_SC,...Object.keys(FC)].includes(id)),[]);
chk('cue offsets for 4 voices x 3 praise clips',['en_f','en_m','nl_f','nl_m'].every(v=>['praise_1','praise_2','praise_3'].every(c=>L.CUE[v]&&L.CUE[v][c]>0&&L.CUE[v][c]<5)),true);
const pl=L.plan(2,0);   // 2/4 pace: in-breaths at 0,6,12..., out-breaths at 2,8,14...
const a=L.cueStart(pl,2.74,false,30.3,5.1,120),b=L.cueStart(pl,2.09,true,30.3,5.1,120);
chk('in cue lands on an in-breath start (minus the .15 lead)',[Math.round((a+2.74+.15)*100)%600,a>=30.3],[0,true]);
chk('out cue lands on an out-breath start',[Math.round((b+2.09+.15-2)*100)%600,b>=30.3],[0,true]);
chk('no room before the end: falls back to the earliest start',L.cueStart(pl,2.74,false,115,5.1,118),115);
const cp=JSON.stringify(html).includes('ci=()=>localStorage.getItem(\'btci\')!=\'0\'');chk('check-in defaults to on',cp,true)}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
const run=(tb,res)=>{const q=L.fdSess(tb,180,{pct:50,o2top:80}),seen=[];res.forEach(a=>{const H=L.fdHoldFor(q),r=L.fdRestFor(q);const bad=L.fdAfter(q,H,a<0?Math.round(H*(1+a)):a);seen.push([q.ptr,r,H,bad])});return [q,seen]};
{const [q]=run('co2',[90,90,90,90,90,90,90,90]);chk('CO2: eight good holds finish the table',[q.ptr,q.miss,L.fdOk(q,'o_fin')],[9,0,true])}
{const [q,s]=run('co2',[90,90,-.2,90]);chk('CO2: a failed hold repeats the same step (rest and hold)',[q.ptr,q.miss,s[3][1],s[3][2]],[4,1,90,90])}
{const q=L.fdSess('co2',180,{pct:55,o2top:80});chk('CO2: hold is 55% of PB, rest follows the step',[L.fdHoldFor(q),L.fdRestFor(q)],[99,120])}
{const q=L.fdSess('o2',180,{pct:50,o2top:80});chk('O2: rest is always 2:00, first hold 50% of PB',[L.fdRestFor(q),L.fdHoldFor(q)],[120,90])}
{const q=L.fdSess('o2',180,{pct:50,o2top:80});L.fdAfter(q,90,60);chk('O2: first hold fails once: retry, no PB re-test yet',[q.ptr,q.retried,q.pbre],[1,true,false]);L.fdAfter(q,90,60);chk('O2: first hold fails twice: asks for a PB re-test',q.pbre,true)}
{const q=L.fdSess('o2',180,{pct:50,o2top:80});L.fdAfter(q,L.fdHoldFor(q),90);L.fdAfter(q,L.fdHoldFor(q),98);const h3=L.fdHoldFor(q);L.fdAfter(q,h3,50);
 chk('O2: failed hold steps back to the last successful hold',[q.ptr,q.down,L.fdHoldFor(q)],[3,true,98]);L.fdAfter(q,L.fdHoldFor(q),98);
 chk('O2: after the step-back hold succeeds the target rises again (step stays)',[q.ptr,q.down,L.fdHoldFor(q)],[3,false,h3]);chk('O2: a failed session is not ok',L.fdOk(q,'o_fin'),false)}
{const q=L.fdSess('co2',180,{pct:50,o2top:80});for(let i=0;i<8;i++)L.fdAfter(q,90,90);chk('stopping early is never ok',L.fdOk(q,'o_stop'),false)}
}
{const chk=(n,a,b)=>{const ok=JSON.stringify(a)==JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok':'FAIL',n,JSON.stringify(a))};
for(const [len,p] of [[2,0],[10,3],[20,6]]){const pl=L.plan(len,p),z=pl[pl.length-1],end=z.t+z.i+z.o,T=len*60;
 chk('plan '+len+' min, pace '+p+': whole breaths, ends within one breath of the length',[end>=T,end<T+L.P[p][0]+L.P[p][1]],[true,true]);
 const wu=pl.filter(b=>b.t<Math.min(p*30,T/2));chk('plan '+len+'/'+p+': warm-up starts at 2/4 and is at most half the session',[pl[0].i,pl[0].o,wu.length?wu[wu.length-1].t<=T/2:true],[2,4,true]);
 chk('plan '+len+'/'+p+': ends at the target pace',[z.i,z.o],L.P[p])}}
{const fs=require('fs'),path=require('path'),chk=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok':'FAIL',n,x)};
const sw=fs.readFileSync(__dirname+'/sw.js','utf8'),list=n=>JSON.parse(sw.match(new RegExp('const[^;]*?'+n+"=(\\[.*?\\])"))[1].replace(/'/g,'"'));
const core=list('CORE'),opt=list('OPT'),miss=[...core,...opt].filter(f=>f!='./'&&!fs.existsSync(path.join(__dirname,f)));
chk('every file the service worker stores exists next to it',miss.length==0,miss.join(', '));
const man=JSON.parse(fs.readFileSync(__dirname+'/manifest.webmanifest','utf8'));
chk('manifest: id, lang, description, start_url',!!(man.id&&man.lang&&man.description&&man.start_url));
chk('manifest: icons exist and any/maskable are separate entries',man.icons.every(i=>fs.existsSync(path.join(__dirname,i.src)))&&man.icons.every(i=>!/ /.test(i.purpose||'any')),man.icons.map(i=>i.purpose).join(','));
const html=fs.readFileSync(__dirname+'/index.html','utf8');
chk('theme colour in manifest and html agree',html.includes('name="theme-color" content="'+man.theme_color+'"'),man.theme_color);
chk('html lang follows the chosen language',html.includes('document.documentElement.lang=lang'));
chk('every Dutch string has an English twin and the other way round (T, F, V)',(()=>{const vm=require('vm'),js=html.match(/<script>([\s\S]*)<\/script>/)[1],stub=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub(),apply:()=>stub(),set:()=>true}),
 ctx={document:stub(),window:{},localStorage:{getItem:()=>null,setItem(){}},navigator:{language:'en'},Logic:L,location:{href:''},speechSynthesis:stub(),history:stub(),addEventListener(){},matchMedia:()=>stub(),requestAnimationFrame(){}};vm.createContext(ctx);try{vm.runInContext(js,ctx)}catch(e){}
 const diff=[];const cmp=(a,b,p)=>{if(a&&typeof a=='object'&&b&&typeof b=='object')new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{if(!(k in a))diff.push('nl lacks '+p+k);else if(!(k in b))diff.push('en lacks '+p+k);else cmp(a[k],b[k],p+k+'.')});else if(typeof a=='string'&&(!a.trim()||!b.trim()))diff.push('empty '+p)};
 for(const n of ['T','F','V']){const o=vm.runInContext(n,ctx);cmp(o.nl,o.en,n+'.')}return diff.length==0})())}
process.exit(bad)
