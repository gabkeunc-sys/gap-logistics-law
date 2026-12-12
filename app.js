'use strict'
const $=q=>document.querySelector(q), main=$('main')
const paths=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4','M5 3h14v18H5q-4-2 0-5h14M5 3v13m4-8h6','M4 20v-7m8 7V4m8 16V9','M4 12h16m-7-7 7 7-7 7','M9 6l6 6-6 6','M13 2q2 8-4 9L7 7Q-2 19 12 22q13-2 6-15l-2 4z','M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0','M2 13l9-3 6-7q5-2 4 3l-7 7-2 9-3-6z','M3 6h14v8a7 7 0 0 1-14 0zM17 8q9 3 0 6','M3 5h18v14H3zM3 5l9 8 9-8','M4 12l5 5L20 6']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(i===6?'#ff9026':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const soundPanel=$('#soundPanel'),soundButton=$('#soundButton')
let prefs={music:true,fx:true,volume:32},started=false
try{Object.assign(prefs,JSON.parse(localStorage.getItem('gapLaw.sound')))}catch{}
const track=new Audio(),pops={}
track.preload='none';track.src='assets/entertainer.mp3';track.loop=true
for(const n of [1,4,7])pops[n]=new Audio('assets/fx'+n+'.mp3')
function playClip(clip){
 clip.play().catch(err=>{if(err.name!=='AbortError')$('#soundStatus').textContent='소리를 재생할 수 없습니다. 재생 설정을 확인해 주세요.'})
}
function syncAudio(){
 track.volume=prefs.volume/100
 if(!started||!prefs.music||!prefs.volume||document.hidden)track.pause()
 else if(track.paused)playClip(track)
}
function pop(n){
 if(!prefs.fx)return
 pops[n].currentTime=0;playClip(pops[n])
}
function displaySound(){
 $('#music').checked=prefs.music;$('#fx').checked=prefs.fx
 $('#volume').value=prefs.volume;$('#pct').textContent=prefs.volume+'%'
 soundButton.classList.toggle('silent',!prefs.music||!prefs.volume)
}
soundButton.onclick=()=>soundPanel.showModal()
soundPanel.oninput=e=>{
 const id=e.target.id
 prefs[id]=id==='volume'?Number(e.target.value):e.target.checked
 if(id==='volume'&&prefs.volume)prefs.music=true
 try{localStorage.setItem('gapLaw.sound',JSON.stringify(prefs))}catch{}
 $('#soundStatus').textContent=''
 if(id!=='fx')started=true
 displaySound();syncAudio()
 if(id==='fx')pop(1)
}
document.addEventListener('visibilitychange',syncAudio)
displaySound()
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&b!==soundButton&&!soundPanel.contains(b)){started=true;syncAudio();if(!b.classList.contains('opt'))pop(1)}},true)
let Q,C,mode=0,idx=0,selection=null,locked=false,reviewIds=[],key='gapLaw.unit1.v1'
let d={read:[],done:{},wrong:[],card:0,last:0,exam:null,result:null}
try{Object.assign(d,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(d))}catch{$('#notice').textContent='기기 저장 공간을 사용할 수 없어 현재 화면에만 기록됩니다.'}}
const btn=(label,fn,css='')=>'<button class="'+css+'" onclick="'+fn+'">'+label+'</button>'
const link=c=>'<a target="_blank" rel="noopener" href="https://www.law.go.kr/법령/물류정책기본법/제'+(c===0?1:2)+'조">물류정책기본법 '+C[c][1]+' ↗</a>'
const line=(title,desc,fn,n)=>btn('<b class="tile">'+icon(n)+'</b><span>'+title+'<small>'+desc+'</small></span>'+icon(5),fn,'item')
const meter=(v,n)=>'<div class="progress"><div style="width:'+v/n*100+'%"></div></div>'
function go(p=0){
 if(d.exam&&p!==3){if(!confirm('시험을 종료하고 현재 답안으로 제출할까요?'))return;return submit(false)}
 attempt=null;mode=p;selection=null;locked=false
 if(p===2)idx=d.last
 if(p===4){reviewIds=[...d.wrong];idx=reviewIds[0]}
 render()
}
function render(){
 $('nav').innerHTML=['홈','개념','연습','시험','오답'].map((v,i)=>btn(icon([0,2,1,3,10][i])+v,'go('+i+')',mode===i?'on':'')).join('')
 let body=mode===0?home():mode===1?card():mode===2?practice():mode===3?exam():wrong()
 main.innerHTML=(mode?'<div class="inner">'+body+'</div>':body)+'<footer>GAP CODING · 물류정책기본법 제1·2조 · 2026.12.12 기준<br>자체 제작 학습문항 · 진도는 이 브라우저에 저장됩니다.</footer>'
 scrollTo(0,0);tick()
}
function home(){
 let n=Object.keys(d.done).length,score=Object.values(d.done).filter(Boolean).length
 return '<section class="hero">'+$('#truck').innerHTML+'<div class="kicker">'+icon(2)+'1단원 · 물류정책기본법</div><h1>물류관리사 <br>법규 문제집</h1><p>물류의 범위와 사업 유형을 익혀요.</p>'+btn((d.read.length===6?'문제 풀기':d.read.length?'이어보기':'개념 학습')+icon(4),d.read.length===6?'go(2)':'go(1)','dark')+'</section><div class="grid"><section><h2>학습 현황</h2><div class="spread"><b>개념 '+d.read.length+' / 6</b><b>연습 '+n+' / 20</b></div>'+meter(d.read.length+n,26)+'<small>연습 정답 '+score+'개 · 남은 오답 '+d.wrong.length+'개</small>'+line('오답 복습',d.wrong.length?d.wrong.length+'문항 다시 풀기':'틀린 문항이 여기에 모입니다','go(4)',10)+'</section><section><h2>단원 학습</h2>'+line('기본 연습','OX · 10문항 · 문항당 30초','jump(0)',2)+line('사례 연습','5지선다 · 10문항 · 문항당 60초','jump(10)',1)+line('단원 모의시험',d.result?'최근 '+d.result.score+'점 · 결과 보기':'10문항 · 10분','go(3)',3)+'</section></div>'
}
function card(){
 let j=d.card,[name,ref,q,desc,ex]=C[j]
 return '<div class="spread"><b>핵심 개념</b><small>'+(j+1)+' / 6</small></div>'+meter(j+1,6)+'<h1>'+name+'</h1><h2>'+q+'</h2><p>'+desc+'</p><div class="note"><b>기억할 점</b><p>'+ex+'</p></div>'+link(j)+'<div class="actions">'+btn(j?'이전':'홈',j?'moveCard(-1)':'go(0)')+btn(j===5?'연습 시작':'다음 개념','moveCard(1)','primary')+'</div>'+C.map(([n],i)=>btn((d.read.includes(i)?'✓ ':'')+(i+1)+'. '+n,'d.card='+i+';save();render()',i===j?'on':'')).join('')
}
function moveCard(delta){
 if(delta>0&&!d.read.includes(d.card))d.read.push(d.card)
 if(d.card===5&&delta>0){d.card=C.findIndex((_,i)=>!d.read.includes(i));if(d.card<0)d.card=0;save();jump(0);return}
 d.card+=delta;save();render()
}
function jump(i){d.last=i;save();go(2)}
function mark(id,ok){
 if(id<20)d.done[id]=ok
 if(ok)d.wrong=d.wrong.filter(n=>n!==id)
 else if(!d.wrong.includes(id))d.wrong.push(id)
}
function options(id,pick,checked){
 let q=Q[id]
 return '<h1>'+q.q+'</h1>'+q.o.map((v,j)=>'<button class="opt '+(checked?(j===q.a?'good':j===pick?'bad':''):j===pick?'chosen':'')+'" aria-pressed="'+(pick===j)+'" '+(checked?'disabled':'')+' onclick="choose('+j+')"><span>'+(j+1)+'</span>'+v+'</button>').join('')
}
function explain(id,pick){
 const q=Q[id]
 return '<div class="note"><b>'+(pick===q.a?'정답입니다':pick==null?'미응답':'오답입니다')+' · '+(q.a+1)+'번</b><p>'+q.o[q.a]+'</p>'+(Array.isArray(q.r)?q.r.map((v,j)=>'<p>'+(j+1)+' '+(j===q.a?'✓':'×')+' '+v+'</p>').join(''):q.r)+'</div>'+link(q.c)
}
function choose(j){
 if(mode===3){
  if(!d.exam||tick())return
  d.exam.answers[d.exam.pos]=j;save();render();pop(1);return
 }
 if(locked||tick())return
 selection=j;pop(1);render()
}
function grade(){
 if(selection===null||locked||tick())return
 locked=true;attempt=null;let ok=Q[idx].a===selection;mark(idx,ok);save();render();pop(ok?7:4)
 $('#feedback').scrollIntoView({block:'nearest'})
}
let attempt=null
function retryPractice(){
 attempt=null
 render()
}
function timerHeader(title,step,total,desc,grid){
 const number=(step+1)+' / '+total
 return '<div class="spread timedHead"><div class="caption"><div class="spread"><b>'+title+'</b>'+(grid?'<button style="padding:5px 8px;background:#fff0be;font-size:14px" aria-label="문항 선택 '+number+'" onclick="openNumbers()">'+number+' ⌄</button>':'<small>'+number+'</small>')+'</div><small>'+desc+'</small><div class="timeTrack"><div id="timeFill" style="width:100%"></div></div></div><div class="coding-boy '+(locked?'finished':'')+'" id="clock"><span class="boy-terminal"><span role="timer" id="remaining">'+(locked?'완료':'')+'</span></span></div></div>'
}
function openNumbers(){
 const box=document.createElement('dialog'),e=d.exam
 box.id='numbers'
 box.style.cssText="border:none;border-radius:22px;width:min(92vw,380px);color:#261e17;padding:20px"
 box.innerHTML='<div class="spread"><b>문항 선택</b>'+btn('닫기','this.parentElement.parentElement.close()')+'</div><small>목록을 열어도 시간은 계속 흐릅니다.</small><div class="map">'+(e?Array.from({length:10},(_,n)=>btn(n+1,'seek('+n+')',(e.pos===n?'now ':'')+(e.answers[n]!=null?'marked':''))):Array.from({length:20},(_,n)=>btn((n+1)+(d.done[n]===undefined?'':d.done[n]?' ✓':' ×'),'jump('+n+')',idx===n?'now':''))).join('')+'</div>'
 main.append(box);box.onclose=()=>box.remove();box.showModal()
}
function practice(){
 let review=mode===4,step=review?reviewIds.indexOf(idx):idx%10,total=review?reviewIds.length:10
 let next=review?(step+1===total?'go(4)':'idx=reviewIds['+(step+1)+'];attempt=null;locked=false;selection=null;render()'):idx===19?'go(3)':'jump('+(idx+1)+')'
 let label=review&&step+1===total?'복습 마치기':!review&&idx===19?'시험 안내':!review&&idx===9?'사례 연습':'다음 문제'
 const seconds=Q[idx].o.length===2?30:60
 if(!locked&&!attempt)attempt={end:Date.now()+seconds*1000,seconds}
 const out=!!attempt?.expired
 const head=timerHeader(review?'오답 복습':idx<10?'기본 연습':'사례 연습',review?step:idx,review?total:20,locked?'채점 완료':(Q[idx].o.length===2?'OX':'5지선다')+' · 제한 시간 '+seconds+'초',!review)
 const alert=out?'<section id="timeout" role="alert"><b>시간이 다 됐어요.</b><p>'+(selection===null?'같은 문제에 다시 도전해 보세요.':'선택한 답은 그대로 남아 있어요.')+'</p><button class="dark" id="retry" onclick="retryPractice()">다시 도전</button>'+btn('홈으로','go(0)')+'</section>':''
 let choices=options(idx,selection,locked)
 if(out)choices=choices.replaceAll('<button ','<button disabled ')
 return head+alert+choices+'<div id="feedback">'+(locked?explain(idx,selection)+btn(label,next,'dark wide'):'<button class="primary wide" onclick="grade()" '+(selection===null||out?'disabled':'')+'>정답 확인</button>')+'</div>'
}
function wrong(){
 if(reviewIds.length)return practice()
 return '<h1>오답 복습</h1><p>남은 오답이 없습니다.</p>'+btn('연습 문제 풀기','go(2)','primary')
}
function begin(){
 if(d.exam)return
 d.exam={end:Date.now()+600000,answers:{},pos:0};save();render()
}
function seek(j){
 if(!d.exam||tick())return
 d.exam.pos=j;save();render()
}
function exam(){
 let e=d.exam,r=d.result
 if(!e)return '<h1>1단원 모의시험</h1><p>5지선다 10문항 · 10분 · 문항당 10점</p><p>시험 중에도 시간은 계속 흐릅니다. 시간이 끝나면 자동 제출하며, 미응답 문항은 오답으로 기록됩니다.</p>'+btn(r?'같은 시험 다시 풀기':'시험 시작','begin()','primary wide')+(r?'<div class="note"><b>'+(r.auto?'시간 종료 · 자동 제출':'제출 완료')+'</b><div class="score">'+r.score+'점</div>정답 '+r.score/10+' / 10 · 미응답 '+(10-Object.keys(r.answers).length)+'개</div>'+btn('오답 복습','go(4)','dark wide')+'<h2>문항별 해설</h2>'+Q.slice(20).map((q,j)=>'<details><summary>'+(q.a===r.answers[j]?'✓':'×')+' '+(j+1)+'. '+q.q+'</summary>'+options(20+j,r.answers[j],true).replace(/<h1>.*?<\/h1>/,'')+explain(j+20,r.answers[j])+'</details>').join(''):'')
 let j=e.pos
 return timerHeader('단원 모의시험',j,10,'응답 '+Object.keys(e.answers).length+'개 · 남은 시간',true)+options(20+j,e.answers[j],false)+'<div class="actions">'+(j?btn('이전','seek('+(j-1)+')'):'')+(j<9?btn('다음 문제','seek('+(j+1)+')','primary'):'')+btn('제출하기','submitExam()','dark')+'</div>'
}
function submitExam(){if(d.exam&&confirm('미응답 '+(10-Object.keys(d.exam.answers).length)+'개입니다. 제출할까요?'))submit(false)}
function submit(auto){
 let e=d.exam;if(!e)return
 let score=0
 Q.slice(20).forEach((q,j)=>{let ok=e.answers[j]===q.a;if(ok)score+=10;mark(20+j,ok)})
 d.result={score,answers:e.answers,auto:auto||Date.now()>=e.end};d.exam=null;mode=3;save();render();if(!document.hidden)pop(7)
}
function tick(){
 const active=d.exam||attempt
 if(!active||!Q)return
 const n=Math.max(0,Math.ceil((active.end-Date.now())/1000))
 if(!n&&d.exam){submit(true);return true}
 if(!n&&!active.expired){
  active.expired=true
  render()
  if(!document.hidden){$('#retry').focus({preventScroll:true});pop(4)}
  return true
 }
 if($('#clock')){
  $('#clock').classList.toggle('urgent',n<=10)
  $('#clock').classList.toggle('finished',n===0)
  $('#timeFill').style.width=Math.min(100,100*n/(active.seconds||600))+'%'
  $('#remaining').textContent=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
  $('#remaining').setAttribute('aria-label','남은 시간 '+n+'초')
 }
 return n===0
}
fetch('./unit1.json').then(r=>r.json()).then(bank=>{
 C=bank.cards;Q=bank.questions
 go(d.exam?3:0);setInterval(tick,250);document.addEventListener('visibilitychange',tick)
}).catch(()=>{main.innerHTML='<p>학습 자료를 불러오지 못했습니다.</p>'+btn('다시 열기','location.reload()','primary')})
setTimeout(()=>$('.coding-loader').hidden=true,1500)
