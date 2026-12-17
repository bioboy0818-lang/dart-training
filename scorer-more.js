/* 硬靶計分：練習模式、規則說明、場次成績分析（接在 scorer.html 主程式之後載入） */

/* ---------- 設定預設值 ---------- */
for(const [k,v] of Object.entries({kind:'match',pm:'atc',atcT:'s',atcB:true,p121:121,n121:10,scR:10,scT:'T20'}))if(S[k]===undefined)S[k]=v;
const PKEY=STORE+'.scorer.prac';
const PM=['atc','bob','121','c40','sc'];
const PNAME={atc:'Around the Clock 繞圈',bob:"Bob's 27 雙倍練習",'121':'121 Checkout',c40:'Catch 40',sc:'得分練習'};
const PSHORT={atc:'繞圈',bob:"Bob's 27",'121':'121 Checkout',c40:'Catch 40',sc:'得分練習'};
const PDESC={atc:'依序打 1→20（→Bull），記錄用幾鏢',bob:'D1→D20→Bull，中加分、全沒中扣分','121':'9 鏢內收完，成功 +1、失敗 −1',c40:'61→100，每題 6 鏢內收完',sc:'固定回合數，算 3 鏢平均'};
const SC_R=[5,10,15,20,25,30,35,40,45,50,0];
const P121=[61,71,81,91,101,111,121,131,141,151,161];
const N121=[5,10,15,20];
const ATC_T={s:'單倍區皆可',d:'只算雙倍',t:'只算三倍'};

/* 每個練習的紀錄：{best, list:[{v,d,x}]} */
const precKey=m=>m==='atc'?'atc-'+S.atcT+(S.atcB?'b':''):m;
const lowBetter=m=>m==='atc';
const PREC=()=>load(PKEY,{});
function bestTxt(m,R=PREC()){
  const r=R[precKey(m)];if(!r||r.best==null)return T('尚無紀錄');
  return m==='atc'?T('最佳 {0} 鏢',r.best):m==='121'?T('最高 {0}',r.best):m==='sc'?T('最佳平均 {0}',f1(r.best)):T('最佳 {0}',r.best);
}
function saveRec(m,key,v,x){
  const R=PREC(),r=R[key]??={best:null,list:[]};
  const old=r.best,nb=r.best==null||(lowBetter(m)?v<r.best:v>r.best);
  if(nb)r.best=v;
  r.list.unshift({v,d:new Date().toLocaleDateString(),x:x||''});r.list=r.list.slice(0,10);
  store(PKEY,R);return{nb,old,list:r.list};
}

/* ---------- 設定頁：比賽／練習 ---------- */
function drawKind(){
  seg('sKind',[['match','比賽'],['prac','練習']],()=>S.kind,v=>S.kind=v);
  const pr=S.kind==='prac';
  $('mFields').hidden=pr;$('pFields').hidden=!pr;
  if(pr){$('histBox').hidden=true;$('resume').hidden=true;drawPrac()}
}
function drawPrac(){
  const R=PREC(),m=S.pm;
  let opt='';
  if(m==='atc')opt=`<div><div class="lab">${T('目標區')}</div><div class="seg" id="pAtcT"></div></div>
    <div><div class="lab">${T('最後打 Bull')}</div><div class="seg" id="pAtcB"></div></div>`;
  if(m==='bob')opt=`<p class="note">${T('不需要設定，直接開始。')}</p>`;
  if(m==='121')opt=`<div class="row2"><div><div class="lab">${T('起始分數')}</div><div class="arw"><button type="button" id="p1Prev" aria-label="${esc(T('減少'))}">‹</button><em>${S.p121}</em><button type="button" id="p1Next" aria-label="${esc(T('增加'))}">›</button></div></div>
    <div><div class="lab">${T('題數')}</div><div class="arw"><button type="button" id="n1Prev" aria-label="${esc(T('減少'))}">‹</button><em>${S.n121}</em><button type="button" id="n1Next" aria-label="${esc(T('增加'))}">›</button></div></div></div>
    <p class="note">${T('Double Out。每題 3 回合（9 鏢）；失敗時目標 −1，但不會低於起始分數。')}</p>`;
  if(m==='c40')opt=`<p class="note">${T('固定 61 到 100，共 40 題，Double Out。')}</p>`;
  if(m==='sc')opt=`<div><div class="lab">${T('回合數')}</div><div class="arw"><button type="button" id="sPrev" aria-label="${esc(T('減少回合數'))}">‹</button><em>${S.scR||'Free'}</em><button type="button" id="sNext" aria-label="${esc(T('增加回合數'))}">›</button></div>
    <p class="note">${T('5、10、15 … 50、Free（10 回合 = 30 鏢；Free 時按「結束」完成）')}</p></div>
    <div><div class="lab">${T('目標')}</div><div class="seg" id="pScT"></div></div>`;
  $('pFields').innerHTML=`<div><div class="lab">${T('練習項目')}</div><div class="pms">`+PM.map(k=>`<button type="button" class="pm${k===m?' sel':''}" data-pm="${k}" aria-pressed="${k===m}"><span class="t"><b>${T(PNAME[k])}</b><small>${esc(bestTxt(k,R))}</small></span><span class="d">${T(PDESC[k])}</span></button>`).join('')+`</div></div>`
    +opt+`<button type="button" class="rbtn" id="pRule">${T('看「{0}」規則',T(PSHORT[m]))}</button><button type="button" class="go" id="pStart">${T('開始練習')}</button>`;
  $('pFields').querySelector('.pms').onclick=e=>{const b=e.target.closest('[data-pm]');if(!b)return;S.pm=b.dataset.pm;save();drawSetup()};
  if(m==='atc'){seg('pAtcT',Object.entries(ATC_T),()=>S.atcT,v=>S.atcT=v);seg('pAtcB',[[true,'開'],[false,'關']],()=>S.atcB,v=>S.atcB=v)}
  const step=(arr,k,d)=>{let i=arr.indexOf(S[k]);if(i<0)i=0;S[k]=arr[(i+d+arr.length)%arr.length];save();drawSetup()};
  if(m==='121'){$('p1Prev').onclick=()=>step(P121,'p121',-1);$('p1Next').onclick=()=>step(P121,'p121',1);$('n1Prev').onclick=()=>step(N121,'n121',-1);$('n1Next').onclick=()=>step(N121,'n121',1)}
  if(m==='sc'){$('sPrev').onclick=()=>step(SC_R,'scR',-1);$('sNext').onclick=()=>step(SC_R,'scR',1);seg('pScT',[['T20','T20'],['T19','T19'],['T18','T18'],['Bull','Bull']],()=>S.scT,v=>S.scT=v)}
  $('pRule').onclick=()=>showRules(m);
  $('pStart').onclick=startPrac;
}

