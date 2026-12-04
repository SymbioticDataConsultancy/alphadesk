
/* ---------- utilities ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Randomness. RNG is Math.random except inside withRng(), which challenge seasons use to run the
   market-shaping draws on a seeded stream. Career mode never enters withRng, so it is unseeded as before. */
let RNG=Math.random;
function withRng(gen,fn){if(!gen)return fn();const prev=RNG;RNG=gen;try{return fn()}finally{RNG=prev}}
function mulberry32(st){return function(){st.s=(st.s+0x6D2B79F5)|0;let t=st.s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function hash32(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h|0}
const rnd=(a,b)=>a+RNG()*(b-a);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(RNG()*a.length)];
const uid=()=>Math.random().toString(36).slice(2,9);
const r2=x=>Math.round(x*100)/100;
function randn(){let u=0,v=0;while(!u)u=RNG();while(!v)v=RNG();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
const pct=(x,d=1)=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(d)+'%';
const pctU=(x,d=1)=>(x*100).toFixed(d)+'%';
const cls=x=>x>0?'up':x<0?'down':'';
const money=m=>(m<0?'−':'')+'$'+(Math.abs(m)>=1000?(Math.abs(m)/1000).toFixed(2)+'bn':Math.abs(m)>=100?Math.abs(m).toFixed(0)+'m':Math.abs(m).toFixed(1)+'m');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- world constants ---------- */
const DESKS=['EQ','RT','CM','FX'];
const ASSETS=['EQ','RT','CM','FX','CASH'];
const AN={EQ:'Equities',RT:'Rates',CM:'Commodities',FX:'FX',CASH:'Cash'};
const ACOL={EQ:'#1F5FD1',RT:'#2E9E8F',CM:'#C9792B',FX:'#8A5CC2',CASH:'#9AA5B8'};
const CASH=.04, BORROW=.05;
const BETA={EQ:.8,RT:-.4,CM:.5,FX:.15};
const LRVOL={EQ:.19,RT:.07,CM:.22,FX:.09};
const REGIMES={
  expansion:{label:'Expansion',mu:{EQ:.14,RT:.01,CM:.08,FX:.02},vol:{EQ:.15,RT:.06,CM:.20,FX:.08},next:{expansion:.95,slowdown:.05},sig:{pmi:55,curve:80,spread:300,fear:14}},
  slowdown:{label:'Slowdown',mu:{EQ:.02,RT:.05,CM:-.03,FX:.01},vol:{EQ:.20,RT:.07,CM:.22,FX:.09},next:{slowdown:.91,recession:.05,expansion:.04},sig:{pmi:49,curve:-25,spread:430,fear:23}},
  recession:{label:'Recession',mu:{EQ:-.24,RT:.10,CM:-.20,FX:.03},vol:{EQ:.30,RT:.08,CM:.30,FX:.12},next:{recession:.88,recovery:.12},sig:{pmi:43,curve:40,spread:680,fear:36}},
  recovery:{label:'Recovery',mu:{EQ:.26,RT:-.02,CM:.15,FX:.02},vol:{EQ:.22,RT:.07,CM:.22,FX:.09},next:{recovery:.91,expansion:.09},sig:{pmi:52,curve:150,spread:460,fear:21}},
};
const STYLES={
  balanced:{name:'Balanced',blurb:'No tilt. Returns come from your allocation and your traders.',fx:{expansion:0,slowdown:0,recession:0,recovery:0},turn:0,beta:1},
  trend:{name:'Trend',blurb:'Ride whatever is working. Strong in steady markets, punished when the cycle turns.',fx:{expansion:.03,slowdown:-.01,recession:.05,recovery:-.02},turn:-.012,beta:1},
  value:{name:'Value',blurb:'Buy what is cheap. Lags in booms, shines coming out of a downturn.',fx:{expansion:-.015,slowdown:.01,recession:-.02,recovery:.07},turn:.004,beta:1},
  carry:{name:'Carry',blurb:'Collect yield and premiums. Steady income until a crisis, then a sharp loss.',fx:{expansion:.04,slowdown:.02,recession:-.12,recovery:.02},turn:-.008,beta:1},
  defensive:{name:'Defensive',blurb:'Hedge 30% of market exposure. Gives up upside to cushion losses.',fx:{expansion:-.01,slowdown:.01,recession:.02,recovery:-.01},turn:0,beta:.7},
};
const RIVALS=[
  {name:'Halyard Partners',style:'trend',alloc:{EQ:35,RT:25,CM:20,FX:15,CASH:5},lev:1.6,skill:.02,aum:410},
  {name:'Keel Street Capital',style:'value',alloc:{EQ:60,RT:20,CM:5,FX:5,CASH:10},lev:1.1,skill:.025,aum:620},
  {name:'Ostrander Macro',style:'balanced',alloc:{EQ:20,RT:40,CM:10,FX:25,CASH:5},lev:2.0,skill:.015,aum:880},
  {name:'Brightwater LP',style:'carry',alloc:{EQ:30,RT:35,CM:5,FX:25,CASH:5},lev:1.8,skill:.01,aum:300},
  {name:'Corvid Asset Mgmt',style:'defensive',alloc:{EQ:45,RT:35,CM:5,FX:5,CASH:10},lev:1.0,skill:.01,aum:1250},
  {name:'Ninefold Capital',style:'trend',alloc:{EQ:50,RT:10,CM:25,FX:10,CASH:5},lev:1.4,skill:.03,aum:190},
  {name:'Tamsin Hill Advisors',style:'balanced',alloc:{EQ:55,RT:30,CM:5,FX:5,CASH:5},lev:1.0,skill:0,aum:540},
];
const FIRST=['Ama','Dev','Ines','Tomasz','Yuki','Rafael','Priya','Callum','Leila','Mateo','Sofia','Kwame','Hana','Oskar','Nadia','Felix','Zara','Luca','Mei','Idris','Freya','Arjun','Chloe','Bruno','Aisha','Henrik','Rosa','Jonah','Elif','Kofi'];
const LAST=['Okafor','Lindqvist','Moreau','Tanaka','Kowalski','Haddad','Brennan','Castillo','Nakamura','Achterberg','Iyer','Mensah','Rossi','Varga','Delacroix','Sato','Ferreira','Novak','Abara','Whitlock','Chen','Duarte','Halvorsen','Quaye','Petrov','Marchetti','Osei','Bianchi','Kaur','Fitzgerald'];
const ATT=[['sel','SEL','Selection: picking winners within a market'],['mac','MAC','Macro: reading rates, currencies and the cycle'],['rsk','RSK','Risk control: cutting losers, limiting bad weeks'],['tim','TIM','Timing: getting in and out when the cycle turns'],['cmp','CMP','Composure: consistency under pressure']];

let S=null;
const SAVE_KEY='alpha-desk-v1';
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const t=localStorage.getItem(SAVE_KEY);if(t){const s=JSON.parse(t);if(s&&s.v===1){S=s;migrate1to2()}if(s&&s.v===2){S=s;migrate2to3()}if(s&&s.v===3){S=s;migrate3to4()}if(s&&s.v===4)return s}}catch(e){}return null}
function migrate3to4(){S.mode='career';S.challenge=null;S.v=4}

/* ---------- challenge seasons + Game Center ----------
   A challenge season replays one shared market path, seeded from the ISO week it was started in,
   so every player that week faces the same regimes, returns, shocks, calendar outcomes and rival
   returns. The market stream's state lives in S.challenge.rng, so saving and reloading can't change
   the path. Trader noise and rival noise use per-week streams so the player's squad choices never
   shift the market draws. Trader incidents and investor flows (redemption notices, inflows) also use
   per-week streams, so the same play gives the same score. Inbox events, free agents and negotiations
   stay unseeded. */
const GC_LEADERBOARD='alphadesk.challenge.weekly';   // must match the leaderboard ID in App Store Connect
const SCORE_DD_PENALTY=2;
const SCORE_TEXT='Score = season return − 60/40 benchmark return − 2 × (max drawdown beyond your mandate limit), in basis points.';
function isoWeek(d=new Date()){const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));
  const y=t.getUTCFullYear();return {year:y,week:Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7)}}
function challengeId(c){return `${c.year}-W${String(c.week).padStart(2,'0')}`}
function challengeLabel(c){const j=new Date(Date.UTC(c.year,0,4)),mon=new Date(j);mon.setUTCDate(j.getUTCDate()-((j.getUTCDay()||7)-1)+7*(c.week-1));
  const sun=new Date(mon);sun.setUTCDate(mon.getUTCDate()+6);const f=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  return `week ${c.week} of ${c.year} (${f(mon)} to ${f(sun)})`}
function newChallenge(){const w=isoWeek(),id=challengeId(w),seed=hash32('alpha-desk/challenge/'+id);return {...w,id,seed,rng:{s:seed},score:null,submitted:false}}
/* Private leagues: a link with ?league=CODE&round=N gives every member of a society the same private
   market. Nothing is posted anywhere: players copy a result line (with a check code) to their organiser,
   who pastes the lines into /league/ on the public site to build the table. The check code catches typos
   and casual edits, not a determined cheat. */
function readLeague(){try{const q=new URLSearchParams(location.search),c=(q.get('league')||'').trim().toUpperCase();if(!/^[A-Z0-9][A-Z0-9-]{2,23}$/.test(c))return null;
  const r=Math.max(1,Math.min(99,parseInt(q.get('round')||'1',10)||1));return {code:c,round:r,id:`${c}-R${r}`}}catch(e){return null}}
function newLeagueRound(lg){const seed=hash32('alpha-desk/league/'+lg.code+'/'+lg.round);return {league:lg.code,round:lg.round,id:lg.id,seed,rng:{s:seed},score:null,submitted:false}}
function chLabel(c){return c.league?`League ${c.league} · round ${c.round}`:`Challenge ${c.id}`}
function leagueCheck(code,round,name,bp,mdd){return (hash32(`${code}|${round}|${name}|${bp}|${mdd}|alpha-desk-league-v1`)>>>0).toString(36)}
function leagueToken(){const c=S.challenge,sc=c.score,mdd=Math.round(sc.mdd*1e4);return `AD1|${c.league}|${c.round}|${encodeURIComponent(S.fund)}|${sc.bp}|${mdd}|${leagueCheck(c.league,c.round,S.fund,sc.bp,mdd)}`}
function leagueResultText(){const c=S.challenge,sc=c.score;return `Alpha Desk · ${chLabel(c)}\n${S.fund}: ${fmtBp(sc.bp)} (fund ${pct(sc.ret)}, 60/40 ${pct(sc.bench)}, max drawdown ${pctU(sc.mdd)}${sc.how==='sacked'?`, fired in week ${sc.week}`:''})\n${leagueToken()}`}
async function copyLeagueResult(){if(!isChallenge()||!S.challenge.league||!S.challenge.score)return;const t=leagueResultText();
  try{await navigator.clipboard.writeText(t);toast('Result copied. Send it to your league organiser.');return}catch(e){}
  S.modal={type:'done',title:'Your league result',text:t+'\n\nCopy this and send it to your league organiser.'};renderModal()}
function isChallenge(){return !!(S&&S.mode==='challenge'&&S.challenge)}
function mktRng(){return isChallenge()?mulberry32(S.challenge.rng):null}
function subRng(ch){return isChallenge()?mulberry32({s:hash32(S.challenge.seed+'/'+absWeek()+'/'+ch)}):null}
function challengeScore(){const ret=S.idx[S.idx.length-1]/100-1,bench=S.bidx[S.bidx.length-1]/100-1,mdd=-maxDD(S.idx),lim=S.board.dd,pen=SCORE_DD_PENALTY*Math.max(0,mdd-lim);
  return {ret,bench,mdd,lim,pen,bp:Math.round((ret-bench-pen)*10000)}}
function recordChallenge(how){if(!isChallenge()||S.challenge.score)return;
  S.challenge.score={...challengeScore(),week:Math.min(52,S.week-1),how};gcSubmit()}
const fmtBp=bp=>(bp>0?'+':bp<0?'−':'')+Math.abs(bp).toLocaleString('en-GB')+' bp';
const GC=(()=>{const c=window.Capacitor;try{return c&&c.isNativePlatform&&c.isNativePlatform()&&c.isPluginAvailable&&c.isPluginAvailable('GameCenter')?c.Plugins.GameCenter:null}catch(e){return null}})();
const GCS={auth:false,name:'',tried:false};
async function gcAuth(){if(!GC)return false;if(GCS.auth)return true;try{const r=await Promise.race([GC.authenticate(),new Promise(res=>setTimeout(()=>res({authenticated:false}),15000))]);GCS.auth=!!r.authenticated;GCS.name=r.playerName||''}catch(e){GCS.auth=false}GCS.tried=true;return GCS.auth}
async function gcSubmit(){const c=S&&S.challenge,sc=c&&c.score;if(!GC||!sc||c.submitted||c.league)return;
  if(challengeId(isoWeek())!==c.id){c.status='closed';save();return}
  if(!await gcAuth()){c.status='signin';save();if(S.modal)renderModal();return}
  try{await GC.submitScore({leaderboardId:GC_LEADERBOARD,score:sc.bp,context:c.year*100+c.week});c.submitted=true;c.status='ok'}catch(e){c.status='error';c.err=String(e&&e.message||e)}
  save();if(S.modal)renderModal()}
function gcShow(){if(!GC)return;gcAuth().then(ok=>{if(ok)GC.showLeaderboard({leaderboardId:GC_LEADERBOARD}).catch(()=>{});else{S.modal={type:'done',title:'Game Center',text:'Sign in to Game Center in the Settings app to see the global leaderboard and post challenge scores.'};renderModal()}})}
function scoreBlock(){const c=S.challenge,sc=c&&c.score;if(!sc)return '';
  const st=c.league?'Copy your result below and send it to your league organiser.':!GC?'':c.submitted?'Posted to the global leaderboard.':c.status==='closed'?`Not posted: the ${c.id} challenge has closed. Only scores finished in the week they were started count.`:c.status==='signin'?'Not posted yet: sign in to Game Center in the Settings app, then reopen the game.':c.status==='error'?'Not posted yet. The game will retry next launch.':'Posting to the global leaderboard…';
  return `<h4 style="margin:16px 0 4px">${esc(chLabel(c))}${sc.how==='sacked'?` · fired in week ${sc.week}`:''}</h4><div class="rows">
    <div class="row"><span class="k">Score</span><strong class="num ${cls(sc.bp)}">${fmtBp(sc.bp)}</strong></div>
    <div class="row"><span class="k">Fund vs 60/40</span><span class="num">${pct(sc.ret)} vs ${pct(sc.bench)}</span></div>
    <div class="row"><span class="k">Max drawdown</span><span class="num">${pctU(sc.mdd)} (limit ${pctU(sc.lim,0)})</span></div>
    <div class="row"><span class="k">Drawdown penalty</span><span class="num">${sc.pen?`−${Math.round(sc.pen*1e4)} bp`:'None'}</span></div>
    ${c.dare&&c.dare.bp!=null?`<div class="row"><span class="k">Your friend's score</span><span class="num">${fmtBp(c.dare.bp)} · ${sc.bp>c.dare.bp?'<b class="up">you beat it</b>':sc.bp===c.dare.bp?'a tie':'<b class="down">not this time</b>'}</span></div>`:''}</div>
    <p class="muted" style="font-size:12px;margin:8px 0 0">${SCORE_TEXT}${st?' '+st:''}</p>${c.league?'<div style="margin-top:10px"><button class="btn btn-go" data-act="leaguecopy">Copy result for your league</button></div>':''}`}
function modeDesc(mode,lg){const w=isoWeek();if(lg)return `A private challenge season for your league. Everyone who opens this round's link gets the same regimes, shocks and starting team, so only your decisions differ. When you finish, copy your result and send it to your organiser. Your fund name is how you appear on the league table.`;return mode==='challenge'
  ?`One season on the shared markets for ${challengeLabel(w)}. Every player who starts a challenge this week gets the same regimes, shocks and rival returns, so scores are comparable${GC?' on the global leaderboard':''}. A new challenge starts each Monday.<br><span style="font-size:12px">${SCORE_TEXT}</span>`
  :`Random markets, unlimited seasons. Build a dynasty or get sacked trying.${careerLocked()?(STORE?' Your first season is free. Unlock Full Career to keep going after it.':' Your first season is free here. The full career continues in the iPhone app.'):''}`}
/* ---------- sharing (the viral loop) ----------
   After a season or a sacking the player can share a card (image) plus a short text and a link.
   SHARE_BASE is the public web address of the game. Until it exists, links go to the App Store page.
   A link like SHARE_BASE/?c=2026-W49&s=481 opens the web game on this week's challenge with that score
   as the target to beat (see readDare). */
const SHARE_BASE='https://symbioticdataconsultancy.github.io/alphadesk';   // public site (scripts/site.mjs); swap for a custom domain later
const WEB_BUILD=!!window.ALPHA_WEB;   // set by the public web build: career after season 1 points to the iOS app
const APP_STORE_URL='https://apps.apple.com/app/id6841108757';
const SOCIAL=(()=>{const c=window.Capacitor;try{return c&&c.isNativePlatform&&c.isNativePlatform()&&c.isPluginAvailable&&c.isPluginAvailable('Social')?c.Plugins.Social:null}catch(e){return null}})();
function shareFacts(){
  const ch=isChallenge()&&S.challenge.score?S.challenge:null,sc=ch&&ch.score;
  const ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1,mdd=-maxDD(S.idx),rank=league().findIndex(x=>x.me)+1;
  const sacked=S.modal&&S.modal.type==='sacked';
  return {ch,sc,ytd,bytd,mdd,rank,sacked,weeks:Math.min(52,S.week-1),
    title:ch?chLabel(ch):`Season ${S.season}`,
    big:sc?fmtBp(sc.bp):pct(ytd-bytd),bigLabel:sc?'vs the 60/40 benchmark, after drawdown penalty':'vs the 60/40 benchmark',
    url:SHARE_BASE?(ch?(ch.league?`${SHARE_BASE}/play/?league=${ch.league}&round=${ch.round}`:`${SHARE_BASE}/play/?c=${ch.id}&s=${sc.bp}`):SHARE_BASE+'/'):APP_STORE_URL};
}
function sparkText(idx){const a=idx.filter((_,i)=>i%Math.max(1,Math.ceil(idx.length/12))===0||i===idx.length-1),lo=Math.min(...a),hi=Math.max(...a),b='▁▂▃▄▅▆▇█';
  return a.map(v=>b[Math.round((v-lo)/((hi-lo)||1)*7)]).join('')}
function shareText(f){
  const head=f.ch?`Alpha Desk · ${chLabel(f.ch)}`:`Alpha Desk · ${S.fund} · Season ${S.season}`;
  const line=f.sc?`${fmtBp(f.sc.bp)} vs 60/40`:`${pct(f.ytd)} (60/40 ${pct(f.bytd)}) · ${ordinal(f.rank)} of ${S.rivals.length+1}`;
  const fired=f.sacked?`Fired in week ${f.weeks}. `:'';
  return `${head}\n${line}\n${sparkText(S.idx)}  max drawdown ${pctU(f.mdd)}\n${fired}${f.ch?(f.ch.league?'Same market for everyone in the league. Can you beat it?':'Same market for everyone this week. Can you beat it?'):'Think you can run a fund?'}`;
}
/* 1080x1350 share card drawn on a canvas (portrait, fits Instagram, X and Messages previews) */
async function shareCard(f){
  try{await document.fonts.ready}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const navy='#13203A',navy2='#1B2B4B',ink='#F4F6FA',muted='#9AA8C2',gold='#F2B705',up='#3DC97A',down='#FF6E61',fund='#74A6FF',bench='#8B97AC';
  const disp='"Archivo","Arial Narrow",sans-serif',mono='"IBM Plex Mono",Menlo,monospace',body='"IBM Plex Sans",system-ui,sans-serif';
  g.fillStyle=navy;g.fillRect(0,0,W,H);g.fillStyle=gold;g.fillRect(0,0,W,14);
  // header
  g.fillStyle=gold;g.font=`900 44px ${disp}`;g.fillText('ALPHA DESK',72,110);
  g.fillStyle=muted;g.font=`500 30px ${body}`;g.fillText(f.title+(f.sacked?` · fired in week ${f.weeks}`:''),72,158);
  g.textAlign='right';g.fillText(S.fund.slice(0,26),W-72,110);g.textAlign='left';
  // big number
  const v=f.sc?f.sc.bp:(f.ytd-f.bytd);g.fillStyle=v>=0?up:down;g.font=`900 168px ${disp}`;g.fillText(f.big,64,350);
  g.fillStyle=muted;g.font=`400 30px ${body}`;g.fillText(f.bigLabel,72,400);
  // chart: fund vs benchmark this season
  const cx=72,cy=460,cw=W-144,chh=440,all=[...S.idx,...S.bidx],lo=Math.min(...all,100),hi=Math.max(...all,100),n=Math.max(13,S.idx.length-1);
  const X=i=>cx+i/n*cw,Y=val=>cy+(hi-val)/((hi-lo)||1)*chh;
  g.fillStyle=navy2;g.fillRect(cx-16,cy-24,cw+32,chh+48);
  g.strokeStyle='#33476F';g.lineWidth=2;g.setLineDash([8,8]);g.beginPath();g.moveTo(cx,Y(100));g.lineTo(cx+cw,Y(100));g.stroke();g.setLineDash([]);
  const line=(arr,c,w,dash)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.lineJoin='round';g.beginPath();arr.forEach((val,i)=>i?g.lineTo(X(i),Y(val)):g.moveTo(X(i),Y(val)));g.stroke();g.setLineDash([])};
  line(S.bidx,bench,5,[14,10]);line(S.idx,fund,8);
  const li=S.idx.length-1;g.fillStyle=fund;g.beginPath();g.arc(X(li),Y(S.idx[li]),12,0,7);g.fill();
  g.font=`500 26px ${body}`;g.fillStyle=fund;g.fillText('● Your fund',cx,cy+chh+70);g.fillStyle=bench;g.fillText('● 60/40 benchmark',cx+240,cy+chh+70);
  // stats row
  const stats=[['Fund',pct(f.ytd)],['60/40',pct(f.bytd)],['Max drawdown',pctU(f.mdd)],[f.ch?'Week':'League',f.ch?`${f.weeks}/52`:`${ordinal(f.rank)}/${S.rivals.length+1}`]];
  stats.forEach(([k,val],i)=>{const x=72+i*(W-144)/4;g.fillStyle=muted;g.font=`500 24px ${body}`;g.fillText(k.toUpperCase(),x,1080);g.fillStyle=ink;g.font=`600 42px ${mono}`;g.fillText(val,x,1134)});
  // footer
  g.fillStyle=gold;g.fillRect(72,1190,W-144,4);
  g.fillStyle=ink;g.font=`800 40px ${disp}`;g.fillText(f.ch?'Same market for everyone. Beat my score.':'Think you could run a fund?',72,1262);
  g.fillStyle=muted;g.font=`400 28px ${body}`;g.fillText(SHARE_BASE?SHARE_BASE.replace(/^https?:\/\//,''):'Free on the App Store',72,1310);
  g.textAlign='right';g.fillText('Fictional markets',W-72,1310);g.textAlign='left';
  return cv.toDataURL('image/png');
}
async function shareResult(){
  const f=shareFacts(),text=shareText(f);let image='';
  try{image=await shareCard(f)}catch(e){}
  S.shares=(S.shares||0)+1;save();
  try{
    if(SOCIAL){await SOCIAL.share({text,url:f.url,image});return}
    if(navigator.share){const files=[];if(image){const b=await (await fetch(image)).blob();const fl=new File([b],'alpha-desk.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[fl]}))files.push(fl)}
      await navigator.share(files.length?{files,text:text+'\n'+f.url}:{text,url:f.url});return}
    await navigator.clipboard.writeText(text+'\n'+f.url);toast('Result copied. Paste it anywhere.');
  }catch(e){if(e&&e.name!=='AbortError')toast('Couldn’t open sharing. Try again.')}
}
function toast(t){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el)}
  el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('on'),2600)}
