/* V9: scene identity and a quiet, continuous visual field. No hardware output. */
(() => {
const copy={
 'EEG before & after':'脑电前后测','A moment for yourself.':'留一点时间给自己。',
 'Light in progress':'光照进行中','Remaining':'剩余时间','Session paused':'本次已暂停',
 'Session preview':'体验演示','Follow your own pace.':'跟随自己的节奏。',
 'Light & sound':'光照与声音','Sound & guidance':'音乐与语音引导',
 'Light settings':'光照参数','Voice guidance':'语音引导','Session details':'本次体验详情',
 'A quiet moment.':'片刻安静。','Prepare your next step.':'为下一步做好准备。',
 'Come back to the present.':'回到当下。','Take a little space.':'留一点呼吸的空间。',
 'Music on':'音乐已开启','Music off':'音乐已关闭','End':'结束','Plan controls':'方案操作','About this plan':'关于本次方案',
 'Light session visuals':'光照体验动态视觉','EEG + light + EEG':'脑电前测＋光照＋后测'
};
Object.assign(window.BLI18n.dictionary,copy);
const tr=s=>window.BLI18n?.t(s)||s;
function sceneMark(kind,small=false){
 if(!small&&['fatigue','focus','meditation','rest'].includes(kind))return `<span class="scene-vignette" aria-hidden="true"><img src="assets/vignette-${kind}-20261207.png" alt="" width="1280" height="1280" decoding="async"></span>`;
 const paths={
 daily:'<path class="symbol-secondary" d="M14 40h12l7-15 12 30 8-21 5 6h8"/>',
 fatigue:'<path d="M18 47q22-31 44 0M24 54q16-23 32 0"/><path class="symbol-secondary" d="M29 28q11-7 22 0M31 60q9-10 18 0"/><circle class="symbol-core" cx="40" cy="39" r="3"/>',
 focus:'<path d="M29 18H18v11m33-11h11v11M18 51v11h11m33-11v11H51"/><circle class="symbol-secondary" cx="40" cy="40" r="12"/><circle class="symbol-core" cx="40" cy="40" r="3"/>',
 meditation:'<path d="M40 17C27 30 28 45 40 55C52 45 53 30 40 17Z"/><path class="symbol-secondary" d="M19 31c1 20 8 28 21 24C37 40 30 33 19 31Zm42 0c-1 20-8 28-21 24C43 40 50 33 61 31Z"/><path d="M24 61q16 6 32 0"/>',
 rest:'<path d="M48 19a23 23 0 1 0 13 34A25 25 0 0 1 48 19Z"/><path class="symbol-secondary" d="M56 22v10m-5-5h10"/>',
 music:'<path d="M21 44v-6a19 19 0 0 1 38 0v6"/><path class="symbol-secondary" d="M21 39h5v19h-5a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5Zm38 0h-5v19h5a5 5 0 0 0 5-5v-9a5 5 0 0 0-5-5Z"/>',
 light:'<circle cx="40" cy="40" r="14"/><circle class="symbol-core" cx="40" cy="40" r="4"/><path class="symbol-secondary" d="M40 15v5m0 40v5M15 40h5m40 0h5M22 22l4 4m28 28 4 4M22 58l4-4m28-28 4-4"/>'
 };
 return `<span class="v9-mark v9-mark-${kind} ${small?'v9-mark-small':''}" aria-hidden="true"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle class="symbol-wash" cx="40" cy="40" r="32"/>${paths[kind]||paths.light}</svg></span>`;
}
sceneHome=function(){
 const tile=(kind,title,sub,a,v='')=>button(`<span class="v9-scene-copy"><strong>${title}</strong><small>${sub}</small></span>${sceneMark(kind)}`,a,v,`v9-scene v9-scene-${kind}`);
 return `<section class="v9-home-intro"><p>Hello, welcome back.</p><h1>How awake<br>do you feel?</h1>${spectralField('v9-home-field')}</section>
 <div class="awake-checkin home-checkin" role="group" aria-label="How awake you feel">${[['awake','sun','Awake'],['sleepy','moon','A little sleepy'],['unsure','neutral','Not sure']].map(([v,i,t])=>button(`<span class="awake-option-icon">${icon(i)}</span><span class="awake-option-label">${t}</span><span class="awake-selection" aria-hidden="true">${icon('check')}</span>`,'awake',v,'awake-option',`aria-pressed="${R.awakeFeeling===v}"`)).join('')}</div><p class="caption awake-response" role="status">${R.awakeFeeling?'Thanks for sharing. Choose any scene below.':''}</p>
 ${R.active?`<section class="resume-card">${button(`${icon('play')} Continue session`,'resume')}</section>`:''}
 <section class="v9-scenes" aria-label="Main functions">${tile('daily','Daily brain monitoring','EEG only','quick')}
 <div class="v9-scene-group"><div class="v9-group-heading"><h2>Monitoring + light</h2><span>EEG before & after</span></div>
 ${tile('fatigue','Fatigue check','EEG + NIR','scene','fatigue')}
 <div class="v9-guidance-pair">${tile('focus','Focus guidance','EEG + NIR','scene','focus')}${tile('meditation','Meditation guidance','EEG + NIR','scene','meditation')}</div></div>
 ${tile('rest','Rest light','Light only · No EEG','rest')}</section>
 ${button(`${icon('book')}<span><strong>Everyday brain states</strong></span>${icon('arrow')}`,'view','learn','learn-entry')}`;
};
function pinnedPlan(){return ['result','personal-plan'].includes(R.screen)&&!R.lightOnly&&usableBands()&&R.connected;}
recommendations=function(){
 if(R.lightOnly||!usableBands()||!R.connected)return '';
 return `<section class="spectral-recommendations v9-compact-plan"><div class="recommend-title"><h2>Your personalized plan</h2><span>Preview</span></div><div class="v9-plan-options">
 <article class="v9-plan-option">${sceneMark('music',true)}<div class="v9-plan-copy"><h3>Personalized music</h3><dl><div><dt>Track</dt><dd>—</dd></div><div><dt>Rhythm</dt><dd>— <small>Hz</small></dd></div></dl></div></article>
 <article class="v9-plan-option">${sceneMark('light',true)}<div class="v9-plan-copy"><h3>Personalized light</h3><dl><div><dt>Wavelength</dt><dd>810 <small>nm</small></dd></div><div><dt>Pulse frequency</dt><dd>— <small>Hz</small></dd></div></dl></div></article>
 </div>${musicSwitch()}${pinnedPlan()?'':button(`${icon('play')}<span>${R.musicEnabled?'Start light & music':'Start light'}</span>`,'personal-start','','primary')}${disclosure('About this plan','<p>Plans await algorithm confirmation. No audio track or light dose is generated.</p>')}</section>`;
};
const oldActionBar=sessionActionBar;
sessionActionBar=function(){
 if(pinnedPlan())return `<footer class="session-action-bar v9-plan-action-bar" aria-label="Plan controls">${button(`${icon('play')}<span>${R.musicEnabled?'Start light & music':'Start light'}</span>`,'personal-start','','primary')}</footer>`;
 if(!['light','personal-session'].includes(R.screen))return oldActionBar();
 const personal=R.screen==='personal-session';
 return `<footer class="session-action-bar v9-player-action-bar" aria-label="Session controls"><div class="v9-player-controls"><div class="v9-player-side">${R.lightOnly?'':button(`${icon('sound')}<small>${R.musicEnabled?'On':'Off'}</small>`,'music-toggle','','v9-player-music',`aria-label="${R.musicEnabled?'Music on':'Music off'}" aria-pressed="${R.musicEnabled}"`)}</div>${button(icon(R.paused?'play':'pause'),'pause','','v9-player-pause',`aria-label="${R.paused?'Resume':'Pause'}"`)}${button(`${icon('close')}<small>${R.lightOnly?'End early':'End'}</small>`,personal?'personal-end':'end','','v9-player-end')}</div>${button(`${icon('shield')}<span>Stop if uncomfortable</span>`,personal?'personal-stop':'safety',personal?'':'user','session-safety-stop')}</footer>`;
};
function immersiveSession(personal=false){
 const guided=!personal&&isGuided(),kind=R.lightOnly?'rest':R.scene==='daily'?'rest':R.scene;
 const title=R.lightOnly?'Rest light':slug().title,part=R.guideStep||0;
 const headlines={fatigue:'A moment for yourself.',focus:'Prepare your next step.',meditation:'Come back to the present.',rest:'Take a little space.'};
 return `<section class="immersive-session v9-${kind}" data-immersive-kind="${kind}">
 <div class="immersive-heading"><span class="immersive-scene-icon">${sceneMark(kind,true)}</span><h1>${title}</h1><span class="session-demo">Session preview</span></div>
 <div class="immersive-visual"><canvas data-light-field="${kind}" aria-hidden="true"></canvas><div class="immersive-time"><span>${R.paused?'Session paused':'Remaining'}</span><strong id="${personal?'personal-clock':'light-clock'}">${personal?(shortTiming?clock(Math.max(0,testStepSeconds-R.elapsed)):'—'):clock(Math.max(0,lightSeconds()-R.elapsed))}</strong><p>${R.paused?'Paused':headlines[kind]||headlines.rest}</p></div></div>
 <div class="immersive-body">${guided?`<section class="immersive-guidance"><div class="immersive-step-heading"><h2>${guidanceConfig[R.scene].steps[part][0]}</h2><span>${part+1} / 3</span></div><ol class="guide-progress" aria-label="Guidance steps">${guidanceConfig[R.scene].steps.map((p,i)=>`<li class="${i===part?'current':''}" ${i===part?'aria-current="step"':''}><span>${i<part?icon('check'):i+1}</span></li>`).join('')}</ol><p class="guide-voice-status" role="status">${({playing:'Voice playing',paused:'Voice paused',ended:'Voice segment complete',error:'Voice unavailable',unavailable:'Voice unavailable'})[R.guideVoice]||'Ready to listen'}</p><div class="guide-voice-controls">${button(`${icon(R.guideVoice==='playing'?'pause':'play')}<span>${R.guideVoice==='playing'?'Pause voice':R.guideVoice==='paused'?'Resume voice':'Play voice'}</span>`,'guide-voice','toggle','secondary',R.paused?'disabled':'')}${button(`${icon('replay')}<span>Replay</span>`,'guide-voice','replay','secondary',R.paused?'disabled':'')}</div>${R.guideVoiceError?'<p role="alert">Voice could not play. Use the transcript or try again.</p>':''}${disclosure('View voice transcript',`<p>${guidanceConfig[R.scene].steps[part][1]}</p>`)}${button(part<2?'Next guidance segment':'Finish guidance & start after check',part<2?'guide-next':'guide-finish','','text-link',R.paused?'disabled':'')}</section>`:''}
 ${disclosure('Light settings',lightFields()+row('Temperature','Monitoring · Demo')+row('Driver current','Normal · Demo')+'<p>Audio and light output are not connected in this preview.</p>')}
 </div></section>`;
}
const oldMain=main;
main=function(){
 if(R.screen==='light')return immersiveSession();if(R.screen==='personal-session')return immersiveSession(true);
 const html=oldMain();if(R.screen!=='result')return html;
 const t=document.createElement('template');t.innerHTML=html;
 const plan=t.content.querySelector('.v9-compact-plan'),metrics=t.content.querySelector('.report-metric-grid');
 if(plan&&metrics)metrics.before(plan);return t.innerHTML;
};

/* Canvas geometry uses stable points and slow motion; no flicker or strobing. */
let field=null,frame=0,phase=0,last=0,previous=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function syncField(){
 field?.observer.disconnect();field?.visibility.disconnect();field=null;cancelAnimationFrame(frame);
 const canvas=document.querySelector('[data-light-field]');if(!canvas||['rest','meditation'].includes(canvas.dataset.lightField))return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const kind=canvas.dataset.lightField,points=Array.from({length:850},(_,i)=>({u:(i*.61803398875)%1,v:(i*.41421356237)%1,z:(i*.754877666)%1}));
 const observer=new ResizeObserver(()=>size());
 const visibility=new IntersectionObserver(entries=>{if(field?.canvas===canvas)field.visible=entries[0].isIntersecting;});
 field={canvas,ctx,kind,points,observer,visibility,visible:false,w:0,h:0};visibility.observe(canvas);
 function size(){if(!field||field.canvas!==canvas)return;const rect=canvas.getBoundingClientRect();field.w=rect.width;field.h=rect.height;const d=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(rect.width*d);canvas.height=Math.round(rect.height*d);ctx.setTransform(d,0,0,d,0,0);drawField();}
 observer.observe(canvas);size();last=0;previous=0;frame=requestAnimationFrame(loop);
}
function drawField(){
 if(!field)return;const {ctx:c,w,h,kind,points}=field;if(!w||!h)return;
 c.clearRect(0,0,w,h);const cx=w/2,cy=h*.49,unit=Math.min(w,h)*.39,t=phase;
 const light=theme()==='light';
 const rgb=kind==='fatigue'?[191,157,255]:kind==='focus'?[119,187,255]:kind==='rest'?[250,135,187]:[191,157,255];
 const glow=c.createRadialGradient(cx,cy,unit*.35,cx,cy,unit*1.32);glow.addColorStop(0,'rgba(110,80,210,0)');glow.addColorStop(.63,`rgba(${rgb},${light?.08:.13})`);glow.addColorStop(1,'rgba(100,80,200,0)');c.fillStyle=glow;c.fillRect(0,0,w,h);
 c.save();c.translate(cx,cy);
 {
  // A projected torus: open aperture for focus, gently spreading lens for fatigue.
  const tilt=kind==='focus'?.34:.57,rot=t*.045;
  for(let j=0;j<38;j++){
   const b=j/38*Math.PI*2;c.beginPath();
   for(let i=0;i<=140;i++){
    const a=i/140*Math.PI*2,r=unit*(.80+.15*Math.cos(b)),x=r*Math.cos(a),y=r*Math.sin(a),z=unit*.23*Math.sin(b);
    const yy=y*Math.cos(tilt)+z*Math.sin(tilt),xx=x*Math.cos(rot)-yy*Math.sin(rot),yyy=x*Math.sin(rot)+yy*Math.cos(rot);
    i?c.lineTo(xx,yyy):c.moveTo(xx,yyy);
   }
   c.strokeStyle=`rgba(${j%7===0?'244,196,255':rgb},${light?.2:.11+(Math.sin(b)+1)*.12})`;c.lineWidth=j%7===0?1:.55;c.stroke();
  }
 }
 for(let i=0;i<points.length;i++){
  const p=points[i],a=p.u*Math.PI*2+t*.024,r=unit*(.73+p.v*.44);
  const x=Math.cos(a)*r,y=Math.sin(a)*r*.88;
  c.globalAlpha=(light?.3:.25)+p.z*.5;c.fillStyle=i%15===0?'#ffc7dc':i%3===0?'#a3dbff':'#d3beff';c.beginPath();c.arc(x,y,p.z>.94?1.15:.5,0,Math.PI*2);c.fill();
 }
 c.restore();c.globalAlpha=1;
}
function loop(now){
 if(!field)return;
 const moving=!motion.matches&&!R.paused&&!R.modal;
 if(!document.hidden&&field.visible){
  if(moving&&previous)phase+=Math.min(now-previous,65)/1000;
  if((moving||!last)&&now-last>=40){drawField();last=now;}
 }
 previous=now;frame=requestAnimationFrame(loop);
}
const oldRender=render;
let modalReturnFocus=null;
function focusKey(el){return el?.closest('[data-a]')?{a:el.closest('[data-a]').dataset.a,v:el.closest('[data-a]').dataset.v}:null;}
function restoreControl(key){
 if(!key)return;
 const items=[...document.querySelectorAll('.phone [data-a]')];
 const target=items.find(el=>el.dataset.a===key.a&&el.dataset.v===key.v)||items.find(el=>el.dataset.a===key.a);
 if(target&&!target.disabled)target.focus({preventScroll:true});
}
render=function(preserve=false){
 const previousPhone=document.querySelector('.phone'),previousScreen=previousPhone?.dataset.screen;
 const active=document.activeElement,hadFocus=previousPhone?.contains(active),key=focusKey(active);
 const previousScroll=previousPhone?.querySelector('.phone-main')?.scrollTop||0;
 const hadModal=!!previousPhone?.querySelector('.modal');
 const expanded=previousScreen===R.screen?[...previousPhone?.querySelectorAll('details[open]')||[]].map(el=>el.querySelector('summary')?.textContent.trim()):[];
 if(R.modal&&!hadModal)modalReturnFocus=key;
 oldRender(preserve);
 // Header and content share one scroll surface; the action bar remains outside it.
 const scrollSurface=document.querySelector('.phone-main');
 const header=document.querySelector('.phone>.app-header');
 if(scrollSurface&&header){scrollSurface.prepend(header);if(preserve)scrollSurface.scrollTop=previousScroll;}
 for(const el of document.querySelectorAll('.phone details'))if(expanded.includes(el.querySelector('summary')?.textContent.trim()))el.open=true;
 if(R.modal){
  for(const el of document.querySelectorAll('.phone>.app-header,.phone>.phone-main,.phone>.app-nav,.phone>.session-action-bar'))el.inert=true;
 }else if(hadModal){restoreControl(modalReturnFocus);modalReturnFocus=null;}
 else if(hadFocus&&previousScreen!==R.screen){
  const target=document.querySelector('.phone-main h1')||document.querySelector('.phone-main');
  target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});
 }else if(hadFocus)restoreControl(key);const phone=document.querySelector('.phone'),session=['light','personal-session'].includes(R.screen);
 const kind=session?(R.lightOnly||R.scene==='daily'?'rest':R.scene):'';
 phone?.classList.toggle('v9-immersive-phone',session);
 phone?.classList.toggle('v9-fluid-phone',['rest','meditation'].includes(kind));
 syncField();window.BLFluidField?.sync(phone,kind,()=>({paused:R.paused||!!R.modal,light:theme()==='light'}));
};
render(true);
})();