/* ---------- 規則說明 ---------- */
function ruleData(k){
  if(k==='01'){
    const o=G?G.out:S.out,i=G?G.inn:S.in,g=G?G.game:S.game;
    return{t:T('{0} 規則',g),f:T('先把分數剛好扣到 0 的人贏得這個 Leg'),s:[
      T('每人從 {0} 分開始，輪流投 3 鏢，把 3 鏢總分從自己的分數扣掉。',g),
      i==='double'?T('Double In：要先射中雙倍區，之後的分數才開始計算。'):T('Open In：第一鏢就開始計分。'),
      o==='double'?T('Double Out：最後一鏢必須射中雙倍區（含 D-BULL）剛好歸零。'):o==='master'?T('Master Out：最後一鏢必須射中雙倍或三倍區（含 D-BULL）剛好歸零。'):T('Open Out：任何區域剛好歸零都算結束。'),
      T('爆鏢：扣過頭、剩 1 分（Double／Master Out），或歸零但不符合結束規則，這一輪不算分，分數回到這輪開始前。'),
      T('先贏到規定的 Leg 數就獲勝。設定回合數時，回合用完由剩分最少的人贏得該 Leg。')],
      tip:1,in:T('每輪總分：輸入 3 鏢合計；逐鏢：每一鏢分別輸入。'),g:T('結鏢提示會建議收尾路線。')};
  }
  if(k==='cr')return{t:T('Cricket 規則'),f:T('先關掉所有數字、分數又不落後的人獲勝'),s:[
    T('只使用 15～20 和 Bull。單倍算 1 標、雙倍 2 標、三倍 3 標（S-BULL 1 標、D-BULL 2 標）。'),
    T('同一個數字打滿 3 標就「打開」（✕ 圈起來）。'),
    T('自己已打開、但對手還沒打滿 3 標的數字，再打中就得到該數字的分數。'),
    T('所有人都打滿 3 標的數字就關閉，之後打中不算分。'),
    T('先打開全部 7 個目標、而且分數不比對手低的人贏得這個 Leg。')],
    tip:1,in:T('逐鏢用鍵盤輸入 15～20、Bull 或 Miss，按「換人」。'),g:T('MPR＝平均每輪標數，是 Cricket 的實力指標。')};
  if(k==='atc')return{t:T('Around the Clock 規則'),f:T('練習重點：全靶準度、移位'),s:[
    T('依序打 1、2、3 … 20，打中目前的數字才換下一個。'),
    T('「單倍區皆可」：打中該數字的任何區域都算；「只算雙倍」或「只算三倍」：只有打中該區才算。'),
    T('開啟「最後打 Bull」時，20 之後還要打中 Bull 才完成。'),
    T('同一輪 3 鏢內打中了，剩下的鏢直接打下一個數字。'),
    T('完成全部目標用的總鏢數就是成績，越少越好。')],
    in:T('每投一鏢，按「中」或「沒中」。'),g:T('用越少鏢完成越好。')};
  if(k==='bob')return{t:T("Bob's 27 規則"),f:T('練習重點：雙倍收尾'),s:[
    T('起始分數 27 分。'),
    T('依序打 D1、D2 … D20，最後打 D-Bull，共 21 個目標。'),
    T('每個目標投 3 鏢。每中一鏢，加上該雙倍的分數（例：D8 中 1 鏢 +16）。'),
    T('3 鏢都沒中，扣掉該雙倍的分數（例：D8 全沒中 −16）。'),
    T('分數變成 0 或負數，練習立刻結束。')],
    in:T('每投一鏢，按「中」或「沒中」。'),g:T('撐完 21 個雙倍，分數越高越好。')};
  if(k==='121')return{t:T('121 Checkout 規則'),f:T('練習重點：中距離收尾'),s:[
    T('從 {0} 分開始（可在設定調整），Double Out。',S.p121),
    T('每一題最多 3 回合（9 鏢），要把分數剛好收完。'),
    T('成功：下一題目標 +1；失敗：下一題目標 −1（不會低於起始分數）。'),
    T('爆鏢時該回合不算分，分數回到這輪開始前。'),
    T('打完設定的題數後結束，成績是成功收完的最高分數。')],
    in:T('每輪輸入 3 鏢總分。'),g:T('把目標分數推得越高越好。')};
  if(k==='c40')return{t:T('Catch 40 規則'),f:T('練習重點：收尾效率'),s:[
    T('目標從 61 到 100，共 40 題，Double Out。'),
    T('每題最多 6 鏢（2 回合）要收完。'),
    T('2 鏢內收完得 3 分、3 鏢得 2 分、4～6 鏢得 1 分，沒收完得 0 分。'),
    T('爆鏢時該回合不算分，分數回到這輪開始前。'),
    T('滿分 120 分。')],
    in:T('每輪輸入 3 鏢總分；第 1 回合就收完時，會問是第幾鏢。'),g:T('分數越高越好。')};
  if(k==='sc')return{t:T('得分練習規則'),f:T('練習重點：得分能力、3 鏢平均'),s:[
    T('選一個目標（T20、T19、T18 或 Bull），每一輪 3 鏢都瞄準它。'),
    T('每輪輸入 3 鏢總分，不管打到哪裡都照實計分。'),
    T('打完設定的回合數後結束；選 Free 時，按「結束」完成。'),
    T('成績是 3 鏢平均，同時記錄 100+、140+、180 的次數。')],
    in:T('每輪輸入 3 鏢總分。'),g:T('3 鏢平均越高越好。')};
}
function showRules(k){
  const r=ruleData(k);
  openOv(`<div class="rulei"><h2>${esc(r.t)}</h2><div class="fo">${esc(r.f)}</div><ol>${r.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
    <p><b>${T('輸入：')}</b>${esc(r.in)}</p><p><b>${T(r.tip?'提示：':'目標：')}</b>${esc(r.g)}</p></div>
    <div class="btns"><button type="button" class="pri" data-a="ok">${T(G||PS?'知道了，繼續':'知道了')}</button></div>`,e=>{if(e.target.closest('[data-a="ok"]'))closeOv()});
  $('box').classList.add('rule');
}
const _closeOv=closeOv;
closeOv=function(){$('box').classList.remove('rule');_closeOv()};