/* Ask for an App Store rating after a good result, at a natural pause (closing the season screen).
   iOS shows it at most three times a year; we ask at most once every 120 days. */
function maybeAskReview(good){if(!SOCIAL||!good)return;try{const k='alpha-desk-review-asked',t=+localStorage.getItem(k)||0;if(Date.now()-t<120*864e5)return;localStorage.setItem(k,String(Date.now()))}catch(e){return}
  setTimeout(()=>SOCIAL.requestReview().catch(()=>{}),800)}
/* A dare link (?c=2026-W49&s=481) from a friend's share. Only this week's challenge can be answered. */
function readDare(){try{const q=new URLSearchParams(location.search),c=q.get('c'),sc=q.get('s');if(!c||!/^\d{4}-W\d{2}$/.test(c))return null;
  return {id:c,bp:sc!=null&&/^-?\d{1,6}$/.test(sc)?+sc:null,open:c===challengeId(isoWeek())}}catch(e){return null}}
function dareLine(d){if(!d)return '';return d.open
  ?`<div class="result" style="margin:0 0 12px">A friend scored <b>${d.bp!=null?fmtBp(d.bp):'a score'}</b> on Challenge ${esc(d.id)}. Same market, same squad. Can you beat it?</div>`
  :`<div class="result" style="margin:0 0 12px">Challenge ${esc(d.id)} has closed. This week's challenge is ${esc(challengeId(isoWeek()))}, and it's the same market for everyone who plays it.</div>`}

/* ---------- Full Career unlock (StoreKit, iOS app only) ----------
   Free: challenge seasons and the first career season. The one-time Full Career purchase unlocks
   every season after that. StoreKit holds the entitlement (no server); the local flag is only a
   cache for offline launches. Without the native Store plugin (browser, web artifact) nothing is
   gated. Purchases never touch challenge seasons, so leaderboard scores stay fair. */
const IAP_FULL_CAREER='app.alphadesk.game.fullcareer';   // must match the product ID in App Store Connect
const STORE=(()=>{const c=window.Capacitor;try{return c&&c.isNativePlatform&&c.isNativePlatform()&&c.isPluginAvailable&&c.isPluginAvailable('Store')?c.Plugins.Store:null}catch(e){return null}})();
const UNLOCK_KEY='alpha-desk-full-career';
const SHOP={owned:(()=>{try{return localStorage.getItem(UNLOCK_KEY)==='1'}catch(e){return false}})(),price:'',busy:false,note:''};
function setOwned(v){SHOP.owned=!!v;try{localStorage.setItem(UNLOCK_KEY,v?'1':'0')}catch(e){}}
function careerLocked(){return STORE?!SHOP.owned:WEB_BUILD}
async function storeRefresh(){if(!STORE)return;
  try{const r=await STORE.entitlements();setOwned((r.ids||[]).includes(IAP_FULL_CAREER))}catch(e){}
  try{const r=await STORE.getProducts({ids:[IAP_FULL_CAREER]});const p=(r.products||[])[0];if(p)SHOP.price=p.displayPrice}catch(e){}
  if(S&&S.modal&&S.modal.type==='paywall')renderModal()}
function openPaywall(){SHOP.note='';S.modal={type:'paywall',back:S.modal};renderModal()}
function closePaywall(unlocked){const back=S.modal&&S.modal.back;S.modal=back||null;if(unlocked){newSeason();return}save();render();renderModal()}
async function storeBuy(){if(!STORE||SHOP.busy)return;SHOP.busy=true;SHOP.note='';renderModal();
  try{const r=await STORE.purchase({id:IAP_FULL_CAREER});
    if(r.purchased){setOwned(true);SHOP.busy=false;closePaywall(true);return}
    SHOP.note=r.pending?'Waiting for approval. The unlock will apply as soon as the purchase is approved.':''}
  catch(e){SHOP.note='The purchase didn’t go through. Nothing was charged. Try again in a moment.'}
  SHOP.busy=false;renderModal()}
async function storeRestore(){if(!STORE||SHOP.busy)return;SHOP.busy=true;SHOP.note='';renderModal();
  try{const r=await STORE.restore();const ok=(r.ids||[]).includes(IAP_FULL_CAREER);setOwned(ok);
    if(ok){SHOP.busy=false;closePaywall(true);return}SHOP.note='No Full Career purchase found for this Apple ID.'}
  catch(e){SHOP.note='Couldn’t reach the App Store. Check your connection and try again.'}
  SHOP.busy=false;renderModal()}
if(STORE)try{STORE.addListener('entitlementsChanged',r=>{setOwned((r.ids||[]).includes(IAP_FULL_CAREER));if(SHOP.owned&&S&&S.modal&&S.modal.type==='paywall')closePaywall(true)})}catch(e){}
function migrate2to3(){Object.assign(S,{lps:initLPs(),redemptions:[],pockets:[],nav:S.idx[S.idx.length-1],hwm:Math.max(100,S.peak||100),garch:{EQ:1,RT:1,CM:1,FX:1},crisis:null,lastCrisis:-99,kp:0,book:null,feesMgmt:0,costYtd:0,marginCalls:0});
  S.inbox.forEach(m=>{if(m.type==='lp'&&!m.done){m.done=true;m.result='This offer expired.'}});S.v=3}
function fuzzFor(){return {sel:rint(-2,2),mac:rint(-2,2),rsk:rint(-2,2),tim:rint(-2,2),cmp:rint(-2,2)}}
function migrate1to2(){
  S.rep=35;S.history=[];S.shortlist=[];S.hireTab='free';S.rivalFilter='all';
  S.traders.forEach((t,i)=>Object.assign(t,{contract:[2,3,1,2,3,1][i%6],scouted:true,fuzz:fuzzFor(),listed:false,noTalk:0,leaving:false}));
  S.agents.forEach(t=>Object.assign(t,{contract:rint(1,4),scouted:false,fuzz:fuzzFor(),listed:false,noTalk:0,leaving:false}));
  S.rivals.forEach(v=>{v.base=v.skill-.012;v.traders=[];DESKS.forEach(d=>rivalFill(v,d,rint(10,14)))});
  S.inbox.forEach(m=>{if(m.type==='poach'&&!m.done){m.done=true;m.result='This offer expired.'}});
  if(S.modal&&!['season','sacked','new','release'].includes(S.modal.type))S.modal=null;
  S.v=2;
}

/* ---------- traders ---------- */
function badgeFor(f,l){let b=(f[0]+l[0]+l[l.length-1]).toUpperCase();const used=new Set([...(S?.traders||[]),...(S?.agents||[]),...((S?.rivals||[]).flatMap(v=>v.traders||[]))].map(t=>t.badge));let i=2;while(used.has(b)){b=(f[0]+l[0]+l[i%l.length]).toUpperCase()+(i>l.length?i:'');i++}return b}
function salaryFor(t){const avg=(t.a.sel+t.a.mac+t.a.rsk+t.a.tim+t.a.cmp)/5;return r2(.2+Math.pow(avg/20,2.2)*1.7)}
function makeTrader(o={}){
  const f=pick(FIRST),l=pick(LAST),spec=o.spec||pick(DESKS),q=o.q??rint(7,15);
  const g=()=>clamp(Math.round(q+randn()*2.6),1,20);
  const a={sel:g(),mac:g(),rsk:g(),tim:g(),cmp:g()};
  if(spec==='EQ'||spec==='CM')a.sel=clamp(a.sel+3,1,20);else a.mac=clamp(a.mac+3,1,20);
  const age=o.age??rint(25,50);
  const t={id:uid(),name:f+' '+l,badge:badgeFor(f,l),age,spec,a,morale:o.morale??rint(55,72),form:[],desk:null,suspended:0,flag:0,pot:age<27?clamp(q+rint(3,6),1,20):q,
    contract:o.contract??rint(1,4),scouted:o.scouted??false,fuzz:fuzzFor(),listed:false,noTalk:0,leaving:false};
  t.salary=o.salary??salaryFor(t);
  return t;
}
function develop(t){t.age++;const k=pick(['sel','mac','rsk','tim','cmp']);
  if(t.age<28){t.a[k]=clamp(t.a[k]+rint(1,2),1,t.pot+2);const k2=pick(['sel','mac','tim','cmp']);t.a[k2]=clamp(t.a[k2]+rint(0,1),1,20)}
  else if(t.age>36&&Math.random()<.7)t.a[k]=clamp(t.a[k]-rint(1,2),1,20)}

/* ---------- transfer market ---------- */
const WIN=[[1,6],[26,30]];
function inWindow(w=S.week){return WIN.some(([a,b])=>w>=a&&w<=b)}
function windowText(){const w=S.week;if(inWindow())return `Transfer window open until week ${WIN.find(([a,b])=>w>=a&&w<=b)[1]}`;return w<WIN[1][0]?`Transfer window closed. Reopens week ${WIN[1][0]}`:'Transfer window closed. Reopens at the start of next season'}
function rivalFill(v,desk,q){const t=makeTrader({spec:desk,q:q??rint(8,11),contract:rint(1,3)});t.desk=desk;v.traders.push(t);return t}
function rivalSkill(v){const s=DESKS.map(d=>{const t=v.traders.find(x=>x.desk===d);return t?(deskScore(t,d)-10)/10*.04:-.01});return .006+v.base*.5+s.reduce((a,b)=>a+b,0)/4}
function findT(id){let t=S.traders.find(x=>x.id===id);if(t)return {t,where:'squad'};t=S.agents.find(x=>x.id===id);if(t)return {t,where:'agent'};
  for(let i=0;i<S.rivals.length;i++){const v=S.rivals[i];t=v.traders.find(x=>x.id===id);if(t)return {t,where:'rival',v,i}}return null}
function known(t){return t.scouted===true}
function fuzzed(t){if(known(t))return t;const a={};ATT.forEach(([k])=>a[k]=clamp(t.a[k]+(t.fuzz?.[k]||0),1,20));return {...t,a}}
function attView(t,k){if(known(t))return `<td class="att ${attCls(t.a[k])}">${t.a[k]}</td>`;const c=fuzzed(t).a[k];return `<td class="att est" title="Estimate. Scout to see the exact value">${clamp(c-3,1,20)}–${clamp(c+3,1,20)}</td>`}
function ratingView(t){return known(t)?rating(t).toFixed(1):'~'+Math.round(rating(fuzzed(t)))}
function marketValue(t){const ageF=t.age<26?1.4:t.age<31?1.15:t.age<36?.9:t.age<41?.65:.4;return r2(Math.max(.1,Math.pow(rating(t)/10,2.5)*.6*ageF*(.5+.35*t.contract)))}
function valueEst(t){return marketValue(fuzzed(t))}
function prefYears(t){return t.age<26?2:t.age<34?4:3}
function askFor(t,kind){let base=salaryFor(t);if(kind==='renew')base=Math.max(base,t.salary*1.03);if(kind==='rival')base=Math.max(base*1.1,t.salary*1.2);return r2(base*(1.2-S.rep/250))}
function accChance(m){const f=findT(m.tid);if(!f)return 0;const t=f.t;
  let x=(m.offer/m.ask-1)*10+(S.rep-50)/50*.8-.45*Math.abs(m.years-prefYears(t))+.6;
  if(m.kind==='renew')x+=(t.morale-55)/40;if(m.kind==='rival')x-=.2;
  return 1/(1+Math.exp(-x*1.6))}
function deskScore(t,desk){let key=(desk==='EQ'||desk==='CM')?t.a.sel:t.a.mac;if(t.spec!==desk)key-=2;return .6*key+.2*t.a.tim+.2*t.a.cmp}
function rating(t){return Math.max(...DESKS.map(d=>deskScore(t,d)))}
function isActive(t){return !(t.suspended&&S.week<=t.suspended)}
function head(desk){return S.traders.find(t=>t.desk===desk&&isActive(t))}
function wageBill(){return r2(S.traders.reduce((s,t)=>s+t.salary,0))}
function formVal(t){return t.form.reduce((s,f)=>s+(f==='W'?1:f==='L'?-1:0),0)}

/* ---------- new game ---------- */
function firstMonday(y){const d=new Date(y,0,1);while(d.getDay()!==1)d.setDate(d.getDate()+1);return d}
function weekDate(season,week){const d=firstMonday(2026+season);d.setDate(d.getDate()+7*(week-1));return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
function newGame(name,mode,lg){
  const ch=lg?newLeagueRound(lg):mode==='challenge'?newChallenge():null,IR=ch?mulberry32({s:hash32(ch.seed+'/init')}):null;
  S={v:4,mode:ch?'challenge':'career',challenge:ch,lps:initLPs(),redemptions:[],pockets:[],nav:100,hwm:100,garch:{EQ:1,RT:1,CM:1,FX:1},crisis:null,lastCrisis:-99,kp:0,book:null,feesMgmt:0,costYtd:0,marginCalls:0,rep:35,history:[],shortlist:[],hireTab:'free',rivalFilter:'all',fund:name||'Sable Point Capital',season:1,week:1,view:'desk',sel:null,
    aum:250,seasonStartAum:250,rets:[],benchRets:[],idx:[100],bidx:[100],peak:100,
    alloc:{EQ:40,RT:30,CM:10,FX:10,CASH:10},lev:1.2,style:'balanced',
    regime:withRng(IR,()=>RNG()<.65?'expansion':'slowdown'),rhist:[],turned:false,
    mkt:{EQ:100,RT:100,CM:100,FX:100},ahist:[],sig:{},shist:[],
    traders:[],agents:[],wageCap:6.0,budget:2.5,
    board:{conf:66,target:.02,dd:.2,breached:false},
    rivals:[],inbox:[],calls:[],last:null,modal:null,log:[]};
  const sq=[{spec:'EQ',q:13,age:38,contract:2},{spec:'RT',q:12,age:44,contract:3},{spec:'CM',q:10,age:31,contract:1},{spec:'FX',q:11,age:35,contract:2},{spec:'EQ',q:8,age:23,contract:3},{spec:'RT',q:12,age:56,contract:1}];
  const IS=ch?mulberry32({s:hash32(ch.seed+'/init/squad')}):null,IA=ch?mulberry32({s:hash32(ch.seed+'/init/agents')}):null;   // same starting squad and free agents for every challenger
  withRng(IS,()=>sq.forEach((o,i)=>{const t=makeTrader({...o,scouted:true});if(i<4)t.desk=o.spec;S.traders.push(t)}));
  withRng(IR,()=>{S.rivals=RIVALS.map(r=>({...r,base:r.skill+randn()*.006,rets:[],idx:[100],traders:[]}));
  S.rivals.forEach(v=>DESKS.forEach(d=>rivalFill(v,d,rint(10,14))))});
  S.agents=withRng(IA,()=>genAgents(8));
  const g=REGIMES[S.regime].sig;S.sig={pmi:g.pmi,curve:g.curve,spread:g.spread,fear:g.fear};
  msg('Board of Directors','Welcome to the desk',`The board has handed you ${money(S.aum)} and a mandate: beat a 60/40 equity/bond benchmark by ${pctU(S.board.target,0)} this season without a drawdown deeper than ${pctU(S.board.dd,0)}.\n\nYou have four desks (Equities, Rates, Commodities, FX), each run by one head trader. Set your allocation and style on Asset Allocation, put your best people on the right desks on the Trading Floor, then press Continue to trade a week.\n\nWatch the Markets screen. The economy moves between expansion, slowdown, recession and recovery, and nobody tells you which one you are in. The indicators do, if you read them.`);
  S.inbox[0].read=false;
  if(ch)msg('Challenge Desk',`Challenge ${ch.id}`,`This is a challenge season on the shared markets for ${challengeLabel(ch)}. Everyone who starts a challenge this week faces the same regimes, shocks, data surprises and rival returns. Your people, deals and inbox are your own.\n\nOne season. ${SCORE_TEXT} You are scored at week 52, or on the day you are fired.`);
}
function genAgents(n){const out=S.agents=[];for(let i=0;i<n;i++){const elite=RNG()<.2;out.push(makeTrader({q:elite?rint(14,16):rint(6,13),age:elite?rint(30,45):rint(22,52),morale:65}))}return out}

/* ---------- calendar ---------- */
const CB_WEEKS=[6,12,19,25,32,38,45,51],EARN=[[3,6],[16,19],[29,32],[42,45]],OPEC=[22,48];
function eventsFor(w){const e=[];
  if(w%4===1)e.push({k:'jobs',name:'Jobs report'});
  if(w%4===2)e.push({k:'cpi',name:'CPI inflation print'});
  if(CB_WEEKS.includes(w))e.push({k:'cb',name:'Central bank decision'});
  if(EARN.some(([a,b])=>w>=a&&w<=b))e.push({k:'earn',name:'Earnings season'});
  if(OPEC.includes(w))e.push({k:'opec',name:'OPEC+ meeting'});
  return e}
function applyEvent(e,volM,shock,regime){
  if(e.k==='earn'){volM.EQ*=1.25;return 'Earnings season: stock pickers get more room'}
  if(e.k==='cpi'){if(RNG()<.5){shock.RT-=.004;shock.EQ-=.004;return 'CPI came in hot'}shock.RT+=.003;shock.EQ+=.004;return 'CPI came in soft'}
  if(e.k==='jobs'){if(RNG()<(regime==='recession'?.3:.6)){shock.EQ+=.003;shock.RT-=.003;return 'Strong jobs report'}shock.EQ-=.003;shock.RT+=.003;return 'Weak jobs report'}
  if(e.k==='opec'){if(RNG()<.5){shock.CM+=.035;return 'OPEC+ cut supply: oil jumps'}shock.CM-=.03;return 'OPEC+ raised output: oil slides'}
  if(e.k==='cb'){const p={expansion:[.5,.45,.05],slowdown:[.1,.5,.4],recession:[0,.2,.8],recovery:[.2,.7,.1]}[regime];const x=RNG();
    if(x<p[0]){shock.RT-=.006;shock.EQ-=.006;shock.FX+=.004;return 'Central bank hiked 25bp'}
    if(x<p[0]+p[1]){shock.EQ+=.001;return 'Central bank held rates'}
    shock.RT+=.007;shock.EQ+=.008;shock.FX-=.003;return 'Central bank cut 25bp'}
  return ''}

/* ---------- situation room: market briefings, tactical overlays ---------- */
// New state uses lazy defaults (no save-version bump): S.overlays, S.sitCool, S.eqHist, S.altData, S.pbDeal.
function sitInit(){S.overlays??=[];S.sitCool??={};S.eqHist??=[]}
function chance(p){return rnd(0,1)<p}
function ivNow(){return clamp(S.sig.fear,8,90)/100}
function eqNotional(){return S.lev*S.alloc.EQ/100}
function putPrice(ratio,weeks,cap){return ratio*eqNotional()*ivNow()*.05*Math.sqrt(weeks/4)*(cap?.6:1)}
function callPrice(N,weeks){return N*ivNow()*.045*Math.sqrt(weeks/4)}
function shiftAlloc(to,pts,from=['CASH','RT','CM','FX','EQ']){let left=pts;for(const k of from){if(k===to||left<=0)continue;const m=Math.min(S.alloc[k],left);S.alloc[k]-=m;left-=m}const moved=pts-left;S.alloc[to]+=moved;return moved}
function addOverlay(o){sitInit();S.overlays.push({id:uid(),paid:false,...o})}
function applyOverlays(r,news){sitInit();let pnl=0;const keep=[];
  for(const o of S.overlays){
    if(!o.paid){pnl-=o.prem||0;o.paid=true}
    if(o.kind==='oneoff'){pnl+=o.amt||0;if(o.note)news.push(o.note);continue}
    if(o.kind==='put'){const p=o.N*Math.max(0,Math.min(o.cap?o.cap:9,o.strike-r.EQ));if(p>0){pnl+=p;news.push(`${o.label} paid ${pctU(p,2)}`)}}
    else if(o.kind==='call'){const p=o.N*Math.max(0,r.EQ-o.strike);if(p>0){pnl+=p;news.push(`${o.label} paid ${pctU(p,2)}`)}}
    else if(o.kind==='shortvol'){const l=o.N*Math.max(0,o.strike-r.EQ)*1.6;if(l>0){pnl-=l;news.push(`${o.label} lost ${pctU(l,2)}`)}}
    else if(o.kind==='limit'){if(r.EQ<=-o.trig){const m=shiftAlloc('EQ',o.pts);const b=m/100*S.lev*o.trig*.6;pnl+=b;news.push(`Limit bids filled: +${m}pts equities at lower prices`);continue}}
    else if(o.kind==='dca'){const m=shiftAlloc('EQ',o.pts);if(m)news.push(`Scaled in +${m}pts equities`)}
    if(--o.weeks>0)keep.push(o);else if(o.kind!=='dca')news.push(`${o.label} expired`)}
  S.overlays=keep;
  if(S.pbDeal){const riskyW=(100-S.alloc.CASH)/100;pnl+=Math.max(0,S.lev-1)*riskyW*.01/52;
    if(S.crisis&&chance(.12)){S.pbDeal=false;const c=Math.max(0,S.lev-1)*riskyW*avgExitCost()*liqMult()*3+.004;pnl-=c;S.lev=1;
      msg('Prime Broker','Financing withdrawn','Our sole prime broker is under stress and has pulled financing lines across its hedge fund clients. With no second broker to move to, your book was cut to 1.0x at fire-sale prices. The exclusivity deal is over.');news.push('Prime broker pulled financing')}}
  S.traders.forEach(t=>{if(t.boost>0)t.boost--});
  return pnl}
const SIT_TITLE={crisis:'Crisis playbook',correction:'Correction',meltup:'Melt-up',tail:'Tail risk building',calm:'Calm before the storm?'};
function checkSituations(){
  sitInit();S.eqHist.push(S.mkt.EQ);if(S.eqHist.length>26)S.eqHist.shift();
  if(S.modal||S.week>52||S.week<3)return;
  const h=S.eqHist,eq=S.mkt.EQ,hi=Math.max(...h.slice(-13)),fromHi=eq/hi-1,m4=h.length>4?eq/h[h.length-5]-1:0;
  const prev=S.shist[S.shist.length-5]||S.sig,fearJump=S.sig.fear-prev.fear,spreadJump=S.sig.spread-prev.spread;
  const trail4=cum(S.rets.slice(-4))-cum(S.benchRets.slice(-4)),abs=absWeek(),ok=(k,c)=>abs-(S.sitCool[k]??-99)>=c;
  let k=null;
  if(S.crisis&&S.crisis.i===1&&ok('crisis',4))k='crisis';
  else if(fromHi<=-.08&&ok('correction',10))k='correction';
  else if(m4>=.06&&(eqNotional()<.45||trail4<-.01)&&ok('meltup',10))k='meltup';
  else if(!S.crisis&&(fearJump>=6||spreadJump>=60)&&ok('tail',10))k='tail';
  else if(!S.crisis&&S.sig.fear<17&&S.sig.spread<320&&ok('calm',26)&&chance(.35))k='calm';
  if(!k)return;
  S.sitCool[k]=abs;
  S.modal={type:'brief',k,d:{fromHi,m4,fear:S.sig.fear,spread:S.sig.spread,eqN:eqNotional(),trail4,lev:S.lev,crisis:S.crisis?CRISES[S.crisis.k].name:null},result:null};
}
function sitPlays(k){
  const iv=ivNow(),eqN=eqNotional(),riskyW=(100-S.alloc.CASH)/100,lm=liqMult(),pf=x=>`${pctU(x,2)} of the fund (${money(x*S.aum)})`;
  const put=(w,cap)=>{const prem=putPrice(.5,w,cap);return {id:cap?'putspread':'put',label:cap?'Buy a put spread':'Buy index puts',
    price:`${pf(prem)} for ${w} weeks, priced off implied volatility of ${Math.round(iv*100)}`,does:`Protects half your equity exposure against weekly drops worse than 2%${cap?', up to a further 6%':''}.`,risk:cap?'Cheaper than plain puts, but stops paying in a real crash.':'If markets calm down, the premium is gone.',
    go:()=>{addOverlay({kind:'put',label:cap?'Put spread':'Index puts',N:.5*eqN,strike:-.02,cap:cap?.06:0,weeks:w,prem});return `Bought ${cap?'a put spread':'index puts'} covering half your equity exposure for ${w} weeks. Premium paid: ${pf(prem)}.`}}};
  const hold={id:'hold',label:'Hold the book',price:'Nothing',does:'Keep your current allocation and leverage.',risk:'You own whatever happens next.',go:()=>'You held your positions.'};
  const cut=(pts)=>{const c=pts/100*S.lev*SPREAD.EQ*ILLIQ.EQ*lm;return {id:'trim',label:`Trim equities by ${pts} points`,price:`About ${pf(c)} in spreads`,does:`Moves ${pts} points from equities to cash at today's prices.`,risk:'Locks in the move. You miss any rebound.',
    go:()=>{const m=shiftAlloc('CASH',pts,['EQ']);addOverlay({kind:'oneoff',amt:-c,weeks:1});return `Sold ${m} points of equities into cash.`}}};
  const limit=(pts,trig)=>({id:'limit',label:`Bid for equities ${pctU(trig,0)} lower`,price:'Nothing unless filled. Fills at a better price',does:`Places limit orders to add ${pts} points of equities if they fall another ${pctU(trig,0)} in the next two weeks.`,risk:'If the market bounces you buy nothing. If it keeps falling you catch a falling knife.',
    go:()=>{addOverlay({kind:'limit',label:'Limit bids',pts,trig,weeks:2});return `Limit bids are working for the next two weeks.`}});
  const shortvol=(w)=>{const N=.3,prem=N*iv*.05*Math.sqrt(w/4);return {id:'shortvol',label:'Sell volatility',price:`You receive ${pf(prem)} up front`,does:`Sells puts on 30% of fund value for ${w} weeks. You are paid to wait.`,risk:'Any weekly drop worse than 2.5% costs you 1.6x the move. This is how carry books blow up.',
    go:()=>{addOverlay({kind:'shortvol',label:'Short puts',N,strike:-.025,weeks:w,prem:-prem});return `Sold puts. ${pf(prem)} premium collected.`}}};
  const delev=(f)=>{const nl=Math.max(1,Math.round(S.lev*(1-f)*10)/10),c=(S.lev-nl)*riskyW*avgExitCost()*lm;return {id:'delever',label:`Cut leverage to ${nl.toFixed(1)}x`,price:`About ${pf(c)} to unwind at current spreads`,does:`Reduces gross exposure from ${S.lev.toFixed(1)}x to ${nl.toFixed(1)}x and frees up margin.`,risk:'Sells at stressed prices. Lower leverage means a slower recovery.',
    go:()=>{if(S.lev<=nl)return 'Already at that leverage.';S.lev=nl;addOverlay({kind:'oneoff',amt:-c,weeks:1});return `Leverage cut to ${nl.toFixed(1)}x.`}}};
  const sellLiquid={id:'raisecash',label:'Raise 15 points of cash from liquid assets',price:`About ${pf(.15*S.lev*SPREAD.EQ*lm)} in spreads`,does:'Sells equities and bonds, which trade cheaply even now, to build a cash buffer for margin calls and redemptions.',risk:'What is left is more illiquid (Commodities and FX), which costs more if you need to sell later.',
    go:()=>{const m=shiftAlloc('CASH',15,['EQ','RT']);addOverlay({kind:'oneoff',amt:-.15*S.lev*SPREAD.EQ*lm,weeks:1});return `Raised ${m} points of cash.`}};
  if(k==='crisis')return [delev(.33),put(4),sellLiquid,limit(10,.04),hold];
  if(k==='correction')return [limit(10,.03),
    {id:'rebal',label:'Rebalance into the dip',price:`About ${pf(.1*S.lev*SPREAD.EQ*lm)} in spreads`,does:'Moves 10 points from bonds into equities at market, back toward your long-run mix.',risk:'If the correction becomes a bear market you added too early.',go:()=>{const m=shiftAlloc('EQ',10,['RT','CASH']);addOverlay({kind:'oneoff',amt:-.1*S.lev*SPREAD.EQ*lm,weeks:1});return `Moved ${m} points into equities.`}},
    put(4,true),cut(10),hold];
  if(k==='meltup'){const N=.3,cp=callPrice(N,4),chaseCost=.15*S.lev*SPREAD.EQ*lm*3;return [
    {id:'chase',label:'Chase it with market orders',price:`About ${pf(chaseCost)} in slippage, buying at the highs`,does:'Adds 15 points of equities right now.',risk:'Melt-ups end abruptly. You may be buying the top.',go:()=>{const m=shiftAlloc('EQ',15,['CASH','RT']);addOverlay({kind:'oneoff',amt:-chaseCost,weeks:1});return `Bought ${m} points of equities at market.`}},
    {id:'calls',label:'Buy call options',price:`${pf(cp)} for 4 weeks, implied volatility ${Math.round(iv*100)}`,does:'Gains on 30% of fund value for any weekly rise above 1.5%. Your loss is capped at the premium.',risk:'If the rally stalls, the premium is wasted.',go:()=>{addOverlay({kind:'call',label:'Index calls',N,strike:.015,weeks:4,prem:cp});return `Bought calls. Premium paid: ${pf(cp)}.`}},
    {id:'dca',label:'Scale in over three weeks',price:'Normal spreads, spread over time',does:'Adds 5 points of equities a week for three weeks.',risk:'If it keeps running you get filled at worse prices.',go:()=>{addOverlay({kind:'dca',label:'Scaling in',pts:5,weeks:3});return 'Scaling in over the next three weeks.'}},
    shortvol(4),
    {id:'hold',label:'Stay disciplined',price:'Nothing',does:'Keep your current positioning and let the rally go.',risk:'If it keeps running you fall further behind the benchmark, and the board will notice.',go:()=>'You stayed disciplined.'}]}
  if(k==='tail')return [put(4),delev(.2),cut(10),shortvol(4),hold];
  return [put(8),
    {id:'lever',label:'Add 0.3x leverage',price:`About ${pf(.3*riskyW*avgExitCost()*lm)} in spreads, plus borrowing at ${pctU(BORROW,0)}`,does:'Uses the calm to run more risk while margin is cheap.',risk:'Volatility clusters. When calm ends, margin requirements jump.',go:()=>{S.lev=Math.min(3,Math.round((S.lev+.3)*10)/10);return `Leverage raised to ${S.lev.toFixed(1)}x.`}},
    shortvol(8),hold];
}
function sitRead(k,d){
  if(k==='crisis')return `${d.crisis||'A crisis'} has hit. Correlations are near 1, spreads are wide, and the prime broker is watching your margin. The first question is survival: can you meet a margin call and a redemption at the same time? Hedges are expensive now because implied volatility is ${Math.round(d.fear)}.`;
  if(k==='correction')return `Equities are ${pctU(-d.fromHi,1)} below their 13-week high. Most corrections recover, but some turn into bear markets. Check the cycle indicators. Credit spreads at ${Math.round(d.spread)}bp ${d.spread>450?'say lenders are worried':'are not yet flashing red'}.`;
  if(k==='meltup')return `Equities are up ${pctU(d.m4,1)} in four weeks and you are ${d.trail4<0?`${pctU(-d.trail4,1)} behind the benchmark over that time`:'light on equities'}, with ${pctU(d.eqN,0)} equity exposure. Chasing feels urgent. Rallies like this can keep running, or reverse just after the last buyer arrives.`;
  if(k==='tail')return `The fear gauge is at ${Math.round(d.fear)} and credit spreads are ${Math.round(d.spread)}bp, both up sharply in a month. Nothing has broken yet. Insurance is cheaper now than it will be in a crisis, but it still costs money if nothing happens.`;
  return `The fear gauge is at ${Math.round(d.fear)} and credit spreads are tight at ${Math.round(d.spread)}bp. Insurance is unusually cheap. Calm markets tempt managers to add risk, and volatility tends to return when nobody expects it.`}
function pickPlay(id){const m=S.modal;if(!m||m.type!=='brief'||m.result)return;const p=sitPlays(m.k).find(x=>x.id===id);if(!p)return;
  m.result=p.go();m.picked=p.label;msg('Markets Desk',`${SIT_TITLE[m.k]}: ${p.label}`,`${sitRead(m.k,m.d)}\n\nDecision: ${p.label}. ${m.result}`);S.inbox[0].read=true;save();render()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-sit]');if(!el||el.disabled)return;
  if(el.dataset.sit==='play')pickPlay(el.dataset.id);else if(el.dataset.sit==='close'){S.modal=null;save();render()}});

