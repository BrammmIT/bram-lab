const $=id=>document.getElementById(id),art=$('art'),g=art.getContext('2d'),img=new Image(),cream='#fff6dd',dark='#151319',yellow='#ffe52c',tau=2*Math.PI,{sin,cos,min,max,abs}=Math;
const pages=[
 ['Vergezicht','Sleep de horizon of tik voor een andere wereld.','#ff532b',dark],
 ['Los zand','Tik om te lanceren. Beweeg de balk met je muis of vinger.','#070923',cream],
 ['Kop of munt','Sleep rijen en kolommen tot de tegels van 1 tot 16 liggen.','#ffe65a',dark],
 ['Kopbal','Kop B → R → A → M. Fout? Begin weer bij B.','#63cdd4',dark],
 ['Kopkoor','Tik op de zangers of speel met 1 t/m 4.','#290b24',cream]
];
let W,H,D,X,Y,S,small,idx=0,t=0,last=0,down=false,px=-999,py=-999,sx,sy,oldX,oldY,dist,world=0,pan=0,horizon=0,spin=0,slices=6,held=-1,won=false,moves=0,offset=[],dots=[],ink=0,prints=[],frozen=false;
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const head=canvas(900,1200),c=head.getContext('2d'),paint=canvas(900,1200),brush=paint.getContext('2d'),grain=canvas(200,200);
const outline=new Path2D('M416 864 Q377 835 381 754 L351 746 L384 741 L372 701 L390 703 L385 672 L404 646 L407 594 L428 581 Q445 514 534 489 Q570 447 629 444 Q746 378 838 417 Q939 445 978 494 L1065 592 L1100 682 Q1122 741 1101 869 L1142 876 L1146 952 L1126 991 Q1150 1062 1127 1100 Q1123 1298 1070 1394 Q1023 1492 877 1533 Q743 1563 616 1518 Q476 1441 448 1267 L425 1081 Q383 1013 384 942 L385 919 L410 912Z');
const lenses=new Path2D('M439 957 Q444 916 591 919 Q736 914 711 993 C688 1094 690 1112 555 1117 Q438 1133 439 957Z M829 941 C845 902 963 892 1025 894 Q1119 894 1087 1023 Q1077 1091 937 1094 Q860 1100 841 1027 Q819 970 829 941Z');
function prepare(){
 c.translate(-320,-380);c.save();c.clip(outline);c.drawImage(img,0,0);c.restore();
 let pixels=c.getImageData(0,0,900,1200),a=pixels.data;
 const palettes=[['#151124','#f43c73','#ffd236','#fff8e0'],['#1824a6','#567cff','#38edba','#fffee1'],['#361046','#bf38ff','#ff8146','#ffeada'],['#24171f','#d72722','#ffabce','#fff5dc']];
 const bytes=palettes.map(p=>p.map(hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))));
 const plates=bytes.map(()=>c.createImageData(900,1200));
 for(let k=0;k<a.length;k+=4){
  if(!a[k+3])continue;
  const lum=.35*a[k]+.5*a[k+1]+.15*a[k+2],z=max(0,min(255,(lum-33)*1.58+26*(Math.random()-.5)));
  a[k]=z+9;a[k+1]=z+7;a[k+2]=z+4;
  const x=k/4%900,y=Math.floor(k/3600),v=z+21*(sin((x+y)*.56)+cos((x-y)*.56)),band=v<57?0:v<131?1:v<197?2:3;
  for(let j=0;j<4;j++){let b=plates[j].data,col=bytes[j][band];b[k]=col[0];b[k+1]=col[1];b[k+2]=col[2];b[k+3]=a[k+3]}
  if(x%7===0&&y%7===0)dots.push({x,y,u:x,v:y,dx:0,dy:0,z})
 }
 c.putImageData(pixels,0,0);prints=plates.map(p=>{let b=canvas(900,1200);b.getContext('2d').putImageData(p,0,0);return b});
 const n=grain.getContext('2d'),data=n.createImageData(200,200);for(let i=3;i<data.data.length;i+=4)data.data[i]=Math.random()*21;n.putImageData(data,0,0);
 resize();show(pages.findIndex((_,i)=>location.hash==='#'+(i+1)));requestAnimationFrame(frame)
}
function resize(){W=innerWidth;H=art.clientHeight;D=min(devicePixelRatio,2,2600/W);art.width=W*D;art.height=H*D;small=W<=H;X=W/2;Y=H*(small?.405:.51);S=min(W*.91/900,H*(small?.54:.81)/1200)}
function show(n){
 idx=(n+5)%5;if(n===-1&&!location.hash)idx=0;
 const [name,tip,bg,fg]=pages[idx];$('title').textContent=L(name);$('tip').textContent=L(tip);$('number').textContent='0'+(idx+1)+'  /  05';
 document.body.style.setProperty('--ink',fg);document.body.style.background=bg;
 Array.from($('items').children).forEach((b,i)=>b.setAttribute('aria-current',i===idx));
 down=false;held=-1;won=false;moves=0;document.body.dataset.scene=idx;keys={};$('undo').hidden=idx!==2;
 quiet();$('audio').hidden=false;   // aanvulling: geluid in alle scènes
 if(idx===3)startBeach();
 if(idx===4)startChoir();
 if(idx>=3)art.focus({preventScroll:true});
 if(idx===1){resetBall();art.focus({preventScroll:true})}
 if(idx===2){level=1;shuffle();$('undo').hidden=true}px=py=-999;
 art.animate([{opacity:.18,scale:'.96'},{opacity:1,scale:'1'}],{duration:340}); 
}
function go(n){location.hash=String((n+5)%5+1)}
onhashchange=()=>show(max(0,pages.findIndex((_,i)=>location.hash==='#'+(i+1))));
pages.forEach(([n],i)=>{let b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small>'+L(n);b.onclick=()=>{$('list').close();go(i)};$('items').append(b)});
$('menu').onclick=()=>$('list').showModal();$('close').onclick=()=>$('list').close();$('prev').onclick=()=>go(idx-1);$('next').onclick=()=>go(idx+1);
$('save').onclick=()=>kopPhoto(!document.body.classList.contains('photo'));   // aanvulling: fotomodus + A3-poster (aanvullingen.js)
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function sparkle(x,y,r,color,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-r);for(let i=0;i<4;i++){g.quadraticCurveTo(0,0,r,0);g.rotate(tau/4)}g.fillStyle=color;g.fill();g.restore()}
function word(){
 g.save();g.font='1000 300px Arial,sans-serif';let lengths=[...'BRAM'].map(l=>g.measureText(l)),width=lengths.reduce((v,m)=>v+m.actualBoundingBoxLeft+m.actualBoundingBoxRight,0)+22;
 g.translate(W*.039,small?H*.145:H*.164);g.scale(W*.922/width,min(H*(small?.28:.49),W*.5)/lengths[0].actualBoundingBoxAscent);
 g.fillStyle=cream;lengths.forEach((m,i)=>{g.fillText('BRAM'[i],m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);g.translate(m.actualBoundingBoxLeft+m.actualBoundingBoxRight+7,0)});g.restore()
}
function vista(){
 const pal=[['#121452','#7250fa','#ff7996','#ffd347','#ea593f','#862670','#311962'],['#061031','#0857bd','#13c9ee','#aaffc8','#1686a8','#064375','#100e32'],['#230521','#aa133c','#ff4918','#ffe100','#db1d34','#791438','#2a0d26']][world];
 g.save();g.clip(lenses);let y=1018+horizon+7*sin(t),u=pan+t*26;
 const grad=g.createLinearGradient(0,863,0,y+25);pal.slice(0,4).forEach((c,i)=>grad.addColorStop(i/3,c));g.fillStyle=grad;g.fillRect(400,860,730,300);
 for(let i=0;i<85;i++){let x=420+((i*137-u*.19)%700+700)%700;dot(x,895+i*51%109,1.3+sin(t*3+i),cream)}
 const sun=964+62*sin(u*.006);dot(sun,y-29,49,world===1?cream:'#fff37b');
 for(let i=0;i<3;i++){g.fillStyle=pal[4+i];g.beginPath();g.moveTo(400,1160);for(let x=400;x<=1120;x+=3){let v=x+u*(1+i*.7);g.lineTo(x,y+i*36-17+22*sin(v*.023+i*3)+9*cos(v*.055)+3*sin(v*.13))}g.lineTo(1120,1160);g.fill()}
 for(let i=0;i<3;i++){let x=552+35*i+24*sin(u*.017),y1=965+13*sin(i*2+t);g.strokeStyle=dark;g.lineWidth=3;g.beginPath();g.moveTo(x-12,y1-5);g.quadraticCurveTo(x,y1,x,y1+4);g.quadraticCurveTo(x+2,y1-4,x+13,y1-6);g.stroke()}
 g.restore()
}
function orbit(front){
 g.save();g.translate(770,1065);g.rotate(-.29);g.strokeStyle=cream;g.lineWidth=3.6;g.beginPath();g.ellipse(0,0,710,164,0,front?0:Math.PI,front?Math.PI:tau);g.stroke();
 let a=(t*.57+.44)%tau;if((a<Math.PI)===front){dot(710*cos(a),164*sin(a),17,dark);dot(710*cos(a)-4,164*sin(a)-6,5,cream)}g.restore()
}
function cover(){
 word();g.save();g.translate(X,Y+S*10*sin(t*1.6));g.scale(S,S);g.rotate(.023*sin(t*.9)+.025*sin(pan*.005));g.translate(-770,-980);
 orbit(false);g.save();g.translate(12,13);g.lineWidth=22;g.strokeStyle=dark;g.lineJoin='round';g.stroke(outline);g.restore();g.lineWidth=19;g.strokeStyle=cream;g.lineJoin='round';g.stroke(outline);
 g.drawImage(head,320,380);vista();orbit(true);
 sparkle(347,691,100+9*sin(t*2),yellow,.21);sparkle(260,784,43,cream,-.2);sparkle(1220,1192,101+10*sin(t*2),yellow,-.16);sparkle(1294,1102,43,dark,.2);
 g.restore();g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H)
}
$('audio').onclick=()=>{soundOn=!soundOn;$('audio').textContent=soundOn?'♫':'×';$('audio').setAttribute('aria-pressed',soundOn);if(soundOn){audioOn();sound(392,.24)}else quiet()};
const clamp=(x,a,b)=>max(a,min(x,b)),cyan='#47fff1',pink='#ff488b';
let game,keys={},board,axis,slide,trail,level=1,inertia=0,plateX=0,plateY=0,plates=[];
function field(){
 const h=min(H*(small?.60:.76),W*1.25),s=h/800;
 return {s,y:small?max(72,Y-h*.47):(H-h)/2,r:min(W*.46/s,565)}
}
function resetBall(){
 const {r}=field();
 game={bar:0,x:0,y:727,vx:0,vy:0,life:3,hits:0,score:0,combo:0,mode:'ready',pieces:[],dust:[],trace:[],r};
 for(const p of dots)game.pieces.push({x:(p.x-450)*.45,y:92+p.y*.45,z:p.z});
 game.total=game.pieces.length;
}
function bat(x){const {s,r}=field();game.bar=clamp((x-X)/s,-r+85,r-85)}
function launch(){
 const b=game;
 if(b.mode==='end'||b.mode==='win'){resetBall();$('tip').textContent=L(pages[1][1]);return}
 if(b.mode!=='ready')return;
 b.mode='play';b.x=b.bar;b.y=726;b.vx=abs(b.x)<80?110:-b.x*.78;b.vy=-422;
 $('tip').textContent=L('Beweeg de balk met je muis, vinger of ← →.');
}
function blast(b,p){
 let hit=0,rad=b.pieces.length<b.total*.06?100:64;
 b.pieces=b.pieces.filter(q=>{
  let x=q.x-p.x,y=q.y-p.y;
  if(x*x+y*y>rad*rad)return true;
  if(hit++%3===0)b.dust.push({...q,vx:x*4+Math.random()*180-90,vy:y*3-140,life:.45+Math.random()*.55});
  return false
 });
 b.combo++;b.score+=hit*min(6,b.combo);b.hits++;
 if(!b.pieces.length){b.mode='win';$('tip').textContent=L('Helemaal weggekaatst! Tik voor een nieuwe ronde.')}
}
function advance(dt){
 const b=game,{r}=field();b.bar=clamp(b.bar+dt*800*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)),-r+85,r-85);
 if(b.mode==='ready'){b.x=b.bar;b.y=726;return}
 if(b.mode!=='play')return;
 b.trace.unshift([b.x,b.y]);b.trace.length=min(b.trace.length,13);
 const steps=Math.ceil(dt*170);
 for(let j=0;j<steps&&b.mode==='play';j++){
  b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
  if(abs(b.x)>r-12){b.x=Math.sign(b.x)*(r-12);b.vx=-Math.sign(b.x)*abs(b.vx)}
  if(b.y<64){b.y=64;b.vy=abs(b.vy)}
  const speed=min(740,440+b.hits*6);
  if(b.vy>0&&b.y>=729&&b.y<738&&abs(b.x-b.bar)<=94){
   const angle=clamp((b.x-b.bar)/86,-1,1)*1.12;
   b.y=728;b.vx=speed*sin(angle);b.vy=-speed*cos(angle);b.combo=0;
  }
  if(b.y>810){
   b.life--;b.combo=0;b.trace=[];b.mode=b.life?'ready':'end';
   $('tip').textContent=L(b.life?'Tik of druk op spatie voor de volgende bal.':'Tik om opnieuw te beginnen.');return
  }
  if(abs(b.x)>220||b.y>650)continue;
  let p=null,d=187;
  for(let q of b.pieces){
   let y=b.y-q.y;if(abs(y)>14)continue;
   let x=b.x-q.x,k=x*x+y*y;if(k<d){p=q;d=k}
  }
  if(p){
   let a=Math.atan2(b.y-p.y,b.x-p.x),nx=cos(a),ny=sin(a),v=2*(nx*b.vx+ny*b.vy);
   if(v<0){b.vx-=nx*v;b.vy-=ny*v}
   let angle=Math.atan2(b.vy,b.vx);
   b.vy=Math.sign(b.vy||1)*speed*clamp(abs(sin(angle)),.38,.997);
   b.vx=Math.sign(b.vx||1)*Math.sqrt(speed*speed-b.vy*b.vy);
   blast(b,p)
  }
 }
}
function sand(dt){
 const b=game,{s,y,r}=field();advance(dt);
 g.save();g.translate(X,y);g.scale(s,s);
 let halo=g.createRadialGradient(0,320,0,0,320,r);halo.addColorStop(0,'#1f1762');halo.addColorStop(1,'#070923');g.fillStyle=halo;g.fillRect(-r,50,r*2,732);
 g.strokeStyle='#344277';g.lineWidth=2;g.strokeRect(-r,52,2*r,726);
 for(let x=-r;x<=r;x+=32)for(let y=60;y<770;y+=32){g.fillStyle='#8495ff40';g.fillRect(x,y,2,2)}
 g.font='bold 23px monospace';g.fillStyle=cream;g.fillText(String(b.score).padStart(6,'0')+' PT',-r,32);
 g.textAlign='center';g.fillStyle=cyan;g.fillText(Math.floor(100*(1-b.pieces.length/b.total))+'%',0,32);
 for(let i=0;i<3;i++)dot(r-12-i*31,24,10,i<b.life?pink:'#444565');
 for(const p of b.pieces){
  const z=p.z;g.fillStyle=z<53?'#574aff':z<98?'#3784ff':z<155?'#1cddea':z<201?'#85fffd':cream;
  const w=1.85+z*.005;g.fillRect(p.x-w/2,p.y-w/2,w,w)
 }
 b.dust=b.dust.filter(p=>p.life>0);for(const q of b.dust){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=480*dt;g.globalAlpha=max(0,q.life);g.fillStyle=q.z>125?cyan:pink;g.fillRect(q.x,q.y,5,5)}
 g.globalAlpha=1;
 if(b.mode==='play'||b.mode==='ready'){
  b.trace.forEach(([x,y],i)=>dot(x,y,10-i*.7,'#ff497d88'));
  g.shadowColor=pink;g.shadowBlur=15;dot(b.x,b.y,11,pink);dot(b.x-2,b.y-3,6,cream);
  g.shadowColor=cyan;g.fillStyle=cyan;g.beginPath();g.roundRect(b.bar-84,741,168,16,8);g.fill();g.shadowBlur=0;g.fillStyle=cream;g.fillRect(b.bar-23,743,46,5);
 }
 if(b.mode!=='play'){
  let ready=b.mode==='ready';g.font='bold '+(ready?23:46)+'px monospace';g.fillStyle=cream;
  g.fillText(L(ready?'▶  LANCEER':b.mode==='win'?'KOP ERAF!':'GAME OVER'),0,ready?686:694)
 }
 g.restore()
}
const gridSize=()=>min(W*.88,H*(small?.52:.69));
function shift(vertical,line,n){
 const ids=[0,1,2,3].map(i=>vertical?4*i+line:line*4+i),old=ids.map(i=>board[i]);
 ids.forEach((v,i)=>board[v]=old[(i-n%4+4)%4])
}
function shuffle(){
 board=Array.from({length:16},(_,i)=>i);trail=[];axis=null;slide=0;won=false;moves=0;
 for(let i=0;i<min(12,level+3);i++){
  let step=[i%2,Math.floor(Math.random()*4),Math.random()<.5?1:-1];shift(...step)
 }
 if(board.every((v,i)=>i===v)){shift(1,2,1)}
}
function check(){
 const count=board.filter((v,i)=>v===i).length;won=count===16;
 $('tip').textContent=won?L('Gelukt in {m} zetten! Tik voor ronde {r}.',{m:moves,r:level+1}):L('{c} van 16 goed · {m} zetten',{c:count,m:moves});
 $('undo').hidden=won||!trail.length
}
function puzzle(){
 const a=gridSize(),u=a/4;
 g.save();g.translate(X-a/2,Y-a/2);g.fillStyle=dark;g.fillRect(-4,-4,a+8,a+8);
 g.save();g.beginPath();g.rect(0,0,a,a);g.clip();
 board.forEach((v,i)=>{
  let x=i%4*u,y=Math.floor(i/4)*u,active=axis!==null&&(axis?i%4===held%4:Math.floor(i/4)===Math.floor(held/4));
  for(let j=active?-1:0;j<=(active?1:0);j++){
   let l=x+(active&&!axis?slide+j*a:0),b=y+(active&&axis?slide+j*a:0);
   g.fillStyle='#fe613b';g.fillRect(l,b,u,u);
   g.drawImage(head,65+v%4*192,100+Math.floor(v/4)*250,192,250,l,b,u+.3,u+.3);
   if(!won){
    g.strokeStyle=active?yellow:dark;g.lineWidth=3;g.strokeRect(l,b,u,u);
    dot(l+u*.125,b+u*.13,u*.072,v===i?'#42ffad':cream);
    g.font='bold '+u*.079+'px monospace';g.fillStyle=dark;g.textAlign='center';g.fillText(v+1,l+u*.125,b+u*.158)
   }
  }
 });g.restore();
 g.font='bold '+clamp(a*.03,13,22)+'px monospace';g.textAlign='center';g.fillStyle=dark;
 g.fillText(won?L('★  COMPLEET  ★'):L('↔   RONDE 0{n}   ↕',{n:level}),a/2,-16);
 if(won)for(let i=0;i<32;i++)sparkle(a*(.5+.72*sin(i*8)),((i*177+t*145)%(a+100))-50,12+i%7*3,i%2?cream:'#ff5537',t+i);
 g.restore()
}
$('undo').onclick=()=>{if(!trail.length||won)return;const [v,l,n]=trail.pop();shift(v,l,-n);moves++;check()};
const red='#ee4026',sea='#007c85',gold='#ffd744',wine='#400e29';
let beach,choir,ac,soundOn=true,playing=[];
function audioOn(){
 if(!soundOn||!(window.AudioContext||window.webkitAudioContext))return;
 ac??=kopAudio();if(ac&&ac.state!=='running')window.BramSound?BramSound.unlock(ac):ac.resume()   // aanvulling: gedeelde, ontgrendelde context
}
function sound(freq,len,voice=-1){
 if(!ac||!soundOn)return;
 const at=ac.currentTime;
 const formants=[[410,830,2250],[710,1130,2350],[500,1740,2500],[330,2250,2960]];
 const harmonics=voice<0?2:Math.floor(3400/freq);
 for(let i=1;i<=harmonics;i++){
  const o=ac.createOscillator(),v=ac.createGain(),f=i*freq;
  const volume=voice<0?.08/i:(i===1?.06:.002)+formants[voice].reduce((z,p,j)=>z+.084/(j+1)*Math.exp(-(((f-p)/145)**2)),0);
  o.frequency.setValueAtTime(f*(voice<0?1.8:.91),at);o.frequency.exponentialRampToValueAtTime(f,at+.049);
  if(voice>=0)for(let k=1;k<=8;k++)o.frequency.linearRampToValueAtTime(f*(1+.008*sin(k*1.72)),at+.05+k*len/9);
  v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(volume,at+.025);v.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(v);v.connect(ac.destination);o.start();o.stop(at+len+.01);
  playing.push(o);o.onended=()=>{playing=playing.filter(s=>s!==o)}
 }
}
function quiet(){for(const o of playing)o.stop();playing=[]}
function label(txt,x,y,size,color=cream,weight=900){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px Arial';g.fillText(txt,x,y)
}
function tag(txt,x,y,f,bg,fg){
 g.save();g.font='900 '+f+'px Arial';let w=g.measureText(txt).width+f*2;
 g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y-f,w,f*2,50);g.fill();label(txt,x,y+1,f,fg);g.restore()
}
function ellipse(x,y,w,h,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()}
function cutout(x,y,w,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w/900,w/900);g.translate(-770,-980);g.strokeStyle=cream;g.lineWidth=28;g.lineJoin='round';g.stroke(outline);g.drawImage(head,320,380);g.restore()
}
function stage(){
 const h=small?min(H*.6,H-242,W*1.35):H*.80;
 const s=max(.12,h/760);
 return {s,top:small?max(73,H*.106):H*.098,bound:min(580,W*.47/s)}
}
function startBeach(){
 beach={x:0,target:0,bx:0,by:180,dx:0,dy:0,angle:0,score:0,word:'',balls:[],hits:0,record:Number(localStorageSafe('kopbal-woord'))||0,state:'ready',sparks:[],bounce:-10,streak:0}
}
function localStorageSafe(k,v){try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch{return null}}
function serve(){
 const b=beach;
 if(b.state==='playing')return;
 if(b.state==='over'&&t-b.done<.35)return;
 Object.assign(b,{state:'playing',by:185,dy:0,score:0,hits:0,message:'',bounce:-10,word:'',balls:[{x:b.x,letter:'B'}]});
 $('tip').textContent=L('Kies met je muis, vinger of ← →. Kop de letters op volgorde.')
}
const naam='BRAM';
function kop(b,letter){
 const poging=b.word+letter,juist=naam.startsWith(poging);
 const extra=poging==='BRAM'?7:poging==='BRA'?3:0;
 b.word=juist&&poging!==naam?poging:'';
 b.score+=extra;
 b.message=poging+(extra?'  +'+extra:juist?'':'  ×');
 b.good=juist;b.hits++;b.bounce=t;
 if(b.score>b.record){b.record=b.score;localStorageSafe('kopbal-woord',b.record)}
 sound(juist?[262,330,392,523][poging.length-1]:93,.32);
 if(extra===7){burst(b,b.bx,b.by);burst(b,0,85);sound(659,.7);sound(784,.85)}
}
function splitBall(b,r){
 const goal=naam[b.word.length],others=[...naam].filter(v=>v!==goal);
 let pair=[goal,others[Math.floor(Math.random()*3)]];
 if(Math.random()<.5)pair.reverse();
 const edge=r-85,span=min(edge,135+Math.random()*min(188,edge*.46));
 const mid=clamp(b.bx*.8+(Math.random()-.5)*140,span-edge,edge-span);
 b.balls=pair.map((letter,i)=>({letter,x:b.bx,end:mid+(i?span:-span)}));
 b.start=t;b.from=b.bx;
}
function burst(b,x,y){
 for(let j=0;j<28;j++)b.sparks.push({x,y,vx:360*cos(j*2.4)*Math.random(),vy:-90-320*Math.random(),a:Math.random()*.55+.25,c:[cream,gold,red,sea][j%4]})
}
function physics(dt,r){
 const b=beach,edge=r-88,dir=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);
 if(dir)b.target=b.x+dir*800*dt;
 b.target=clamp(b.target,-edge,edge);
 const old=b.x;b.x+=clamp(b.target-b.x,-1250*dt,1250*dt);
 b.angle+=(clamp((b.x-old)*.015,-.24,.24)-b.angle)*min(1,dt*10);
 if(b.state==='ready'){b.bx=50*sin(t*1.4);b.by=177+15*cos(t*2.3);return}
 if(b.state!=='playing')return;
 const gravity=920+min(b.hits,28)*29;
 b.dy+=dt*gravity;b.by+=b.dy*dt;
 if(b.hits){
  const u=clamp((t-b.start)/b.flight,0,1);
  for(const ball of b.balls)ball.x=b.from+(ball.end-b.from)*u*(1.55-.55*u)
 }
 for(const ball of b.balls){
  const d=ball.x-b.x,contact=441+d*d*.0029;
  if(b.dy>0&&abs(d)<109&&b.by>=contact&&b.by<contact+42){
   b.bx=ball.x;b.by=contact;kop(b,ball.letter);
   const accel=920+min(b.hits,28)*29;
   b.dy=-Math.sqrt(2*accel*(contact-160));b.flight=-2*b.dy/accel;
   splitBall(b,r);break
  }
 }
 if(b.by>770){b.state='over';b.done=t;sound(99,.5);$('tip').textContent=L('Tik voor een nieuwe poging.')}
}
function beachBall(x,y,a,letter){
 g.save();g.translate(x,y);g.rotate(a);
 dot(4,6,54,'#10344944');dot(0,0,54,cream);
 for(let i=0;i<6;i++){
  g.rotate(tau/6);g.beginPath();g.moveTo(-2,0);g.quadraticCurveTo(19,-23,54,0);g.arc(0,0,54,0,tau/6);g.quadraticCurveTo(29,6,-2,0);
  g.fillStyle=[red,cream,sea,cream,gold,cream][i];g.fill()
 }
 dot(0,0,10,cream);dot(0,0,6,red);g.restore();
 const l=g.createRadialGradient(x-18,y-25,5,x,y,54);l.addColorStop(0,'#ffffff90');l.addColorStop(.55,'#ffffff00');l.addColorStop(1,'#65110e40');dot(x,y,54,l);dot(x,y,34,dark);label(letter,x,y+2,49,cream)
}
function umbrella(x,y,u,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(u,u);
 g.fillStyle='#954529';g.fillRect(-3,-8,6,190);
 for(let j=-4;j<4;j++){
  const l=j*30;
  g.beginPath();g.moveTo(0,-65);g.quadraticCurveTo(l*.7,-60,l,0);g.quadraticCurveTo(l+15,19,l+30,0);g.quadraticCurveTo((l+30)*.7,-60,0,-65);g.fillStyle=j%2?red:cream;g.fill()
 }
 dot(0,-65,5,red);g.restore()
}
function coast(dt){
 const {s,top,bound:r}=stage(),b=beach;physics(dt,r);
 const water=top+505*s,sandY=top+676*s;
 const sky=g.createLinearGradient(0,0,0,water);sky.addColorStop(0,'#63cdd4');sky.addColorStop(1,'#ffecbd');g.fillStyle=sky;g.fillRect(0,0,W,water+1);
 dot(W*.77,top+174*s,109*s,gold);
 for(let j=0;j<13;j++){
  let x=((j*.31+t*.009)%1.3-.15)*W,y=top+s*(90+(j*97)%245);
  ellipse(x,y,s*(55+j*4),s*5,'#fff9debd')
 }
 for(let side of [-1,1]){
  g.save();g.translate(side<0?0:W,water);g.scale(-side*s,s);
  const w=W/s*.4;
  g.beginPath();g.moveTo(0,0);for(let i=0;i<=60;i++)g.lineTo(w*i/60,-(192+25*cos(i*.28)+7*sin(i*1.23))*(1-i/60));g.fillStyle=side<0?'#377b75':'#426777';g.fill();
  for(let i=0;i<32;i++){
   let x=i*w*.024,h=(1-i*.027)*(43+87*abs(sin(i*3.8))),a=w*.028;
   g.fillStyle=[cream,'#f49760','#f9bd56','#ee7655'][i%4];g.fillRect(x,-h,a,h);g.fillStyle='#ae3f27';g.fillRect(x,-h,a,4);g.fillStyle='#134c54';
   for(let j=10;j<h;j+=14)g.fillRect(x+4,-h+j,4,8)
  }g.restore()
 }
 g.fillStyle=sea;g.fillRect(0,water,W,H);g.fillStyle='#ffcd82';g.fillRect(0,sandY,W,H);
 for(let j=0;j<150;j++){g.fillStyle=j%3?'#57cabb':'#fff4c8';g.fillRect((j*.618%1)*W+8*sin(j+t),water+(j*47%170)*s,25*s,2*s)}
 umbrella(W*.1,sandY-77*s,s*(small?.62:1.55),-.19);umbrella(W*.91,sandY-86*s,s*(small?.7:1.32),.14);
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H);
 g.save();g.translate(X,top);g.scale(s,s);
 ellipse(b.x,753,116,11,'#aa582355');cutout(b.x,628+17*Math.exp(-12*(t-b.bounce)),219,b.angle);
 if(b.state==='ready')beachBall(b.bx,b.by,t*1.6,'B');
 if(b.state==='playing')for(const ball of b.balls)beachBall(ball.x,b.by,t*1.6+ball.x/68,ball.letter);
 if(t-b.bounce<.73)tag(b.message,clamp(b.x,-r+122,r-122),483-(t-b.bounce)*77,29,b.good?dark:'#af2020',b.good?gold:cream);
 b.sparks=b.sparks.filter(p=>p.a>0);for(let p of b.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=580*dt;p.a-=dt;sparkle(p.x,p.y,p.a*19,p.c,p.a*6)}
 const full=b.message==='BRAM  +7'&&t-b.bounce<.85;
 for(let i=0;i<4;i++){
  const x=(i-1.5)*60,hit=full||i<b.word.length;
  dot(x,48,27,hit?gold:dark);label(naam[i],x,50,35,hit?dark:cream)
 }
 const offset=min(209,r-63);
 tag('P '+b.score,-offset,48,22,dark,cream);
 tag('★ '+b.record,offset,48,22,dark,gold);
 if(b.state!=='playing'){
  tag(b.state==='over'?L('{s} PUNTEN   ·   OPNIEUW',{s:b.score}):L('TIK OM TE STARTEN'),0,317,25,red,cream);
  tag(L('BRA  +3     ·     BRAM  10 TOTAAL'),0,378,21,dark,cream)
 }
 g.restore()
}
const voices=['BAS','BARITON','TENOR','FALSET'],tones=[130.81,164.81,196,261.63],lights=['#fa6073','#ffa538','#68ead1','#b88bff'];
function layout(){
 const s=min(W/(small?680:1390),H/(small?1480:840));
 return {s,cy:small?H*.404:H*.49}
}
function singerPos(i){return small?[(i%2-.5)*318,(Math.floor(i/2)-.5)*365+10]:[(i-1.5)*325,12]}
function startChoir(){
 choir={mode:'idle',notes:[],input:0,stamp:[-10,-10,-10,-10],next:0,round:0,flash:0,fail:-1};
}
function sing(i){choir.stamp[i]=t;sound(tones[i],.67,i)}
function listen(){
 let q=choir;q.round++;q.mode='listen';q.input=0;q.next=t+.45;
 while(q.notes.length<q.round+2){
  let n=Math.floor(Math.random()*4);
  if(n===q.notes.at(-1))n=(n+1+Math.floor(Math.random()*3))%4;
  q.notes.push(n)
 }
}
function takeNote(i){
 const q=choir;if(q.mode==='free'){sing(i);return}
 if(q.mode!=='repeat')return;
 sing(i);
 if(i!==q.notes[q.input]){q.mode='miss';q.fail=q.notes[q.input];q.flash=t;return}
 if(++q.input===q.notes.length){q.mode=q.round===7?'win':'pass';q.next=t+1.1;q.flash=t}
}
function choirTap(x,y){
 let q=choir,{s,cy}=layout();x=(x-X)/s;y=(y-cy)/s;
 const bottom=small?439:269;
 if(abs(y-bottom)<44&&abs(x)<288){
  if(x>0){startChoir();choir.mode='free'}
  else{startChoir();listen()}return
 }
 if(q.mode==='miss'&&t-q.flash>.4){q.mode='listen';q.input=0;q.next=t+.45;return}
 if(q.mode==='win'){startChoir();listen();return}
 for(let i=0;i<4;i++){let [a,b]=singerPos(i);if(abs(x-a)<154&&abs(y-b)<184){
  if(q.mode==='idle')q.mode='free';takeNote(i);return
 }}
}
function singer(i){
 const q=choir,[x,y]=singerPos(i),age=t-q.stamp[i],pulse=age<.55?sin(Math.PI*Math.pow(age/.55,.62)):0,col=lights[i];
 g.save();g.translate(x,y+5*sin(t*2+i)-pulse*21);g.rotate(.04*sin(i+t*2)+pulse*(i%2?.09:-.09));
 g.scale(.256,.256);g.translate(-770,-980);
 const gap=pulse*146;
 g.save();g.translate(0,gap);g.beginPath();g.rect(300,1289,900,310);g.clip();g.drawImage(head,320,380);g.restore();
 g.save();g.beginPath();g.rect(300,380,900,910);g.clip();g.drawImage(head,320,380);g.restore();
 if(gap>0){
  g.fillStyle='#14091a';g.fillRect(455,1289,652,gap);ellipse(780,1290,156,gap*.84,'#41051d');ellipse(777,1291+gap*.44,99,gap*.29,'#ff4965');
  g.fillStyle=cream;g.fillRect(659,1288,241,min(24,gap*.3));
 }
 g.save();g.clip(lenses);g.fillStyle=col;g.globalAlpha=.38+pulse*.6;g.fillRect(400,850,740,290);g.restore();
 if(pulse>.1){sparkle(570,1010,95*pulse,cream);sparkle(953,986,95*pulse,cream)}
 g.translate(775,1582+gap);
 for(let d of [-1,1]){g.save();g.scale(d,1);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.lineTo(180,-92);g.quadraticCurveTo(224,0,180,92);g.fill();g.restore()}
 dot(0,0,47,wine);dot(0,0,38,col);g.restore();
 tag((i+1)+'   '+L(voices[i]),x,y+168,small?21:18,pulse>.2?cream:col,dark)
}
function chorus(){
 const q=choir,{s,cy}=layout();
 if(q.mode==='listen'&&t>=q.next){
  if(q.input===q.notes.length){q.mode='repeat';q.input=0}
  else {sing(q.notes[q.input++]);q.next=t+max(.52,.9-q.round*.056)}
 }
 if(q.mode==='pass'&&t>=q.next)listen();
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1b071b');bg.addColorStop(.53,'#651133');bg.addColorStop(1,'#18071a');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<W;i+=36){const b=g.createLinearGradient(i,0,i+36,0);b.addColorStop(0,'#00000045');b.addColorStop(.65,'#ef48781a');b.addColorStop(1,'#00000045');g.fillStyle=b;g.fillRect(i,0,36,H)}
 g.save();g.translate(X,cy);g.scale(s,s);
 let top=small?-419:-246,bottom=small?439:269;
 for(let i=0;i<4;i++){
  const [x,y]=singerPos(i),col=lights[i],lit=t-q.stamp[i]<.5;
  let v=g.createLinearGradient(0,y-430,0,y+190);v.addColorStop(0,col+'00');v.addColorStop(.7,col+(lit?'99':'25'));v.addColorStop(1,col+'00');
  g.fillStyle=v;g.beginPath();g.moveTo(x*.7,y-480);g.lineTo(x-193,y+191);g.lineTo(x+193,y+191);g.fill();
  if(lit)for(let k=0;k<6;k++)sparkle(x+128*sin(k*2.7),y-106+94*cos(k*2.7),12+7*sin(k+t*8),col)
 }
 for(let i=0;i<4;i++)singer(i);
 const words={idle:'KIES JE SPEL',free:'VRIJ ZINGEN',listen:'LUISTER',repeat:'JOUW BEURT',pass:'BRAVO!',miss:'GEMIST · TIK VOOR HERKANSING',win:'STAANDE OVATIE!'};
 label(L(words[q.mode]),0,top,small?31:38,cream);
 if(q.notes.length){
  label(L('RONDE  {r} / 7',{r:q.round}),0,top-43,21,gold);
  q.notes.forEach((v,k)=>dot((k-(q.notes.length-1)/2)*33,top+42,10,k<q.input||q.mode==='miss'?lights[v]:'#ffffff44'))
 }
 if(q.mode==='miss')label(L('Het was de {v}',{v:L(voices[q.fail]).toLowerCase()}),0,top+78,23,lights[q.fail]);
 if(q.mode==='win')for(let j=0;j<90;j++)sparkle(870*sin(j*4),((j*123+t*207)%1100)-550,12,lights[j%4],t+j);
 tag(L(q.notes.length?'OPNIEUW':'SPEEL NA'),-135,bottom,26,gold,dark);
 tag(L('VRIJ ZINGEN'),135,bottom,26,cream,dark);g.restore()
}