/* ---------- 練習：狀態 ---------- */
let PS=null;
const BULLS=new Set([25]);
function startPrac(){
  fix();save();
  const m=S.pm;
  PS={m,U:[],D:[],ent:'',darts:0,hits:0,t0:Date.now()};
  if(m==='atc')Object.assign(PS,{tg:S.atcT,bull:S.atcB,list:[...Array(20).keys()].map(i=>i+1).concat(S.atcB?[25]:[]),i:0,cur:0,per:[]});
  if(m==='bob')Object.assign(PS,{list:[...Array(20).keys()].map(i=>i+1).concat([25]),i:0,score:27,per:[],last:null});
  if(m==='121')Object.assign(PS,{start:S.p121,n:S.n121,t:S.p121,rem:S.p121,q:1,r:0,res:[],max:0,lastS:null});
  if(m==='c40')Object.assign(PS,{t:61,rem:61,r:0,pts:0,res:[],lastS:null});
  if(m==='sc')Object.assign(PS,{R:S.scR,tg:S.scT,sc:[]});
  G=null;$('setup').hidden=true;$('ana').hidden=true;$('play').hidden=false;document.body.classList.add('playing');
  drawP();
}
const psnap=()=>{const c={...PS};delete c.U;PS.U.push(JSON.stringify(c));if(PS.U.length>200)PS.U.shift()};
function pUndo(){const s=PS.U.pop();if(!s)return;const U=PS.U;PS=JSON.parse(s);PS.U=U;closeOv();drawP()}
const atcLab=(n,tg)=>n===25?(tg==='d'?'D-BULL':'Bull'):tg==='d'?'D'+n:tg==='t'?'T'+n:String(n);
const bobLab=n=>n===25?'D-BULL':'D'+n;
const bobVal=n=>n===25?50:n*2;
const rate=(a,b)=>b?Math.round(a/b*100)+'%':'—';

function pBar(mid){
  return`<div class="bar"><button type="button" id="bEnd">‹ ${T('結束')}</button><span>${mid}</span><span class="bb"><button type="button" id="bRule" class="rule">${T('規則')}</button><button type="button" id="bUndo">${T('復原')}</button></span></div>`;
}
function drawP(){
  if(!PS)return;
  const m=PS.m,R=PREC(),rec=R[precKey(m)];
  let h='';
  if(m==='atc'){
    const n=PS.list[PS.i];
    h=pBar(T('繞圈・{0}',T(ATC_T[PS.tg])))
      +`<div class="tgt"><span>${T('目前目標')}</span><b>${atcLab(n,PS.tg)}</b><small>${PS.i+1} / ${PS.list.length}</small></div>`
      +`<div class="prog">${PS.list.map((x,i)=>`<i class="${i<PS.i?'ok':i===PS.i?'now':''}">${x===25?'B':x}</i>`).join('')}</div>`
      +`<div class="st3"><div>${T('已投鏢數')}<b>${PS.darts}</b></div><div>${T('命中率')}<b>${rate(PS.hits,PS.darts)}</b></div><div>${T('最佳紀錄')}<b>${rec?.best??'—'}</b></div></div>`
      +dtsHTML()+hmHTML();
  }
  if(m==='bob'){
    const n=PS.list[PS.i],v=bobVal(n);
    h=pBar(T("Bob's 27・第 <b>{0}</b>/21 個",PS.i+1))
      +`<div class="tgt"><span>${T('目前分數')}</span><b>${PS.score}</b><small>${PS.last?esc(PS.last):''}</small></div>`
      +`<div class="hint"><span>${T('目標')}</span><b>${bobLab(n)} <small>${T('中一鏢 +{0}／全沒中 −{0}',v)}</small></b></div>`
      +`<div class="st3"><div>${T('雙倍命中')}<b>${PS.hits}/${PS.darts}</b></div><div>${T('命中率')}<b>${rate(PS.hits,PS.darts)}</b></div><div>${T('最佳紀錄')}<b>${rec?.best??'—'}</b></div></div>`
      +dtsHTML(v)+hmHTML();
  }
  if(m==='121'||m==='c40'){
    const left=(m==='121'?9:6)-PS.r*3,ok=PS.res.filter(x=>x.ok).length;
    const hb=hintFor(PS.rem,3,'double');
    h=pBar(m==='121'?T('121 Checkout・第 <b>{0}</b>/{1} 題',PS.q,PS.n):T('Catch 40・第 <b>{0}</b>/40 題',PS.t-60))
      +`<div class="cards" style="grid-template-columns:1fr 1fr"><div class="card act" style="background:var(--p0)"><div class="n"><span>${T('這一題')}</span><span>${T('剩 {0} 鏢',left)}</span></div><div class="v">${PS.rem}</div><div class="ft"><span>${T('目標')} <b>${PS.t}</b></span><span>${T('上一輪')} <b>${PS.lastS??'—'}</b></span></div></div>`
      +(m==='121'?`<div class="card act" style="background:#2a3a2d;border-color:transparent"><div class="n"><span>${T('已成功')}</span><span></span></div><div class="v">${ok}/${PS.res.length}</div><div class="ft"><span>${T('最高')} <b>${PS.max||'—'}</b></span><span>${T('紀錄')} <b>${rec?.best??'—'}</b></span></div></div></div>`
        :`<div class="card act" style="background:#2a3a2d;border-color:transparent"><div class="n"><span>${T('總分')}</span><span>${T('滿分 120')}</span></div><div class="v">${PS.pts}</div><div class="ft"><span>${T('收完')} <b>${ok}/${PS.res.length}</b></span><span>${T('紀錄')} <b>${rec?.best??'—'}</b></span></div></div></div>`)
      +(hb?`<div class="hint"><span>${m==='c40'?T('2 鏢 3 分・3 鏢 2 分・4–6 鏢 1 分'):esc(hb.lab)}</span><b>${esc(hb.txt)}${hb.leave!=null?` <small>${T('留 {0}',hb.leave)}</small>`:''}</b></div>`:`<div class="hint"><span>${m==='c40'?T('2 鏢 3 分・3 鏢 2 分・4–6 鏢 1 分'):''}</span><b></b></div>`)
      +'<div id="inp"></div>';
  }
  if(m==='sc'){
    const n=PS.sc.length,sum=PS.sc.reduce((a,b)=>a+b,0);
    h=pBar(T('得分練習・{0}・R <b>{1}</b>{2}',PS.tg,Math.min(n+1,PS.R||1e9),PS.R?'/'+PS.R:''))
      +`<div class="tgt"><span>${T('3 鏢平均')}</span><b>${n?f1(sum/n):'—'}</b></div>`
      +`<div class="st3"><div>${T('總分')}<b>${sum}</b></div><div>${T('最高一輪')}<b>${n?Math.max(...PS.sc):'—'}</b></div><div>${T('最佳平均')}<b>${rec?.best!=null?f1(rec.best):'—'}</b></div></div>`
      +`<div class="st3"><div>100+<b>${PS.sc.filter(v=>v>=100&&v<140).length}</b></div><div>140+<b>${PS.sc.filter(v=>v>=140&&v<180).length}</b></div><div>180<b>${PS.sc.filter(v=>v===180).length}</b></div></div>`
      +'<div id="inp"></div>';
  }
  $('play').innerHTML=h;
  $('bEnd').onclick=pAskEnd;$('bUndo').onclick=pUndo;$('bRule').onclick=()=>showRules(m);
  if(m==='atc'||m==='bob'){$('play').querySelector('.hm').onclick=e=>{const b=e.target.closest('[data-h]');if(b)pHit(b.dataset.h==='1')}}
  else pInput();
}
function dtsHTML(v){
  const D=PS.D.length>=3&&PS.m==='atc'?[]:PS.D;
  return`<div class="dts">${[0,1,2].map(i=>{const d=D[i];return d?`<div class="${d}">${d==='h'?(v?T('中')+' +'+v:T('中')):T('沒中')}</div>`:`<div class="${i===D.length?'a':''}"></div>`}).join('')}</div>`;
}
const hmHTML=()=>`<div class="hm"><button type="button" class="miss" data-h="0">${T('沒中')}</button><button type="button" class="hit" data-h="1">${T('中')}</button></div>`;

