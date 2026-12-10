/* December 10 review: distinct branches, real durations, clear before/after results.
 * Device, EEG and algorithm data remain simulated; review controls stay outside the phone.
 */
(() => {
const zh={
 'Daily monitoring':'日常监测','Rest & light':'休息光照','Before check':'前测','After check':'后测',
 'Fit & prepare':'佩戴与准备','Headset contacts':'佩戴接触检查','Contact ready':'接触正常',
 'Keep hair clear of all three contacts.':'请将头发移开，确保三个触点贴合。',
 'How long did you sleep last night?':'昨晚睡了多久？','Optional · You can skip this.':'选填，可跳过。',
 'Current brain state':'此刻脑状态','Brain activity recorded':'脑电活动已记录',
 'Your before check':'前测结果','Your after check':'后测结果','This recording':'本次脑波',
 'View recording details':'查看详细记录','View before & after records':'查看前后记录',
 'Finish & return to Today':'完成并返回今日','Repeat before check':'重新前测','Repeat after check':'重新后测',
 'Check fit & repeat':'调整佩戴并重测','No assessment is available for this recording.':'本次数据暂无法用于评估。',
 'Adjust the contacts, then repeat this check.':'请调整触点，再重新进行本阶段检测。',
 'Your earlier stages are kept.':'已完成的阶段会保留。','Recording interrupted':'检测已中断',
 'Before recording':'前测记录','After recording':'后测记录','Recorded':'已记录',
 'Not completed':'未完成','Not provided':'未填写','How tired do you feel?':'此刻有多疲劳？',
 'Optional check-in':'可选自评','Skip this check-in':'跳过本次自评','Saved with this recording':'已随本次记录保存',
 'Not tired':'不疲劳','Slightly tired':'轻微疲劳','Moderately tired':'中度疲劳','Quite tired':'比较疲劳','Very tired':'非常疲劳',
 'Music & light':'音乐与光照','Music duration':'音乐时长','Matches this light session':'与本次光照时长一致',
 'Continue to after check':'结束光照，进入后测','End & return to Today':'结束并返回今日',
 'End light early?':'提前结束光照？','Light and music will stop. Choose your next step.':'光照与音乐将停止，请选择下一步。',
 'End & keep recording':'结束并保留记录','Pulse frequency':'脉冲频率','Wavelength':'光源波长',
 'Measurement ready':'准备测量','Collecting':'采集中','Continue when contacts are ready.':'接触正常后即可开始。',
 'Current fatigue':'当前疲劳程度','About your recording':'关于本次记录',
 'Take a short break before your next task.':'先休息片刻，再安排接下来的任务。',
 'Observe this recording alongside your daily history.':'结合日常记录，观察此刻的脑电活动。',
 'A recording of this moment, without a performance score.':'记录此刻的脑电活动，不作表现评分。',
 'No single conclusion is drawn.':'暂不作单一判断。','Sources differ':'信息暂不一致',
 'Restart this stage only. Light will not repeat.':'仅重测本阶段，不再重复光照。',
 'Ready for the after check.':'准备进行后测。','Before and after':'前测与后测',
 'After-check fit':'后测佩戴检查','No EEG is collected.':'本次不采集脑电。'
};
Object.assign(BLI18n.dictionary,zh);
const t=s=>BLI18n.t(s);
const existingHome=sceneHome;
sceneHome=function(){
 const template=document.createElement('template');template.innerHTML=existingHome();
 const daily=template.content.querySelector('.v9-scene-daily'),rest=template.content.querySelector('.v9-scene-rest');
 for(const [el,title,cls]of [[daily,'Daily monitoring','daily'],[rest,'Rest & light','rest']]){
  if(!el)continue;const section=document.createElement('section');section.className='review-home-group review-group-'+cls;
  section.innerHTML=`<h2>${title}</h2>`;el.before(section);section.append(el);
 }
 return template.innerHTML;
};
sleepView=function(){
 if(R.lightOnly||R.phase==='after')return '';
 const d=dailyContext();
 return `<section class="sleep-context review-sleep"><h2>How long did you sleep last night?</h2><p>Optional · You can skip this.</p><div class="sleep-options" role="group" aria-label="Last night’s sleep">${[['short','Less than 6 hours'],['normal','6–8 hours'],['long','More than 8 hours']].map(([v,label])=>button(label,'sleep-save',v,'secondary',`aria-pressed="${d?.value===v}"`)).join('')}</div>${button('Skip today','sleep-skip','','text-link')}</section>`;
};
function portrait(){return '<img class="review-wear-photo" src="assets/product-worn-model-20261113.png" alt="Model wearing the Brainlume headset" width="1182" height="656">';}
wearContacts=function(){
 const labels={offline:'Disconnected',checking:'Checking contact',waiting:'Waiting',ready:'Contact ready','needs-adjustment':'Adjust contact'};
 return `<section class="review-fit" aria-label="Headset contact check">${portrait()}<div class="review-fit-channels" role="status">${['Fp1','Fpz','Fp2'].map((name,i)=>{const state=fitContactState(i);return `<div class="review-contact ${state}"><strong>${name}</strong><span>${labels[state]}${icon(state==='ready'?'check':state==='checking'?'scan':'info')}</span></div>`;}).join('')}</div></section>`;
};
sessionRoute=function(){
 if(!R.full||R.lightOnly||!['wear','measure','self','result','light','complete'].includes(R.screen))return '';
 const stage=R.screen==='light'?1:R.phase==='after'||R.screen==='complete'?2:0;
 return `<ol class="review-stage-strip" aria-label="Session stages">${['Before check','Light Session','After check'].map((label,i)=>`<li class="${i===stage?'current':i<stage?'done':''}" ${i===stage?'aria-current="step"':''}><i></i><span>${label}</span></li>`).join('')}</ol>`;
};
quietMeasurement=function(){
 const part=Math.min(3,Math.floor(R.elapsed/periodSeconds)),open=part===0||part===3;
 return `${chips()}<section class="measurement-calm review-collection" aria-label="Collection guidance"><div class="measurement-eye" aria-hidden="true">${icon(open?'eye':'eyeClosed')}</div><h1>${open?'Eyes open':'Eyes closed'}</h1><p>${open?'Rest your gaze ahead.':'Stay comfortable. Let your eyes rest.'}</p><div class="calm-time"><strong id="period-clock">${clock(Math.max(0,periodSeconds-R.elapsed%periodSeconds))}</strong></div><progress id="review-period-progress" max="${periodSeconds}" value="${R.elapsed%periodSeconds}" aria-label="Collection progress"></progress><span>${R.paused?'Paused':'Collecting'}</span></section><div class="measurement-quality" role="status">${icon(fitReady()?'check':'info')}<span>${R.paused?'Paused':!R.connected?'Headset disconnected':R.contact==='bad'?'Adjust headset contact':'3 contacts ready'}</span></div>`;
};
const tickBase=tick;
tick=function(){tickBase();if(R.screen==='measure'){const el=document.getElementById('period-clock');if(el)el.textContent=clock(Math.max(0,periodSeconds-R.elapsed%periodSeconds));const p=document.getElementById('review-period-progress');if(p)p.value=R.elapsed%periodSeconds;}};
const recordBase=record;
record=function(){return {...recordBase(),lightElapsedSeconds:R.lightElapsedSeconds??null,attempts:(R.attempts||[]).map(x=>({...x}))};};
function saveCurrent(){const item=record();if(R.reviewSavedIndex!=null)R.saved[R.reviewSavedIndex]=item;else{R.saved.push(item);R.reviewSavedIndex=R.saved.length-1;}}
measurementDone=function(){
 if(!usableBands()||R.paused)return;
 R.elapsed=checkSeconds;R[R.phase==='after'?'afterDone':'beforeDone']=true;
 if(R.phase==='after'||!R.full){R.active=false;saveCurrent();}
 go(R.phase==='after'?'complete':'result');
};
endLight=function(early=false){
 stopGuideVoice();R.lightElapsedSeconds=early?Math.min(R.elapsed,lightSeconds()):lightSeconds();
 if(R.lightOnly){R.restActualSeconds=R.lightElapsedSeconds;R.restEndedEarly=early;R.active=false;R.paused=false;saveCurrent();go('complete');return;}
 R.phase='after';R.elapsed=0;R.paused=false;go('wear');
};
function readyForLight(){return R.full&&!R.lightOnly&&R.scene!=='daily'&&R.phase!=='after'&&!R.afterDone&&usableBands()&&!R.conflict;}
recommendations=function(){
 if(!readyForLight())return '';
 const card=(kind,title,fields)=>`<article class="review-plan-card">${icon(kind)}<h3>${title}</h3><dl>${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></article>`;
 return `<section class="review-plan" aria-label="Music & light"><div class="review-plan-grid">${card('sound','Personalized music',[['Track','—'],['Rhythm','— <small>Hz</small>']])}${card('sun','Personalized light',[['Wavelength','810 <small>nm</small>'],['Pulse frequency','— <small>Hz</small>']])}</div>${musicSwitch()}<p class="review-music-duration">${icon('clock')}<span>Music duration</span><strong>${shortTiming?testStepSeconds:slug().light} <span>${shortTiming?'s':'min'}</span></strong></p></section>`;
};
function checkin(){
 if(R.scene!=='fatigue'||!usableBands())return '';
 const rating=R.phase==='after'?R.afterRating:R.beforeRating;
 return disclosure('Optional check-in',`<p>How tired do you feel?</p><div class="review-checkin" role="group" aria-label="Fatigue rating">${fatigueChoices.map((label,i)=>button(`${fatigueFace(i+1)}<span>${i+1}</span>`,'review-rating',i+1,'review-rating',`aria-label="${label}" aria-pressed="${rating===i+1}"`)).join('')}</div><p class="review-rating-feedback" role="status">${rating?fatigueChoices[rating-1]:''}</p>${button('Skip this check-in','review-rating','skip','text-link')}`);
}
function resultHero(){
 const fatigue=R.scene==='fatigue',title=R.conflict?'Sources differ':fatigue?fatigueLevels[R.fatiguePreview][0]:'Brain activity recorded';
 const advice=R.conflict?'No single conclusion is drawn.':fatigue?fatigueLevels[R.fatiguePreview][1]:R.scene==='daily'?'Observe this recording alongside your daily history.':'A recording of this moment, without a performance score.';
 return `<section class="review-result-hero">${portrait()}<div><span>${fatigue?'Current fatigue':'Current brain state'}</span><h1>${title}</h1></div></section><p class="review-result-advice">${advice}</p>`;
}
function brainwaves(){
 const eye=R.bandEye==='ec'?'ec':'eo';
 return `<section class="review-brainwaves"><div class="section-head"><h2>This recording</h2>${icon('wave')}</div><div class="segmented report-eye-tabs" role="group" aria-label="Eye state">${[['eo','Eyes-open data'],['ec','Eyes-closed data']].map(([v,l])=>button(l,'band-eye',v,eye===v?'selected':'',`aria-pressed="${eye===v}"`)).join('')}</div>${butterflyPlot(eye)}<div class="review-wave-legend">${bandMeta.map(([name,hz,f,dark,light],i)=>button(`<i style="background:${theme()==='dark'?dark:light}"></i><span>${name}</span>`,'butterfly-band',i,'review-band',`aria-pressed="${!((R.hiddenBands||0)&(1<<i))}"`)).join('')}</div></section>`;
}
function recordingDetails(after){
 return disclosure(after?'View before & after records':'View recording details',`${after?row('Before recording',R.beforeDone?'Recorded':'Not completed')+row('After recording',R.afterDone?'Recorded':'Not completed'):''}${R.scene==='fatigue'?row('Before check',R.beforeRating??'Not provided')+(after?row('After check',R.afterRating??'Not provided'):''):''}${button(`${icon('wave')} View features & quality`,'view','features','secondary')}`);
}
function resultPage(after=false){
 if(!usableBands())return `<section class="review-unusable"><span class="state-symbol">${icon('device')}</span><h1>Signal incomplete</h1><p class="lead">No assessment is available for this recording.</p><p>Adjust the contacts, then repeat this check.</p>${R.phase==='after'?'<p>Restart this stage only. Light will not repeat.</p>':''}</section>`;
 return `${resultHero()}${brainwaves()}${checkin()}${after?'':recommendations()}${recordingDetails(after)}${!after&&readyForLight()?link('Back to Today','home','text-link'):''}`;
}
const originalMain=main;
main=function(){
 if(R.screen==='wear')return `<h1>${R.phase==='after'?'Ready for the after check.':'Check your fit.'}</h1><p class="review-fit-hint">${R.lightOnly?'No EEG is collected.':'Keep hair clear of all three contacts.'}</p>${R.lightOnly?portrait():wearContacts()}${sleepView()}`;
 if(['result','personal-plan','self'].includes(R.screen))return resultPage(R.phase==='after');
 if(R.screen==='complete'&&!R.lightOnly)return resultPage(true);
 if(R.screen==='complete'&&R.lightOnly&&shortTiming){const html=originalMain();return html.replace(R.rest+' min',testStepSeconds+' s');}
 if(R.screen==='invalid')return `<section class="review-unusable"><span class="state-symbol">${icon('info')}</span><h1>Recording interrupted</h1><p>Adjust the contacts, then repeat this check.</p><p>Your earlier stages are kept.</p>${R.phase==='after'?'<p>Restart this stage only. Light will not repeat.</p>':''}</section>`;
 let html=originalMain();
 if(shortTiming&&['plan','focus','meditation','best','restplan'].includes(R.screen)){
  const temp=document.createElement('template');temp.innerHTML=html;
  const dial=temp.content.querySelector('.duration-core');
  if(dial){dial.querySelector('strong').textContent=R.full?String(checkSeconds*2+testStepSeconds):String(checkSeconds);dial.querySelector('span').textContent='s';}
  for(const el of temp.content.querySelectorAll('.duration-side')){const n=el.querySelector('strong');if(!n)continue;if(el.classList.contains('duration-side-eeg'))n.innerHTML=(R.full?checkSeconds*2:checkSeconds)+'<small> s</small>';else if(R.full)n.innerHTML=testStepSeconds+'<small> s</small>';}
  const steps=temp.content.querySelectorAll('.ue-plan-steps strong');for(const el of steps)el.textContent=el.textContent.replace(/\(\d+ min\)/g,el.textContent.includes('light')?'(6 s)':'(24 s)');
  const restChoices=temp.content.querySelector('.rest-durations');if(restChoices)restChoices.innerHTML='<button class="selected" data-a="rest-duration" data-v="10" aria-pressed="true">'+testStepSeconds+' s</button>';
  for(const d of temp.content.querySelectorAll('details'))if(d.textContent.includes('60 seconds'))d.remove();
  html=temp.innerHTML;
 }
 if(R.screen==='light'){
  const temp=document.createElement('template');temp.innerHTML=html;
  temp.content.querySelector('.session-demo')?.remove();
  temp.content.querySelector('[data-a="guide-finish"]')?.remove();
  const body=temp.content.querySelector('.immersive-body');
  if(body)body.insertAdjacentHTML('afterbegin',`<section class="review-live-settings">${lightFields()}${R.lightOnly?'':'<p>Matches this light session</p>'}</section>`);
  // Operational parameters are visible; remove duplicate technical disclosures from the phone.
  for(const d of temp.content.querySelectorAll('details'))if(d.querySelector('summary')?.textContent.includes('Light settings'))d.remove();
  html=temp.innerHTML;
 }
 return html;
};
const originalActions=sessionActionBar;
sessionActionBar=function(){
 if(['result','complete','personal-plan','self','invalid'].includes(R.screen)&&!R.lightOnly){
  const after=R.phase==='after'||R.screen==='complete',bad=!usableBands();
  const action=bad?button(after?'Repeat after check':'Repeat before check','review-retry','','primary'):after?button('Finish & return to Today','review-home','','primary'):readyForLight()?button(`${icon('play')}<span>${R.musicEnabled?'Start light & music':'Start light'}</span>`,'personal-start','','primary'):link('Back to Today','home','primary');
  return `<footer class="session-action-bar review-result-actions" aria-label="Session controls">${action}${bad?link('Back to Today','home','text-link'):''}</footer>`;
 }
 return originalActions();
};
const originalModal=modalView;
modalView=function(){
 if(R.modal!=='review-end-light')return originalModal();
 return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="End light early?"><h2>End light early?</h2><p>Light and music will stop. Choose your next step.</p>${button('Continue to after check','review-light-after')}${button('End & return to Today','review-light-home','','secondary')}${button('Keep going','modal-cancel','','text-link')}</section></div>`;
};
const originalHandle=handle;
handle=function(a,v){
 if(a==='review-rating'){
  const key=R.phase==='after'?'afterRating':'beforeRating';R[key]=v==='skip'?null:Number(v);
  if(R.reviewSavedIndex!=null)saveCurrent();render(true);return;
 }
 if(a==='review-retry'||a==='restart'){
  R.elapsed=0;R.paused=false;R.contact='good';R.connected=true;R.active=true;
  R[R.phase==='after'?'afterDone':'beforeDone']=false;go('wear');return;
 }
 if((a==='logo'||a==='review-home'||a==='view'&&v==='home')&&['result','complete','personal-plan','self','invalid'].includes(R.screen)){
  if(R.beforeDone)saveCurrent();R.active=false;R.paused=false;R.history=false;R.historyIndex=null;go('home');return;
 }
 if(['personal-start','start-light'].includes(a)){
  if(!readyForLight())return;
  R.active=true;R.elapsed=0;R.guideStep=0;R.paused=false;go('light');return;
 }
 if(a==='begin'){R.reviewSavedIndex=null;R.attempts=[];R.lightElapsedSeconds=null;}
 if(a==='fault'&&R.screen==='measure')R.attempts=[...(R.attempts||[]),{phase:R.phase,seconds:R.elapsed,reason:v}];
 if((a==='end'||a==='logo')&&R.screen==='light'&&!R.lightOnly){
  stopGuideVoice();R.wasPaused=R.paused;R.paused=true;R.modal='review-end-light';render(true);return;
 }
 if(a==='review-light-after'){R.modal='';endLight(true);return;}
 if(a==='review-light-home'){stopGuideVoice();R.lightElapsedSeconds=Math.min(R.elapsed,lightSeconds());R.active=false;R.paused=false;saveCurrent();go('home');return;}
 if(a==='end-confirm'&&R.screen==='measure'){
  R.attempts=[...(R.attempts||[]),{phase:R.phase,seconds:R.elapsed,reason:'ended'}];saveCurrent();
 }
 if(a==='review-complete-check'&&R.screen==='measure'&&!R.paused&&usableBands()){measurementDone();return;}
 if(a==='preview'){R.phase=v==='complete'?'after':'before';R.reviewSavedIndex=null;}
 originalHandle(a,v);
};
const originalReview=reviewControls;
reviewControls=function(){return '<div class="review-tools">'+originalReview()+(R.screen==='measure'?button('完成本次四段采集（演示）','review-complete-check','','review-button'):'')+'</div>'};
for(const group of groups)group[1]=group[1].filter(item=>!['self','personal-plan','personal-session'].includes(item[0]));
document.body.classList.toggle('review-embedded',embedded);
// Invalid legacy deep links cannot introduce light into the EEG-only branch.
if(R.scene==='daily'&&!R.lightOnly&&['light','personal-session','personal-plan'].includes(R.screen))R.screen='result';
if(R.screen==='complete'&&!R.lightOnly)R.phase='after';
if(R.screen==='self')R.screen=R.phase==='after'?'complete':'result';
// Changing stages from external review controls should return the device to the viewport.
const reviewRender=render;
let lastScreen=R.screen;
render=function(preserve=false){
 const changed=lastScreen!==R.screen;reviewRender(preserve);lastScreen=R.screen;
 if(changed&&!embedded&&matchMedia('(max-width:650px)').matches)window.scrollTo({top:0,behavior:'instant'});
};
render(true);
})();