/* ---------- simulation ---------- */
function traderAlpha(t,desk,ctx){
  if(!t)return -.02/52;
  let ann=(deskScore(t,desk)-10)/10*.04+formVal(t)*.004;
  if(ann>0)ann*=.6+t.morale/125;
  if(desk==='EQ'&&ctx.earnings)ann*=1.5;
  if(t.boost>0)ann*=1.3;
  if(S.altData===S.season&&(desk==='EQ'||desk==='CM'))ann+=.006;
  let w=ann/52;
  if(ctx.turned)w+=(t.a.tim-10)/10*.008;
  return w+randn()*.004*(1.4-t.a.cmp/20)*(t.boost>0?1.4:1);
}
function bookReturn(alloc,lev,styleKey,sleeveFn){
  const st=STYLES[styleKey];let risky=0;
  DESKS.forEach(a=>{risky+=alloc[a]/100*sleeveFn(a,st)});
  const riskyW=(100-alloc.CASH)/100;
  return alloc.CASH/100*CASH/52+lev*risky-(lev-1)*riskyW*BORROW/52;
}
function sampleNext(reg){const n=REGIMES[reg].next;let x=RNG();for(const k in n){x-=n[k];if(x<=0)return k}return reg}
function pendingChoices(){return S.inbox.some(m=>m.choices&&!m.done)}
function cum(arr){return arr.reduce((p,r)=>p*(1+r),1)-1}

/* ---------- realism: returns, crises, costs, prime broker ---------- */
const TDF=4,G_A=.10,G_B=.86,MGMT=.02,PERF=.2;
const SPREAD={EQ:.0005,RT:.0003,CM:.0016,FX:.0009};
const ILLIQ={EQ:1,RT:.8,CM:2.4,FX:1.7};
const STYLE_TURN={balanced:.00008,trend:.00025,value:.00006,carry:.0001,defensive:.00012};
const CRISIS_STYLE={balanced:()=>0,trend:i=>i<2?-.005:.004,value:()=>-.002,carry:()=>-.013,defensive:()=>.004};
const CRISES={
  flash:{name:'Flash crash',w:.25,len:3,shock:{EQ:-.07,RT:.006,CM:-.03,FX:-.01},decay:-.3,vol:2.6,corr:.92,rt:-.5,sig:{fear:22,spread:60,pmi:0,curve:0},
    blurb:'An algorithmic selling spiral knocked equity indices down hard in minutes. Liquidity vanished before prices snapped part of the way back.'},
  credit:{name:'Banking crisis',w:.12,len:10,shock:{EQ:-.045,RT:.008,CM:-.035,FX:-.012},decay:.8,vol:2.4,corr:.93,rt:-.6,sig:{fear:28,spread:330,pmi:-6,curve:60},regime:'recession',
    blurb:'A large lender has failed and interbank funding has frozen. Credit spreads are exploding and forced selling is spreading into every market. Diversification is not working.'},
  pandemic:{name:'Pandemic shock',w:.06,len:7,shock:{EQ:-.06,RT:.01,CM:-.07,FX:-.01},decay:.6,vol:2.8,corr:.92,rt:-.5,sig:{fear:34,spread:250,pmi:-10,curve:20},regime:'recession',after:'recovery',
    blurb:'A fast-spreading virus has triggered lockdowns across major economies. Demand has collapsed and oil is in free fall.'},
  sovereign:{name:'Sovereign default',w:.2,len:5,shock:{EQ:-.025,RT:-.012,CM:-.01,FX:-.035},decay:.7,vol:2.1,corr:.85,rt:.4,sig:{fear:14,spread:150,pmi:-1,curve:40},
    blurb:'A large emerging-market government has missed a bond payment and abandoned its currency peg overnight. Currency and bond desks are taking the hit.'},
  oil:{name:'Oil supply shock',w:.2,len:6,shock:{EQ:-.018,RT:-.006,CM:.06,FX:-.006},decay:.7,vol:1.8,corr:.6,rt:.3,sig:{fear:9,spread:40,pmi:-3,curve:-30},
    blurb:'Conflict has shut a major shipping route for crude. Oil has spiked and inflation fears are hitting bonds and stocks at the same time.'},
  pivot:{name:'Surprise central bank pivot',w:.17,len:3,shock:{EQ:-.03,RT:-.018,CM:-.01,FX:.012},decay:.4,vol:2,corr:.85,rt:.6,sig:{fear:12,spread:50,pmi:0,curve:-60},
    blurb:'The central bank has raised rates by 75bp at an unscheduled meeting. Bonds and equities are falling together, so the usual hedge has failed.'},
};
function absWeek(){return (S.season-1)*52+S.week}
function tdraw(){let c=0;for(let i=0;i<TDF;i++){const z=randn();c+=z*z}return randn()/Math.sqrt(c/TDF)*Math.sqrt((TDF-2)/TDF)}
function garch(){return S.garch||(S.garch={EQ:1,RT:1,CM:1,FX:1})}
function crisisDef(){return S.crisis?CRISES[S.crisis.k]:null}
function volRatio(){const g=garch();let w=0,s=0;DESKS.forEach(a=>{const x=S.alloc[a]||0;w+=x;s+=x*Math.sqrt(g[a])});const cr=crisisDef();return (w?s/w:1)*(cr?Math.sqrt(cr.vol):1)}
function maxLeverage(){return clamp(Math.floor(4/Math.pow(volRatio(),1.3)*10)/10,1,3)}
function liqMult(){const g=garch(),avg=DESKS.reduce((s,a)=>s+Math.sqrt(g[a]),0)/4;return (S.crisis?3:1)*avg}
function avgExitCost(){let w=0,s=0;DESKS.forEach(a=>{w+=S.alloc[a];s+=S.alloc[a]*SPREAD[a]*ILLIQ[a]});return w?s/w:SPREAD.EQ}
function maybeCrisis(wk,news){
  if(S.crisis||absWeek()-(S.lastCrisis||-99)<10)return;
  const p=.0045*{expansion:1,slowdown:2,recession:1.4,recovery:.8}[S.regime];
  if(RNG()>=p)return;
  let x=RNG()*Object.values(CRISES).reduce((s,c)=>s+c.w,0),k='flash';
  for(const [kk,c] of Object.entries(CRISES)){x-=c.w;if(x<=0){k=kk;break}}
  const cr=CRISES[k];S.crisis={k,i:0,start:absWeek()};if(cr.regime)S.regime=cr.regime;
  news.push(`${cr.name}: markets in turmoil`);
  msg('Markets Desk',`${cr.name}`,`${cr.blurb}\n\nExpect this to last around ${cr.len} weeks. Volatility will stay high afterwards, the prime broker will tighten margin, trading costs will jump, and investors will get nervous. Check Asset Allocation and Investors.`)}
function marketReturns(regime,volM,shock,news){
  const reg=REGIMES[regime],cr=crisisDef(),g=garch(),r={},zc=tdraw(),jumps=[];
  DESKS.forEach(a=>{
    const b=cr?(a==='RT'?cr.rt:cr.corr):BETA[a];
    const z=b*zc+Math.sqrt(Math.max(0,1-b*b))*tdraw();
    const base=reg.vol[a]/Math.sqrt(52),vol=base*Math.sqrt(g[a])*volM[a]*(cr?Math.sqrt(cr.vol):1);
    let x=reg.mu[a]/52+vol*z+shock[a];
    if(RNG()<.012){x+=vol*(randn()*2.5+(a==='RT'?0:-1));jumps.push(AN[a])}
    if(cr)x+=cr.shock[a]*Math.pow(cr.decay,S.crisis.i);
    r[a]=x;const e=(x-reg.mu[a]/52)/base;
    g[a]=clamp((1-G_A-G_B)+G_A*Math.min(e*e,25)+G_B*g[a],.35,9)});
  if(jumps.length)news.push(`Price gap in ${jumps.join(' and ')}`);
  return r}
function tradingCosts(){
  const riskyW=(100-S.alloc.CASH)/100,nb={};DESKS.forEach(a=>nb[a]=S.lev*S.alloc[a]/100);
  const ob=S.book||nb,lm=liqMult();let c=0;DESKS.forEach(a=>c+=Math.abs(nb[a]-ob[a])*SPREAD[a]*ILLIQ[a]*lm);
  c+=STYLE_TURN[S.style]*S.lev*riskyW*lm;S.book=nb;S.costYtd=(S.costYtd||0)+c;return c}
function marginCheck(news){
  const mx=maxLeverage();if(S.lev<=mx+1e-9)return 0;
  const nl=Math.max(1,Math.floor(mx*.9*10)/10),riskyW=(100-S.alloc.CASH)/100,cut=(S.lev-nl)*riskyW;
  const cost=cut*(avgExitCost()*6*liqMult()+(S.crisis?.006:.002));
  msg('Prime Broker','Margin call',`Volatility has pushed up margin requirements. The most leverage we will now finance is ${mx.toFixed(1)}x and you were running ${S.lev.toFixed(1)}x. We have sold positions to bring you down to ${nl.toFixed(1)}x, at the prices available in this market. The forced selling cost the fund ${pctU(cost,2)} (${money(cost*S.aum)}).`);
  S.lev=nl;DESKS.forEach(a=>{if(S.book)S.book[a]=nl*S.alloc[a]/100});S.board.conf=clamp(S.board.conf-4,0,100);S.marginCalls=(S.marginCalls||0)+1;
  news.push(`Margin call: forced down to ${nl.toFixed(1)}x`);return cost}
function traderIncidents(news){let loss=0;
  DESKS.forEach(d=>{const t=head(d);if(!t)return;const f=Math.pow((21-t.a.rsk)/11,2)*Math.pow(S.lev,1.5),w=S.alloc[d]/100;
    if(RNG()<.0003*f){const l=rnd(.004,.02)*Math.max(.3,w*2.5)*S.lev/1.5;loss+=l;
      msg('Risk Committee',`Fat-finger error on ${AN[d]}`,`${t.name} (${t.badge}) entered an order with an extra zero and it filled before anyone caught it. Unwinding it cost ${pctU(l,2)} of the fund (${money(l*S.aum)}). Low risk control and high leverage make mistakes like this more likely and more expensive.`);news.push(`Fat-finger loss on ${AN[d]}`);t.morale=clamp(t.morale-10,0,100)}
    else if(RNG()<.00008*f){const l=rnd(.025,.07)*S.lev/1.5;loss+=l;S.traders=S.traders.filter(x=>x!==t);
      S.board.conf=clamp(S.board.conf-15,0,100);S.rep=clamp(S.rep-10,0,100);(S.lps||[]).forEach(p=>p.mood-=15);
      S.history.unshift({season:S.season,week:S.week,kind:'Dismissed',name:t.name,from:S.fund,to:'Regulator inquiry',fee:0,salary:t.salary,years:0});
      msg('Compliance',`Unauthorised trading by ${t.name}`,`${t.name} has been hiding losing positions on the ${AN[d]} desk in a fake account for months. Closing them out cost ${pctU(l,1)} of the fund (${money(l*S.aum)}). They have been dismissed and the regulator has opened an inquiry. The board, investors and the press have all reacted badly.`);
      news.push(`Rogue trading on ${AN[d]}`);keyPersonLeft(t,true)}});
  return loss}
function keyPersonLeft(t,force){if(!force&&rating(t)<14)return;S.kp=8;(S.lps||[]).forEach(p=>p.mood-=6);
  if(!force)msg('Investor Relations',`Investors ask about ${t.name}`,`${t.name} was one of the reasons several investors backed the fund. With them gone, investor sentiment has dropped and some will be watching the next two months closely before deciding whether to stay.`)}

/* ---------- realism: investors ---------- */
const LP_START=[
  {name:'Northgate State Pension',type:'Public pension',share:.28,patience:.8},
  {name:'Pinecrest Sovereign Fund',type:'Sovereign wealth fund',share:.2,patience:.85},
  {name:'Aurelian University Endowment',type:'Endowment',share:.17,patience:.75},
  {name:'Meridian Fund of Funds',type:'Fund of funds',share:.14,patience:.35},
  {name:'Halvorsen Family Office',type:'Family office',share:.12,patience:.5},
  {name:'Cobalt Private Bank feeder',type:'Wealth platform',share:.09,patience:.25}];
const LP_POOL=[{name:'Kestrel Mutual Insurance',type:'Insurer',patience:.7},{name:'Tidewater Foundation',type:'Foundation',patience:.7},{name:'Larchmont Teachers Pension',type:'Public pension',patience:.8},
  {name:'Osterlund Family Office',type:'Family office',patience:.45},{name:'Vantage Multi-Manager',type:'Fund of funds',patience:.3},{name:'Sunbridge Trust Bank',type:'Wealth platform',patience:.3}];
function initLPs(){return LP_START.map(l=>({...l,id:uid(),mood:62,gone:false}))}
function activeLPs(){return S.lps.filter(l=>!l.gone)}
function lpStake(l){return l.share*S.aum}
function moveCapital(lp,amt){const before=S.aum,after=Math.max(.01,before-amt);
  S.lps.forEach(l=>{if(l.gone)return;const cap=l.share*before-(l===lp?amt:0);l.share=Math.max(0,cap/after)});S.aum=after;if(lp&&lp.share<.004){lp.gone=true;lp.share=0}
  const tot=S.lps.reduce((s,l)=>s+(l.gone?0:l.share),0);if(tot>0)S.lps.forEach(l=>{if(!l.gone)l.share/=tot})}
function addCapital(amt,lp){const before=S.aum,after=before+amt;if(!lp){S.aum=after;return}
  S.lps.forEach(l=>{if(!l.gone)l.share=(l.share*before+(l===lp?amt:0))/after});S.aum=after}
