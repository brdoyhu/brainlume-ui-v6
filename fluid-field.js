/* Original domain-warped light field. WebGL, with a static CSS fallback. */
window.BLFluidField=(()=>{
 let active=null,raf=0,time=0,last=0,previous=0,meditationVariant=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const vertex='attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
 const fragment=`precision mediump float;
 varying vec2 uv;
 uniform vec2 resolution;
 uniform float time,rest,light,hasArtwork,tunnel;
 uniform sampler2D artwork;
 uniform vec2 artworkSize;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p*2.04+vec2(3.1,1.7);a*=.5;}return v;}
 void main(){
  vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.)*3.1;
  float t=time*mix(.048,.029,rest);
  vec2 q=vec2(fbm(p+vec2(t,-t*.35)),fbm(p+vec2(4.1,-1.7)-t*.35));
  vec2 r=vec2(fbm(p+2.7*q+vec2(1.7,3.2)+t*.34),fbm(p+2.4*q+vec2(5.6,2.1)-t*.28));
  float f=fbm(p+3.1*r);
  float channel=p.x*.6+p.y*.6+1.8*r.x-1.4*r.y+f;
  float silk=.5+.5*sin(channel*16.+f*5.);
  float filament=pow(silk,14.);
  float bands=pow(.5+.5*sin(channel*5.2-f*2.),3.);
  float glints=pow(.5+.5*sin(channel*36.+q.x*8.),18.);
  vec3 deep=mix(vec3(.035,.055,.15),vec3(.10,.05,.17),rest);
  vec3 violet=mix(vec3(.32,.20,.75),vec3(.50,.25,.62),rest);
  vec3 blue=mix(vec3(.18,.53,.75),vec3(.41,.37,.70),rest);
  vec3 pearl=mix(vec3(.58,.73,.96),vec3(.81,.59,.79),rest);
  vec3 color=mix(deep,violet,smoothstep(.2,.78,f));
  color=mix(color,blue,bands*.65);
  color+=pearl*(filament*.32+glints*.10);
  float edge=1.-smoothstep(.2,.9,length((uv-.5)*vec2(.7,1.)));
  color*=.58+edge*.42;
  vec3 pale=mix(vec3(.92,.90,.98),vec3(.70,.64,.91),bands*.35+f*.2);
  pale=mix(pale,vec3(.74,.79,.96),filament*.36);
  if(rest<.5&&hasArtwork>.5&&tunnel<.5){
   vec2 imageUV=uv;
   float displayAspect=resolution.x/resolution.y,artAspect=artworkSize.x/artworkSize.y;
   if(displayAspect>artAspect)imageUV.y=(uv.y-.5)*artAspect/displayAspect+.5;
   else imageUV.x=(uv.x-.5)*displayAspect/artAspect+.5;
   // Independent currents bend the light ribbons visibly without moving the UI.
   vec2 current=vec2(sin(uv.y*8.+time*.27)*.018,cos(uv.x*7.-time*.21)*.012);
   current+=vec2(sin(uv.y*15.-time*.16),sin(uv.x*11.+time*.19))*.005;
   imageUV=.5+(imageUV-.5)*(1.+.012*sin(time*.15))+current;
   imageUV+=(r-.5)*.006;
   vec3 imageColor=texture2D(artwork,clamp(imageUV,.003,.997)).rgb;
   color=imageColor*(.98+.035*sin(time*.28+uv.y*5.))+color*.07;
   float luminance=dot(imageColor,vec3(.2126,.7152,.0722));
   pale=mix(vec3(.95,.93,.99),vec3(.67,.62,.86),luminance*.8);
  }
  if(rest<.5&&tunnel>.5){color=vec3(.018,.022,.048)+color*.07;pale=vec3(.94,.93,.98);}
  gl_FragColor=vec4(mix(color,pale,light),1.);
 }`;
 function destroy(){cancelAnimationFrame(raf);if(!active)return;const previousField=active;active=null;previousField.resize.disconnect();previousField.visibility.disconnect();const g=previousField.gl;g.deleteBuffer(previousField.buffer);g.deleteProgram(previousField.program);g.deleteTexture(previousField.texture);g.getExtension('WEBGL_lose_context')?.loseContext();}
 function sync(phone,kind,state){
  if(kind!=='meditation')meditationVariant=null;
  if(!phone||!['rest','meditation'].includes(kind)){destroy();return;}
  if(kind==='meditation'&&!meditationVariant){const preview=new URLSearchParams(location.search).get('visual');meditationVariant=['flow','tunnel'].includes(preview)?preview:Math.random()<.5?'flow':'tunnel';}
  phone.dataset.meditationVisual=kind==='meditation'?meditationVariant:'';
  phone.classList.toggle('fluid-paused',state().paused);phone.dataset.fluidKind=kind;
  if(active){
   phone.prepend(active.holder);active.phone=phone;active.kind=kind;active.variant=meditationVariant;active.state=state;active.holder.dataset.variant=meditationVariant||'';
   active.resize.disconnect();active.resize.observe(phone);active.size();loadArtwork();last=0;return;
  }
  const holder=document.createElement('div');holder.className='fluid-backdrop';holder.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');canvas.dataset.fluidField=kind;canvas.style.opacity='0';holder.append(canvas);
  const particles=document.createElement('canvas');particles.dataset.meditationParticles='';holder.append(particles);phone.prepend(holder);
  // CSS fallback remains visible if the GPU is unavailable or its context is lost.
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl)return;
  function compile(type,source){const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;}
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([5,8,22,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const uniforms=Object.fromEntries(['resolution','time','rest','light','artwork','hasArtwork','artworkSize','tunnel'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const resize=new ResizeObserver(()=>size()),visibility=new IntersectionObserver(entries=>{if(active?.canvas===canvas)active.visible=entries[0].isIntersecting;});
  active={canvas,holder,phone,gl,program,buffer,uniforms,resize,visibility,kind,state,size,variant:meditationVariant,visible:false,texture,artLoaded:false,artLoading:false,artSize:[1,1],particles,particleContext:particles.getContext('2d')};holder.dataset.variant=meditationVariant||'';holder.dataset.engine="webgl";canvas.style.opacity="1";
  function size(){if(active?.canvas!==canvas)return;const rect=active.phone.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.round(rect.width*d);canvas.height=Math.round(rect.height*d);particles.width=canvas.width;particles.height=canvas.height;gl.viewport(0,0,canvas.width,canvas.height);draw();}
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();canvas.style.opacity='0';delete holder.dataset.engine;if(active?.canvas===canvas)destroy();});
  resize.observe(phone);visibility.observe(canvas);size();loadArtwork();last=0;previous=0;raf=requestAnimationFrame(tick);
 }
 function draw(){if(!active)return;const {gl:g,uniforms:u,canvas,kind,state}=active;g.uniform2f(u.resolution,canvas.width,canvas.height);g.uniform1f(u.time,time);g.uniform1f(u.rest,kind==='rest'?1:0);g.uniform1f(u.light,state().light?1:0);g.uniform1f(u.hasArtwork,active.artLoaded?1:0);g.uniform1f(u.tunnel,active.variant==='tunnel'?1:0);g.uniform2f(u.artworkSize,...active.artSize);g.uniform1i(u.artwork,0);g.drawArrays(g.TRIANGLE_STRIP,0,4);paintParticles();}
 function loadArtwork(){
  if(!active||active.kind!=='meditation'||active.variant==='tunnel'||active.artLoaded||active.artLoading)return;
  const owner=active;owner.artLoading=true;const image=new Image();
  image.onload=()=>{if(active!==owner)return;const g=owner.gl;g.bindTexture(g.TEXTURE_2D,owner.texture);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image);owner.artSize=[image.naturalWidth,image.naturalHeight];owner.artLoaded=true;owner.holder.dataset.artwork='loaded';draw();};
  image.onerror=()=>{if(active===owner)owner.artLoading=false;};
  image.src='assets/meditation-blue-violet-depth-20261206.png';
 }
 function paintParticles(){
  if(!active)return;const {particles:canvas,particleContext:c,kind,state}=active;if(!c)return;c.clearRect(0,0,canvas.width,canvas.height);if(kind!=='meditation')return;
  const w=canvas.width,h=canvas.height,light=state().light;
  if(active.variant==='tunnel'){paintTunnel(c,w,h,light);return;}
  const colors=light?['91,74,160','70,102,166','134,95,183']:['153,166,255','114,193,255','194,151,255'];
  for(let i=0;i<230;i++){
   const seed=(i*.6180339887)%1,depth=(i*.754877666+time*.018)%1,z=.2+depth*2.8;
   const a=i*2.39996323+time*.025+z*.55,r=(.14+seed*.35)/z;
   const x=w*(.55+Math.cos(a)*r*1.7),y=h*(.64+Math.sin(a)*r*.68);
   if(x<0||x>w||y<0||y>h)continue;
   // A quiet central area protects the countdown from passing bright points.
   const quiet=x>w*.22&&x<w*.78&&y>h*.29&&y<h*.51;
   const fade=Math.min(1,depth*12,(1-depth)*12);
   const radius=Math.min(5.4,1.8/z)*(w/390),alpha=(quiet?.055:.22+seed*.4)*(light?.45:1)*fade;
   c.fillStyle=`rgba(${colors[i%3]},${alpha})`;c.beginPath();
   for(let j=0;j<6;j++){const angle=j*Math.PI/3;const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius;j?c.lineTo(px,py):c.moveTo(px,py);}
   c.closePath();c.fill();
  }
 }
 function paintTunnel(c,w,h,light){
  const palette=light?['75,93,171','117,77,167','48,122,155']:['102,177,250','171,137,242','107,213,224'];
  for(let i=0;i<1450;i++){
   const ray=i%50,layer=Math.floor(i/50),seed=(i*.6180339887)%1;
   const depth=(layer/29+seed*.015+time*.016)%1,z=.14+depth*5.4;
   const a=ray/50*Math.PI*2+Math.sin(depth*4+time*.07)*.26+time*.018;
   const r=(.26+Math.sin(ray*2.4)*.025)/z;
   const x=w*(.5+Math.cos(a)*r*1.8),y=h*(.59+Math.sin(a)*r*.83);
   if(x<0||x>w||y<0||y>h)continue;
   const fade=Math.min(1,depth*18,(1-depth)*12),quiet=x>w*.2&&x<w*.8&&y>h*.3&&y<h*.5;
   const alpha=(quiet?.08:.5+seed*.4)*fade*(light?.5:1),size=Math.max(.85,Math.min(6,2.5/z))*(w/390);
   c.fillStyle=`rgba(${palette[i%3]},${alpha})`;c.beginPath();
   for(let j=0;j<6;j++){const t=j*Math.PI/3;const px=x+Math.cos(t)*size,py=y+Math.sin(t)*size;j?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fill();
  }
 }
 function tick(now){if(!active)return;const state=active.state(),moving=!reduced.matches&&(active.kind==='meditation'||!state.paused);
  if(!document.hidden&&active.visible){if(moving&&previous)time+=Math.min(now-previous,80)/1000;if((moving||!last)&&now-last>=33){draw();last=now;}}
  previous=now;raf=requestAnimationFrame(tick);
 }
 reduced.addEventListener('change',()=>{last=0;});
 return {sync,destroy};
})();