/* 中／沒中 */
function pHit(hit){
  psnap();
  if(PS.m==='atc'){
    if(PS.D.length>=3)PS.D=[];
    PS.D.push(hit?'h':'m');PS.darts++;PS.cur++;
    if(hit){PS.hits++;PS.per.push(PS.cur);PS.cur=0;PS.i++;if(PS.i>=PS.list.length){if(window.navigator.vibrate)navigator.vibrate(60);return pEnd()}}
    return drawP();
  }
  /* Bob's 27 */
  const n=PS.list[PS.i],v=bobVal(n);
  PS.D.push(hit?'h':'m');PS.darts++;if(hit){PS.hits++;PS.score+=v}
  if(PS.D.length<3)return drawP();
  const h=PS.D.filter(x=>x==='h').length;
  PS.per.push(h);if(!h)PS.score-=v;
  PS.last=h?T('{0} 中 {1} 鏢 +{2}',bobLab(n),h,h*v):T('{0} 全沒中 −{1}',bobLab(n),v);
  PS.D=[];PS.i++;
  if(PS.score<=0){drawP();toast(T('歸零了'),'bust');return setTimeout(()=>PS&&pEnd(),900)}
  if(PS.i>=PS.list.length)return pEnd();
  drawP();toast(h?'+'+h*v:'−'+v,h?'win':'bust');
}

/* 每輪總分鍵盤（121、Catch 40、得分練習） */
function pInput(){
  const el=$('inp');if(!el)return;
  el.innerHTML=`<div class="disp${PS.err?' err':''}" id="disp"><b>${PS.ent===''?'&nbsp;':esc(PS.ent)}</b><span>${PS.msg?esc(PS.msg):T('本輪得分')}</span></div>
    <div class="quick">${[26,41,45,60,81,100].map(v=>`<button type="button" data-q="${v}">${v}</button>`).join('')}</div>
    <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" class="w" data-k="back" aria-label="${T('刪除')}">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">${T('確定')}</button></div>`;
  PS.msg='';PS.err=false;
  el.onclick=e=>{
    const q=e.target.closest('[data-q]');if(q){PS.ent=q.dataset.q;pInput();return}
    const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
    if(k==='ok')return pSubmit();
    if(k==='back')PS.ent=PS.ent.slice(0,-1);else if(PS.ent.length<3)PS.ent=(PS.ent==='0'?'':PS.ent)+k;
    pInput();
  };
}
function pErr(t){PS.msg=t;PS.err=true;PS.ent='';pInput();$('disp')?.classList.add('shake')}
function pSubmit(){
  if(PS.ent===''){pErr(T('請輸入本輪得分'));return}
  const v=+PS.ent;
  if(v>180||impossible.has(v)){pErr(T('{0} 不是三鏢可能的分數',v));return}
  if(PS.m==='sc'){psnap();PS.sc.push(v);PS.ent='';if(PS.R&&PS.sc.length>=PS.R)return pEnd();drawP();return}
  const rem=PS.rem,left=rem-v;
  if(left===0){
    const k=minDarts(rem,'double');
    if(!k){pErr(T('{0} 無法在三鏢內結鏢，請確認分數',rem));return}
    if(PS.m==='c40'&&PS.r===0&&k<3){
      openOv(`<h2>${T('結鏢成功！{0}',rem)}</h2><p>${T('這一輪是用第幾鏢結束的？')}</p>
        <div class="three">${[1,2,3].map(n=>`<button type="button" data-n="${n}"${n<k?' disabled':''}>${T('第 {0} 鏢',n)}</button>`).join('')}</div>
        <p class="small">${T('2 鏢內收完得 3 分、3 鏢得 2 分、4～6 鏢得 1 分。')}</p><div class="btns"><button type="button" data-c="1">${T('取消')}</button></div>`,
        e=>{const b=e.target.closest('button');if(!b)return;closeOv();if(b.dataset.c){PS.ent='';pInput();return}pTurn(v,'out',+b.dataset.n)});
      return;
    }
    return pTurn(v,'out',3);
  }
  if(left<0||left===1)return pTurn(0,'bust',3);
  pTurn(v,null,3);
}
function pTurn(v,kind,n){
  psnap();
  const m=PS.m;PS.ent='';
  PS.lastS=kind==='bust'?'X':v;PS.rem-=v;PS.darts+=n;
  const used=PS.r*3+n;PS.r++;
  if(kind==='bust')toast(T('爆鏢'),'bust');
  const max=m==='121'?3:2;
  if(kind==='out'){
    if(m==='121'){PS.res.push({t:PS.t,ok:true,d:used});PS.max=Math.max(PS.max,PS.t);toast(T('成功！'),'win');PS.t++}
    else{const p=used<=2?3:used===3?2:1;PS.pts+=p;PS.res.push({t:PS.t,ok:true,d:used,p});toast('+'+p,'win');PS.t++}
  }else if(PS.r>=max){
    if(m==='121'){PS.res.push({t:PS.t,ok:false});toast(T('失敗'),'bust');PS.t=Math.max(PS.start,PS.t-1)}
    else{PS.res.push({t:PS.t,ok:false,p:0});if(kind!=='bust')toast(T('沒收完'),'bust');PS.t++}
  }else return drawP();
  /* 換下一題 */
  PS.r=0;PS.lastS=null;
  if(m==='121'){PS.q++;if(PS.q>PS.n)return pEnd()}
  else if(PS.t>100)return pEnd();
  PS.rem=PS.t;drawP();
}
function pAskEnd(){
  const canFinish=PS.m==='sc'&&PS.sc.length>0;
  openOv(`<h2>${T('結束這次練習？')}</h2><p>${canFinish?T('可以直接看目前的結果，或放棄不存紀錄。'):T('沒有完成的練習不會存紀錄。')}</p><div class="btns"><button type="button" class="pri" data-a="stay">${T('繼續練習')}</button>${canFinish?`<button type="button" data-a="fin">${T('完成並看結果')}</button>`:''}<button type="button" data-a="quit">${T('放棄並回設定')}</button></div>`,e=>{
    const a=e.target.closest('button')?.dataset.a;if(!a)return;closeOv();if(a==='fin')pEnd();if(a==='quit')toSetup()});
}