function nextQuarterEnd(minAbs){let s=Math.ceil(minAbs/52);for(;;s++)for(const q of [13,26,39,52]){const a=(s-1)*52+q;if(a>=minAbs)return a}}
function dueLabel(abs){const s=Math.ceil(abs/52),q=abs-(s-1)*52;return s===S.season?`week ${q}`:`season ${s}, week ${q}`}
function illiqShare(){return (S.alloc.CM+S.alloc.FX)/100}
function investorWeek(ret,bench,dd,ytd,bytd,news){
  const abs=absWeek(),cr=S.crisis;
  S.redemptions=S.redemptions.filter(rd=>{if(rd.dueAbs>abs)return true;const l=S.lps.find(x=>x.id===rd.lp);if(!l||l.gone)return false;
    const amt=Math.min(1,rd.frac)*lpStake(l),cost=amt*avgExitCost()*2*liqMult(),big=l.share>=.15&&rd.frac>=.7;
    moveCapital(l,amt);S.aum-=cost;const hit=cost/(S.aum+cost);S.nav*=1-hit;S.idx[S.idx.length-1]*=1-hit;
    news.push(`Paid ${money(amt)} to ${l.name}`);
    msg('Investor Relations',`Redemption paid: ${l.name}`,`${money(amt)} has gone out to ${l.name}${rd.gated?' (the gated portion)':''}. Selling positions to raise the cash cost the fund ${money(cost)}${cr?', more than usual because markets are stressed':''}.${big?' Losing one of the largest investors is a blow. Other investors have noticed and the board is worried.':''}`);
    if(big){S.rep=clamp(S.rep-4,0,100);S.board.conf=clamp(S.board.conf-5,0,100);S.lps.forEach(x=>x.mood-=8);S.kp=Math.max(S.kp||0,6)}
    return false});
  S.pockets=S.pockets.filter(p=>{if(p.releaseAbs>abs)return true;msg('Investor Relations','Side pocket wound up',`The illiquid positions set aside for ${p.lp} have been sold and ${money(p.amt)} returned to them.`);return false});
  S.lps.forEach(l=>{if(l.gone)return;l.mood+=clamp((ret-bench)*300,-2,2)-(dd<-.08?1.2:0)-(cr?1.5:0)-(S.kp>0?.6:0);l.mood=clamp(l.mood+(60-l.mood)*.03,0,100)});
  S.lps.forEach(l=>{if(l.gone||S.redemptions.some(x=>x.lp===l.id)||S.inbox.some(m=>m.type==='redeem'&&!m.done&&m.data.lp===l.id))return;
    const stress=Math.max(0,(50-l.mood)/50)+Math.max(0,-dd-.05)*4+(S.kp>0?.25:0)+(cr?.3:0)+Math.max(0,bytd-ytd)*3;
    if(RNG()>=(.0008+.03*stress)*(1.25-l.patience))return;
    const frac=r2(stress>.5?rnd(.5,1):rnd(.2,.6)),due=nextQuarterEnd(abs+7),amt=frac*lpStake(l),il=illiqShare();
    msg(l.name,`Redemption notice: ${pctU(frac,0)} of their stake`,`${l.name} (${l.type.toLowerCase()}, ${pctU(l.share,0)} of the fund) has given notice to redeem ${pctU(frac,0)} of its investment, about ${money(amt)} at today's value. Under the fund terms (quarterly liquidity, 45 days' notice) it falls due at the quarter end in ${dueLabel(due)}.\n\nYou can pay in full, gate it (pay a quarter and hold back the rest, which the fund documents allow but investors hate), or side-pocket the hard-to-sell positions (Commodities and FX, ${pctU(il,0)} of the book) and pay out only the liquid part.`,
      [{id:'pay',label:'Pay in full',hint:`${money(amt)} out at quarter end`},{id:'gate',label:'Gate the redemption',hint:'Pay 25%. Board −6, reputation −5'},{id:'pocket',label:'Side-pocket illiquid assets',hint:il>=.15?`Pay ${pctU(1-il,0)} at quarter end. Board −3, reputation −2`:'Needs 15%+ in Commodities and FX, otherwise paid in full'}],'redeem',{lp:l.id,frac,due})});
  if(S.week%4===0&&!cr){const rel=ytd-bytd;if(rel>0&&S.rep>=25){const f=clamp(rel*.3*(S.rep/50)+randn()*.004,0,.035);if(f>.003){const amt=f*S.aum;
    if(f>.02&&RNG()<.35&&activeLPs().length<9){const pool=LP_POOL.filter(x=>!S.lps.some(l=>l.name===x.name));
      if(pool.length){const nl={...pick(pool),share:0,mood:65,id:uid(),gone:false};S.lps.push(nl);addCapital(amt,nl);msg('Investor Relations',`New investor: ${nl.name}`,`${nl.name} (${nl.type.toLowerCase()}) has invested ${money(amt)} after reviewing the track record.`);return}}
    addCapital(amt,null);if(f>.01)msg('Investor Relations','Net inflows this month',`Existing investors added ${money(amt)} after recent relative performance.`)}}}
}

function simWeek(){
  const wk=S.week,news=[],MR=mktRng();
  withRng(MR,()=>maybeCrisis(wk,news));
  const regime=S.regime,reg=REGIMES[regime],evs=eventsFor(wk);
  const ctx={earnings:evs.some(e=>e.k==='earn'),turned:S.turned};
  const volM={EQ:1,RT:1,CM:1,FX:1},shock={EQ:0,RT:0,CM:0,FX:0};
  withRng(MR,()=>news.push(...evs.map(e=>applyEvent(e,volM,shock,regime)).filter(Boolean)));
  const r=withRng(MR,()=>marketReturns(regime,volM,shock,news)),cr=crisisDef(),ci=S.crisis?S.crisis.i:0;
  DESKS.forEach(a=>S.mkt[a]*=1+r[a]);
  S.ahist.push({...r});

  // our book
  const desks={};
  let ret=bookReturn(S.alloc,S.lev,S.style,(a,st)=>{
    const t=head(a),al=withRng(subRng('alpha/'+a),()=>traderAlpha(t,a,ctx));
    let sl=r[a]*st.beta+al+st.fx[regime]/52+(S.turned?st.turn:0)+(cr?CRISIS_STYLE[S.style](ci):0);
    if(sl<0&&t)sl*=1-t.a.rsk*.004;
    desks[a]={r:sl,alpha:al,t:t?t.id:null};return sl});
  const gross=ret;
  ret-=tradingCosts();ret-=MGMT/52;ret-=withRng(subRng('incidents'),()=>traderIncidents(news));ret-=marginCheck(news);ret+=withRng(subRng('overlays'),()=>applyOverlays(r,news));
  ret=Math.max(ret,-.95);
  const bench=.6*r.EQ+.4*r.RT;

  // rivals
  S.rivals.forEach(v=>{const sk=rivalSkill(v);let rr=withRng(subRng('rival/'+v.name),()=>bookReturn(v.alloc,v.lev,v.style,(a,st)=>r[a]*st.beta+sk/52+st.fx[regime]/52+(S.turned?st.turn:0)+(cr?CRISIS_STYLE[v.style](ci):0)+randn()*.003));
    rr-=MGMT/52+STYLE_TURN[v.style]*v.lev*liqMult();rr=Math.max(rr,-.95);v.rets.push(rr);v.idx.push(v.idx[v.idx.length-1]*(1+rr))});

  S.rets.push(ret);S.benchRets.push(bench);
  S.idx.push(S.idx[S.idx.length-1]*(1+ret));S.bidx.push(S.bidx[S.bidx.length-1]*(1+bench));
  S.feesMgmt=(S.feesMgmt||0)+S.aum*MGMT/52;
  S.aum*=1+ret;S.nav*=1+ret;S.peak=Math.max(S.peak,S.idx[S.idx.length-1]);
  const dd=S.idx[S.idx.length-1]/S.peak-1;

  // traders
  S.traders.forEach(t=>{
    const d=t.desk&&desks[t.desk]&&desks[t.desk].t===t.id?desks[t.desk]:null;
    if(d){t.form.push(d.alpha>0?'W':'L');t.morale+=d.alpha>0?1.5:-1.5}
    else{t.form.push('-');t.morale-=t.desk?0:1.2}
    if(t.form.length>5)t.form.shift();
    t.morale=clamp(t.morale+(55-t.morale)*.02,0,100);
    if(t.morale<22&&wk-t.flag>8){t.flag=wk;msg(t.name,`${t.badge} wants a word`,`${t.name} is unhappy (morale ${Math.round(t.morale)}). ${t.desk?'Results have been poor and confidence is low.':'They have been sitting on the bench and want to run a book.'} They have asked for a raise or to be released.`,[{id:'raise',label:'Offer a 15% raise',hint:`+${money(t.salary*.15)} wages, morale +25`},{id:'release',label:'Agree to release them',hint:'They leave, no severance'}],'unhappy',{tid:t.id})}
  });

  // board
  const b=S.board,ex=ret-bench;
  b.conf=clamp(b.conf+clamp(ex*350,-3,3)-(dd<-b.dd*.6?1:0),0,100);
  if(dd<-b.dd&&!b.breached){b.breached=true;b.conf=clamp(b.conf-20,0,100);S.lev=1.0;msg('Risk Committee','Drawdown limit breached',`The fund is ${pctU(-dd)} below its peak, past the ${pctU(b.dd,0)} limit in your mandate. Leverage has been cut to 1.0x by the risk committee and board confidence has dropped sharply. A second slide like this could cost you the job.`)}
  if(b.breached&&dd>-b.dd*.5)b.breached=false;
  const ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1;
  if(wk%13===0&&wk<52){const pace=b.target*wk/52,ok=ytd-bytd>=pace;b.conf=clamp(b.conf+(ok?5:-5),0,100);
    msg('Board of Directors',`Q${wk/13} review: ${ok?'on track':'behind target'}`,`Fund ${pct(ytd)} vs benchmark ${pct(bytd)} so far. To be on pace for the mandate you need to be ${pct(pace)} ahead of the benchmark by now. ${ok?'The board is pleased.':'The board expects a better second half.'}`)}

  // investors
  withRng(subRng('investors'),()=>investorWeek(ret,bench,dd,ytd,bytd,news));

  // press calls
  S.calls=S.calls.filter(c=>{if(wk<c.end)return true;
    const move=S.mkt.EQ/c.eq-1,right=c.view==='bull'?move>0:move<0;b.conf=clamp(b.conf+(right?6:-4),0,100);
    msg('Press Office',right?'Your market call aged well':'Your market call backfired',`Eight weeks ago you told the press ${c.view==='bull'?'to stay invested':'that risk was underpriced'}. Equities have moved ${pct(move)} since. ${right?'The board liked the publicity.':'The board did not enjoy the headlines.'}`);return false});

  // random events
  // seeded in challenge and league seasons (subRng is null in career, so it stays Math.random there)
  withRng(subRng('events'),()=>{if(RNG()<.28)randomEvent()});

  // transfer market
  const scouted=[...S.agents,...S.rivals.flatMap(v=>v.traders)].filter(t=>t.scouted==='pending');
  if(scouted.length){scouted.forEach(t=>t.scouted=true);msg('Chief Scout','Scouting reports ready',`Full reports are in for ${scouted.map(t=>t.name).join(', ')}. Exact attributes and potential are now on the Recruitment screen.`)}
  if(inWindow(wk))withRng(subRng('bids'),()=>{
    const open=t=>S.inbox.some(m=>m.type==='bid'&&!m.done&&m.data.tid===t.id);
    S.traders.filter(t=>t.listed&&!open(t)).forEach(t=>{if(RNG()<.35)sendBid(t,rnd(.75,1.1),false)});
    const stars=S.traders.filter(t=>!t.listed&&rating(t)>=13&&!open(t));
    if(stars.length&&RNG()<.07)sendBid(pick(stars),rnd(1.1,1.4),true);
  });
  if(wk===40)S.traders.filter(t=>t.contract===1&&!t.leaving).forEach(t=>msg('Head of Talent',`${t.name} is in the final year of their contract`,`${t.name} (${t.badge}, ${AN[t.spec]}) is out of contract at the end of this season and will leave for nothing unless you agree a new deal. They earn ${money(t.salary)} a year and their agent is asking for about ${money(askFor(t,'renew'))}.`,[{id:'talk',label:'Open contract talks',hint:'Negotiate salary and length'},{id:'let',label:'Let the contract run out',hint:'They leave at season end'}],'renew',{tid:t.id}));

  // regime + signals
  S.rhist.push(regime);
  let nx=withRng(MR,()=>sampleNext(regime));
  if(cr){const k=Math.abs(Math.pow(cr.decay,ci));S.sig.fear+=cr.sig.fear*k;S.sig.spread+=cr.sig.spread*k*.5;S.sig.pmi+=cr.sig.pmi*k*.4;S.sig.curve+=cr.sig.curve*k*.4;
    S.crisis.i++;if(cr.regime)nx=cr.regime;
    if(S.crisis.i>=cr.len){S.crisis=null;S.lastCrisis=absWeek();if(cr.after)nx=cr.after;msg('Markets Desk',`${cr.name}: the worst looks over`,'The acute phase has passed. Volatility usually stays high for a while afterwards, and so do margin requirements and trading costs.')}}
  S.turned=nx!==regime;S.regime=nx;
  const tg=REGIMES[nx].sig,eqMove=Math.abs(r.EQ)*52*30;
  withRng(MR,()=>{S.sig.pmi=S.sig.pmi*.75+(tg.pmi+randn()*1.4)*.25;
  S.sig.curve=S.sig.curve*.8+(tg.curve+randn()*18)*.2;
  S.sig.spread=S.sig.spread*.8+(tg.spread+randn()*25)*.2;
  S.sig.fear=clamp(S.sig.fear*.6+(tg.fear+randn()*2+eqMove*.15)*.4,9,90)});
  S.shist.push({...S.sig});
  if(S.kp>0)S.kp--;

  const best=DESKS.reduce((a,c)=>desks[c].r>desks[a].r?c:a,'EQ'),worst=DESKS.reduce((a,c)=>desks[c].r<desks[a].r?c:a,'EQ');
  S.last={week:wk,ret,gross,bench,pnl:ret*S.aum/(1+ret),desks,news,best,worst,crisis:cr?cr.name:null};
  S.week++;
  if(b.conf<=0){S.modal={type:'sacked'};recordChallenge('sacked');return}
  if(S.week>52)endSeason();
}

function advance(n=1){
  if(S.modal)return;const w0=S.week;
  for(let i=0;i<n;i++){
    if(pendingChoices()){S.view='inbox';S.inboxDetail=true;S.sel=S.inbox.find(m=>m.choices&&!m.done).id;break}
    withRng(subRng('week'),simWeek);if(S.modal)break;withRng(subRng('situations'),checkSituations);if(S.modal)break;
  }
  if(!S.modal&&S.week>w0&&S.week<=52)S.modal={type:'review',from:w0,to:S.week-1};
  save();render();
}

/* ---------- season ---------- */
function league(){
  const me={name:S.fund,style:STYLES[S.style].name,idx:S.idx,rets:S.rets,aum:S.aum,me:true};
  const rows=[me,...S.rivals.map(v=>({name:v.name,style:STYLES[v.style].name,idx:v.idx,rets:v.rets,aum:v.aum*v.idx[v.idx.length-1]/100}))].map(x=>({...x,ytd:x.idx[x.idx.length-1]/100-1,sharpe:sharpe(x.rets),mdd:maxDD(x.idx)}));
  return rows.sort((a,b)=>b.ytd-a.ytd);
}
function sharpe(rets){if(rets.length<4)return null;const m=rets.reduce((a,b)=>a+b,0)/rets.length,sd=Math.sqrt(rets.reduce((a,b)=>a+(b-m)**2,0)/(rets.length-1));return sd?(m*52-CASH)/(sd*Math.sqrt(52)):null}
function maxDD(idx){let p=idx[0],m=0;idx.forEach(v=>{p=Math.max(p,v);m=Math.min(m,v/p-1)});return m}
function endSeason(){
  const ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1,ex=ytd-bytd,rank=league().findIndex(x=>x.me)+1;
  let fee=0;const hwm0=S.hwm,nav0=S.nav;
  if(S.nav>S.hwm){const rate=PERF*(S.nav-S.hwm)/S.nav;fee=rate*S.aum;S.aum-=fee;S.nav*=1-rate;S.hwm=S.nav}
  const mgmt=S.feesMgmt||0,bonus=r2(.08*mgmt+.15*fee);
  let verdict,dc;
  if(ex>=S.board.target){verdict='The board is delighted. Mandate beaten.';dc=15}
  else if(ex>=0){verdict='The board is satisfied. You beat the benchmark but missed the target.';dc=3}
  else if(ex>=-.02){verdict='The board is disappointed. You narrowly trailed the benchmark.';dc=-6}else{verdict='The board is unhappy. You trailed the benchmark by a wide margin.';dc=-15}
  S.board.conf=clamp(S.board.conf+dc,0,100);
  S.budget=r2(S.budget+bonus);if(ex>=0)S.wageCap=r2(S.wageCap+.5);
  S.log.push({season:S.season,ytd,bytd,rank,aum:S.aum});
  const rep0=S.rep,tgt=clamp(15+(8-rank)*8+Math.log2(S.aum/250)*12,0,100);S.rep=Math.round(clamp(S.rep+(tgt-S.rep)*.5,0,100));
  const expiring=S.traders.filter(t=>t.contract<=1).map(t=>t.name);
  S.modal={type:S.board.conf<=0?'sacked':'season',ytd,bytd,ex,rank,fee,mgmt,hwm0,nav0,bonus,verdict,dc,rep0,rep:S.rep,expiring,regimes:[...S.rhist]};
  recordChallenge('season');
}
function newSeason(){
  if(careerLocked()){openPaywall();return}   // season 2 onwards needs Full Career (iOS app only)
  if(S.mode==='challenge')S.mode='career';   // a challenge is one season; carry on as an unranked career
  S.season++;S.week=1;S.seasonStartAum=S.aum;S.rets=[];S.benchRets=[];S.idx=[100];S.bidx=[100];S.peak=100;S.rhist=[];S.ahist=[];S.shist=[];S.last=null;S.calls=[];S.board.breached=false;
  S.board.target=Math.min(.05,S.board.target+.005);
  const gone=[];
  S.traders=S.traders.filter(t=>{develop(t);t.contract--;if(t.contract<=0){gone.push(t);return false}return true});
  S.feesMgmt=0;S.costYtd=0;
  gone.forEach(t=>keyPersonLeft(t));
  gone.forEach(t=>S.history.unshift({season:S.season-1,week:52,kind:'Contract ended',name:t.name,from:S.fund,to:'Free agent',fee:0,salary:t.salary,years:0}));
  S.agents=genAgents(8);
  const freed=[];
  S.rivals.forEach(v=>{v.aum=v.aum*v.idx[v.idx.length-1]/100;v.idx=[100];v.rets=[];v.base=clamp(v.base+randn()*.006,-.01,.04);
    v.traders=v.traders.filter(t=>{develop(t);t.contract--;if(t.contract<=0){freed.push(t);return false}return true});
    DESKS.forEach(d=>{if(!v.traders.some(t=>t.desk===d))rivalFill(v,d,rint(9,13))})});
  freed.slice(0,6).forEach(t=>{Object.assign(t,{desk:null,scouted:false,contract:rint(1,3),noTalk:0});S.agents.push(t)});
  S.shortlist=S.shortlist.filter(id=>findT(id)&&findT(id).where!=='squad');
  msg('Board of Directors',`Season ${S.season} mandate`,`New season, new numbers. Beat the 60/40 benchmark by ${pctU(S.board.target,1)} with drawdowns under ${pctU(S.board.dd,0)}. Your hiring budget is ${money(S.budget)}, your wage cap is ${money(S.wageCap)} a year and the fund's reputation is ${S.rep}/100.${gone.length?`\n\nContracts ended for ${gone.map(t=>t.name).join(', ')}. Check every desk still has a head trader.`:''} The transfer window is open until week 6.`);
  S.modal=null;S.view='desk';save();render();
}

