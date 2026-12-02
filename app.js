const app=document.querySelector('#app');
const categories=[...new Set(questions.map(q=>q[0]))];
let state={category:'All topics',count:10,round:[],index:0,selected:null,score:0,answers:[]};
function shuffled(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function weightedQuestions(pool,count,stats){let remaining=[...pool],chosen=[];while(remaining.length&&chosen.length<count){let weights=remaining.map(q=>1+(Number(stats[q[1]]?.misses)||0));let total=weights.reduce((a,b)=>a+b,0),pick=Math.random()*total,index=weights.findIndex(w=>(pick-=w)<0);if(index<0)index=remaining.length-1;chosen.push(remaining.splice(index,1)[0])}return chosen}
function saved(){try{return JSON.parse(localStorage.getItem('saturday-school')||'{"history":[]}')}catch{return {history:[]}}}
function save(x){try{localStorage.setItem('saturday-school',JSON.stringify(x))}catch{}}
function diagram(type){
if(type==='buttons')return `<div class="button-diagram"><span class="xbox y">Y<small>AGGRESSIVE</small></span><span class="xbox x">X<small>RAC</small></span><span class="xbox a">A<small>POSSESSION</small></span></div>`;
if(type==='formations')return `<div class="formation-pair"><div class="field-figure"><b>SHOTGUN</b><pre>        DEFENSE ↑

 WR    LT LG C RG RT    WR
              ⋮
             QB   RB</pre><small>QB is behind the center; RB is often beside him.</small></div><div class="field-figure"><b>SINGLEBACK</b><pre>        DEFENSE ↑

 WR    LT LG C RG RT    WR
             QB
              ⋮
             RB</pre><small>QB is under center; one RB lines up behind him.</small></div></div>`;
const figures={flat:['THE FLATS','     LEFT FLAT              RIGHT FLAT\n  short outside           short outside\n\n────────── LINE OF SCRIMMAGE ──────────\n             ○  ○  ○  ○  ○\n                    Q        RB →'],flood:['FLOOD: ONE SIDE, THREE DEPTHS','                                ○ DEEP\n                           ○ INTERMEDIATE\n                     × FLAT DEFENDER\n                                 ○ SHORT →\n────────── LINE OF SCRIMMAGE ──────────\n                    Q'],field:['BASIC ALIGNMENT','     ×     ×     ×     ×     ×\n\n──────────────────────────────\n ○        ○  ○  ○  ○  ○      ○\n                 Q\n                 ○'],box:['THE BOX (OUTLINED AREA)','       ┌───────────────┐\n  ×    │ ×  ×  ×  ×  × │   ×\n       └───────────────┘\n────────── LINE ──────────────\n ○        ○  ○  ○  ○  ○      ○\n                 Q'],coverage:['TWO-HIGH SAFETIES','          S           S\n\n  ×         ×     ×         ×\n────────── LINE ──────────────\n ○        ○  ○  ○  ○  ○      ○\n                 Q'],routes:['MESH: CROSSING ROUTES','\n      → → → → → → ↗\n      ↖ ← ← ← ← ← ←\n────────── LINE ──────────────\n ○        ○  ○  ○  ○  ○      ○\n                 Q'],defense:['DEFENSIVE ALIGNMENT','          S           S\n  ×       ×   ×   ×        ×\n────────── LINE ──────────────\n ○        ○  ○  ○  ○  ○      ○\n                 Q']};let f=figures[type]||figures.field;return `<div class="field-figure"><b>${f[0]}</b><pre>${f[1]}</pre><small>${[f[1].includes('×')?'× defender':null,/\bS\b/.test(f[1])?'S safety':null,f[1].includes('○')?'○ offensive player':null,/\bQ\b/.test(f[1])?'Q quarterback':null].filter(Boolean).join(' · ')}. Not to scale.</small></div>`}
function home(){let h=saved().history||[];let latest=h[0];app.innerHTML=`<h1>College Football 25 study tool</h1><p>Practice play calling, read coverages, and learn Xbox controls.</p><p><a href="#quiz">Start a quiz</a> · <a href="#learn">Open the field guide</a></p><h2>Progress</h2><p>${h.length?`${h.length} quizzes completed. Average score: ${Math.round(h.reduce((s,r)=>s+r.score/r.total,0)/h.length*100)}%. Last quiz: ${latest.score} of ${latest.total} correct.`:'No quizzes completed yet.'}</p><p>Progress is stored in this browser.</p>`}
function setup(){let opts=['All topics',...categories];app.innerHTML=`<div class="page-head"><h1>Quiz</h1><p>Choose a topic and number of questions. Each answer includes an explanation. Questions you have missed appear more often.</p></div><div class="setup-grid"><section class="panel"><label for="category">Topic</label><select id="category">${opts.map(x=>`<option ${x===state.category?'selected':''}>${x}</option>`).join('')}</select><label for="count">Number of questions</label><select id="count">${[5,10,15,20].map(x=>`<option value="${x}" ${x===state.count?'selected':''}>${x} questions</option>`).join('')}</select><p class="form-note" id="available"></p><button class="btn primary wide" id="start">Start quiz</button></section></div>`;let cat=document.querySelector('#category'),count=document.querySelector('#count');function update(){state.category=cat.value;state.count=Number(count.value);let n=state.category==='All topics'?questions.length:questions.filter(q=>q[0]===state.category).length;document.querySelector('#available').textContent=`${n} questions available. This quiz will have up to ${state.count}.`}cat.onchange=update;count.onchange=update;update();document.querySelector('#start').onclick=start}
function start(){let pool=questions.filter(q=>state.category==='All topics'||q[0]===state.category);state.round=weightedQuestions(pool,state.count,saved().questionStats||{}).map(q=>({...{category:q[0],question:q[1],explanation:q[4],position:q[5]},options:shuffled(q[2].map((text,i)=>({text,correct:i===q[3]})))}));state.index=0;state.score=0;state.answers=[];state.selected=null;renderQuestion()}
function positionDiagram(question, explicit){
const q=question.toLowerCase();
const checks=[
[/what does qb stand|quarterback distinct/, 'offense',7],
[/what does rb stand|what does hb stand|role best describes a running back/, 'offense',8],
[/what does fb stand|distinguishes a fullback/, 'offense',8],
[/what does wr stand|wide receiver from an offensive guard/, 'offense',0],
[/what does te stand|what makes a tight end/, 'offense',6],
[/what does ol stand/, 'offense',3],
[/center.s primary role|center.s distinctive job/, 'offense',3],
[/offensive guards usually|what is a guard.s usual job/, 'offense',2],
[/offensive tackles usually|offensive tackle from a guard/, 'offense',1],
[/what does dl stand/, 'defense',1],
[/what does dt stand|defensive tackle.s usual role/, 'defense',2],
[/what is a nose tackle|distinguishes a nose tackle/, 'defense',2],
[/what does de stand|defensive end commonly/, 'defense',0],
[/what does lb stand|what makes a linebacker.s role/, 'defense',5],
[/what does mlb stand|distinguishes a middle linebacker/, 'defense',5],
[/what does olb stand|distinguishes an outside linebacker/, 'defense',4],
[/what does db stand/, 'defense',8],
[/what does cb stand|cornerback commonly responsible/, 'defense',7],
[/what does fs stand|free safety commonly/, 'defense',9],
[/what does ss stand|strong safety commonly/, 'defense',10],
[/what is a nickelback/, 'nickel',6],
[/placekicker normally/, 'kick',9],
[/punter.s distinctive job/, 'punt',10],
[/holder usually/, 'kick',10],
[/long snapper.s main job/, 'kick',3],
[/punt returner normally/, 'return',10],
[/kickoff returner normally/, 'return',10],
[/gunner commonly/, 'punt',0]
];
const match=explicit ? [null,...explicit] : checks.find(([pattern])=>pattern.test(q));if(!match)return '';
const [,side,target]=match;
// Positions are illustrative. The marked player can align elsewhere in a real formation.
const offense=[[8,65],[30,59],[40,59],[50,59],[60,59],[70,59],[80,59],[50,73],[58,84],[92,65],[16,73]];
const defense=[[25,43],[42,43],[52,43],[70,43],[32,31],[50,31],[68,31],[10,23],[90,23],[37,12],[63,12]];
const nickel=[[25,43],[42,43],[52,43],[70,43],[42,31],[58,31],[73,26],[10,23],[90,23],[37,12],[63,12]];
const kick=[[8,59],[30,59],[40,59],[50,59],[60,59],[70,59],[80,59],[20,59],[90,59],[43,85],[50,76]];
const punt=[[8,59],[30,59],[40,59],[50,59],[60,59],[70,59],[80,59],[20,59],[90,59],[58,70],[50,88]];
const fullback=offense.map(p=>[...p]);fullback[7]=[50,71];fullback[8]=[50,79];fullback[10]=[50,88];
const nose=defense.map(p=>[...p]);nose[2]=[50,43];
const safety=defense.map(p=>[...p]);safety[10]=[63,25];
const returns=[[8,43],[18,43],[27,43],[36,43],[45,43],[54,43],[63,43],[72,43],[81,43],[90,43],[50,12]];
let lineLabel=(q.includes('kickoff')||side==='kickreturn')?'REFERENCE LINE':'LINE OF SCRIMMAGE';
let points=side==='defense'?defense:side==='nose'?nose:side==='safety'?safety:side==='nickel'?nickel:side==='fullback'?fullback:side==='kick'?kick:side==='punt'?punt:(side==='return'||side==='kickreturn')?returns:offense;
let isDefense=side==='defense'||side==='nickel'||side==='return'||side==='kickreturn'||side==='nose'||side==='safety';
let opponents=isDefense?offense:defense;
let opposing=opponents.map(([x,y])=>`<text x="${x}" y="${y+1.5}" text-anchor="middle" class="position-symbol">${isDefense?'O':'X'}</text>`).join('');
let marks=points.map(([x,y],i)=>i===target?`<g><circle cx="${x}" cy="${y}" r="3.9" class="position-target"/><text x="${x}" y="${y+1.5}" text-anchor="middle">?</text></g>`:`<text x="${x}" y="${y+1.5}" text-anchor="middle" class="position-symbol">${isDefense?'X':'O'}</text>`).join('');
return `<figure class="position-diagram"><figcaption>Typical alignment: <strong>?</strong> marks the position in the question</figcaption><svg viewBox="0 0 100 100" role="img" aria-label="Typical formation with the position in the question marked by a question mark"><line x1="3" y1="51" x2="97" y2="51" class="position-line"/>${opposing}${marks}<text x="4" y="49" class="position-label">${lineLabel}</text></svg><small>O: offense or kicking team. X: defense or return team. Alignments vary by play and personnel.</small></figure>`
}
function renderQuestion(){let q=state.round[state.index],n=state.round.length;app.innerHTML=`<div class="quiz-wrap"><div class="quiz-top"><button class="back" id="quit">← EXIT QUIZ</button><span>QUESTION ${String(state.index+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}</span></div><div class="progress"><span style="width:${(state.index+1)/n*100}%"></span></div><div class="question-meta"><span>${q.category.toUpperCase()}</span></div><h1 class="question-title">${q.question}</h1>${positionDiagram(q.question,q.position)}<div id="feedback"></div><p class="question-hint">PICK THE BEST ANSWER</p><div class="options">${q.options.map((o,i)=>`<button class="option" data-index="${i}"><span class="option-letter">${'ABCD'[i]}</span><span>${o.text}</span><span class="option-mark">↗</span></button>`).join('')}</div></div>`;document.querySelector('#quit').onclick=setup;document.querySelectorAll('.option').forEach(b=>b.onclick=()=>answer(Number(b.dataset.index)))}
function answer(i){if(state.selected!==null)return;state.selected=i;let q=state.round[state.index],correct=q.options[i].correct;if(correct)state.score++;else{let data=saved();data.questionStats=data.questionStats||{};let stats=data.questionStats[q.question]||{misses:0};stats.misses=(Number(stats.misses)||0)+1;data.questionStats[q.question]=stats;save(data)}state.answers.push({question:q.question,correct,answer:q.options.find(o=>o.correct).text,explanation:q.explanation});document.querySelectorAll('.option').forEach((b,j)=>{b.disabled=true;if(q.options[j].correct)b.classList.add('correct');else if(j===i)b.classList.add('incorrect')});document.querySelector('#feedback').innerHTML=`<div class="feedback ${correct?'':'miss'}"><div class="feedback-title">${correct?'Correct':'Incorrect'}</div><p>${q.explanation}</p></div><button class="btn primary next" id="next">${state.index===state.round.length-1?'See your results':'Next question'} <span>→</span></button>`;document.querySelector('#next').onclick=()=>{state.index++;state.selected=null;if(state.index===state.round.length)results();else renderQuestion()}}
function results(){let n=state.round.length,percent=Math.round(state.score/n*100);let s=saved();s.history=[{score:state.score,total:n,date:Date.now()},...(s.history||[])].slice(0,50);save(s);app.innerHTML=`<div class="results"><h1>Quiz results</h1><div class="result-score"><strong>${percent}<small>%</small></strong><div><b>${state.score} OF ${n} CORRECT</b></div></div><div class="result-actions"><button class="btn primary" id="again">Take another quiz <span>↗</span></button><a href="#learn" class="text-link">Visit the field guide →</a></div><div class="section-heading"><div><h2>Review answers</h2></div></div><div class="review">${state.answers.map((a,i)=>`<details ${!a.correct?'open':''}><summary><span class="review-icon ${a.correct?'':'wrong'}">${a.correct?'✓':'×'}</span><span>${i+1}. ${a.question}</span><span>+</span></summary><div><b>BEST ANSWER: ${a.answer}</b><p>${a.explanation}</p></div></details>`).join('')}</div></div>`;document.querySelector('#again').onclick=setup}
function learn(){app.innerHTML=`<div class="page-head"><h1>Field guide</h1><p>Football terms, formations, play concepts, and Xbox controls.</p></div><div class="guide-intro"><div><b>About the diagrams</b><p>These diagrams are simplified teaching aids, not exact in-game play art. Coverage can be disguised, and controls can vary by settings. Confirm calls and button prompts in game.</p></div></div><div class="lessons">${lessons.map(l=>`<article class="lesson"><div class="lesson-copy"><div class="eyebrow dark">${l.tag}</div><h2>${l.title}</h2><p>${l.text}</p><div class="lesson-tip"><b>Note</b><p>${l.tip}</p></div></div>${diagram(l.diagram)}</article>`).join('')}</div><div class="guide-end"><a href="#quiz" class="btn primary">Start a quiz</a></div>`}
function route(){let page=location.hash.slice(1)||'home';if(!['home','quiz','learn'].includes(page))page='home';document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===page));({home,quiz:setup,learn})[page]();window.scrollTo(0,0)}window.addEventListener('hashchange',route);route();