/* ---------- 練習結果 ---------- */
function bars(vals,labs,{max,zero}={}){
  const M=max??Math.max(1,...vals);
  return`<div class="chart">${vals.map(v=>`<i class="${zero&&zero(v)?'z':''}" style="height:${Math.max(3,Math.round(Math.abs(v)/M*100))}%"></i>`).join('')}</div><div class="chl">${labs.map(l=>`<span>${l}</span>`).join('')}</div>`;
}
function pEnd(){
  const m=PS.m,key=precKey(m);
  let big='',sub='',val=null,extra='',chart='',lines=[];
  if(m==='atc'){
    val=PS.darts;big=val;sub=T('繞圈・{0}・完成 {1} 個目標',T(ATC_T[PS.tg]),PS.list.length);
    chart=`<div class="anote">${T('每個目標用了幾鏢')}</div>`+bars(PS.per,PS.list.map(x=>x===25?'B':x),{zero:v=>v>3});
    lines=[[T('命中率'),`${rate(PS.hits,PS.darts)}（${PS.hits}/${PS.darts}）`],[T('一鏢就中'),PS.per.filter(x=>x===1).length+' / '+PS.list.length]];
    const worst=PS.list.map((x,i)=>[x,PS.per[i]]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>1);
    if(worst.length)lines.push([T('最難打中'),worst.map(([x,c])=>`${atcLab(x,PS.tg)}（${c}）`).join('、')]);
  }
  if(m==='bob'){
    const done=PS.score>0;val=done?PS.score:0;big=PS.score;
    sub=done?T("Bob's 27・完成 21 個雙倍"):T("Bob's 27・在 {0} 歸零",bobLab(PS.list[PS.per.length-1]));
    const labs=PS.list.map(x=>x===25?'B':x),vals=PS.list.map((_,i)=>PS.per[i]??0);
    chart=`<div class="anote">${T('各雙倍命中鏢數（3 鏢中幾支）')}</div>`+bars(vals.map(v=>v||.15),labs,{max:3,zero:v=>v<1});
    const two=PS.list.filter((_,i)=>PS.per[i]>=2).map(bobLab),none=PS.list.filter((_,i)=>PS.per[i]===0).map(bobLab);
    lines=[[T('命中率'),`${rate(PS.hits,PS.darts)}（${PS.hits}/${PS.darts}）`]];
    if(two.length)lines.push([T('3 鏢中 2 支以上'),two.join('、')]);
    if(none.length)lines.push([T('全沒中'),none.join('、')]);
  }
  if(m==='121'){
    val=PS.max;big=PS.max||'—';const ok=PS.res.filter(x=>x.ok).length;
    sub=T('121 Checkout・{0} 題成功 {1} 題',PS.res.length,ok);
    chart=`<div class="anote">${T('每一題的目標（綠＝成功、紅＝失敗）')}</div>`+bars(PS.res.map(x=>x.t-PS.start+1),PS.res.map((x,i)=>i+1));
    {let k=0;chart=chart.replace(/<i class="[^"]*" style/g,()=>`<i class="${PS.res[k++]?.ok?'':'z'}" style`)}
    lines=[[T('成功率'),`${rate(ok,PS.res.length)}（${ok}/${PS.res.length}）`],[T('起始分數'),PS.start]];
    const d=PS.res.filter(x=>x.ok).map(x=>x.d);if(d.length)lines.push([T('成功時平均鏢數'),f1(d.reduce((a,b)=>a+b,0)/d.length)]);
  }
  if(m==='c40'){
    val=PS.pts;big=PS.pts;const ok=PS.res.filter(x=>x.ok).length;
    sub=T('Catch 40・滿分 120・收完 {0}/40',ok);
    chart=`<div class="anote">${T('61～100 每題得分')}</div>`+bars(PS.res.map(x=>x.p||.2),PS.res.map(x=>x.t%5===0?x.t:''),{max:3,zero:v=>v<1});
    lines=[[T('3 分（2 鏢內）'),PS.res.filter(x=>x.p===3).length],[T('2 分（3 鏢）'),PS.res.filter(x=>x.p===2).length],[T('1 分（4–6 鏢）'),PS.res.filter(x=>x.p===1).length],[T('沒收完'),PS.res.filter(x=>!x.ok).length]];
  }
  if(m==='sc'){
    const n=PS.sc.length,sum=PS.sc.reduce((a,b)=>a+b,0);
    val=n?+(sum/n).toFixed(2):null;big=n?f1(sum/n):'—';
    sub=T('得分練習・{0}・{1} 回合',PS.tg,n);
    chart=`<div class="anote">${T('每輪得分')}</div>`+bars(PS.sc,PS.sc.map((_,i)=>n<=20||i%5===4?i+1:''),{max:180,zero:v=>v<40});
    lines=[[T('總分'),sum],[T('最高一輪'),n?Math.max(...PS.sc):'—'],['100+ / 140+ / 180',`${PS.sc.filter(v=>v>=100&&v<140).length} / ${PS.sc.filter(v=>v>=140&&v<180).length} / ${PS.sc.filter(v=>v===180).length}`]];
  }
  let rec={nb:false,old:null,list:[]};
  if(val!=null)rec=saveRec(m,key,val,m==='sc'?PS.tg:m==='atc'?ATC_T[PS.tg]:'');
  const fmt=v=>m==='sc'?f1(v):v;
  const bestLine=val==null?'':rec.nb?(rec.old==null?T('第一次紀錄！'):T('新紀錄！（原本 {0}）',fmt(rec.old))):T('最佳紀錄 {0}',fmt(PREC()[key].best));
  const recent=rec.list.slice(0,5).map(x=>fmt(x.v)).join('・');
  PS.done=true;
  $('play').innerHTML=`<div class="res"><div class="sub">${esc(sub)}</div><div class="big">${big}</div><div class="best">${esc(bestLine)}${m==='atc'?' <small>'+T('（鏢數越少越好）')+'</small>':''}</div>
    ${chart}<div class="lst">${lines.map(([a,b])=>`${esc(a)}：<b>${esc(b)}</b>`).join('<br>')}${recent?`<br>${T('最近 5 次')}：<b>${esc(recent)}</b>`:''}</div>
    <div class="two"><button type="button" data-a="setup">${T('回設定')}</button><button type="button" class="pri" data-a="again">${T('再練一次')}</button></div></div>`;
  $('play').querySelector('.two').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(a==='again')startPrac();if(a==='setup')toSetup()};
}