/* ---------- inbox ---------- */
function msg(from,subject,body,choices=null,type=null,data={}){S.inbox.unshift({id:uid(),season:S.season,week:S.week,from,subject,body,choices,type,data,read:false,done:false,result:null});if(S.inbox.length>60)S.inbox.length=60}
function randomEvent(){
  const heads=S.traders.filter(t=>t.desk&&isActive(t));
  const opts=[];
  opts.push(()=>msg('Press Office','The FT wants your view on markets','A Financial Times markets reporter wants a quote for a weekend piece on where equities go next. Whatever you say will be on the record, and the board will judge you on it in eight weeks.',[{id:'bull',label:'"Stay invested"',hint:'Right if equities rise over 8 weeks'},{id:'bear',label:'"Risk is underpriced"',hint:'Right if equities fall over 8 weeks'},{id:'none',label:'Decline to comment',hint:'No effect'}],'press'));
  opts.push(()=>msg('Investor Relations','Pension fund offers a mandate','A public pension fund will allocate $30m if you tighten your drawdown limit by two points. More capital, less room for error.',[{id:'yes',label:'Accept the allocation',hint:`+$30m AUM, limit to ${pctU(Math.max(.08,S.board.dd-.02),0)}`},{id:'no',label:'Decline politely',hint:'No change'}],'lp'));
  if(heads.length)opts.push(()=>{const t=pick(heads);msg('Compliance',`${t.badge} breached a position limit`,`${t.name} on the ${AN[t.desk]} desk ran a position above their approved limit for two days. Compliance wants to know how you will handle it.`,[{id:'suspend',label:'Suspend for two weeks',hint:'Desk runs without a head, morale −10'},{id:'warn',label:'Formal warning only',hint:'40% chance of a regulator fine'}],'compliance',{tid:t.id})});
  opts.push(()=>{const truth=RNG()<.7?S.regime:pick(Object.keys(REGIMES).filter(k=>k!==S.regime));
    msg('Chief Economist','Where we are in the cycle',`My read of the data is that the economy is in ${REGIMES[truth].label.toLowerCase()}. ${{expansion:'Growth assets should keep working.',slowdown:'Growth is fading. Bonds usually start to beat stocks here.',recession:'Defend capital. Bonds and cash outperform, carry trades get hurt.',recovery:'This is usually the best time to own equities and cheap assets.'}[truth]}\n\nI am right about this roughly seven times in ten.`)});
  opts.push(()=>{const t=makeTrader({q:rint(6,8),age:rint(21,23),salary:.15,morale:75,contract:3,scouted:true});t.pot=rint(15,18);
    msg('Head of Talent','Graduate with a big upside',`${t.name} topped this year's analyst program. Their numbers are raw today (best desk rating ${rating(t).toFixed(1)}) but our scouts think they could reach the top level within a few seasons. They would cost ${money(.15)} a year and no signing fee.`,[{id:'sign',label:'Sign them',hint:`+${money(.15)} wages`},{id:'pass',label:'Pass',hint:'No change'}],'grad',{t})});
  sitInit();const lp=S.lps.filter(l=>!l.gone).sort((a,b)=>a.mood-b.mood)[0],ddNow=S.idx[S.idx.length-1]/Math.max(...S.idx)-1;
  if(S.alloc.EQ>=15)opts.push(()=>{const co=pick(['Halcyon Robotics','Meridian Foods','Vantor Semiconductors','Bluewater Logistics','Corvid Health','Ostrander Energy']);
    msg('Equities Desk',`Short-seller report on ${co}`,`An activist short seller has published a 90-page report accusing ${co}, one of our larger equity holdings, of aggressive revenue recognition. The stock is down 9% pre-market. Our analyst thinks the report is half right.`,[{id:'cut',label:'Cut equities 5 points',hint:'Sell into the drop, small spread cost'},{id:'double',label:'Double down',hint:'Coin flip: big win or big loss next week'},{id:'ignore',label:'Ignore it',hint:'Ride it out'}],'shortreport',{co})});
  if(S.alloc.CASH>=5)opts.push(()=>msg('Commodities Desk','Discounted block of copper futures','A distressed trading house wants to offload a large copper position at 3% below screen price, today only. Either it is a forced seller, or it knows something we do not.',[{id:'buy',label:'Take the block',hint:'+5pts commodities from cash, 3% discount, some risk the seller was informed'},{id:'pass',label:'Pass',hint:'No change'}],'block'));
  if(heads.length)opts.push(()=>{const t=heads.slice().sort((a,b)=>rating(b)-rating(a))[0];
    msg(t.name,'Request for a bigger risk budget',`${t.name} on the ${AN[t.desk]} desk wants a larger risk budget for the next two months. "I am seeing more opportunities than I can size properly."`,[{id:'grant',label:'Grant it for 8 weeks',hint:'Their alpha +30%, but their results swing more'},{id:'refuse',label:'Refuse',hint:'Morale −8'}],'riskbudget',{tid:t.id})});
  if(S.altData!==S.season&&S.budget>=.2)opts.push(()=>msg('Data Vendor','Alternative data trial','A vendor is selling satellite parking-lot counts and credit-card panel data. Our quants think it gives an edge in equities and commodities for the rest of the season.',[{id:'buy',label:`Buy it (${money(.2)})`,hint:'Equity and commodity alpha up for the season'},{id:'pass',label:'Pass',hint:'No change'}],'altdata'));
  if(!S.pbDeal&&S.lev>=1.2)opts.push(()=>msg('Prime Broker','Exclusive financing offer','One of our prime brokers will cut our financing rate by a full point if we move all our business to them. It is cheaper, but we would have no backup if they get into trouble.',[{id:'yes',label:'Sign the exclusivity deal',hint:'Cheaper leverage. In a crisis they may pull your lines'},{id:'no',label:'Keep two brokers',hint:'No change'}],'pbdeal'));
  if(lp&&lp.mood<55)opts.push(()=>msg('Investor Relations',`${lp.name} wants a due-diligence visit`,`${lp.name} is sending its investment committee to review our risk process next week. They are unhappy and this visit matters.`,[{id:'prep',label:`Prepare properly (${money(.05)})`,hint:`${lp.name} mood +15`},{id:'junior',label:'Send a junior',hint:`${lp.name} mood −5`}],'ddvisit',{lp:lp.id}));
  if(ddNow<-.06)opts.push(()=>msg('Press Office','Journalist asking about losses',`A reporter has heard we are down ${pctU(-ddNow,0)} from our peak and is writing a story about it. Investors will read it.`,[{id:'open',label:'Be transparent',hint:'Reputation −1, investors appreciate it'},{id:'nocomment',label:'No comment',hint:'Investors uneasy, the story may run anyway'}],'journo'));
  opts.push(()=>msg('Events','Invitation to speak at a conference','A major investment conference wants you on a panel about markets. It takes a day out of the office, and allocators will be in the audience.',[{id:'go',label:'Accept',hint:'Reputation +2'},{id:'no',label:'Decline',hint:'No change'}],'conf'));
  pick(opts)();
}
// In challenge and league seasons every draw comes from a stream fixed by the seed, the week and the decision,
// so the same decisions always give the same result. subRng is null in career, which stays on Math.random.
function resolve(id,choice){const m=S.inbox.find(x=>x.id===id);return withRng(m&&subRng('resolve/'+m.type+'/'+m.week+'/'+choice),()=>resolveInner(id,choice))}
function resolveInner(id,choice){
  const m=S.inbox.find(x=>x.id===id);if(!m||m.done)return;
  const t=m.data.tid?S.traders.find(x=>x.id===m.data.tid):null;let res='';
  switch(m.type){
    case 'poach':if(!t){res='They had already left.';break}
      if(choice==='match'){t.salary=m.data.offer;t.morale=clamp(t.morale+10,0,100);res=`${t.name} stays on ${money(t.salary)} a year.`;if(wageBill()>S.wageCap){S.board.conf=clamp(S.board.conf-5,0,100);res+=' The wage bill is now over the cap and the board has noticed.'}}
      else{S.traders=S.traders.filter(x=>x!==t);S.budget=r2(S.budget+.5);res=`${t.name} has left. ${money(.5)} compensation added to the hiring budget.`}break;
    case 'press':if(choice==='none'){res='No comment given.';break}S.calls.push({view:choice,end:S.week+8,eq:S.mkt.EQ});res=`Quote published. The board will judge it in week ${S.week+8}.`;break;
    case 'lp':if(choice==='yes'){const pool=LP_POOL.filter(x=>!S.lps.some(l=>l.name===x.name&&!l.gone));const nl={...(pool.find(x=>x.type==='Public pension')||pool[0]||{name:'Public pension mandate',type:'Public pension',patience:.8}),share:0,mood:60,id:uid(),gone:false};
        S.lps.push(nl);addCapital(30,nl);S.board.dd=Math.max(.08,S.board.dd-.02);res=`$30m from ${nl.name} added. Drawdown limit is now ${pctU(S.board.dd,0)}.`}else res='Declined.';break;
    case 'redeem':{const l=S.lps.find(x=>x.id===m.data.lp);if(!l||l.gone){res='No longer relevant.';break}
      const il=illiqShare(),f=m.data.frac,due=m.data.due;
      if(choice==='gate'){S.redemptions.push({lp:l.id,frac:f*.25,dueAbs:due,gated:true});S.board.conf=clamp(S.board.conf-6,0,100);S.rep=clamp(S.rep-5,0,100);l.mood=clamp(l.mood-25,0,100);S.lps.forEach(x=>{if(x!==l)x.mood=clamp(x.mood-6,0,100)});
        res=`Gated. A quarter of the request will be paid in ${dueLabel(due)}. ${l.name} is furious, and other investors have heard about it.`}
      else if(choice==='pocket'&&il>=.15){const amt=f*lpStake(l)*il;moveCapital(l,amt);S.pockets.push({lp:l.name,amt,releaseAbs:absWeek()+26});
        S.redemptions.push({lp:l.id,frac:f*(1-il)/Math.max(.01,1-f*il),dueAbs:due});S.board.conf=clamp(S.board.conf-3,0,100);S.rep=clamp(S.rep-2,0,100);l.mood=clamp(l.mood-10,0,100);
        res=`${money(amt)} of illiquid positions moved into a side pocket for ${l.name}, to be wound up over six months. The liquid part is paid in ${dueLabel(due)}.`}
      else{S.redemptions.push({lp:l.id,frac:f,dueAbs:due});l.mood=clamp(l.mood+5,0,100);res=`${choice==='pocket'?'There are not enough illiquid assets to side-pocket, so it will be paid in full':'Paid in full'} at the quarter end in ${dueLabel(due)}.`}
      break}
    case 'compliance':if(!t){res='No longer relevant.';break}
      if(choice==='suspend'){t.suspended=S.week+1;t.morale=clamp(t.morale-10,0,100);res=`${t.name} is suspended for weeks ${S.week} and ${S.week+1}. Assign a cover trader in Squad if you have one.`}
      else if((subRng('compliance')||Math.random)()<.4){const fine=S.aum*.002;S.aum-=fine;S.board.conf=clamp(S.board.conf-8,0,100);res=`The regulator found out. Fine of ${money(fine)} and an unhappy board.`}
      else res='Warning issued. Nothing further came of it.';break;
    case 'grad':if(choice==='sign'){const n={...m.data.t,id:uid()};n.badge=badgeFor(n.name.split(' ')[0],n.name.split(' ')[1]);S.traders.push(n);S.history.unshift({season:S.season,week:S.week,kind:'Signed',name:n.name,from:'Graduate program',to:S.fund,fee:0,salary:n.salary,years:n.contract});res=`${n.name} joins the squad on a ${n.contract}-season deal.`}else res='Passed.';break;
    case 'bid':if(!t){res='They have already left.';break}
      if(choice==='accept'){sellTo(t,m.data.vi,m.data.fee);res=`${t.name} has joined ${S.rivals[m.data.vi].name}. ${money(m.data.fee)} added to the hiring budget.`}
      else{if(m.data.unsolicited){t.morale=clamp(t.morale-8,0,100);res=`Bid rejected. ${t.name} is unsettled by the decision.`}else res='Bid rejected. They stay on the transfer list.'}break;
    case 'renew':if(!t){res='No longer relevant.';break}
      if(choice==='let'){t.leaving=true;res=`${t.name} will leave when the season ends.`}
      else if(t.noTalk===S.season){res=`${t.name} refuses to talk again this season.`}
      else{res='Talks opened. You can also reopen them from the Trading Floor.';m.done=true;m.result=res;openNeg(t.id,'renew')}break;
    case 'shortreport':if(choice==='cut'){const c=.05*S.lev*SPREAD.EQ*ILLIQ.EQ*liqMult()*2;shiftAlloc('CASH',5,['EQ']);addOverlay({kind:'oneoff',amt:-c-.0015,weeks:1});res='Cut 5 points of equities into the drop.'}
      else if(choice==='double'){const win=chance(.5),a=(win?.006:-.009)*S.lev;addOverlay({kind:'oneoff',amt:a,weeks:1,note:win?`${m.data.co} short report debunked: we gained ${pctU(a,2)}`:`${m.data.co} short report proved right: we lost ${pctU(-a,2)}`});res='Doubled down. We will know next week.'}
      else{addOverlay({kind:'oneoff',amt:-.003*S.lev*S.alloc.EQ/50,weeks:1,note:`${m.data.co} drifted lower after the short report`});res='Holding the position.'}break;
    case 'block':if(choice==='buy'){const moved=shiftAlloc('CM',5,['CASH']),inf=chance(.35),a=moved/100*S.lev*(inf?-.05:.03);addOverlay({kind:'oneoff',amt:a,weeks:1,note:inf?'The copper seller knew something: block lost value':'Copper block marked up to screen price'});res=`Bought ${moved} points of copper at a discount.`}else res='Passed.';break;
    case 'riskbudget':if(!t){res='No longer relevant.';break}
      if(choice==='grant'){t.boost=8;t.morale=clamp(t.morale+5,0,100);res=`${t.name} has a bigger risk budget for 8 weeks.`}else{t.morale=clamp(t.morale-8,0,100);res=`${t.name} is disappointed.`}break;
    case 'altdata':if(choice==='buy'&&S.budget>=.2){S.budget=r2(S.budget-.2);S.altData=S.season;res='Data feed live for the rest of the season.'}else res='Passed.';break;
    case 'pbdeal':if(choice==='yes'){S.pbDeal=true;res='All business moved to one prime broker. Financing is cheaper.'}else res='Kept two brokers.';break;
    case 'ddvisit':{const l=S.lps.find(x=>x.id===m.data.lp);if(!l||l.gone){res='No longer relevant.';break}
      if(choice==='prep'&&S.budget>=.05){S.budget=r2(S.budget-.05);l.mood=clamp(l.mood+15,0,100);res=`${l.name} left impressed.`}else{l.mood=clamp(l.mood-5,0,100);res=`${l.name} felt brushed off.`}break}
    case 'journo':if(choice==='open'){S.rep=clamp(S.rep-1,0,100);S.lps.forEach(l=>l.mood=clamp(l.mood+5,0,100));res='The story ran with your side of it. Investors respected the honesty.'}
      else{S.lps.forEach(l=>l.mood=clamp(l.mood-4,0,100));if(chance(.3)){S.rep=clamp(S.rep-3,0,100);res='The story ran without your side. Reputation took a hit.'}else res='The story did not run, but investors heard the rumours.'}break;
    case 'conf':if(choice==='go'){S.rep=clamp(S.rep+2,0,100);res='Good panel. Allocators took notice.'}else res='Declined.';break;
    case 'unhappy':if(!t){res='No longer relevant.';break}
      if(choice==='raise'){t.salary=r2(t.salary*1.15);t.morale=clamp(t.morale+25,0,100);res=`${t.name} accepts. Morale is up.`}
      else{S.traders=S.traders.filter(x=>x!==t);keyPersonLeft(t);res=`${t.name} has been released.`}break;
  }
  m.done=true;m.result=res;m.picked=choice;save();render();
}

/* ---------- squad / hiring ---------- */
function assign(tid,desk){const t=S.traders.find(x=>x.id===tid);if(!t)return;
  if(desk){S.traders.forEach(x=>{if(x!==t&&x.desk===desk)x.desk=null})}
  t.desk=desk||null;save();render()}
function scout(id){const f=findT(id);if(!f||f.t.scouted||S.budget<.05)return;S.budget=r2(S.budget-.05);f.t.scouted='pending';save();render()}
function toggleStar(id){S.shortlist=S.shortlist.includes(id)?S.shortlist.filter(x=>x!==id):[...S.shortlist,id];save();render()}
function toggleList(id){const t=S.traders.find(x=>x.id===id);if(!t)return;t.listed=!t.listed;save();render()}
function sendBid(t,mult,unsolicited){const vi=rint(0,S.rivals.length-1),v=S.rivals[vi],val=marketValue(t),fee=r2(val*mult);
  msg(v.name,`Bid for ${t.name}`,`${v.name} ${unsolicited?'have made an unsolicited offer':'have answered the transfer list with an offer'} of ${money(fee)} for ${t.name} (${t.badge}). Our valuation is about ${money(val)}, and they have ${t.contract} season${t.contract>1?'s':''} left on their contract.${unsolicited?' Turning it down may unsettle them.':''}`,
    [{id:'accept',label:'Accept the bid',hint:`+${money(fee)} hiring budget`},{id:'reject',label:'Reject',hint:unsolicited?'Their morale drops':'They stay listed'}],'bid',{tid:t.id,vi,fee,unsolicited})}
function sellTo(t,vi,fee){const v=S.rivals[vi];S.traders=S.traders.filter(x=>x!==t);S.budget=r2(S.budget+fee);
  const cur=v.traders.find(x=>x.desk===t.spec);if(cur){v.traders=v.traders.filter(x=>x!==cur);Object.assign(cur,{desk:null,scouted:false,noTalk:0});S.agents.push(cur)}
  Object.assign(t,{desk:t.spec,listed:false,leaving:false,form:[]});v.traders.push(t);
  S.history.unshift({season:S.season,week:S.week,kind:'Sold',name:t.name,from:S.fund,to:v.name,fee,salary:t.salary,years:t.contract});keyPersonLeft(t)}
function openNeg(tid,kind,fee=0){const f=findT(tid);if(!f)return;const t=f.t;const used=t.rs===S.season?t.rn:0;if(used>=3||t.noTalk===S.season)return;
  const ask=askFor(t,kind);S.modal={type:'neg',tid,kind,fee,ask,offer:ask,years:prefYears(t),round:used+1,note:''};save();renderModal()}
function negCost(m){return m.kind==='free'?r2(m.offer*.3):m.kind==='rival'?m.fee:0}
function negBlock(m){const f=findT(m.tid);if(!f)return 'This trader is no longer available.';const t=f.t;
  const wb=wageBill()-(m.kind==='renew'?t.salary:0)+m.offer;if(wb>S.wageCap+1e-9)return `That puts the wage bill ${money(wb-S.wageCap)} over the cap. Lower the offer or release someone.`;
  const c=negCost(m);if(c>S.budget+1e-9)return `The hiring budget is ${money(c-S.budget)} short of the ${money(c)} upfront cost.`;return ''}
function makeOffer(){const m=S.modal;if(!m||m.type!=='neg'||negBlock(m))return;const f=findT(m.tid),t=f.t;
  if((subRng('neg/'+t.name+'/'+m.round+'/'+m.offer)||Math.random)()<accChance(m)){completeDeal(m,f);return}
  t.rs=S.season;t.rn=m.round;
  if(m.round>=3){t.noTalk=S.season;let tail='';if(m.kind==='renew'){t.leaving=true;tail=`They will leave when their contract ends this season.`}else if(m.kind==='rival')tail=`The deal with ${f.v.name} has collapsed and no fee was paid.`;
    S.modal=null;msg('Head of Talent',`Talks with ${t.name} broke down`,`${t.name} rejected three offers and will not negotiate again this season. ${tail}`);S.inbox[0].read=true;save();render();return}
  const py=prefYears(t);m.round++;
  m.note=m.offer<m.ask?`Rejected. Their agent wants at least ${money(m.ask)} a year${m.years!==py?` and would prefer ${py} years`:''}.`:m.years!==py?`Rejected. The length is the sticking point: they want ${py} years.`:'Rejected. They want to feel more valued. A little more should do it.';
  m.ask=r2(m.ask*1.02);save();renderModal()}
function completeDeal(m,f){const t=f.t;
  if(m.kind==='renew'){t.salary=r2(m.offer);t.contract=1+m.years;t.morale=clamp(t.morale+6,0,100);t.leaving=false;
    S.history.unshift({season:S.season,week:S.week,kind:'Renewed',name:t.name,from:S.fund,to:S.fund,fee:0,salary:t.salary,years:m.years});
    msg('Head of Talent',`${t.name} renews`,`${t.name} (${t.badge}) has signed a new ${m.years}-season deal at ${money(t.salary)} a year, running to the end of season ${S.season+m.years}.`)}
  else{const fee=negCost(m);let from;
    if(f.where==='agent'){from='Free agent';S.agents=S.agents.filter(x=>x!==t)}
    else{from=f.v.name;f.v.traders=f.v.traders.filter(x=>x!==t);rivalFill(f.v,t.desk)}
    S.budget=r2(S.budget-fee);
    Object.assign(t,{salary:r2(m.offer),contract:m.years,scouted:true,desk:null,morale:72,form:[],listed:false,leaving:false,suspended:0,flag:0});
    S.traders.push(t);S.shortlist=S.shortlist.filter(x=>x!==t.id);
    S.history.unshift({season:S.season,week:S.week,kind:f.where==='agent'?'Signed':'Bought',name:t.name,from,to:S.fund,fee,salary:t.salary,years:m.years});
    msg('Head of Talent',`${t.name} signs`,`${t.name} (${t.badge}) joins from ${from} on ${money(t.salary)} a year for ${m.years} season${m.years>1?'s':''}. ${f.where==='agent'?'Signing fee':'Transfer fee'}: ${money(fee)}.${f.where==='rival'?` ${f.v.name} have promoted a replacement on that desk.`:''} Give them a desk in Squad.`)}
  S.inbox[0].read=true;S.modal={type:'done',title:S.inbox[0].subject,text:S.inbox[0].body};save();render()}
function openBid(tid){const f=findT(tid);if(!f||f.where!=='rival'||!inWindow()||f.t.noTalk===S.season)return;const val=valueEst(f.t);S.modal={type:'bid',tid,fee:val,val,state:'open',note:'',tries:0};save();renderModal()}
function submitBid(){const m=S.modal,f=findT(m.tid);if(!f||m.fee>S.budget+1e-9)return;const t=f.t,true_=marketValue(t);
  const best=f.v.traders.every(x=>rating(x)<=rating(t)),need=r2(true_*(best?1.3:1.1));m.tries++;
  if(m.fee>=need){m.state='accepted';m.note=`${f.v.name} accept ${money(m.fee)}. Now agree personal terms with ${t.name}. The fee is paid only if they sign.`}
  else if(m.fee>=true_*.85&&m.tries<3){m.counter=need;m.state='counter';m.note=`${f.v.name} turn that down but would sell for ${money(need)}${best?'. They see this trader as their best':''}.`}
  else if(m.tries>=3){m.state='rejected';t.noTalk=S.season;m.note=`${f.v.name} have ended talks for this season.`}
  else{m.state='rejected';m.note=`${f.v.name} say ${money(m.fee)} is nowhere near. Bid higher or walk away.`}
  save();renderModal()}
function release(tid){const t=S.traders.find(x=>x.id===tid);if(!t)return;const sev=r2(t.salary*.25);
  S.budget=r2(S.budget-sev);S.traders=S.traders.filter(x=>x!==t);keyPersonLeft(t);S.modal=null;save();render()}

/* ---------- tactics ---------- */
function setAlloc(key,val){
  val=clamp(Math.round(val),0,100);const others=ASSETS.filter(k=>k!==key),rest=100-val,sum=others.reduce((s,k)=>s+S.alloc[k],0);
  S.alloc[key]=val;
  if(sum===0)others.forEach((k,i)=>S.alloc[k]=Math.floor(rest/others.length)+(i<rest%others.length?1:0));
  else{others.forEach(k=>S.alloc[k]=Math.round(S.alloc[k]/sum*rest));const diff=100-ASSETS.reduce((s,k)=>s+S.alloc[k],0);const big=others.reduce((a,c)=>S.alloc[c]>S.alloc[a]?c:a,others[0]);S.alloc[big]+=diff}
}
function estVol(){const st=STYLES[S.style];let v=0;
  DESKS.forEach(i=>DESKS.forEach(j=>{const wi=S.lev*S.alloc[i]/100*st.beta,wj=S.lev*S.alloc[j]/100*st.beta,c=i===j?1:BETA[i]*BETA[j];v+=wi*wj*LRVOL[i]*LRVOL[j]*c}));
  return Math.sqrt(v)}

