const $=s=>document.querySelector(s);
let left,dodges,fails,start,run=0,done,expired,sure,off=()=>{};
const say=m=>$('#msg').textContent=m;
const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run)fn()},ms)};
function fail(m){fails++;left=Math.max(1,left-15);draw();say(m)}
function draw(){$('#clock').textContent=String(left/60|0).padStart(2,'0')+':'+String(left%60).padStart(2,'0')}
function show(title,body){off();off=()=>{};$('#stage').innerHTML='<h2>'+title+'</h2>'+body;say('')}
setInterval(()=>{if(done)return;left-=Math.random()<.15?4:1;if(left<=0){left=7;say('Deadline extended by 7 seconds. You’re welcome.')}draw()},1000);

function roll(){
 const goal=String(100000+Math.random()*899999|0);let typed='',slipped=false;
 show('Enter your roll number',`<p>Our records say it’s <b>${goal}</b>. One digit at a time.</p><div class="big" id="v"></div><p>Digit <span id="i"></span> of 6: <b class="big" id="d"></b></p><input type="range" id="r" min="0" max="9" value="0" aria-label="Digit"><p><button id="n">Lock digit</button></p>`);
 const r=$('#r');
 const paint=()=>{$('#v').textContent=[...typed.padEnd(6,'_')].join(' ');$('#i').textContent=Math.min(typed.length+1,6);$('#d').textContent=r.value};
 r.oninput=paint;
 r.onchange=()=>{if(!slipped&&typed.length%2){slipped=true;r.value=+r.value<9?+r.value+1:8;paint();say('Oops. The slider slipped.')}};
 $('#n').onclick=()=>{
  if(r.value===goal[typed.length])typed+=r.value;
  else{typed='';fail('Wrong digit. Enter the whole roll number again.')}
  r.value=0;slipped=false;paint();
  if(typed.length===6){say('Accepted. Reluctantly.');$('#n').disabled=true;later(upload,1500)}
 };
 paint();
}
function upload(){
 show('Attach your assignment','<p>final_FINAL_v7_actually_final.pdf</p><progress id="p" max="100" value="0" aria-label="Upload progress"></progress><p class="big" id="v">0%</p><div id="lane"><button id="n">Upload file</button></div>');
 const b=$('#n');let runs=0;
 const flee=()=>{runs++;b.style.left=Math.random()*55+'%';b.style.top=runs%2?'0':'65%';say(['Nope.','Too slow.','Upload denied.','Nearly.','One more.','Fine. Click it.'][runs-1])};
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&runs<6)flee()};
 b.onclick=()=>{
  if(runs<6)return flee();
  $('#n').disabled=true;let x=0,fell=0;
  const step=()=>{x=Math.min(99,x+3);$('#p').value=x;$('#v').textContent=x+'%';
   if(x<99)return later(step,70);
   if(fell<2){later(()=>{x=9;fail(['Your PDF was too PDF. Retrying.','Wi-Fi noticed you’re in a hurry.'][fell++]);later(step,900)},2000)}
   else later(pledge,2000)};
  step();
 };
}
function terms(){
 let n=0;
 show('Accept the terms','<p>I agree that my laptop may update at any moment and that “5 minutes” of work means 3 hours.</p><label><input type="checkbox" id="c"> I agree</label><p><button id="n">Continue</button></p>');
 const c=$('#c');
 c.onchange=()=>{if(c.checked&&n<3){n++;later(()=>{c.checked=false;say(['Did you read it though?','Read it slower.','Okay, last time. Promise.'][n-1])},500)}};
 $('#n').onclick=()=>c.checked?captcha():fail('You must agree. Freely. Or else.');
}
function captcha(){
 let ok=0;
 show('Prove you’re a student','<p id="q">Select all squares containing your free time.</p><div class="grid">'+'<button aria-pressed="false" aria-label="Empty square"></button>'.repeat(9)+'</div><button id="n">Verify</button>');
 const g=[...document.querySelectorAll('.grid button')];
 g.forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
 $('#n').onclick=()=>{
  if(g.some(b=>b.getAttribute('aria-pressed')==='true')){fail('You’re a student. You have no free time.');g.forEach(b=>b.setAttribute('aria-pressed',false))}
  else if(!ok++){$('#q').textContent='Now select all squares containing your sleep schedule.';say('Too confident. One more.')}
  else if(!expired){expired=true;expire()}
  else still();
 };
}
function pledge(){
 let helped=0,armed=true;
 show('Sign the declaration','<p>Type <b>I did this myself</b>. Pasting is disabled.</p><input id="t" autocomplete="off" aria-label="Declaration"><p><button id="n">Sign</button></p>');
 const t=$('#t');
 t.onpaste=e=>{e.preventDefault();say('Nice try.')};
 t.oninput=()=>{if(t.value.length<15)armed=true;else if(armed&&helped<2){armed=false;t.value=['I copied this from That Nerd','That Nerd did this, not me'][helped];say(['Autocorrect fixed it for you.','Autocorrect fixed it again.'][helped++])}};
 $('#n').onclick=()=>t.value.trim().toLowerCase()==='i did this myself'?terms():fail('Honesty check failed. Type it exactly.');
}
function expire(){
 show('Session expired','<p>You were too slow, so we logged you out. Your progress is very safe. We deleted it.</p><button id="n">Log in again</button>');
 $('#n').onclick=roll;
}
function still(){
 let s=6,resets=0;
 show('Verifying','<p>Don’t touch anything. No mouse, keys or screen.</p><p class="big" id="v">6</p>');
 const poke=()=>{if(s<6&&resets<5){s=6;$('#v').textContent=s;fail(['You moved.','I saw that.','Hands off.','Breathing is fine. Touching isn’t.','Ugh. Last warning.'][resets++])}};
 const ev=['pointermove','pointerdown','keydown','wheel'];
 ev.forEach(e=>addEventListener(e,poke));
 off=()=>ev.forEach(e=>removeEventListener(e,poke));
 const tick=()=>{$('#v').textContent=--s;s>0?later(tick,1000):submit()};
 later(tick,1000);
}
function submit(){
 sure=0;$('#ask b').textContent='Are you sure you don’t want to not submit?';
 show('Just press submit','<p>That’s it. One button.</p><div id="arena"><button id="go">Submit</button></div>');
 const b=$('#go');
 const decoy=label=>{const d=document.createElement('button');d.className='decoy';d.textContent=label;d.style.left=Math.random()*70+'%';d.style.top=Math.random()*75+'%';d.onclick=()=>fail('That one was decorative.');$('#arena').prepend(d)};
 const flee=()=>{dodges++;b.style.left=Math.random()*70+'%';b.style.top=Math.random()*75+'%';b.style.transform='scale('+Math.max(.7,1-dodges*.03)+')';
  if(dodges===3||dodges===6)decoy('Submit');if(dodges===9)decoy('Subrnit');
  say(['Missed.','So close.','Skill issue.','Your classmate submitted yesterday.','Is your mouse okay?','The clock is still running.','Almost had it.','Fine. I’m tired.','I lied.','Still lying.','Okay, this is sad.','Truce. Press it.'][Math.min(dodges,12)-1])};
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&dodges<12)flee()};
 b.onclick=()=>dodges<12?flee():$('#ask').showModal();
}
setInterval(()=>{if(!done)$('#nag').textContent=['Your classmate submitted 3 days early.','Professor is typing…','Laptop battery: 4%.','Update available. Restarting soon.','Group member: “bro send me yours”'][Math.random()*5|0]},7000);
$('#a').onclick=()=>{$('#ask').close();fail('Submission cancelled. Or not cancelled. Press Submit again.')};
$('#b').onclick=()=>{if(!sure++){$('#ask b').textContent='Would you like to undo not cancelling?';$('#ask').append($('#a'))}else reveal()};

function reveal(){
 run++;done=true;off();$('#nag').textContent='';if($('#ask').open)$('#ask').close();
 $('#stage').innerHTML=`<div class="stamp">NOT SUBMITTED</div><h2>It was a prank.</h2><p><b>Nothing was uploaded. Open your college’s real portal and submit your assignment now.</b></p><p>You spent ${(Date.now()-start)/1000|0} seconds here, chased the button ${dodges} times and got rejected ${fails} times.</p><button id="again">Suffer again</button>`;
 say('');$('#again').onclick=begin;
}
function begin(){run++;done=false;left=300;dodges=fails=0;expired=false;start=Date.now();draw();roll()}
begin();