/* 回設定時一併清掉練習與分析畫面 */
const _toSetup=toSetup;
toSetup=function(){PS=null;$('ana').hidden=true;document.body.classList.remove('anaing');_toSetup()};
/* 練習的實體鍵盤：數字／Enter／Backspace；中＝H 或 →，沒中＝M 或 ← */
addEventListener('keydown',e=>{
  if(!PS||PS.done||$('play').hidden||!$('ov').hidden||e.target.tagName==='INPUT')return;
  if(PS.m==='atc'||PS.m==='bob'){
    if(/^(h|ArrowRight)$/i.test(e.key))pHit(true);else if(/^(m|ArrowLeft)$/i.test(e.key))pHit(false);
    return;
  }
  if(/^\d$/.test(e.key)&&PS.ent.length<3){PS.ent=(PS.ent==='0'?'':PS.ent)+e.key;pInput()}
  else if(e.key==='Backspace'){PS.ent=PS.ent.slice(0,-1);pInput()}
  else if(e.key==='Enter'){e.preventDefault();pSubmit()}
});

/* ---------- 場次成績分析 ---------- */
let A=null;
const PC=['#8fb4ff','#f0a46a','#c39af0','#6fd6d6'];
function openAna(i){
  const H=load(KEY.hist,[]),h=H[i];if(!h||!h.log)return;
  A={h,tab:'ov',leg:0,pl:0};
  $('setup').hidden=true;$('play').hidden=true;$('ana').hidden=false;document.body.classList.add('anaing');scrollTo(0,0);
  drawAna();
}
function closeAna(){A=null;$('ana').hidden=true;document.body.classList.remove('anaing');$('setup').hidden=false;drawSetup();$('histBox').open=true}
$('hist').onclick=e=>{const d=e.target.closest('.hi');if(d)openAna(+d.dataset.i)};
$('hist').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const d=e.target.closest('.hi');if(d){e.preventDefault();openAna(+d.dataset.i)}}};
const parseD=l=>{if(!l||l==='Miss')return{k:'m',n:0,v:0};if(l==='S-BULL')return{k:'sb',n:25,v:25};if(l==='D-BULL')return{k:'db',n:25,v:50};const k=l[0].toLowerCase(),n=+l.slice(1);return{k,n,v:n*{s:1,d:2,t:3}[k]}};
function aStats(h){
  const cr=h.game==='cr',nP=h.P.length;
  const T_=h.log.flatMap((L,li)=>L.turns.map(t=>({...t,li})));
  return h.P.map((p,i)=>{
    const ts=T_.filter(t=>t.p===i),st=p.st||{};
    const o={name:p.name,legs:p.legs,turns:ts};
    if(cr){o.darts=ts.reduce((a,t)=>a+t.n,0);o.marks=ts.reduce((a,t)=>a+t.s,0);o.mpr=o.marks/(o.darts/3);o.maxT=ts.length?Math.max(...ts.map(t=>t.s)):0;o.t5=ts.filter(t=>t.s>=5).length;o.t9=ts.filter(t=>t.s>=9).length}
    else{const ok=ts.filter(t=>t.k!=='bust');o.darts=ts.reduce((a,t)=>a+t.n,0);o.pts=ts.reduce((a,t)=>a+(t.k==='bust'?0:t.s),0);o.avg=o.pts/o.darts*3;
      o.f9=st.f9d?st.f9p/st.f9d*3:NaN;o.maxT=ok.length?Math.max(...ok.map(t=>t.s)):0;o.hi=st.hi||0;o.best=st.best||0;o.co=h.mode==='dart'&&st.coAtt?Math.round(st.coHit/st.coAtt*100)+'%':'—';
      o.t100=ts.filter(t=>t.s>=100&&t.s<140&&t.k!=='bust').length;o.t140=ts.filter(t=>t.s>=140&&t.s<180).length;o.t180=ts.filter(t=>t.s===180).length}
    return o;
  });
}
function aBar(){
  const h=A.h;
  return`<div class="bar"><button type="button" id="aBack">‹ ${T('返回')}</button><span>${esc(h.title)}<br><small>${esc(h.date)}</small></span><button type="button" id="aShare">${T('分享')}</button></div>`;
}
function drawAna(){
  const h=A.h,cr=h.game==='cr',dart=h.mode==='dart'||cr;
  const tabs=[['ov','總覽'],['log','得分紀錄'],['hit','落點']];
  let body='';
  const S_=aStats(h);
  const head=`<thead><tr><th></th>${S_.map((p,i)=>`<td style="color:${PC[i]}">${esc(p.name)}${i===h.w?' 🏆':''}</td>`).join('')}</tr></thead>`;
  if(A.tab==='ov'){
    const rows=cr?[['Leg',p=>p.legs],['MPR',p=>f1(p.mpr)],['總標數',p=>p.marks],['最高一輪（標）',p=>p.maxT],['5 標以上回合',p=>p.t5],['9 標回合',p=>p.t9]]
      :[['Leg',p=>p.legs],['3 鏢平均',p=>f1(p.avg)],['前 9 鏢平均',p=>f1(p.f9)],['最高一輪',p=>p.maxT||'—'],['最高結鏢',p=>p.hi||'—'],['最少鏢數 Leg',p=>p.best||'—'],['結鏢率',p=>p.co],['100+',p=>p.t100],['140+',p=>p.t140],['180',p=>p.t180]];
    body+=`<table class="at">${head}<tbody>${rows.map(([l,f])=>`<tr><th>${T(l)}</th>${S_.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    body+=`<div class="sec">${T('各 Leg 結果')}</div><div class="lgl">`+h.log.map((L,li)=>{
      if(L.w==null)return`<span>Leg ${li+1}</span><b>${T('平手')}</b><span></span>`;
      const wt=L.turns.filter(t=>t.p===L.w),d=wt.reduce((a,t)=>a+t.n,0),last=wt[wt.length-1];
      return`<span>Leg ${li+1}</span><b style="color:${PC[L.w]}">${esc(h.P[L.w].name)}・${T('{0} 鏢',d)}</b><span>${cr?T('{0} 分',last?.pt!=null?L.turns.filter(t=>t.p===L.w).reduce((a,t)=>a+(t.pt||0),0):'—'):T('結鏢 {0}',last?.s??'—')}</span>`}).join('')+'</div>';
    const B=cr?[['0',t=>t.s===0],['1–2',t=>t.s>=1&&t.s<=2],['3–4',t=>t.s>=3&&t.s<=4],['5–6',t=>t.s>=5&&t.s<=6],['7–9',t=>t.s>=7]]
      :[['0–59',t=>t.k==='bust'||t.s<60],['60–99',t=>t.k!=='bust'&&t.s>=60&&t.s<100],['100–139',t=>t.k!=='bust'&&t.s>=100&&t.s<140],['140–179',t=>t.s>=140&&t.s<180],['180',t=>t.s===180]];
    const cnt=B.map(([,f])=>S_.map(p=>p.turns.filter(f).length)),M=Math.max(1,...cnt.flat());
    body+=`<div class="sec">${T(cr?'每輪標數分布（回合數）':'每輪得分分布（回合數）')}</div><div class="dist" style="grid-template-columns:56px repeat(${S_.length},1fr)">`+B.map(([l],bi)=>`<span>${l}</span>`+S_.map((p,i)=>`<span class="bw"><i style="background:${PC[i]};width:${Math.round(cnt[bi][i]/M*85)}%"></i><em>${cnt[bi][i]}</em></span>`).join('')).join('')+'</div>';
    if(h.log.length>=2){
      const per=S_.map((p,i)=>h.log.map(L=>{const ts=L.turns.filter(t=>t.p===i),d=ts.reduce((a,t)=>a+t.n,0);if(!d)return null;return cr?ts.reduce((a,t)=>a+t.s,0)/(d/3):ts.reduce((a,t)=>a+(t.k==='bust'?0:t.s),0)/d*3}));
      const all=per.flat().filter(v=>v!=null),lo=Math.min(...all),hi=Math.max(...all),rg=hi-lo||1,n=h.log.length;
      const X=i=>n===1?170:20+i*(300/(n-1)),Y=v=>70-((v-lo)/rg)*55;
      body+=`<div class="sec">${T(cr?'MPR 走勢（每 Leg）':'平均走勢（每 Leg）')}</div><svg viewBox="0 0 340 92" width="100%" style="max-width:480px"><line x1="0" y1="76" x2="340" y2="76" stroke="#3b463d"/>`
        +per.map((a,i)=>{const pts=a.map((v,j)=>v==null?null:`${X(j)},${Y(v).toFixed(1)}`).filter(Boolean);return`<polyline points="${pts.join(' ')}" fill="none" stroke="${PC[i]}" stroke-width="3"/>`+a.map((v,j)=>v==null?'':`<circle cx="${X(j)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="${PC[i]}"/>`).join('')}).join('')
        +h.log.map((_,j)=>`<text x="${X(j)}" y="89" fill="#cfc6b0" font-size="11" text-anchor="middle">Leg ${j+1}</text>`).join('')
        +`<text x="0" y="${Y(hi)+4}" fill="#cfc6b0" font-size="10">${f1(hi)}</text><text x="0" y="${Y(lo)-3}" fill="#cfc6b0" font-size="10">${f1(lo)}</text></svg>`;
    }
  }
  if(A.tab==='log'){
    const L=h.log[A.leg]||{turns:[]},nP=h.P.length;
    if(h.log.length>1)body+=`<div class="tabs2" id="aLegs">${h.log.map((_,i)=>`<button type="button" data-l="${i}" class="${i===A.leg?'on':''}">Leg ${i+1}</button>`).join('')}</div>`;
    const rows=[];L.turns.forEach((t,i)=>{(rows[Math.floor(i/nP)]??=[])[t.p]=t});
    const cell=t=>{
      if(!t)return'<td></td>';
      const dd=t.d&&t.d.length&&nP<=3?`<em>${t.d.join(' ')}</em>`:'';
      if(cr)return`<td class="${t.k==='out'?'co':t.s===0?'x':''}"><b>${t.s}${T('標')}</b><small>${t.pt?'+'+t.pt:''}</small>${dd}</td>`;
      return`<td class="${t.k==='out'?'co':t.k==='bust'||t.s===0?'x':''}"><b>${t.k==='bust'?'BUST':t.s}</b><small>${t.k==='out'?T('結鏢（第 {0} 鏢）',t.n):T('剩 {0}',t.r)}</small>${dd}</td>`;
    };
    body+=`<table class="rt"><thead><tr><th>R</th>${h.P.map((p,i)=>`<th style="color:${PC[i]}">${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,ri)=>`<tr><td class="r">${ri+1}</td>${h.P.map((_,i)=>cell(r[i])).join('')}</tr>`).join('')}</tbody></table>`;
    const sum=h.P.map((p,i)=>{const ts=L.turns.filter(t=>t.p===i),d=ts.reduce((a,t)=>a+t.n,0);return`${esc(p.name)} ${cr?'MPR '+f1(ts.reduce((a,t)=>a+t.s,0)/(d/3)):T('平均')+' '+f1(ts.reduce((a,t)=>a+(t.k==='bust'?0:t.s),0)/d*3)}`}).join('／');
    body+=`<div class="anote">${L.w!=null?T('Leg {0}：{1} 勝',A.leg+1,esc(h.P[L.w].name)):T('Leg {0}：平手',A.leg+1)}・${sum}<br>${cr?T('數字：該輪標數，下方為得分。'):T('數字：該輪得分，下方為剩餘分數。金色＝結鏢；紅色＝0 分或爆鏢。')}</div>`;
  }
  if(A.tab==='hit'){
    if(!dart){body+=`<p class="anote" style="font-size:14px;margin-top:10px">${T('這場是用「每輪總分」輸入，沒有每一鏢的資料。用「逐鏢」輸入的比賽才有落點分析。')}</p>`}
    else{
      if(h.P.length>1)body+=`<div class="tabs2" id="aPls">${h.P.map((p,i)=>`<button type="button" data-p="${i}" class="${i===A.pl?'on':''}">${esc(p.name)}</button>`).join('')}</div>`;
      const ts=S_[A.pl].turns,ds=ts.flatMap(t=>(t.d||[]).map(parseD));
      if(!ds.length)body+=`<p class="anote">${T('沒有資料')}</p>`;
      else if(cr){
        const mk=d=>d.k==='t'?3:d.k==='d'||d.k==='db'?2:1;
        const per=CRN.map(n=>({n,c:ds.filter(d=>d.n===n).reduce((a,d)=>a+mk(d),0),t:ds.filter(d=>d.n===n&&d.k==='t').length}));
        const M=Math.max(1,...per.map(x=>x.c));
        body+=`<div class="sec">${T('各數字標數')}</div><div class="dist" style="grid-template-columns:44px 1fr 70px">`+per.map(x=>`<span>${x.n===25?'Bull':x.n}</span><span class="bw"><i style="background:var(--green);width:${Math.round(x.c/M*100)}%"></i></span><span>${T('{0} 標',x.c)}${x.t?'・T×'+x.t:''}</span>`).join('')+'</div>';
        const valid=ds.filter(d=>CRN.includes(d.n)).length;
        body+=`<div class="st3" style="margin-top:6px"><div>${T('有效鏢率')}<b>${rate(valid,ds.length)}</b></div><div>${T('三倍命中')}<b>${ds.filter(d=>d.k==='t').length}</b></div><div>MPR<b>${f1(S_[A.pl].mpr)}</b></div></div>
          <p class="anote">${T('有效鏢＝打到 15～20 或 Bull 的鏢。')}</p>`;
      }else{
        const by={};ds.forEach(d=>{const k=d.k==='m'?'Miss':d.n===25?'Bull':d.n;by[k]=(by[k]||0)+1});
        const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,6),M=top[0][1];
        body+=`<div class="sec">${T('最常打到的數字')}</div><div class="dist" style="grid-template-columns:40px 1fr 48px">`+top.map(([k,c])=>`<span>${k}</span><span class="bw"><i style="background:${['20','19','18','Bull'].includes(String(k))?'var(--green)':'#a34040'};width:${Math.round(c/M*100)}%"></i></span><span>${T('{0} 鏢',c)}</span>`).join('')+'</div>';
        const z=ds.filter(d=>[20,1,5].includes(d.n));
        if(z.length>=6){const p=f=>Math.round(z.filter(f).length/z.length*100)+'%';
          body+=`<div class="sec">${T('打到 20 附近（20、1、5）時的分布')}</div><div class="st3"><div>T20<b>${p(d=>d.n===20&&d.k==='t')}</b></div><div>S20 / D20<b>${p(d=>d.n===20&&d.k!=='t')}</b></div><div>${T('偏到 1／5')}<b>${p(d=>d.n!==20)}</b></div></div>`}
        if(h.out==='double'){
          const att={};
          ts.forEach(t=>{if(!t.d)return;let rem=t.k==='bust'?t.r:t.r+t.s;for(const l of t.d){const d=parseD(l);if(rem<=40&&rem%2===0||rem===50){const key=rem===50?'D-BULL':'D'+rem/2;const a=att[key]??={a:0,h:0};a.a++;if(l===key&&rem-d.v===0)a.h++}rem-=d.v;if(rem<=1)break}});
          const E=Object.entries(att).sort((a,b)=>b[1].a-a[1].a);
          if(E.length){const ta=E.reduce((s,[,x])=>s+x.a,0),th=E.reduce((s,[,x])=>s+x.h,0);
            body+=`<div class="sec">${T('雙倍收尾命中（中／投）')}</div><div class="dbl">${E.slice(0,14).map(([k,x])=>`<div class="${x.h?'g':'r'}">${k}<b>${x.h}/${x.a}</b></div>`).join('')}</div>
            <div class="st3" style="margin-top:6px"><div>${T('雙倍收尾命中率')}<b>${rate(th,ta)}</b></div><div>${T('三倍命中')}<b>${ds.filter(d=>d.k==='t').length}</b></div><div>${T('總鏢數')}<b>${ds.length}</b></div></div>
            <p class="anote">${T('剩下可以一鏢收完的雙倍數字（2～40 的偶數、50）時投出的鏢，算一次雙倍嘗試。')}</p>`}
        }else body+=`<div class="st3" style="margin-top:6px"><div>${T('三倍命中')}<b>${ds.filter(d=>d.k==='t').length}</b></div><div>${T('雙倍命中')}<b>${ds.filter(d=>d.k==='d'||d.k==='db').length}</b></div><div>${T('總鏢數')}<b>${ds.length}</b></div></div>`;
      }
    }
  }
  $('ana').innerHTML=aBar()+`<div class="tabs2" id="aTabs">${tabs.map(([k,l])=>`<button type="button" data-t="${k}" class="${A.tab===k?'on':''}"${k==='hit'&&!dart?' style="opacity:.45"':''}>${T(l)}</button>`).join('')}</div><div id="aBody" style="display:flex;flex-direction:column;gap:8px">${body}</div><p class="credit" style="border-color:var(--dline);color:var(--dmut)">${T('硬靶計分')}｜${T('飛鏢特訓室')}</p>`;
  $('aBack').onclick=closeAna;$('aShare').onclick=shareAna;
  $('aTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){A.tab=b.dataset.t;drawAna()}};
  $('aLegs')&&($('aLegs').onclick=e=>{const b=e.target.closest('[data-l]');if(b){A.leg=+b.dataset.l;drawAna()}});
  $('aPls')&&($('aPls').onclick=e=>{const b=e.target.closest('[data-p]');if(b){A.pl=+b.dataset.p;drawAna()}});
}
/* 分享：把目前這一頁存成圖片 */
let H2C=null;
function loadH2C(){return H2C??=new Promise((ok,ng)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';s.onload=()=>ok(window.html2canvas);s.onerror=()=>{H2C=null;ng()};document.head.appendChild(s)})}
async function shareAna(){
  const b=$('aShare'),old=b.textContent;b.textContent=T('製作中…');b.disabled=true;
  try{
    const h2c=await loadH2C(),el=$('ana');
    const cv=await h2c(el,{backgroundColor:'#121713',scale:2,ignoreElements:x=>x.id==='aShare'||x.id==='aBack'});
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    const name=('darts-'+A.h.title+'-'+A.h.date).replace(/[^\w　-鿿-]+/g,'_')+'.png';
    const file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:A.h.title})}catch(e){}}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
  }catch(e){alertBox(T('無法製作圖片，請確認網路連線後再試一次。'))}
  b.textContent=old;b.disabled=false;
}
function alertBox(t){openOv(`<p>${esc(t)}</p><div class="btns"><button type="button" class="pri" data-a="ok">${T('確定')}</button></div>`,e=>{if(e.target.closest('[data-a]'))closeOv()})}

/* ---------- 啟動 ---------- */
fix();I18N.dom();drawSetup();