/* ---------- charts ---------- */
function niceStep(range,n){const raw=range/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;return (m<1.5?1:m<3?2:m<7?5:10)*p}
function navChart(){
  const W=680,H=250,L=44,R=12,T=12,B=26,iw=W-L-R,ih=H-T-B;
  const all=[...S.idx,...S.bidx];let lo=Math.min(...all,98),hi=Math.max(...all,102);const step=niceStep(hi-lo,4);lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const x=i=>L+i/52*iw,y=v=>T+(hi-v)/(hi-lo)*ih;
  let g='';
  const lag=8,dated=Math.max(0,S.rhist.length-lag);
  for(let i=0;i<dated;i++)g+=`<rect x="${x(i).toFixed(1)}" y="${T}" width="${(iw/52+.5).toFixed(1)}" height="${ih}" fill="var(--reg-${S.rhist[i]})"/>`;
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line)" stroke-width="${Math.abs(v-100)<1e-9?1.2:.6}" ${Math.abs(v-100)<1e-9?'':'stroke-dasharray="2 3"'}/><text x="${L-6}" y="${(y(v)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--muted)" font-family="IBM Plex Mono,monospace">${v.toFixed(step<1?1:0)}</text>`;
  [1,13,26,39,52].forEach(w=>g+=`<text x="${x(w).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="IBM Plex Mono,monospace">W${w}</text>`);
  const line=(arr,c,dash,wd)=>`<polyline fill="none" stroke="${c}" stroke-width="${wd}" stroke-linejoin="round" ${dash?'stroke-dasharray="5 4"':''} points="${arr.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')}"/>`;
  if(S.idx.length>1){
    const area=`<polygon fill="var(--fund)" opacity=".08" points="${x(0)},${y(lo)} ${S.idx.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')} ${x(S.idx.length-1).toFixed(1)},${y(lo)}"/>`;
    g+=area+line(S.bidx,'var(--bench)',true,1.6)+line(S.idx,'var(--fund)',false,2.4);
    const li=S.idx.length-1;g+=`<circle cx="${x(li).toFixed(1)}" cy="${y(S.idx[li]).toFixed(1)}" r="4" fill="var(--fund)" stroke="var(--panel)" stroke-width="2"/>`;
  }else g+=`<text x="${L+iw/2}" y="${T+ih/2}" text-anchor="middle" font-size="13" fill="var(--muted)">Press Continue to trade your first week</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fund value versus benchmark this season">${g}</svg>`;
}
function spark(arr,key,lo,hi){if(arr.length<2)return '<svg viewBox="0 0 100 34"></svg>';const a=arr.slice(-26).map(s=>s[key]);lo=Math.min(lo,...a);hi=Math.max(hi,...a);
  const pts=a.map((v,i)=>(i/(a.length-1)*100).toFixed(1)+','+(32-(v-lo)/(hi-lo||1)*30).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 100 34" preserveAspectRatio="none"><polyline fill="none" stroke="var(--fund)" stroke-width="1.6" vector-effect="non-scaling-stroke" points="${pts}"/></svg>`}

/* Asset price paths for this season, indexed to 100 at the start of week 1 */
function seasonPaths(){const P={};DESKS.forEach(a=>{let v=100;P[a]=[100,...S.ahist.map(h=>v*=1+h[a])]});return P}
function multiChart(P){
  const W=480,H=250,L=40,R=10,T=12,B=26,iw=W-L-R,ih=H-T-B,all=DESKS.flatMap(k=>P[k]),xm=Math.max(13,P.EQ.length-1);
  let lo=Math.min(...all,98),hi=Math.max(...all,102);const step=niceStep(hi-lo,4);lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const x=i=>L+i/xm*iw,y=v=>T+(hi-v)/(hi-lo)*ih;let g='';
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line)" stroke-width="${Math.abs(v-100)<1e-9?1.2:.6}" ${Math.abs(v-100)<1e-9?'':'stroke-dasharray="2 3"'}/><text x="${L-6}" y="${(y(v)+4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--muted)" font-family="IBM Plex Mono,monospace">${v.toFixed(step<1?1:0)}</text>`;
  [...new Set([0,.25,.5,.75,1].map(f=>Math.max(1,Math.round(f*xm))))].forEach(w=>g+=`<text x="${x(w).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="12" fill="var(--muted)" font-family="IBM Plex Mono,monospace">W${w}</text>`);
  if(P.EQ.length>1)DESKS.forEach(k=>{const a=P[k],li=a.length-1;g+=`<polyline fill="none" stroke="${ACOL[k]}" stroke-width="2.2" stroke-linejoin="round" points="${a.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')}"/><circle cx="${x(li).toFixed(1)}" cy="${y(a[li]).toFixed(1)}" r="3.5" fill="${ACOL[k]}" stroke="var(--panel)" stroke-width="1.5"/>`});
  else g+=`<text x="${L+iw/2}" y="${T+ih/2}" text-anchor="middle" font-size="13" fill="var(--muted)">Prices appear after your first week</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Asset class prices this season">${g}</svg>`}
/* Small multiple: season price path on top, weekly moves as bars underneath */
function priceCard(a,P){
  const arr=P[a],rets=S.ahist.map(h=>h[a]),W=240,H1=64,H2=28,G=6,H=H1+G+H2,xm=Math.max(13,arr.length-1);
  let g='';
  if(arr.length>1){
    const lo=Math.min(...arr),hi=Math.max(...arr),rg=(hi-lo)||1,x=i=>i/xm*W,y=v=>2+(hi-v)/rg*(H1-4);
    if(lo<100&&hi>100)g+=`<line x1="0" x2="${W}" y1="${y(100).toFixed(1)}" y2="${y(100).toFixed(1)}" stroke="var(--line)" stroke-dasharray="2 3"/>`;
    const pts=arr.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');
    g+=`<polygon fill="${ACOL[a]}" opacity=".12" points="0,${H1} ${pts} ${x(arr.length-1).toFixed(1)},${H1}"/><polyline fill="none" stroke="${ACOL[a]}" stroke-width="1.8" stroke-linejoin="round" points="${pts}"/>`;
    const mx=Math.max(...rets.map(Math.abs),1e-4),bw=W/xm,mid=H1+G+H2/2;
    g+=`<line x1="0" x2="${W}" y1="${mid}" y2="${mid}" stroke="var(--line)"/>`;
    rets.forEach((r,i)=>{const h=Math.max(.8,Math.abs(r)/mx*(H2/2));g+=`<rect x="${(i*bw+bw*.15).toFixed(1)}" width="${(bw*.7).toFixed(1)}" y="${(r>=0?mid-h:mid).toFixed(1)}" height="${h.toFixed(1)}" fill="${r>=0?'var(--up)':'var(--down)'}" opacity=".8"/>`});
  }else g+=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="11" fill="var(--muted)">No trading yet</text>`;
  const ss=arr[arr.length-1]/100-1,lw=rets.length?rets[rets.length-1]:null,w4=rets.length?cum(rets.slice(-4)):null;
  return `<div class="pcard"><div class="ph"><label><i class="sw" style="background:${ACOL[a]}"></i>${AN[a]}</label><b class="${cls(ss)}">${pct(ss)}</b></div>
    <div class="pm"><span>Week ${lw==null?'—':`<b class="num ${cls(lw)}">${pct(lw,2)}</b>`}</span><span>4 wks ${w4==null?'—':`<b class="num ${cls(w4)}">${pct(w4)}</b>`}</span><span>Weight <b class="num">${S.alloc[a]}%</b></span></div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${AN[a]} price this season and weekly moves">${g}</svg></div>`}
/* Rolling 13-week correlation of equity and bond returns (it jumps in a crisis) */
function corrSeries(){const out=[];const H=S.ahist;for(let i=0;i<H.length;i++){const w=H.slice(Math.max(0,i-12),i+1);if(w.length<6)continue;
  const a=w.map(h=>h.EQ),b=w.map(h=>h.RT),ma=a.reduce((s,v)=>s+v,0)/a.length,mb=b.reduce((s,v)=>s+v,0)/b.length;
  let cv=0,va=0,vb=0;a.forEach((v,j)=>{cv+=(v-ma)*(b[j]-mb);va+=(v-ma)**2;vb+=(b[j]-mb)**2});out.push({c:va&&vb?cv/Math.sqrt(va*vb):0})}return out}
function miniLine(arr,color){if(arr.length<2)return '<svg viewBox="0 0 100 22"></svg>';const lo=Math.min(...arr),hi=Math.max(...arr),rg=(hi-lo)||1;
  return `<svg viewBox="0 0 100 22" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke" points="${arr.map((v,i)=>(i/(arr.length-1)*100).toFixed(1)+','+(20-(v-lo)/rg*18).toFixed(1)).join(' ')}"/></svg>`}

/* ---------- weekly market review ----------
   Shown after every Continue / +4 wks (via advance, so headless sims that call simWeek are unaffected).
   Puts price moves and the indicators front and centre, with the allocation sliders right there. */
function reviewHtml(m){
  const n=Math.max(1,m.to-m.from+1),P=seasonPaths(),H=S.ahist.slice(-n);
  const fr=cum(S.rets.slice(-n)),br=cum(S.benchRets.slice(-n)),ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1;
  const prev=S.shist[S.shist.length-1-n]||S.shist[0]||S.sig,sig=S.sig;
  const ind=(l,v,d,f,u)=>`<div><label>${l}</label><b>${f(v)}</b><small>${d>=0?'▲':'▼'} ${f(Math.abs(d)).replace(/^\+/,'')}${u||''} since ${n>1?n+' wks':'last wk'}</small></div>`;
  const per=n>1?`${n} wks`:'Week';
  const rows=DESKS.map(a=>{const pr=cum(H.map(h=>h[a])),ss=P[a][P[a].length-1]/100-1;return `<span class="n"><i class="sw" style="background:${ACOL[a]}"></i>${AN[a]}</span><span class="num r ${cls(pr)}">${pct(pr,n>1?1:2)}</span><span class="num r ${cls(ss)}">${pct(ss)}</span>${miniLine(P[a],ACOL[a])}`}).join('');
  const news=S.last&&S.last.news&&S.last.news.length?`<p class="newsline">${S.last.news.map(x=>`<span>${esc(x)}</span>`).join('')}</p>`:'';
  const pend=pendingChoices();
  return `<h3>${n>1?`Weeks ${m.from}–${m.to}`:`Week ${m.to}`} review</h3><p class="muted" style="margin:0">${weekDate(S.season,m.to)}${S.crisis?` · <span class="tag hot crisis-tag">${CRISES[S.crisis.k].name}</span>`:''}</p>
  <div class="rv-head"><div><div class="rv-big ${cls(fr)}">${pct(fr,2)}</div><div class="muted" style="font-size:12px">${esc(S.fund)} · 60/40 ${pct(br,2)}</div></div>
    <div style="text-align:right;font-size:12.5px"><div>Season <b class="num ${cls(ytd)}">${pct(ytd)}</b></div><div>vs 60/40 <b class="num ${cls(ytd-bytd)}">${pct(ytd-bytd)}</b></div></div></div>${news}
  <div class="rv-sec">Prices</div>
  <div class="rv-px"><span class="h">Market</span><span class="h r">${per}</span><span class="h r">Season</span><span class="h">Trend</span>${rows}
    <span class="n"><i class="sw" style="background:${ACOL.CASH}"></i>Cash</span><span class="num r">${pct(CASH/52*n,2)}</span><span class="num r muted">${pctU(CASH,0)}/yr</span><span></span></div>
  <div class="rv-sec">Indicators</div>
  <div class="rv-ind">${ind('PMI',sig.pmi,sig.pmi-prev.pmi,v=>v.toFixed(1))}${ind('Curve 10y–2y',sig.curve,sig.curve-prev.curve,v=>v.toFixed(0)+'bp')}${ind('Credit spread',sig.spread,sig.spread-prev.spread,v=>v.toFixed(0)+'bp')}${ind('Fear gauge',sig.fear,sig.fear-prev.fear,v=>v.toFixed(1))}</div>
  <div class="rv-sec">Asset allocation <span style="text-transform:none;letter-spacing:0;font-weight:400">· changes apply from week ${S.week}</span></div>
  <div class="sliders">${ASSETS.map(k=>`<div class="sl"><label for="rv-al-${k}">${AN[k]}</label><input type="range" id="rv-al-${k}" min="0" max="100" step="1" value="${S.alloc[k]}" data-act="alloc" data-k="${k}"><output id="rv-out-${k}">${S.alloc[k]}%</output></div>`).join('')}</div>
  <div class="stack" id="rv-stack">${ASSETS.map(k=>`<i style="width:${S.alloc[k]}%;background:${ACOL[k]}"></i>`).join('')}</div>
  <p class="muted" style="font-size:12px;margin:6px 0 0">Leverage ${S.lev.toFixed(1)}x · ${STYLES[S.style].name}. Leverage and style are on the Asset Allocation screen.</p>
  <div class="acts"><button class="btn" data-act="rvmarkets">Markets</button><button class="btn" data-act="rvdone">${pend?'Go to inbox':'Done'}</button>${pend?'':`<button class="btn btn-go" data-act="rvgo">Trade week ${S.week} <span aria-hidden="true">▶</span></button>`}</div>`}
function syncReview(){
  ASSETS.forEach(k=>{const i=document.getElementById('rv-al-'+k),o=document.getElementById('rv-out-'+k);if(i){i.value=S.alloc[k];o.textContent=S.alloc[k]+'%'}});
  const st=document.getElementById('rv-stack');if(st)[...st.children].forEach((c,i)=>c.style.width=S.alloc[ASSETS[i]]+'%')}

/* ---------- phone tab bar ---------- */
let moreOpen=false;
const TAB_ICONS={
  desk:'<svg viewBox="0 0 24 24"><path d="M3 17l5-5 4 3 6-7 3 3"/><path d="M3 21h18"/></svg>',
  inbox:'<svg viewBox="0 0 24 24"><path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/></svg>',
  squad:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15 15.2c.6-.2 1.3-.2 2-.2 2.8 0 4 2 4 5"/></svg>',
  tactics:'<svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>'};
const MORE_VIEWS=['markets','investors','league','hire'];
const TAB_SHORT={tactics:'Allocation',hire:'Hiring'};   // bottom tab bar has ~75px per label
function tabBar(unread){
  const label=k=>NAV.find(n=>n[0]===k)[1],short=k=>TAB_SHORT[k]||label(k);
  const onMore=MORE_VIEWS.includes(S.view);
  const tab=k=>`<button data-act="view" data-v="${k}" ${S.view===k&&!moreOpen?'aria-current="page"':''}>${TAB_ICONS[k]}<span>${short(k)}</span>${k==='inbox'&&unread?`<span class="pill">${unread}</span>`:''}</button>`;
  return `<nav class="tabbar" aria-label="Screens">${tab('desk')}${tab('inbox')}${tab('squad')}${tab('tactics')}<button data-act="more" aria-expanded="${moreOpen}" ${onMore||moreOpen?'aria-current="page"':''}>${TAB_ICONS.more}<span>${onMore&&!moreOpen?short(S.view):'More'}</span></button></nav>
  <div class="more-sheet" data-act="closemore" ${moreOpen?'':'hidden'}><div class="more-panel" role="menu">${MORE_VIEWS.map(k=>`<button role="menuitem" data-act="view" data-v="${k}" ${S.view===k?'aria-current="page"':''}>${label(k)}<span aria-hidden="true">›</span></button>`).join('')}<button class="quiet" data-act="newgame">Start a new career</button><small>Fictional markets. Not investment advice.</small></div></div>`;
}
function fillLabels(){
  document.querySelectorAll('.tbl-wrap.cards table').forEach(tb=>{
    const hs=[...tb.querySelectorAll('thead th')].map(th=>th.textContent.trim());
    tb.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(!td.hasAttribute('data-label'))td.setAttribute('data-label',hs[i]||'')}));
  });
}

/* ---------- views ---------- */
const NAV=[['desk','Desk'],['inbox','Inbox'],['squad','Floor'],['tactics','Asset Allocation'],['markets','Markets'],['investors','Investors'],['league','League'],['hire','Recruitment']];
function attCls(v){return v<=6?'at-lo':v<=10?'at-mid':v<=14?'at-good':'at-top'}  // 'at-' prefix: a bare .top clashes with the sticky header bar
function confColor(c){return c>=60?'var(--up)':c>=35?'var(--warn)':'var(--down)'}
function moraleColor(m){return m>=60?'var(--up)':m>=35?'var(--warn)':'var(--down)'}
function initials(n){return n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()}

function render(){
  const unread=S.inbox.filter(m=>!m.read||(m.choices&&!m.done)).length;
  const ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1,dd=S.idx[S.idx.length-1]/S.peak-1;
  const pend=pendingChoices();
  document.getElementById('app').innerHTML=`
  <aside class="side">
    <div class="crest"><div class="crest-mark">${esc(initials(S.fund))}</div><div><div class="crest-name">${esc(S.fund)}</div><div class="crest-sub">${isChallenge()?esc(chLabel(S.challenge)):`Season ${S.season}`}</div></div></div>
    <nav class="nav" aria-label="Screens">${NAV.map(([k,l])=>`<button data-act="view" data-v="${k}" ${S.view===k?'aria-current="page"':''}>${l}${k==='inbox'&&unread?`<span class="pill">${unread}</span>`:''}</button>`).join('')}</nav>
    <div class="side-foot"><span>Fictional markets. Not investment advice.</span><button data-act="newgame">Start a new career</button></div>
  </aside>
  <div class="main">
    <header class="top">
      <div class="when"><b>Week ${Math.min(S.week,52)} of 52</b><span>${weekDate(S.season,Math.min(S.week,52))}${S.crisis?` · <span class="tag hot crisis-tag">${CRISES[S.crisis.k].name}</span>`:''}</span></div>
      <div class="kpis">
        <div class="kpi"><label>AUM</label><strong>${money(S.aum)}</strong></div>
        <div class="kpi"><label>Season</label><strong class="${cls(ytd)}">${pct(ytd)}</strong></div>
        <div class="kpi"><label>vs 60/40</label><strong class="${cls(ytd-bytd)}">${pct(ytd-bytd)}</strong></div>
        <div class="kpi"><label>Drawdown</label><strong class="${dd<-S.board.dd*.6?'down':''}">${pctU(dd)}</strong></div>
        <div class="kpi"><label>Board</label><span class="conf"><span class="conf-bar"><i style="width:${S.board.conf}%;background:${confColor(S.board.conf)}"></i></span><strong>${Math.round(S.board.conf)}</strong></span></div>
      </div>
      <div class="go">
        <button class="btn" data-act="adv4" ${pend||S.modal?'disabled':''} title="Trade four weeks, stopping if a decision lands in your inbox">+4 wks</button>
        <button class="btn btn-go" data-act="adv" ${S.modal?'disabled':''}>${pend?'Respond':'Continue'} <span aria-hidden="true">▶</span></button>
      </div>
    </header>
    <main class="content">${VIEWS[S.view]()}</main>
  </div>
  ${tabBar(unread)}`;
  renderModal();
  fillLabels();
}