function frame(now){
 let dt=min(idx===4?.5:.033,(now-last)/1000);last=now;
 if(!$('list').open){
 t+=dt;g.setTransform(D,0,0,D,0,0);g.fillStyle=pages[idx][2];g.fillRect(0,0,W,H);
 [cover,sand,puzzle,coast,chorus][idx](dt);
 }
 requestAnimationFrame(frame)
}
art.onpointerdown=e=>{
 if(!e.isPrimary)return;
 art.setPointerCapture(e.pointerId);down=true;px=oldX=sx=e.clientX;py=oldY=sy=e.clientY;dist=0;
 if(idx===1){art.focus({preventScroll:true});bat(px);launch()}
 if(idx===2){
  if(won){level++;shuffle();check();return}
  const a=gridSize(),x=(px-X)/a+.5,y=(py-Y)/a+.5;
  axis=null;slide=0;held=x>=0&&x<1&&y>=0&&y<1?Math.floor(y*4)*4+Math.floor(x*4):-1
 }
 audioOn();   // aanvulling: ook scènes 1–3 hebben geluid
 if(idx===3){art.focus({preventScroll:true});serve()}
 if(idx===4)choirTap(px,py);
};
art.onpointermove=e=>{
 if(!e.isPrimary)return;px=e.clientX;py=e.clientY;
 if(idx===3&&(down||e.pointerType==='mouse'))beach.target=(px-X)/stage().s;
 if(idx===1&&(down||e.pointerType==='mouse'))bat(px);
 if(!down)return;
 let dx=px-oldX,dy=py-oldY;dist+=Math.hypot(dx,dy);
 if(idx===0){pan-=dx/S;horizon=max(-55,min(58,horizon+dy/S*.45))}
 if(idx===2&&held>=0){
  if(axis===null&&dist>7)axis=abs(px-sx)<abs(py-sy);
  if(axis!==null)slide=axis?py-sy:px-sx
 }
 oldX=px;oldY=py
};
art.onlostpointercapture=()=>{
 if(!down)return;down=false;
 if(idx===0&&dist<9)world=(world+1)%3;
 if(idx===2&&held>=0){
  const n=Math.round(slide*4/gridSize())%4;
  if(n){const l=axis?held%4:Math.floor(held/4);shift(axis,l,n);trail.push([axis,l,n]);moves++;check()}
  axis=null;held=-1;slide=0
 }
};
onkeydown=e=>{
 if($('list').open)return;
 if(idx===4&&/^[1-4]$/.test(e.key)&&!e.repeat){audioOn();if(choir.mode==='idle')choir.mode='free';takeNote(+e.key-1);return}
 if(idx===3){
  if(['ArrowRight','ArrowLeft'].includes(e.key)){keys[e.key]=true;e.preventDefault()}
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();audioOn();serve()}
  return
 }
 if(idx===1){
  if(['ArrowRight','ArrowLeft'].includes(e.key)){keys[e.key]=true;e.preventDefault()}
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();launch()}
  return
 }
 if(e.key==='ArrowRight')go(idx+1);if(e.key==='ArrowLeft')go(idx-1)
};
onkeyup=e=>keys[e.key]=false;onblur=()=>keys={};
onresize=resize;img.onload=prepare;img.src='bram.jpg';