const VIEWS={
desk(){
  const L=S.last,b=S.board,ytd=S.idx[S.idx.length-1]/100-1,bytd=S.bidx[S.bidx.length-1]/100-1,dd=S.idx[S.idx.length-1]/S.peak-1;
  const pace=b.target*(S.week-1)/52,rank=league().findIndex(x=>x.me)+1;
  const upcoming=[0,1,2].map(k=>S.week+k).filter(w=>w<=52).map(w=>({w,e:eventsFor(w)}));
  const recap=L?`<section class="card s12"><h2>Week ${L.week} result <small>${weekDate(S.season,L.week)}</small></h2>
    <div class="recap"><div><div class="recap-big ${cls(L.ret)}">${pct(L.ret,2)}</div><div class="recap-sub">${L.pnl>=0?'Profit':'Loss'} ${money(Math.abs(L.pnl))} · benchmark ${pct(L.bench,2)}</div></div>
    <div><div class="chips">${DESKS.map(a=>{const d=L.desks[a],t=S.traders.find(x=>x.id===d.t);return `<div class="chip"><label>${AN[a]} ${t?`· ${t.badge}`:'· no head'}</label><strong class="${cls(d.r)}">${pct(d.r,2)}</strong><span class="muted" style="font-size:11px">skill ${(d.alpha*1e4).toFixed(0)}bp</span></div>`}).join('')}</div>
    ${L.news.length?`<p class="newsline">${L.news.map(n=>`<span>${esc(n)}</span>`).join('')}</p>`:''}</div></div></section>`
    :`<section class="card s12"><h2>Pre-season</h2><p style="margin:0;max-width:70ch">Your book is set to <b>${STYLES[S.style].name}</b> at <b>${S.lev.toFixed(1)}x</b> leverage. Check Asset Allocation and the Trading Floor, then press <b>Continue</b> to trade week 1. Decisions that need you will appear in the Inbox and pause the clock.</p></section>`;
  return `<div><h1 class="h1">The Desk</h1><p class="lede">Season ${S.season}. You are ${ordinal(rank)} of ${S.rivals.length+1} funds in the league.</p></div>
  <div class="grid">${recap}
    <section class="card s8"><h2>Fund vs benchmark <small>indexed to 100</small></h2><div class="chart-wrap">${navChart()}</div>
      <div class="legend"><span><i style="background:var(--fund)"></i>${esc(S.fund)}</span><span><i style="background:var(--bench)"></i>60/40 benchmark</span>${S.rhist.length>8?`<span>Shading: economic regime, dated with an 8-week lag</span>`:''}</div></section>
    <section class="card s4"><h2>Board</h2>
      <div class="row"><span class="k">Confidence</span><strong class="num">${Math.round(b.conf)} / 100</strong></div>
      <div class="gauge"><i style="width:${b.conf}%;background:${confColor(b.conf)}"></i></div>
      <div class="rows">
        <div class="row"><span class="k">Target</span><span class="num">60/40 ${pct(b.target)}</span></div>
        <div class="row"><span class="k">On pace needs</span><span class="num">${pct(pace)}</span></div>
        <div class="row"><span class="k">You are at</span><span class="num ${cls(ytd-bytd-pace)}">${pct(ytd-bytd)}</span></div>
        <div class="row"><span class="k">Drawdown limit</span><span class="num">${pctU(b.dd,0)}</span></div>
        <div class="row"><span class="k">Current drawdown</span><span class="num ${dd<-b.dd*.6?'down':''}">${pctU(dd)}</span></div>
        <div class="row"><span class="k">Hiring budget</span><span class="num">${money(S.budget)}</span></div>
        <div class="row"><span class="k">Reputation</span><span class="num">${S.rep} / 100</span></div>
        <div class="row"><span class="k">Transfers</span><span class="${inWindow()?'up':'muted'}" style="font-size:12.5px;text-align:right">${windowText()}</span></div>
      </div></section>
    <section class="card s6"><h2>Economic calendar</h2><div class="rows">${upcoming.map(u=>`<div class="row"><span><b>Week ${u.w}</b> <span class="muted">${weekDate(S.season,u.w)}</span></span><span class="chips" style="justify-content:flex-end">${u.e.length?u.e.map(e=>`<span class="tag ${e.k==='cb'||e.k==='opec'?'hot':''}">${e.name}</span>`).join(''):'<span class="muted">Quiet week</span>'}</span></div>`).join('')||'<div class="empty">Season over</div>'}</div></section>
    <section class="card s6"><h2>Inbox <small><button class="btn btn-sm" data-act="view" data-v="inbox">Open</button></small></h2><div class="rows">${S.inbox.slice(0,4).map(m=>`<div class="row"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${m.choices&&!m.done?'<span class="tag hot">Decision</span> ':''}${esc(m.subject)}</span><span class="muted" style="font-size:12px;white-space:nowrap">${esc(m.from)}</span></div>`).join('')}</div></section>
  </div>`},
inbox(){
  if(!S.sel||!S.inbox.find(m=>m.id===S.sel))S.sel=S.inbox[0]?.id;
  const m=S.inbox.find(x=>x.id===S.sel);if(m)m.read=true;
  return `<div><h1 class="h1">Inbox</h1><p class="lede">Messages marked Decision pause the clock until you answer.</p></div>
  <div class="inbox ${S.inboxDetail&&m?'detail':''}"><div class="card" style="padding:0"><div class="mlist">${S.inbox.map(x=>`<button class="mitem ${x.read?'':'unread'}" data-act="open" data-id="${x.id}" ${x.id===S.sel?'aria-current="true"':''}><span class="from"><span>${esc(x.from)}</span><span>S${x.season} W${x.week}</span></span><span class="subj">${esc(x.subject)}</span>${x.choices&&!x.done?'<span class="act">Decision needed</span>':''}</button>`).join('')||'<div class="empty">No messages</div>'}</div></div>
  <div class="card mbody">${m?`<button class="btn btn-sm back-btn" data-act="inboxback">‹ All messages</button><div class="muted" style="font-size:12px">From ${esc(m.from)} · Season ${m.season}, week ${m.week}</div><h3>${esc(m.subject)}</h3>${m.body.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}
    ${m.choices?(m.done?`<div class="result">${esc(m.result)}</div>`:`<div class="choices">${m.choices.map(c=>`<button class="choice" data-act="choose" data-id="${m.id}" data-c="${c.id}"><b>${esc(c.label)}</b><span>${esc(c.hint)}</span></button>`).join('')}</div>`):''}`:'<div class="empty">Select a message</div>'}</div></div>`},
squad(){
  const wb=wageBill();
  return `<div><h1 class="h1">Trading Floor</h1><p class="lede">One head trader per desk. Attributes run 1 to 20. Off-specialism traders lose 2 points on the key skill. Benched traders lose morale every week.</p></div>
  <div class="grid">
    ${DESKS.map(d=>{const t=head(d),cand=S.traders.filter(x=>x.desk===d)[0],lw=S.last&&S.last.desks[d];return `<section class="card s3 desk-card"><h2>${AN[d]}</h2>${t?`<div class="dc-who"><span class="badge">${t.badge}</span><span class="dc-name">${esc(t.name)}</span></div><div class="dc-stats"><span><label>Rating</label><b class="num">${deskScore(t,d).toFixed(1)}</b></span><span><label>Weight</label><b class="num">${S.alloc[d]}%</b></span>${lw?`<span><label>Last wk</label><b class="num ${cls(lw.r)}">${pct(lw.r,1)}</b></span>`:''}</div>`:`<div class="muted" style="font-size:13px">${cand&&!isActive(cand)?`${esc(cand.name)} is suspended.`:'No head trader. Trades passively with a small execution drag.'}</div>`}</section>`}).join('')}
    <section class="card s12"><h2>Traders <small>Wages ${money(wb)} of ${money(S.wageCap)} cap · hiring budget ${money(S.budget)}</small></h2>
    <div class="tbl-wrap cards"><table><thead><tr><th>Badge</th><th>Name</th><th class="r">Age</th><th>Spec</th><th>Desk</th>${ATT.map(([,s,t])=>`<th class="c" title="${t}">${s}</th>`).join('')}<th class="r">Rating</th><th>Form</th><th>Morale</th><th class="r">Salary</th><th>Contract</th><th></th></tr></thead>
    <tbody>${S.traders.map(t=>`<tr><td class="c-badge"><span class="badge ${t.desk?'':'off'}">${t.badge}</span></td><td class="c-name">${esc(t.name)}${!isActive(t)?' <span class="tag">Suspended</span>':''}${t.age<25&&t.pot>=14?' <span class="tag hot">Prospect</span>':''}</td><td class="r num">${t.age}</td><td>${t.spec}</td>
      <td><select class="desk" data-act="assign" data-id="${t.id}" aria-label="Desk for ${esc(t.name)}"><option value="">Bench</option>${DESKS.map(d=>`<option value="${d}" ${t.desk===d?'selected':''}>${AN[d]}</option>`).join('')}</select></td>
      ${ATT.map(([k])=>`<td class="att ${attCls(t.a[k])}">${t.a[k]}</td>`).join('')}
      <td class="r num">${rating(t).toFixed(1)}</td><td><span class="form">${[...Array(5)].map((_,i)=>`<i class="${t.form[i]||''}"></i>`).join('')}</span></td>
      <td><span class="mbar"><i style="width:${t.morale}%;background:${moraleColor(t.morale)}"></i></span> <span class="num muted">${Math.round(t.morale)}</span></td>
      <td class="r num">${money(t.salary)}</td>
      <td class="c-contract"><span class="num">to S${S.season+t.contract-1}</span>${t.leaving?' <span class="tag">Leaving</span>':t.contract===1?' <span class="tag hot">Final year</span>':''}${t.listed?' <span class="tag hot">Listed</span>':''}</td>
      <td class="c-acts"><span class="acts-inline">${t.contract===1&&!t.leaving&&t.noTalk!==S.season&&!(t.rs===S.season&&t.rn>=3)?`<button class="btn btn-sm" data-act="renew" data-id="${t.id}">Renew</button>`:''}<button class="btn btn-sm" data-act="list" data-id="${t.id}" title="${t.listed?'Take off the transfer list':'Invite bids from rival funds during a transfer window'}">${t.listed?'Unlist':'List'}</button><button class="btn btn-sm btn-danger" data-act="askrelease" data-id="${t.id}">Release</button></span></td></tr>`).join('')}</tbody></table></div></section>
  </div>`},
tactics(){
  return `<div><h1 class="h1">Asset Allocation</h1><p class="lede">How the book is built. Allocation sets where the risk sits, leverage scales all of it, and style tilts how each sleeve trades. Changes apply from the next week.</p></div>
  <div class="grid">
    <section class="card s7"><h2>Allocation <small>always sums to 100%</small></h2><div class="sliders">${ASSETS.map(k=>`<div class="sl"><label for="al-${k}">${AN[k]}</label><input type="range" id="al-${k}" min="0" max="100" step="1" value="${S.alloc[k]}" data-act="alloc" data-k="${k}"><output id="out-${k}">${S.alloc[k]}%</output></div>`).join('')}</div>
      <div class="stack" id="stack">${ASSETS.map(k=>`<i style="width:${S.alloc[k]}%;background:${ACOL[k]}" title="${AN[k]}"></i>`).join('')}</div>
      <div class="legend">${ASSETS.map(k=>`<span><i style="background:${ACOL[k]}"></i>${AN[k]}</span>`).join('')}</div></section>
    <section class="card s5"><h2>Risk</h2>
      <div class="sl" style="grid-template-columns:80px minmax(0,1fr) 46px"><label for="lev">Leverage</label><input type="range" id="lev" min="1" max="3" step=".1" value="${S.lev}" data-act="lev"><output id="out-lev">${S.lev.toFixed(1)}x</output></div>
      <div class="rows" style="margin-top:10px">
        <div class="row"><span class="k">Gross exposure</span><span class="num" id="r-gross"></span></div>
        <div class="row"><span class="k">Expected volatility</span><span class="num" id="r-vol"></span></div>
        <div class="row"><span class="k">1-in-20 weekly loss (VaR 95)</span><span class="num" id="r-var"></span></div>
        <div class="row"><span class="k">Borrowing cost</span><span class="num" id="r-bor"></span></div>
        <div class="row"><span class="k" title="The prime broker lowers this when markets get volatile">Prime broker max leverage</span><span class="num" id="r-max"></span></div>
        <div class="row"><span class="k">Margin used</span><span class="num" id="r-margin"></span></div>
        <div class="row"><span class="k" title="Bid-ask spread and market impact to sell the whole book now. Commodities and FX cost more, and everything costs more in a crisis">Cost to exit the whole book</span><span class="num" id="r-exit"></span></div>
        <div class="row"><span class="k">Drawdown limit</span><span class="num">${pctU(S.board.dd,0)}</span></div>
      </div><p class="down" id="r-warn" style="font-size:12.5px;margin:8px 0 0"></p>${S.board.breached?'<p class="down" style="font-size:12.5px">The risk committee cut leverage after a limit breach. You can raise it again, but the board is watching.</p>':''}</section>
    ${(sitInit(),S.overlays.length||S.pbDeal||S.altData===S.season)?`<section class="card s12"><h2>Live positions</h2><ul class="live">${S.overlays.map(o=>`<li>${esc(o.label||'Pending trade')}${o.kind==='oneoff'?' (settles next week)':`: ${o.weeks} week${o.weeks>1?'s':''} left`}</li>`).join('')}${S.pbDeal?'<li>Exclusive prime broker deal: financing 1% cheaper, no backup broker</li>':''}${S.altData===S.season?'<li>Alternative data feed: equity and commodity alpha boosted this season</li>':''}</ul></section>`:''}
    <section class="card s12"><h2>Style</h2><div class="styles">${Object.entries(STYLES).map(([k,s])=>`<button class="style" data-act="style" data-k="${k}" aria-pressed="${S.style===k}"><b>${s.name}</b><span>${s.blurb}</span></button>`).join('')}</div></section>
  </div>`},
markets(){
  const H=S.ahist,last=H[H.length-1]||{},n4=H.slice(-4),sig=S.sig;
  const c4=a=>cum(n4.map(h=>h[a])),cs=a=>S.mkt[a]/100-1;
  const read={pmi:sig.pmi>=52?'Expanding':sig.pmi>=50?'Barely growing':sig.pmi>=46?'Contracting':'Contracting fast',curve:sig.curve<0?'Inverted: often precedes recession':sig.curve>120?'Steep: typical of recovery':'Normal slope',spread:sig.spread>600?'Stressed: lenders fear defaults':sig.spread>400?'Widening':'Calm',fear:sig.fear>30?'Panic':sig.fear>20?'Nervous':'Complacent'};
  const cr=crisisDef(),g=garch(),lm=liqMult(),P=seasonPaths(),corr=corrSeries();
  return `<div><h1 class="h1">Markets</h1><p class="lede">You never see the regime directly. These four indicators lag reality and carry noise, which is the whole game. Returns have fat tails, and calm and stormy spells tend to persist.</p></div>
  <div class="grid">
    ${cr?`<section class="card s12 crisis"><h2>${cr.name} <small>week ${S.crisis.i+1} of about ${cr.len}</small></h2><p style="margin:0;max-width:75ch">${esc(cr.blurb)}</p><p class="muted" style="margin:8px 0 0;font-size:12.5px">Correlations have jumped, so assets that usually offset each other are moving together. Trading costs are about ${lm.toFixed(1)}x normal and the prime broker will finance at most ${maxLeverage().toFixed(1)}x.</p></section>`:''}
    <section class="card s12"><h2>Asset prices this season <small>indexed to 100 at week 1</small></h2><div class="chart-wrap mc">${multiChart(P)}</div>
      <div class="legend">${DESKS.map(a=>`<span><i style="background:${ACOL[a]}"></i>${AN[a]} <b class="num ${cls(P[a][P[a].length-1]/100-1)}">${pct(P[a][P[a].length-1]/100-1)}</b></span>`).join('')}</div></section>
    <section class="card s12"><h2>Price charts <small>season path, with each week's move underneath</small></h2><div class="pgrid">${DESKS.map(a=>priceCard(a,P)).join('')}</div></section>
    <section class="card s12"><h2>Cycle indicators <small>last 26 weeks</small></h2><div class="sig">
      <div class="sigc"><label>Manufacturing PMI</label><div class="v num">${sig.pmi.toFixed(1)}</div><div class="t">${read.pmi} · 50 is the line</div>${spark(S.shist,'pmi',45,56)}</div>
      <div class="sigc"><label>Yield curve 10y–2y</label><div class="v num">${sig.curve>=0?'+':''}${sig.curve.toFixed(0)}bp</div><div class="t">${read.curve}</div>${spark(S.shist,'curve',-40,160)}</div>
      <div class="sigc"><label>High-yield credit spread</label><div class="v num">${sig.spread.toFixed(0)}bp</div><div class="t">${read.spread}</div>${spark(S.shist,'spread',280,700)}</div>
      <div class="sigc"><label>Fear gauge</label><div class="v num">${sig.fear.toFixed(1)}</div><div class="t">${read.fear}</div>${spark(S.shist,'fear',10,40)}</div>
      <div class="sigc"><label>Stock–bond correlation 13w</label><div class="v num">${corr.length?(corr[corr.length-1].c>=0?'+':'')+corr[corr.length-1].c.toFixed(2):'—'}</div><div class="t">${!corr.length?'Needs 6 weeks of data':corr[corr.length-1].c>.3?'Moving together: bonds are not hedging':corr[corr.length-1].c<-.2?'Offsetting: bonds are a good hedge':'Loosely related'}</div>${spark(corr,'c',-1,1)}</div>
    </div></section>
    <section class="card s7"><h2>Asset classes</h2><div class="tbl-wrap cards"><table><thead><tr><th>Market</th><th class="r">Last week</th><th class="r">4 weeks</th><th class="r">Since start</th><th class="r" title="Current volatility relative to normal for this regime">Vol vs normal</th><th class="r" title="Cost to trade in or out, in basis points">Trade cost</th><th class="r">Your weight</th></tr></thead><tbody>
      ${DESKS.map(a=>{const vr=Math.sqrt(g[a])*(cr?Math.sqrt(cr.vol):1);return `<tr><td class="c-name"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${ACOL[a]};margin-right:6px"></i>${AN[a]}</td><td class="r num ${cls(last[a]||0)}">${H.length?pct(last[a],2):'—'}</td><td class="r num ${cls(c4(a))}">${H.length?pct(c4(a)):'—'}</td><td class="r num ${cls(cs(a))}">${pct(cs(a))}</td><td class="r num ${vr>1.5?'down':vr>1.15?'warn':''}">${vr.toFixed(1)}x</td><td class="r num">${(SPREAD[a]*ILLIQ[a]*lm*1e4).toFixed(0)}bp</td><td class="r num">${S.alloc[a]}%</td></tr>`}).join('')}
      <tr><td class="c-name"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${ACOL.CASH};margin-right:6px"></i>Cash</td><td class="r num">${pct(CASH/52,2)}</td><td class="r num">${pct(CASH/13,2)}</td><td class="r muted">${pctU(CASH,0)} a year</td><td class="r muted">—</td><td class="r muted">0bp</td><td class="r num">${S.alloc.CASH}%</td></tr>
    </tbody></table></div></section>
    <section class="card s5"><h2>Cheat sheet</h2><div class="rows">
      <div class="row"><span><b>Expansion</b></span><span class="muted">Equities, commodities, Trend, Carry</span></div>
      <div class="row"><span><b>Slowdown</b></span><span class="muted">Bonds, cash, Defensive</span></div>
      <div class="row"><span><b>Recession</b></span><span class="muted">Bonds, cash, Trend. Avoid Carry</span></div>
      <div class="row"><span><b>Recovery</b></span><span class="muted">Equities, Value</span></div>
      <div class="row"><span><b>Crisis</b></span><span class="muted">Cash, low leverage, Defensive. Carry and high leverage blow up</span></div>
    </div></section>
  </div>`},
investors(){
  const act=activeLPs().sort((a,b)=>b.share-a.share),accr=S.nav>S.hwm?PERF*(S.nav-S.hwm)/S.nav*S.aum:0,toHwm=S.hwm/S.nav-1;
  const pend=S.redemptions.map(rd=>({rd,l:S.lps.find(x=>x.id===rd.lp)})).filter(x=>x.l&&!x.l.gone);
  const pendAmt=pend.reduce((s,x)=>s+Math.min(1,x.rd.frac)*lpStake(x.l),0);
  const moodTxt=m=>m>=65?'Happy':m>=50?'Content':m>=35?'Uneasy':'Unhappy';
  return `<div><h1 class="h1">Investors</h1><p class="lede">The people whose money you run. Terms: 2% management fee, 20% performance fee above the high-water mark, quarterly liquidity with 45 days' notice. Investors get restless after drawdowns, underperformance, crises and star departures.</p></div>
  <div class="grid">
    <section class="card s5"><h2>Fees and high-water mark</h2><div class="rows">
      <div class="row"><span class="k">NAV per unit</span><span class="num">${S.nav.toFixed(2)}</span></div>
      <div class="row"><span class="k">High-water mark</span><span class="num">${S.hwm.toFixed(2)}</span></div>
      <div class="row"><span class="k">${toHwm>0?'Needed to reach the mark':'Above the mark by'}</span><span class="num ${toHwm>0?'down':'up'}">${pctU(Math.abs(toHwm))}</span></div>
      <div class="row"><span class="k">Management fees this season</span><span class="num">${money(S.feesMgmt||0)}</span></div>
      <div class="row"><span class="k">Performance fee accrued</span><span class="num">${money(accr)}</span></div>
      <div class="row"><span class="k">Trading costs this season</span><span class="num">${money((S.costYtd||0)*S.aum)}</span></div>
    </div><p class="muted" style="font-size:12.5px;margin:10px 0 0">The performance fee is charged at season end, and only on gains above the previous peak. After a loss you have to make it all back before earning one again.</p></section>
    <section class="card s7"><h2>Liquidity <small>${pend.length} pending</small></h2><div class="rows">
      <div class="row"><span class="k">Redemptions due</span><span class="num ${pendAmt/S.aum>.1?'down':''}">${money(pendAmt)} · ${pctU(pendAmt/S.aum,1)} of AUM</span></div>
      ${pend.map(({rd,l})=>`<div class="row"><span>${esc(l.name)}${rd.gated?' <span class="tag">Gated</span>':''}</span><span class="num">${money(Math.min(1,rd.frac)*lpStake(l))} in ${dueLabel(rd.dueAbs)}</span></div>`).join('')}
      ${S.pockets.map(p=>`<div class="row"><span>Side pocket: ${esc(p.lp)}</span><span class="num">${money(p.amt)} until ${dueLabel(p.releaseAbs)}</span></div>`).join('')}
      <div class="row"><span class="k">Illiquid share of book (Commodities + FX)</span><span class="num">${pctU(illiqShare(),0)}</span></div>
    </div></section>
    <section class="card s12"><h2>Limited partners <small>${act.length} invested</small></h2><div class="tbl-wrap cards"><table><thead><tr><th>Investor</th><th>Type</th><th class="r">Share</th><th class="r">Stake</th><th>Sentiment</th><th title="How long they stay calm when things go wrong">Patience</th><th>Status</th></tr></thead><tbody>
      ${act.map(l=>{const p=pend.find(x=>x.l===l);return `<tr><td class="c-name">${esc(l.name)}</td><td class="muted">${esc(l.type)}</td><td class="r num">${pctU(l.share,1)}</td><td class="r num">${money(lpStake(l))}</td><td><span class="mbar"><i style="width:${l.mood}%;background:${moraleColor(l.mood)}"></i></span> <span class="muted">${moodTxt(l.mood)}</span></td><td class="muted">${l.patience>=.7?'Long-term':l.patience>=.45?'Average':'Quick to leave'}</td><td>${p?'<span class="tag hot">Redeeming</span>':S.inbox.some(m=>m.type==='redeem'&&!m.done&&m.data.lp===l.id)?'<span class="tag hot">Notice received</span>':'<span class="muted">Invested</span>'}</td></tr>`}).join('')}
      ${S.lps.filter(l=>l.gone).map(l=>`<tr><td class="c-name muted">${esc(l.name)}</td><td class="muted">${esc(l.type)}</td><td class="r muted">—</td><td class="r muted">—</td><td></td><td></td><td><span class="tag">Exited</span></td></tr>`).join('')}
    </tbody></table></div></section>
  </div>`},
league(){
  const rows=league();
  const sc=isChallenge()?(S.challenge.score||challengeScore()):null;
  return `<div><h1 class="h1">League</h1><p class="lede">Every fund trades the same markets. Ranked by season return.</p></div>
  ${GC||sc?`<section class="card"><h2>${sc?esc(chLabel(S.challenge)):'Global leaderboard'}</h2>${sc?`<p style="margin:0 0 6px">${S.challenge.score?'Final score':'Score so far'}: <strong class="num ${cls(sc.bp)}">${fmtBp(sc.bp)}</strong></p>`:'<p class="muted" style="margin:0 0 6px">Start a Challenge season to post a score. Everyone that week plays the same markets.</p>'}
    <p class="muted" style="font-size:12.5px;margin:0 0 10px">${SCORE_TEXT}</p><div style="display:flex;gap:10px;flex-wrap:wrap">${GC?'<button class="btn btn-go" data-act="gcboard">Global leaderboard</button>':''}${sc?'':'<button class="btn" data-act="newchallenge">Start a challenge season</button>'}</div></section>`:''}
  <section class="card"><div class="tbl-wrap"><table><thead><tr><th class="r">#</th><th>Fund</th><th class="hide-sm">Style</th><th class="r">Season</th><th class="r">Sharpe</th><th class="r hide-sm">Max drawdown</th><th class="r">AUM</th></tr></thead><tbody>
  ${rows.map((x,i)=>`<tr class="${x.me?'me':''}"><td class="r num">${i+1}</td><td>${esc(x.name)}</td><td class="hide-sm">${x.style}</td><td class="r num ${cls(x.ytd)}">${pct(x.ytd)}</td><td class="r num">${x.sharpe==null?'—':x.sharpe.toFixed(2)}</td><td class="r num hide-sm">${pctU(x.mdd)}</td><td class="r num">${money(x.aum)}</td></tr>`).join('')}
  </tbody></table></div></section>
  ${S.log.length?`<section class="card"><h2>Career</h2><div class="tbl-wrap"><table><thead><tr><th>Season</th><th class="r">Return</th><th class="r">Benchmark</th><th class="r">Rank</th><th class="r">AUM</th></tr></thead><tbody>${S.log.map(l=>`<tr><td>${l.season}</td><td class="r num ${cls(l.ytd)}">${pct(l.ytd)}</td><td class="r num">${pct(l.bytd)}</td><td class="r num">${l.rank}</td><td class="r num">${money(l.aum)}</td></tr>`).join('')}</tbody></table></div></section>`:''}`},
hire(){
  const wb=wageBill(),tab=S.hireTab||'free',open=inWindow();
  const tabs=[['free','Free agents'],['rivals','Rival funds'],['short',`Shortlist${S.shortlist.length?` (${S.shortlist.length})`:''}`],['history','History']];
  const head=`<div><h1 class="h1">Recruitment</h1><p class="lede">Free agents can sign at any time. Traders at rival funds can only be bought while a transfer window is open (weeks 1–6 and 26–30), for a fee their fund agrees to. Unscouted traders show estimated ranges.</p></div>
  <section class="card"><div class="chips rc-chips">
    <div class="chip"><label>Hiring budget</label><strong>${money(S.budget)}</strong></div>
    <div class="chip"><label>Wage room</label><strong class="${S.wageCap-wb<.3?'down':''}">${money(Math.max(0,S.wageCap-wb))}</strong></div>
    <div class="chip"><label>Reputation</label><strong>${S.rep} / 100</strong></div>
    <div class="chip chip-wide"><label>Transfer window</label><strong class="${open?'up':''}" style="font-family:var(--f-body);font-weight:600">${windowText()}</strong></div>
  </div></section>
  <div class="tabs tabs-fit" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-act="tab" data-k="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div>`;
  let body='';
  if(tab==='free')body=marketTable(S.agents.map(t=>({t,where:'agent'})),'No free agents left this season.');
  else if(tab==='rivals'){const rows=S.rivals.flatMap((v,i)=>S.rivalFilter==='all'||+S.rivalFilter===i?v.traders.map(t=>({t,where:'rival',v,i})):[]);
    body=`<div class="filter"><label for="rivalFilter" class="muted">Fund</label><select class="desk" id="rivalFilter" data-act="rivalFilter"><option value="all">All funds</option>${S.rivals.map((v,i)=>`<option value="${i}" ${String(S.rivalFilter)===String(i)?'selected':''}>${esc(v.name)}</option>`).join('')}</select></div>`+marketTable(rows,'No traders.')}
  else if(tab==='short'){const rows=S.shortlist.map(id=>findT(id)).filter(f=>f&&f.where!=='squad');
    body=marketTable(rows,'Your shortlist is empty. Tap the star next to any trader to track them here.')}
  else body=`<section class="card"><div class="tbl-wrap cards"><table><thead><tr><th>When</th><th>Move</th><th>Trader</th><th>From</th><th>To</th><th class="r">Fee</th><th class="r">Salary</th><th class="r">Years</th></tr></thead><tbody>
    ${S.history.map(h=>`<tr><td class="num">S${h.season} W${h.week}</td><td><span class="tag ${h.kind==='Sold'||h.kind==='Bought'?'hot':''}">${h.kind}</span></td><td class="c-name">${esc(h.name)}</td><td>${esc(h.from)}</td><td>${esc(h.to)}</td><td class="r num ${h.kind==='Sold'?'up':h.fee?'down':''}">${h.fee?money(h.fee):'—'}</td><td class="r num">${money(h.salary)}</td><td class="r num">${h.years||'—'}</td></tr>`).join('')||'<tr><td colspan="8" class="empty">No transfers yet.</td></tr>'}
    </tbody></table></div></section>`;
  return head+body},
};
function marketTable(rows,emptyText){
  const open=inWindow(),showFund=rows.some(r=>r.where==='rival');
  rows=[...rows].sort((a,b)=>rating(fuzzed(b.t))-rating(fuzzed(a.t)));
  return `<section class="card"><div class="tbl-wrap cards"><table><thead><tr><th><span class="sr">Shortlist</span></th><th>Badge</th><th>Name</th>${showFund?'<th>Fund</th>':''}<th class="r">Age</th><th>Spec</th>${ATT.map(([,s,t])=>`<th class="c" title="${t}">${s}</th>`).join('')}<th class="r">Rating</th><th class="r" title="Ceiling the trader could grow to">Pot</th><th class="r" title="Rival traders: estimated buyout fee. Free agents: expected salary">Value / ask</th><th class="r">Contract</th><th></th></tr></thead><tbody>
  ${rows.map(({t,where,v})=>{const star=S.shortlist.includes(t.id),noTalk=t.noTalk===S.season||(t.rs===S.season&&t.rn>=3);
    const sc=t.scouted===true?'':t.scouted==='pending'?'<span class="tag">Report next week</span>':`<button class="btn btn-sm" data-act="scout" data-id="${t.id}" ${S.budget<.05?'disabled':''} title="Costs $0.05m. Full report arrives next week">Scout</button>`;
    const act=where==='agent'?`<button class="btn btn-sm" data-act="negfree" data-id="${t.id}" ${noTalk?'disabled title="Refuses to talk again this season"':''}>Negotiate</button>`
      :`<button class="btn btn-sm" data-act="approach" data-id="${t.id}" ${!open||noTalk?`disabled title="${noTalk?'Talks ended for this season':'Transfer window closed'}"`:''}>Approach</button>`;
    const val=where==='rival'?(known(t)?'':'~')+money(valueEst(t)):(known(t)?'':'~')+money(askFor(fuzzed(t),'free'));
    return `<tr><td class="c-star"><button class="star" data-act="star" data-id="${t.id}" aria-pressed="${star}" aria-label="${star?'Remove from':'Add to'} shortlist">${star?'★':'☆'}</button></td><td class="c-badge"><span class="badge off">${t.badge}</span></td><td class="c-name">${esc(t.name)}${known(t)&&t.age<25&&t.pot>=14?' <span class="tag hot">Prospect</span>':''}</td>${showFund?`<td>${where==='rival'?esc(v.name):'<span class="muted">Free agent</span>'}</td>`:''}<td class="r num">${t.age}</td><td>${t.spec}</td>${ATT.map(([k])=>attView(t,k)).join('')}<td class="r num">${ratingView(t)}</td><td class="r num">${known(t)?t.pot:'?'}</td><td class="r num">${val}</td><td class="r num">${where==='rival'?`${t.contract} yr${t.contract>1?'s':''}`:'—'}</td><td class="c-acts"><span class="acts-inline">${sc}${act}</span></td></tr>`}).join('')||`<tr><td colspan="16" class="empty">${emptyText}</td></tr>`}
  </tbody></table></div></section>`}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}

function syncTactics(){
  ASSETS.forEach(k=>{const i=document.getElementById('al-'+k),o=document.getElementById('out-'+k);if(i){i.value=S.alloc[k];o.textContent=S.alloc[k]+'%'}});
  const st=document.getElementById('stack');if(st)[...st.children].forEach((c,i)=>c.style.width=S.alloc[ASSETS[i]]+'%');
  const ol=document.getElementById('out-lev');if(ol)ol.textContent=S.lev.toFixed(1)+'x';
  const v=estVol(),riskyW=(100-S.alloc.CASH)/100;
  const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
  set('r-gross',pctU(S.lev*riskyW,0));set('r-vol',pctU(v)+' a year');set('r-var',`${pctU(1.645*v/Math.sqrt(52))} · ${money(1.645*v/Math.sqrt(52)*S.aum)}`);set('r-bor',S.lev>1?`${money((S.lev-1)*riskyW*BORROW*S.aum)} a year`:'None');
  const mx=maxLeverage(),mu=S.lev/mx;set('r-max',mx.toFixed(1)+'x');set('r-margin',pctU(mu,0));
  const ex=avgExitCost()*liqMult()*S.lev*riskyW;set('r-exit',`${pctU(ex,2)} · ${money(ex*S.aum)}`);
  const rm=document.getElementById('r-margin');if(rm)rm.className='num '+(mu>1?'down':mu>.85?'warn':'');
  set('r-warn',mu>1?`Above the prime broker's ${mx.toFixed(1)}x limit. Next week they will force-sell you down to about ${Math.max(1,Math.floor(mx*.9*10)/10).toFixed(1)}x at bad prices.`:mu>.85?'Close to the margin limit. A volatility spike would trigger a margin call.':'');
}

/* ---------- modal ---------- */
function renderModal(){
  const el=document.getElementById('modal'),m=S.modal;if(!m){el.innerHTML='';return}
  let h='';
  if(m.type==='season'){h=`<h3>Season ${S.season} complete</h3><p class="muted">${esc(m.verdict)}</p><div class="rows">
    <div class="row"><span class="k">Fund return</span><strong class="num ${cls(m.ytd)}">${pct(m.ytd)}</strong></div>
    <div class="row"><span class="k">60/40 benchmark</span><span class="num">${pct(m.bytd)}</span></div>
    <div class="row"><span class="k">Excess vs target ${pct(S.board.target)}</span><span class="num ${cls(m.ex-S.board.target)}">${pct(m.ex)}</span></div>
    <div class="row"><span class="k">League finish</span><span class="num">${ordinal(m.rank)} of ${S.rivals.length+1}</span></div>
    <div class="row"><span class="k">Management fees (2% a year)</span><span class="num">${money(m.mgmt||0)}</span></div>
    <div class="row"><span class="k">Performance fee (20% above high-water mark)</span><span class="num">${m.fee?money(m.fee):(m.nav0!=null?`None: NAV ${m.nav0.toFixed(1)} below HWM ${m.hwm0.toFixed(1)}`:money(0))}</span></div>
    <div class="row"><span class="k">Added to hiring budget</span><span class="num">${money(m.bonus)}</span></div>
    <div class="row"><span class="k">Board confidence</span><span class="num">${m.dc>=0?'+':''}${m.dc} → ${Math.round(S.board.conf)}</span></div>
    <div class="row"><span class="k">Fund reputation</span><span class="num">${m.rep0??S.rep} → ${m.rep??S.rep}</span></div>
    <div class="row"><span class="k">Contracts ending now</span><span style="text-align:right">${m.expiring&&m.expiring.length?esc(m.expiring.join(', ')):'None'}</span></div></div>
    <p class="muted" style="font-size:12.5px">What the economy actually did: ${regimeSummary(m.regimes)}.</p>${isChallenge()?scoreBlock():''}
    <div class="acts"><button class="btn" data-act="share">Share result</button>${isChallenge()?`${GC?'<button class="btn" data-act="gcboard">Global leaderboard</button>':''}<button class="btn" data-act="newgame">New game</button><button class="btn btn-go" data-act="nextseason">Keep going as a career</button>`:`<button class="btn btn-go" data-act="nextseason">${careerLocked()?'Unlock season '+(S.season+1):'Start season '+(S.season+1)}</button>`}</div>`}
  else if(m.type==='sacked'){h=`<h3>You have been relieved of your duties</h3><p>The board has lost confidence in your management of ${esc(S.fund)}. Final AUM ${money(S.aum)} after ${S.season>1?`${S.season-1} full season${S.season>2?'s':''} and `:''}${Math.min(S.week-1,52)} weeks.</p><p class="muted">Every manager gets sacked eventually. The good ones get hired again.</p>${isChallenge()?scoreBlock():''}<div class="acts"><button class="btn" data-act="share">Share result</button>${isChallenge()&&GC?'<button class="btn" data-act="gcboard">Global leaderboard</button>':''}<button class="btn btn-go" data-act="newgame">Start a new game</button></div>`}
  else if(m.type==='new'){const md=m.mode||'career';h=`<h3>Start a new game</h3>${dareLine(m.dare)}<p class="muted">${S.week>1||S.season>1?'This replaces your current save. ':''}${m.league?'Name your fund.':'Name your fund and pick a mode.'}</p><label for="fname" class="muted" style="font-size:12px">Fund name</label><input type="text" id="fname" value="${esc(m.cancel?'':S.fund)}" maxlength="32" placeholder="Sable Point Capital">
    <div style="margin-top:14px">${m.league?`<div class="result" style="margin:0">League <b>${esc(m.league.code)}</b> · round ${m.league.round}</div>`:`<span class="seg" role="group" aria-label="Game mode"><button data-act="pickmode" data-m="career" aria-pressed="${md==='career'}">Career</button><button data-act="pickmode" data-m="challenge" aria-pressed="${md==='challenge'}">Challenge season</button></span>`}
    <p class="muted" id="mode-desc" style="font-size:12.5px;margin:8px 0 0">${modeDesc(md,m.league)}</p></div><div class="acts">${m.cancel?'<button class="btn" data-act="closemodal">Cancel</button>':''}<button class="btn btn-go" data-act="startgame">Take the job</button></div>`}
  else if(m.type==='release'){const t=S.traders.find(x=>x.id===m.tid);const sev=t?r2(t.salary*.25):0;
    h=t?`<h3>Release ${esc(t.name)}?</h3><p>Severance is ${money(sev)} from the hiring budget (you have ${money(S.budget)}). They will not come back.</p><div class="acts"><button class="btn" data-act="closemodal">Keep them</button><button class="btn btn-danger" data-act="release" data-id="${t.id}" ${S.budget<sev?'disabled':''}>Release</button></div>`:''}
  else if(m.type==='brief'){const d=m.d,chip=(l,v,c)=>`<div class="chip"><span>${l}</span><b class="${c||''}">${v}</b></div>`;
    h=`<h3>${SIT_TITLE[m.k]}${d.crisis?': '+esc(d.crisis):''}</h3><div class="chips">${chip('Equities 4w',(d.m4>=0?'+':'')+pctU(d.m4,1),d.m4>=0?'pos':'neg')}${chip('From 13w high',pctU(d.fromHi,1),d.fromHi<-.05?'neg':'')}${chip('Fear / implied vol',Math.round(d.fear))}${chip('Credit spread',Math.round(d.spread)+'bp')}${chip('Equity exposure',pctU(d.eqN,0))}${chip('You vs bench 4w',(d.trail4>=0?'+':'')+pctU(d.trail4,1),d.trail4>=0?'pos':'neg')}</div><p>${esc(sitRead(m.k,d))}</p>`+
    (m.result?`<p class="sit-res"><b>${esc(m.picked)}.</b> ${esc(m.result)}</p><div class="acts"><button class="btn btn-go" data-sit="close">Done</button></div>`
      :`<div class="plays">${sitPlays(m.k).map(p=>`<button class="play" data-sit="play" data-id="${p.id}"><b>${esc(p.label)}</b><span class="pr">${esc(p.price)}</span><span>${esc(p.does)}</span><span class="rk">${esc(p.risk)}</span></button>`).join('')}</div>`)}
  else if(m.type==='paywall'&&!STORE){h=`<h3>Keep your career going on iPhone</h3><p>Your first season is free here. The full career, with contracts that run out, rivals that rebuild, traders who age and improve and a board that raises the target every year, is in the Alpha Desk iPhone app.</p>
    <p class="muted" style="font-size:12.5px">Weekly challenge seasons stay free in the browser. Start one from New game.</p>
    <div class="acts"><button class="btn" data-act="paywallclose">Not now</button><a class="btn btn-go" href="${APP_STORE_URL}" target="_blank" rel="noopener" style="text-decoration:none">Get the iPhone app</a></div>`}
  else if(m.type==='paywall'){h=`<h3>Unlock Full Career</h3><p>Your first season is on the house. Full Career unlocks every season after it: contracts that run out, rivals that rebuild, traders who age and improve, a board that raises the target every year, and a fund that grows or fails over a whole career.</p>
    <p class="muted" style="font-size:12.5px">One-time purchase. No ads, no subscription. Challenge seasons and the global leaderboard stay free.</p>
    ${SHOP.note?`<div class="result">${esc(SHOP.note)}</div>`:''}
    <div class="acts"><button class="btn" data-act="paywallclose" ${SHOP.busy?'disabled':''}>Not now</button><button class="btn" data-act="restore" ${SHOP.busy?'disabled':''}>Restore purchase</button><button class="btn btn-go" data-act="buy" ${SHOP.busy?'disabled':''}>${SHOP.busy?'Working…':`Unlock${SHOP.price?' for '+esc(SHOP.price):''}`}</button></div>`}
  else if(m.type==='review')h=reviewHtml(m);
  else if(m.type==='done'){h=`<h3>${esc(m.title)}</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(m.text)}</p><div class="acts"><button class="btn btn-go" data-act="closemodal">Done</button></div>`}
  else if(m.type==='neg'){const f=findT(m.tid);if(!f){S.modal=null;el.innerHTML='';return}const t=f.t,py=prefYears(t);
    h=`<h3>${m.kind==='renew'?'New contract':'Personal terms'}: ${esc(t.name)}</h3>
    <p class="muted" style="margin:0 0 10px">${t.badge} · age ${t.age} · ${AN[t.spec]} specialist · rating ${ratingView(t)}${m.kind==='rival'?` · fee of ${money(m.fee)} agreed with ${esc(f.v.name)}`:''}</p>
    <div class="rows"><div class="row"><span class="k">Their demand</span><span class="num">${money(m.ask)} a year · ${py} yrs</span></div>
    ${m.kind==='free'?'':`<div class="row"><span class="k">Current salary</span><span class="num">${money(t.salary)}</span></div>`}
    <div class="row"><span class="k">Fund reputation</span><span class="num">${S.rep} / 100</span></div></div>
    <div class="sl" style="margin-top:14px"><label for="negsal">Salary</label><input type="range" id="negsal" min="${r2(m.ask*.6)}" max="${r2(m.ask*1.6)}" step="0.01" value="${m.offer}" data-act="negsal"><output id="out-negsal">${money(m.offer)}</output></div>
    <div class="neg-len"><span class="muted">Length</span><span class="seg" role="group" aria-label="Contract length">${[1,2,3,4].map(y=>`<button data-act="negyears" data-y="${y}" aria-pressed="${m.years===y}">${y} yr${y>1?'s':''}</button>`).join('')}</span></div>
    <div style="margin-top:14px"><div class="row" style="border:0;padding:0"><span class="k">Chance they accept</span><strong class="num" id="neg-p"></strong></div><div class="gauge"><i id="neg-bar"></i></div></div>
    <div class="rows" style="font-size:12.5px"><div class="row"><span class="k" id="neg-cost-k">Upfront cost</span><span class="num" id="neg-cost"></span></div><div class="row"><span class="k">Wage bill after</span><span class="num" id="neg-wage"></span></div></div>
    ${m.note?`<div class="result">${esc(m.note)}</div>`:''}
    <p class="down" id="neg-block" style="font-size:12.5px;margin:8px 0 0"></p>
    <div class="acts"><span class="muted" style="margin-right:auto;align-self:center;font-size:12px">Round ${m.round} of 3</span><button class="btn" data-act="closemodal">Walk away</button><button class="btn btn-go" data-act="offer" id="neg-go">Make offer</button></div>`}
  else if(m.type==='bid'){const f=findT(m.tid);if(!f){S.modal=null;el.innerHTML='';return}const t=f.t;
    h=`<h3>Bid for ${esc(t.name)}</h3><p class="muted" style="margin:0 0 10px">${t.badge} at ${esc(f.v.name)} · age ${t.age} · ${t.contract} season${t.contract>1?'s':''} left · rating ${ratingView(t)} · our estimate ${money(m.val)}</p>
    ${m.state==='accepted'||(m.state==='rejected'&&m.tries>=3)?'':`<div class="sl"><label for="bidfee">Your bid</label><input type="range" id="bidfee" min="${r2(m.val*.5)}" max="${r2(m.val*2)}" step="0.05" value="${m.fee}" data-act="bidfee"><output id="out-bidfee">${money(m.fee)}</output></div>
    <p class="muted" style="font-size:12.5px">Hiring budget ${money(S.budget)}. Funds rarely sell their best trader cheaply. Bid ${3-m.tries} of 3 left.</p>`}
    ${m.note?`<div class="result">${esc(m.note)}</div>`:''}
    <div class="acts"><button class="btn" data-act="closemodal">${m.state==='accepted'?'Cancel':'Walk away'}</button>
    ${m.state==='accepted'?'<button class="btn btn-go" data-act="terms">Agree personal terms</button>':m.state==='rejected'&&m.tries>=3?'':`${m.state==='counter'?`<button class="btn" data-act="bidcounter" ${m.counter>S.budget?'disabled title="Not enough hiring budget"':''}>Accept ${money(m.counter)}</button>`:''}<button class="btn btn-go" data-act="bidsubmit" id="bid-go">${m.tries?'Bid again':'Submit bid'}</button>`}</div>`}
  el.innerHTML=`<div class="modal-bg"><div class="modal${m.type==='review'?' wide':''}" role="dialog" aria-modal="true">${h}</div></div>`;
  const f=document.getElementById('fname');if(f)f.focus();
  if(m.type==='neg')syncNeg();if(m.type==='bid')syncBid();
}
function syncNeg(){const m=S.modal;if(!m||m.type!=='neg')return;const f=findT(m.tid);if(!f)return;const t=f.t,p=accChance(m);
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
  set('out-negsal',money(m.offer));set('neg-p',Math.round(p*100)+'%');
  const bar=document.getElementById('neg-bar');if(bar){bar.style.width=Math.round(p*100)+'%';bar.style.background=confColor(p*100)}
  set('neg-cost-k',m.kind==='free'?'Signing fee (30% of salary)':m.kind==='rival'?'Transfer fee':'Upfront cost');set('neg-cost',m.kind==='renew'?'None':money(negCost(m)));
  const wb=wageBill()-(m.kind==='renew'?t.salary:0)+m.offer;set('neg-wage',`${money(wb)} of ${money(S.wageCap)}`);
  const b=negBlock(m);set('neg-block',b);const go=document.getElementById('neg-go');if(go)go.disabled=!!b}
function syncBid(){const m=S.modal;if(!m||m.type!=='bid')return;const o=document.getElementById('out-bidfee');if(o)o.textContent=money(m.fee);
  const go=document.getElementById('bid-go');if(go){go.disabled=m.fee>S.budget+1e-9;go.title=go.disabled?'Not enough hiring budget':''}}
function regimeSummary(arr){if(!arr.length)return 'n/a';const out=[];let cur=arr[0],start=1;for(let i=1;i<=arr.length;i++){if(arr[i]!==cur){out.push(`${REGIMES[cur].label.toLowerCase()} (W${start}–${i})`);cur=arr[i];start=i+1}}return out.join(', then ')}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const a=el.dataset.act;
  if(a==='view'){S.view=el.dataset.v;S.inboxDetail=false;moreOpen=false;save();render();window.scrollTo(0,0)}
  else if(a==='more'){moreOpen=!moreOpen;render()}
  else if(a==='closemore'){if(e.target===el){moreOpen=false;render()}}
  else if(a==='inboxback'){S.inboxDetail=false;render();window.scrollTo(0,0)}
  else if(a==='adv')advance(1);
  else if(a==='adv4')advance(4);
  else if(a==='rvdone'){S.modal=null;save();render()}
  else if(a==='rvmarkets'){S.modal=null;S.view='markets';moreOpen=false;save();render();window.scrollTo(0,0)}
  else if(a==='rvgo'){S.modal=null;advance(1)}
  else if(a==='open'){S.sel=el.dataset.id;S.inboxDetail=true;save();render();if(matchMedia('(max-width:820px)').matches)window.scrollTo(0,0)}
  else if(a==='choose')resolve(el.dataset.id,el.dataset.c);
  else if(a==='style'){S.style=el.dataset.k;save();render()}
  else if(a==='tab'){S.hireTab=el.dataset.k;save();render()}
  else if(a==='star')toggleStar(el.dataset.id);
  else if(a==='scout')scout(el.dataset.id);
  else if(a==='negfree')openNeg(el.dataset.id,'free');
  else if(a==='renew')openNeg(el.dataset.id,'renew');
  else if(a==='approach')openBid(el.dataset.id);
  else if(a==='list')toggleList(el.dataset.id);
  else if(a==='negyears'){S.modal.years=+el.dataset.y;save();renderModal()}
  else if(a==='offer')makeOffer();
  else if(a==='bidsubmit')submitBid();
  else if(a==='bidcounter'){const m=S.modal;m.fee=m.counter;m.state='accepted';m.note=`Fee agreed at ${money(m.fee)}. Now agree personal terms. The fee is paid only if they sign.`;save();renderModal()}
  else if(a==='terms'){const m=S.modal;openNeg(m.tid,'rival',m.fee);if(S.modal&&S.modal.type==='bid'){S.modal={type:'done',title:'No talks',text:'This trader will not discuss terms again this season.'};renderModal()}}
  else if(a==='askrelease'){S.modal={type:'release',tid:el.dataset.id};renderModal()}
  else if(a==='release')release(el.dataset.id);
  else if(a==='closemodal'){S.modal=null;save();render()}
  else if(a==='nextseason'){const m=S.modal;maybeAskReview(m&&m.type==='season'&&(isChallenge()?S.challenge.score&&S.challenge.score.bp>0:m.ex>=S.board.target));newSeason()}
  else if(a==='newgame'){S.modal={type:'new',cancel:!(S.modal&&S.modal.type==='sacked')};moreOpen=false;render()}
  else if(a==='startgame'){const n=(document.getElementById('fname').value||'').trim()||'Sable Point Capital',dare=S.modal&&S.modal.dare;newGame(n,S.modal&&S.modal.mode,S.modal&&S.modal.league);if(dare&&dare.open&&isChallenge()&&S.challenge.id===dare.id)S.challenge.dare=dare;save();render()}
  else if(a==='share')shareResult();
  else if(a==='leaguecopy')copyLeagueResult();
  else if(a==='pickmode'&&S.modal&&S.modal.type==='new'){S.modal.mode=el.dataset.m;document.querySelectorAll('[data-act="pickmode"]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));const d=document.getElementById('mode-desc');if(d)d.innerHTML=modeDesc(S.modal.mode)}
  else if(a==='gcboard')gcShow();
  else if(a==='buy')storeBuy();
  else if(a==='restore')storeRestore();
  else if(a==='paywallclose')closePaywall(false);
  else if(a==='newchallenge'){S.modal={type:'new',cancel:true,mode:'challenge'};renderModal()}
});
document.addEventListener('input',e=>{const el=e.target;
  if(el.dataset.act==='alloc'){setAlloc(el.dataset.k,+el.value);syncTactics();syncReview();save()}
  else if(el.dataset.act==='lev'){S.lev=Math.round(+el.value*10)/10;syncTactics();save()}
  else if(el.dataset.act==='negsal'&&S.modal){S.modal.offer=r2(+el.value);syncNeg();save()}
  else if(el.dataset.act==='bidfee'&&S.modal){S.modal.fee=r2(+el.value);syncBid();save()}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.act==='assign')assign(el.dataset.id,el.value);
  else if(el.dataset.act==='rivalFilter'){S.rivalFilter=el.value;save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fname'){document.querySelector('[data-act="startgame"]')?.click()}});

/* ---------- boot ---------- */
const _render=render;render=function(){_render();if(S.view==='tactics')syncTactics()};
function boot(data){
  S=(data&&data.state)||load();
  if(S&&S.v===1)migrate1to2();
  if(S&&S.v===2)migrate2to3();
  if(S&&S.v===3)migrate3to4();
  if(!S){newGame('Sable Point Capital');S.modal={type:'new',cancel:false}}
  const dare=readDare();
  if(dare&&!(isChallenge()&&S.challenge.id===dare.id&&!S.challenge.score)){S.modal={type:'new',cancel:!!(S.week>1||S.season>1),mode:'challenge',dare}}
  else if(dare&&isChallenge()&&S.challenge.id===dare.id&&dare.bp!=null)S.challenge.dare=dare;
  if(dare)try{history.replaceState(null,'',location.pathname)}catch(e){}
  const lg=readLeague();
  if(lg&&!(isChallenge()&&S.challenge.id===lg.id&&!S.challenge.score))S.modal={type:'new',cancel:!!(S.week>1||S.season>1),mode:'challenge',league:lg};
  if(lg)try{history.replaceState(null,'',location.pathname)}catch(e){}
  render();
  storeRefresh();
  if(GC)gcAuth().then(()=>{if(S.challenge&&S.challenge.score&&!S.challenge.submitted)gcSubmit()});
}
window.claude?.hot?.snapshot?.(()=>({state:S}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
