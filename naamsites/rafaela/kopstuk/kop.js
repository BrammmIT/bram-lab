const $=id=>document.getElementById(id),art=$('art');let g=art.getContext('2d');const img=new Image(),cream='#fff6dd',dark='#151319',yellow='#ffe52c',tau=2*Math.PI,{sin,cos,min,max,abs}=Math;
const pages=[
 ['Vergezicht','Sleep voor geluid en beweging. Tik voor een andere wereld.','#ff532b',dark],
 ['Los zand','Tik om te lanceren. Beweeg de balk met je muis of vinger.','#070923',cream],
 ['Kop of munt','Sleep rijen en kolommen tot de tegels van 1 tot 16 liggen.','#ffe65a',dark],
 ['Kopbal','Kop R → A → F → A → E → L → A. Begin bij een fout weer met R.','#63cdd4',dark],
 ['Kopkoor','Tik op de zangers of speel met 1 t/m 4.','#290b24',cream],
 ['Hoofdzaken','Tik driemaal op het rode wiel om stoom te maken.','#0b3039',cream],
 ['Koppig','Vang alle 31 portretjes. Elke misser kost één seconde.','#ffdc26',dark],
 ['Gezichtsbedrog','Kies een brilglas of scroll om in te zoomen.','#161344',cream],
 ['De kunstroof','Houd het scherm of de spatiebalk ingedrukt om te sluipen. Laat los bij geel.','#291020',cream],
 ['Rafaelazilla','Tik om te slaan. Houd vast en laat los voor de oogstraal. Spaar de zeven letters van RAFAELA.','#0c0927',cream],
 ['De plastisch chirurg','Knip langs de rode lijnen en sleep de stukken naar de krant.','#123e38',cream]
];
let W,H,D,X,Y,S,small,idx=0,t=0,last=0,down=false,px=-999,py=-999,sx,sy,oldX,oldY,dist,world=0,pan=0,horizon=0,spin=0,slices=6,held=-1,won=false,moves=0,offset=[],dots=[],ink=0,prints=[],frozen=false;
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const head=canvas(900,1200),c=head.getContext('2d'),paint=canvas(900,1200),brush=paint.getContext('2d'),grain=canvas(200,200);
const outline=new Path2D('M320 1578 Q334 1372 420 1332 Q476 1292 512 1120 L577 842 Q632 617 705 510 Q790 407 895 387 Q1084 389 1133 616 Q1156 705 1150 898 Q1158 1101 1205 1215 L1219 1578 Z');
const lenses=new Path2D();
for(const [x,y] of [[844,707],[1015,758]]){lenses.moveTo(x+86,y);lenses.ellipse(x,y,86,75,0,0,tau)}
function rafaelaFrames(){
 g.save();g.strokeStyle='#25132c';g.lineWidth=16;g.stroke(lenses);lineF(921,716,941,723,15,'#25132c');g.lineWidth=4;g.strokeStyle='#fff0ac';g.stroke(lenses);g.restore()
}
function prepare(){
 c.drawImage(img,0,0,900,1200);
 let pixels=c.getImageData(0,0,900,1200),a=pixels.data;
 const palettes=[['#151124','#f43c73','#ffd236','#fff8e0'],['#1824a6','#567cff','#38edba','#fffee1'],['#361046','#bf38ff','#ff8146','#ffeada'],['#24171f','#d72722','#ffabce','#fff5dc']];
 const bytes=palettes.map(p=>p.map(hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))));
 const plates=bytes.map(()=>c.createImageData(900,1200));
 for(let k=0;k<a.length;k+=4){
  if(!a[k+3])continue;
  const lum=.35*a[k]+.5*a[k+1]+.15*a[k+2],z=max(0,min(255,(lum-15)*1.21+15*(Math.random()-.5)));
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
 idx=(n+pages.length)%pages.length;if(n===-1&&!location.hash)idx=0;
 const [name,tip,bg,fg]=pages[idx];$('title').textContent=L(name);$('tip').textContent=L(tip);$('number').textContent=String(idx+1).padStart(2,'0')+' / '+pages.length;
 document.body.style.setProperty('--ink',fg);document.body.style.background=bg;
 Array.from($('items').children).forEach((b,i)=>b.setAttribute('aria-current',i===idx));
 down=false;held=-1;won=false;moves=0;document.body.dataset.scene=idx;keys={};$('undo').hidden=idx!==2;
 quiet();$('audio').hidden=false;if(idx===0&&ac)horizonSound(true);   // aanvulling: geluidsknop in alle scènes
 if(idx===3)startBeach();
 if(idx===4)startChoir();
 art.style.cursor='';if(idx===5)factoryStart();if(idx===6)startHunt();$('returnTrip').hidden=true;if(idx===7)journey();if(idx===8)museumStart();if(idx===9)zillaStart();if(idx===10)pressStart();
 if(idx>=3)art.focus({preventScroll:true});
 if(idx===1){resetBall();art.focus({preventScroll:true})}
 if(idx===2){level=1;shuffle();$('undo').hidden=true}px=py=-999;
 art.animate([{opacity:.18,scale:'.96'},{opacity:1,scale:'1'}],{duration:340}); 
}
function go(n){location.hash=String((n+pages.length)%pages.length+1)}
onhashchange=()=>show(max(0,pages.findIndex((_,i)=>location.hash==='#'+(i+1))));
pages.forEach(([n],i)=>{let b=document.createElement('button');b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small>'+L(n);b.onclick=()=>{$('list').close();go(i)};$('items').append(b)});
$('menu').onclick=()=>$('list').showModal();$('close').onclick=()=>$('list').close();$('prev').onclick=()=>go(idx-1);$('next').onclick=()=>go(idx+1);
$('save').onclick=()=>kopPhoto(!document.body.classList.contains('photo'));   // aanvulling: fotomodus + A3-poster (aanvullingen.js)
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function sparkle(x,y,r,color,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-r);for(let i=0;i<4;i++){g.quadraticCurveTo(0,0,r,0);g.rotate(tau/4)}g.fillStyle=color;g.fill();g.restore()}
function word(){
 g.save();g.font='1000 300px Arial,sans-serif';let lengths=[...'RAFAELA'].map(l=>g.measureText(l)),width=lengths.reduce((v,m)=>v+m.actualBoundingBoxLeft+m.actualBoundingBoxRight,0)+42;
 g.translate(W*.039,small?H*.145:H*.164);g.scale(W*.922/width,min(H*(small?.28:.49),W*.5)/lengths[0].actualBoundingBoxAscent);
 g.fillStyle=cream;lengths.forEach((m,i)=>{g.fillText('RAFAELA'[i],m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);g.translate(m.actualBoundingBoxLeft+m.actualBoundingBoxRight+7,0)});g.restore()
}
const wing=new Path2D('M 10 -30 Q 20 -64 99 -75 Q 165 -84 218 -112 Q 232 -118 229 -102 C 221 -59 207 -16 184 25 C 158 78 78 86 39 48 Q 18 27 10 -7 Z');
const windowPane=new Path2D('M 31 -27 C 46 -49 126 -58 174 -58 Q 189 -57 184 -32 C 179 2 163 43 118 51 C 67 62 37 37 30 1 Q 26 -18 31 -27 Z');
function butterfly(){
 g.save();g.translate(930,731);g.rotate(.287);g.lineJoin='round';
 const enamel=g.createLinearGradient(0,-100,0,72);
 for(const [p,c] of [[0,'#ff553b'],[.32,'#d41b31'],[.55,'#8e0622'],[1,'#420c24']])enamel.addColorStop(p,c);
 lineF(-22,-9,22,-9,24,'#340b19');lineF(-22,-11,22,-11,17,'#bd112b');lineF(-18,-16,18,-16,4,'#ffbb8b');
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  g.lineWidth=7;g.strokeStyle='#370d1b';g.stroke(wing);g.fillStyle=enamel;g.fill(wing);
  g.strokeStyle='#ffedb9';g.lineWidth=5;g.stroke(new Path2D('M20 -33 Q37 -61 107 -70 Q170 -81 222 -106'));
  g.lineWidth=7;g.strokeStyle='#ffc677';g.stroke(windowPane);
  g.lineWidth=4;g.strokeStyle='#300e2a';g.stroke(windowPane);
  for(const [x,y,r] of [[207,-84,6],[193,-77,4],[207,-68,3]]){dot(x,y,r+1,'#66102b');dot(x,y,r,'#ffe598');dot(x-1,y-1,r*.63,'#fffced')}
  g.restore()
 }
 g.save();g.beginPath();const holes=new Path2D();
 for(const d of [-1,1])holes.addPath(windowPane,new DOMMatrix().scale(d,1));
 g.clip(holes);g.scale(.55,.55);g.translate(-770,-1005);landscape();g.restore();
 for(const d of [-1,1]){g.save();g.scale(d,1);g.clip(windowPane);lineF(70,-68,143,69,11,'#ffffff27');lineF(89,-68,162,69,4,'#ffffff36');g.restore()}
 g.restore()
}

function vista(){
 g.save();g.clip(lenses);g.translate(930,733);g.scale(.52,.79);g.translate(-770,-1005);landscape();g.restore()
}
function landscape(){
 const pal=[['#121452','#7250fa','#ff7996','#ffd347','#ea593f','#862670','#311962'],['#061031','#0857bd','#13c9ee','#aaffc8','#1686a8','#064375','#100e32'],['#230521','#aa133c','#ff4918','#ffe100','#db1d34','#791438','#2a0d26']][world];
 g.save();let y=1018+horizon+7*sin(t),u=pan+t*26;
 const grad=g.createLinearGradient(0,863,0,y+25);pal.slice(0,4).forEach((c,i)=>grad.addColorStop(i/3,c));g.fillStyle=grad;g.fillRect(400,860,730,300);
 for(let i=0;i<85;i++){let x=420+((i*137-u*.19)%700+700)%700;dot(x,895+i*51%109,1.3+sin(t*3+i),cream)}
 const sun=964+62*sin(u*.006);dot(sun,y-29,49,world===1?cream:'#fff37b');
 for(let i=0;i<3;i++){g.fillStyle=pal[4+i];g.beginPath();g.moveTo(400,1160);for(let x=400;x<=1120;x+=3){let v=x+u*(1+i*.7);g.lineTo(x,y+i*36-17+22*sin(v*.023+i*3)+9*cos(v*.055)+3*sin(v*.13))}g.lineTo(1120,1160);g.fill()}
 for(let i=0;i<3;i++){let x=552+35*i+24*sin(u*.017),y1=965+13*sin(i*2+t);g.strokeStyle=dark;g.lineWidth=3;g.beginPath();g.moveTo(x-12,y1-5);g.quadraticCurveTo(x,y1,x,y1+4);g.quadraticCurveTo(x+2,y1-4,x+13,y1-6);g.stroke()}
 g.restore()
}
function orbit(front){
 g.save();g.translate(770,1120);g.rotate(-.29);g.strokeStyle=cream;g.lineWidth=3.6;g.beginPath();g.ellipse(0,0,710,164,0,front?0:Math.PI,front?Math.PI:tau);g.stroke();
 let a=(t*.57+.44)%tau;if((a<Math.PI)===front){dot(710*cos(a),164*sin(a),17,dark);dot(710*cos(a)-4,164*sin(a)-6,5,cream)}g.restore()
}
function cover(){
 word();g.save();g.translate(X,Y+S*10*sin(t*1.6));g.scale(S,S);g.rotate(.023*sin(t*.9)+.025*sin(pan*.005));g.translate(-770,-980);
 orbit(false);g.save();g.translate(12,13);g.lineWidth=22;g.strokeStyle=dark;g.lineJoin='round';g.stroke(outline);g.restore();g.lineWidth=19;g.strokeStyle=cream;g.lineJoin='round';g.stroke(outline);
 g.drawImage(head,320,380);butterfly();orbit(true);
 sparkle(347,691,100+9*sin(t*2),yellow,.21);sparkle(260,784,43,cream,-.2);sparkle(1220,1192,101+10*sin(t*2),yellow,-.16);sparkle(1294,1102,43,dark,.2);
 g.restore();g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H)
}
$('audio').onclick=()=>{soundOn=(idx<2&&!ac)||!soundOn;$('audio').textContent=soundOn?'♫':'×';$('audio').setAttribute('aria-pressed',soundOn);if(soundOn){audioOn();if(idx===0)horizonSound(true);else if(idx===1)noteFX(620,380,.24,.14);else sound(392,.24)}else quiet()};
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
 audioOn();
 const b=game;
 if(b.mode==='end'||b.mode==='win'){resetBall();$('tip').textContent=L(pages[1][1]);return}
 if(b.mode!=='ready')return;
 noteFX(210,1050,.33,.13);sandNoise(1650,.25,.24);b.mode='play';b.x=b.bar;b.y=726;b.vx=abs(b.x)<80?110:-b.x*.78;b.vy=-422;
 $('tip').textContent='Beweeg de balk met je muis, vinger of ← →.';
}
function blast(b,p){
 let hit=0,rad=b.pieces.length<b.total*.06?100:64;
 b.pieces=b.pieces.filter(q=>{
  let x=q.x-p.x,y=q.y-p.y;
  if(x*x+y*y>rad*rad)return true;
  if(hit++%3===0)b.dust.push({...q,vx:x*4+Math.random()*180-90,vy:y*3-140,life:.45+Math.random()*.55});
  return false
 });
 sandNoise(2800,.38,.48);noteFX(420+min(9,b.combo)*82,260,.18,.12,0,"triangle");b.combo++;b.score+=hit*min(6,b.combo);b.hits++;
 if(!b.pieces.length){[392,494,587,784,988].forEach((v,i)=>noteFX(v,v,1.25,.12,i*.1));b.mode='win';$('tip').textContent='Helemaal weggekaatst! Tik voor een nieuwe ronde.'}
}
function advance(dt){
 const b=game,{r}=field();b.bar=clamp(b.bar+dt*800*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)),-r+85,r-85);
 if(b.mode==='ready'){b.x=b.bar;b.y=726;return}
 if(b.mode!=='play')return;
 b.trace.unshift([b.x,b.y]);b.trace.length=min(b.trace.length,13);
 const steps=Math.ceil(dt*170);
 for(let j=0;j<steps&&b.mode==='play';j++){
  b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
  if(abs(b.x)>r-12){noteFX(870,690,.095,.075);b.x=Math.sign(b.x)*(r-12);b.vx=-Math.sign(b.x)*abs(b.vx)}
  if(b.y<64){noteFX(990,790,.1,.08);b.y=64;b.vy=abs(b.vy)}
  const speed=min(740,440+b.hits*6);
  if(b.vy>0&&b.y>=729&&b.y<738&&abs(b.x-b.bar)<=94){
   const angle=clamp((b.x-b.bar)/86,-1,1)*1.12;
   noteFX(220,57,.16,.28);sandNoise(950,.1,.26);b.y=728;b.vx=speed*sin(angle);b.vy=-speed*cos(angle);b.combo=0;
  }
  if(b.y>810){
   noteFX(325,62,.62,.18,0,"triangle");b.life--;b.combo=0;b.trace=[];b.mode=b.life?'ready':'end';
   $('tip').textContent=b.life?'Tik of druk op spatie voor de volgende bal.':'Tik om opnieuw te beginnen.';return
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
   g.drawImage(head,v%4*225,Math.floor(v/4)*300,225,300,l,b,u+.3,u+.3);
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
let surf=null,windTime=-1;
function playNode(source,filter,volume,duration,delay=0,attack=.006){
 const v=ac.createGain(),start=ac.currentTime+delay;
 v.gain.setValueAtTime(.00001,start);v.gain.linearRampToValueAtTime(volume,start+attack);
 v.gain.exponentialRampToValueAtTime(.00001,start+duration);
 source.connect(filter||v);if(filter)filter.connect(v);v.connect(ac.destination);
 playing.push(source);source.onended=()=>{playing=playing.filter(s=>s!==source);v.disconnect()};
 source.start(start);source.stop(start+duration)
}
function noteFX(freq,end,len,vol,delay=0,voice='sine'){
 if(!soundOn||!ac)return;
 const o=ac.createOscillator(),start=ac.currentTime+delay;o.type=voice;
 o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+len*.61);
 playNode(o,null,vol,len,delay)
}
function sandNoise(freq,len,gain){
 if(!ac||!soundOn)return;
 const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*len),ac.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.35+Math.random()*.65);
 const source=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;source.buffer=b;
 playNode(source,filter,gain,len)
}
function horizonSound(change){
 if(!ac||!soundOn||idx!==0)return;
 if(!surf){
  const source=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=buf.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.6-.35*cos(tau*i/a.length));
  source.buffer=buf;source.loop=true;
  const filter=ac.createBiquadFilter(),v=ac.createGain();
  filter.type='lowpass';filter.frequency.value=740;v.gain.value=0;
  source.connect(filter);filter.connect(v);v.connect(ac.destination);
  source.start();playing.push(source);source.onended=()=>v.disconnect();surf={filter,v}
 }
 const at=ac.currentTime,root=[329.63,261.63,392][world];
 surf.filter.frequency.setTargetAtTime([950,540,1250][world]+horizon*4,at,.1);
 surf.v.gain.setTargetAtTime(down?.27:.14,at,.2);
 if(change){
  [1,1.5,2,2.25].forEach((ratio,i)=>noteFX(root*ratio,root*ratio*.998,1.85,.074,i*.14));
 }else if(down&&at-windTime>.18){
  windTime=at;const f=root*[1,1.125,1.25,1.5,1.875,2][Math.abs(Math.floor(pan/64))%6];
  noteFX(f,f*(1+horizon/700),.85,.045)
 }
}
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
function quiet(){surf=null;for(const o of playing)o.stop();playing=[]}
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
 beach={x:0,target:0,bx:0,by:180,dx:0,dy:0,angle:0,score:0,word:'',balls:[],hits:0,record:Number(localStorageSafe('kopbal-rafaela'))||0,state:'ready',sparks:[],bounce:-10,streak:0}
}
function localStorageSafe(k,v){try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch{return null}}
function serve(){
 const b=beach;
 if(b.state==='playing')return;
 if(b.state==='over'&&t-b.done<.35)return;
 Object.assign(b,{state:'playing',by:185,dy:0,score:0,hits:0,message:'',bounce:-10,word:'',balls:[{x:b.x,letter:'R'}]});
 $('tip').textContent='Kies met je muis, vinger of ← →. Kop de letters op volgorde.'
}
const naam='RAFAELA';
function kop(b,letter){
 const poging=b.word+letter,juist=naam.startsWith(poging);
 const extra=poging===naam?10:poging==='RAFA'?4:0;
 b.word=juist&&poging!==naam?poging:'';
 b.score+=extra;
 b.message=poging+(extra?'  +'+extra:juist?'':'  ×');
 b.good=juist;b.hits++;b.bounce=t;
 if(b.score>b.record){b.record=b.score;localStorageSafe('kopbal-rafaela',b.record)}
 sound(juist?[262,294,330,349,392,440,523][poging.length-1]:93,.32);
 if(extra===10){burst(b,b.bx,b.by);burst(b,0,85);sound(659,.7);sound(784,.85)}
}
function splitBall(b,r){
 const goal=naam[b.word.length],others=[...naam].filter(v=>v!==goal);
 let pair=[goal,others[Math.floor(Math.random()*others.length)]];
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
 if(b.state==='ready')beachBall(b.bx,b.by,t*1.6,'R');
 if(b.state==='playing')for(const ball of b.balls)beachBall(ball.x,b.by,t*1.6+ball.x/68,ball.letter);
 if(t-b.bounce<.73)tag(b.message,clamp(b.x,-r+122,r-122),483-(t-b.bounce)*77,29,b.good?dark:'#af2020',b.good?gold:cream);
 b.sparks=b.sparks.filter(p=>p.a>0);for(let p of b.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=580*dt;p.a-=dt;sparkle(p.x,p.y,p.a*19,p.c,p.a*6)}
 const full=b.message==='RAFAELA  +10'&&t-b.bounce<.85;
 for(let i=0;i<naam.length;i++){
  const x=(i-3)*38,hit=full||i<b.word.length;
  dot(x,48,17,hit?gold:dark);label(naam[i],x,49,23,hit?dark:cream)
 }
 const offset=min(209,r-63);
 tag('P '+b.score,-offset,48,22,dark,cream);
 tag('★ '+b.record,offset,48,22,dark,gold);
 if(b.state!=='playing'){
  tag(b.state==='over'?b.score+' PUNTEN   ·   OPNIEUW':'TIK OM TE STARTEN',0,317,25,red,cream);
  tag('RAFA +4   ·   RAFAELA 14 TOTAAL',0,378,21,dark,cream)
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
 const gap=pulse*73;
 g.drawImage(head,320,380);
 if(gap>0){
 g.save();g.translate(887,920);g.rotate(.26);
 ellipse(0,0,74,gap*.84,'#41051d');ellipse(0,gap*.44,44,gap*.29,'#ff4965');
 panel(-50,-gap*.53,100,gap*.2,cream);g.restore()
 }
 g.save();g.clip(lenses);g.fillStyle=col;g.globalAlpha=pulse*.55;g.fillRect(700,600,440,300);g.restore();
 if(pulse>.1){sparkle(844,707,52*pulse,cream);sparkle(1015,758,52*pulse,cream)}
 g.translate(775,1510);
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

// Hoofdzaken · de gedachtenfabriek
const inkBlue='#071d24',brass='#edb961',ivory='#fff1cb',jade='#72e7c2',rust='#c64c28';
const ideas=[
 ['Een lift voor','de zeespiegel.'],['Een paraplu','voor vallende sterren.'],['Een brug tussen','maandag en vrijdag.'],['Een wekker die','zelf opstaat.'],['Een vuurtoren','voor losse gedachten.'],['Een kurkentrekker','voor een volle agenda.']
];
let f;
function factoryStart(){
 f={start:t,lift:0,turn:0,spin:0,power:0,mode:0,count:0,flash:-10,bad:-10,secret:0,secretTime:-10,fly:-10,zoom:0,near:false};
 art.style.cursor='pointer'
}
function fScale(){
 const s=min(W/1170,(small?H-250:H*.96)/1790),z=max(.13,s);
 return {s:z+(min(W/924,H/1030)-z)*f.zoom,y:(small?(H-99)/2:H*.5),cy:704-155*f.zoom}
}
function dial(){return sin((t-f.clock)*(2.2+min(f.count,5)*.24)-1.57)}
function steam(){
 if(!ac||!soundOn)return;
 const buf=ac.createBuffer(1,Math.floor(ac.sampleRate*.46),ac.sampleRate),data=buf.getChannelData(0);
 let v=0;for(let i=0;i<data.length;i++){v=.7*v+.3*(Math.random()-.5);data[i]=v*.46*(1-i/data.length)**3}
 let src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start();playing.push(src);src.onended=()=>{playing=playing.filter(s=>s!==src)}
}
function taskF(){return ['','R','FA','ELA','RAFA','RAFAELA'][f.count%6]}
function beltF(j){return 443+((f.spin*63+j*110)%660)}
function fHint(){
 if(f.mode===2&&taskF()){
 $('tip').textContent='Tik op de lamp als de '+taskF()[f.part]+' in het groene vak komt. '+f.part+' / '+taskF().length;return
 }
 $('tip').textContent=[f.power?'Nog '+(3-f.power)+' × aan het rode wiel.':'Tik driemaal op het rode wiel om stoom te maken.', 'Trek aan de hendel als de wijzer in het groen staat.', 'Tik op de lamp om je gedachte af te drukken.', 'Tik op de bon voor een nieuwe gedachte.'][f.mode]
}
function machineTap(x,y){
 if(f.lift<.7)return;
 const {s,y:base,cy}=fScale();x=(x-X)/s+770;y=(y-base)/s+cy;
 const hit=(a,b,r)=>Math.hypot(x-a,y-b)<r;
 if(f.mode===3){
 if(t-f.flash<.48)return;
 f.mode=f.power=0;f.count++;fHint();sound(330,.22);return
 }
 if(hit(520,589,132)){
 if(!f.mode){f.power++;f.turn+=2.2;f.puff=t;steam();sound(117+f.power*47,.35);
 if(f.power===3){f.mode=1;f.clock=t}fHint()}else sound(110,.2);
 }else if(hit(770,645,122)||hit(770,439,120)){
 if(f.mode===1){
 if(abs(dial())<max(.23,.45-.045*f.count)){f.mode=2;f.part=0;f.hit=t;sound(523,.52);sound(785,.5);fHint()}
 else{f.bad=t;sound(72,.44);$('tip').textContent='Net mis! Probeer opnieuw in het groen.'}
 }else{sound(82,.2);fHint()}
 }else if(hit(1014,550,134)){
 if(f.mode===2){
 const seq=taskF();
 if(seq){
 const j='RAFEL'.indexOf(seq[f.part]);
 if(abs(beltF(j)-554)>45){f.bad=t;sound(78,.28);$('tip').textContent='Te vroeg of te laat. Wacht op de '+seq[f.part]+' in het groene vak.';return}
 f.part++;sound(275+100*f.part,.3);
 if(f.part<seq.length){fHint();return}
 }
 f.mode=3;f.flash=t;f.near=false;fHint();[392,494,587,784].forEach((n,i)=>setTimeout(()=>{if(idx===5)sound(n,.72)},110*i))}
 else{fHint();sound(190,.16)}
 }else if(y>879&&y<1133&&abs(x-770)<385){
 f.secret=x<811?1:2;f.secretTime=t;sound(f.secret===1?260:480,1)
 }else if(hit(770,754,85)||hit(930,390,85)||hit(589,399,85)){
 f.fly=t;sound(900,.3)
 }else{f.near=!f.near;sound(162,.12)}
}
function lineF(x,y,a,b,w,c){
 g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function rim(x,y,r,w,c){
 g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function metal(y,h){
 const v=g.createLinearGradient(0,y,0,y+h);
 ['#482b21','#d68c40','#fff2ab','#a5612a','#542c1c','#ffce74'].forEach((c,i)=>v.addColorStop(i/5,c));return v
}
function bar(x,y,w,h){
 g.fillStyle=inkBlue;g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=metal(y,h);g.fillRect(x,y,w,h);
 for(let i=12;i<w;i+=36){dot(x+i,y+h/2,4,inkBlue);dot(x+i-1,y+h/2-2,2,ivory)}
}
function cog(x,y,r,n,a,c){
 g.save();g.translate(x,y);g.rotate(a);
 for(let i=0;i<n;i++){g.rotate(tau/n);g.fillStyle=c;g.fillRect(-r*1.5/n,-r*1.06,3*r/n,r*.17)}
 rim(0,0,r*.88,r*.17,c);rim(0,0,r*.87,2,ivory);
 for(let i=0;i<6;i++){g.rotate(tau/6);lineF(0,0,r*.82,0,r*.105,c)}
 dot(0,0,r*.29,c);dot(0,0,r*.18,inkBlue);dot(0,0,r*.09,ivory);g.restore()
}
function worker(x,y,k){
 g.save();g.translate(x,y);g.rotate(.13*sin(k));
 for(let d of [-1,1]){
 lineF(d*7,-26,d*(11+7*sin(k)),0,9,inkBlue);
 lineF(d*10,-41,d*27,-42+d*17*cos(k),8,ivory)
 }
 g.fillStyle=rust;g.fillRect(-13,-49,26,30);g.fillStyle='#267579';g.fillRect(-12,-38,24,17);
 cutout(0,-71,48,.15*cos(k));ellipse(0,-96,21,8,brass);bar(-22,-94,44,5);g.restore()
}
function beacon(x,y,r){
 rim(x,y,r+7*sin(5*t),4,ivory);
 const z=y-r-25+6*sin(5*t);g.beginPath();g.moveTo(x-15,z-16);g.lineTo(x+15,z-16);g.lineTo(x,z);g.fillStyle=ivory;g.fill()
}
function factory(dt){
 const q=f,elapsed=t-q.start;q.lift=1-Math.pow(1-clamp(elapsed/1.3,0,1),4);
 q.zoom+=((q.near?1:0)-q.zoom)*dt*7;q.spin+=dt*(.24+q.power*.53);q.turn*=1-dt*4;
 const {s,y,cy}=fScale(),a=q.spin,u=t-q.flash;
 g.save();g.lineCap='round';
 const sky=g.createRadialGradient(X,y,0,X,y,max(W*.74,H*.82));sky.addColorStop(0,'#2d7c79');sky.addColorStop(.55,'#0e4049');sky.addColorStop(1,'#03151e');g.fillStyle=sky;g.fillRect(0,0,W,H);
 for(let i=0;i<112;i++)dot((i*.618%1)*W,H*(.5+.49*sin(i*141+t*.023)),.4+abs(1.6*sin(i+t)),ivory);
 g.translate(X,y);g.scale(s,s);g.translate(-770,-cy);
 for(let i=0;i<172;i++){
 let b=i*tau/172+.012*t,r=702+43*sin(i*1.57);
 lineF(770+360*cos(b),716+360*sin(b),770+r*cos(b),716+r*sin(b),i%4?1:4,'#ffde8644')
 }
 for(let r of [516,530,682,693,852])rim(770,716,r,2,'#efca8270');
 for(let i=0;i<14;i++){let b=i*2.4+.033*t,r=545+i%4*101;sparkle(770+r*cos(b),716+r*sin(b),11+9*sin(i+t),brass)}
 // Engraved portrait with a lifting crown
 function portrait(top){
 g.save();if(top)g.translate(0,-536*q.lift);g.translate(86,351);g.scale(.78,.78);
 g.beginPath();g.rect(240,top?300:596,1060,top?296:1000);g.clip();
 g.lineWidth=17;g.strokeStyle=ivory;g.stroke(outline);g.drawImage(head,320,380);
 g.clip(outline);g.fillStyle='#79360736';g.fillRect(300,300,1000,1300);
 for(let i=360;i<1700;i+=6)lineF(300,i,1260,i-123,1.4,'#110e0a55');
 g.restore()
 }
 portrait(false);
 if(t-q.secretTime<5){
 g.save();g.translate(86,351);g.scale(.78,.78);g.clip(lenses);
 if(q.secret===1)vista();else{
 g.fillStyle=inkBlue;g.fillRect(360,610,850,320);
 for(let i=0;i<10;i++)worker(335+((t*105+i*81)%845),775+12*sin(i+t*7),t*11+i)
 }g.restore()
 }
 g.save();g.translate(770,816);g.scale(1,max(.001,q.lift));g.translate(-770,-816);
 g.fillStyle=inkBlue;g.fillRect(464,279,614,537);
 for(let j=0;j<13;j++){let x=480+j*47;lineF(x,299,x,787,14,'#754a2b');lineF(x-4,299,x-4,3,'#d68c40')}
 for(let d of [-1,1]){
 const x=770+309*d;
 lineF(x,254,x,815,43,inkBlue);lineF(x,260,x,815,33,'#b0723d');lineF(x-6,265,x-6,810,7,ivory);
 for(let j=0;j<5;j++)bar(x-25,313+110*j,50,21);
 for(let j=0;j<8;j++){const v=(t*.49+j/8)%1;dot(x+d*(111+38*sin(4*v+j)),419-v*275,9+37*v,'rgba(250,237,196,'+((1-v)*(t-q.puff<.8?.64:.23))+')')}
 bar(x+d*111-22,415,44,152);bar(x+d*111-31,400,62,27);
 lineF(x,557,x+d*111,557,31,brass)
 }
 for(let j=0;j<7;j++)cog(504+j*88,330,43,14,a*(j%2?-1:1),'#b2753c');
 cog(594,461,107,26,-a,metal(350,204));cog(946,470,104,26,a,metal(366,208));
 cog(629,645,76,19,1.4*a,brass);cog(914,656,79,20,-a,brass);
 bar(472,410,189,19);bar(886,410,181,19);
 worker(586+38*sin(a),410,a*7);worker(948+39*cos(a),410,a*6);
 // Pressure regulator
 dot(520,589,107,inkBlue);cog(520,589,99,20,-q.turn+a*.11,'#eb4a2d');rim(520,589,86,5,'#ffab6e');
 for(let j=0;j<3;j++)dot(477+j*43,675,13,j<q.power?jade:'#674431');
 if(!q.mode)beacon(520,589,118);
 dot(770,445,114,metal(331,228));dot(770,445,99,inkBlue);dot(770,445,92,ivory);
 const target=max(.23,.45-.045*q.count);
 g.lineCap='butt';g.beginPath();g.arc(770,445,69,-Math.PI/2-target,-Math.PI/2+target);g.strokeStyle='#089565';g.lineWidth=30;g.stroke();g.lineCap='round';
 for(let j=-10;j<=10;j++){let v=j*.132;lineF(770+sin(v)*76,445-cos(v)*76,770+sin(v)*87,445-cos(v)*87,3,inkBlue)}
 const needle=q.mode===1?dial():q.mode===0?-1.26+q.power*.22:0;
 lineF(770,445,770+80*sin(needle),445-80*cos(needle),8,rust);dot(770,445,11,inkBlue);label('BAR',770,485,21,inkBlue);
 dot(770,681,41,brass);dot(770,681,31,inkBlue);
 let lx=770+(q.mode>=2?74:-39)+11*sin(t*70)*max(0,1-(t-q.bad)*3),ly=q.mode>=2?662:600;
 lineF(770,681,lx,ly,18,brass);dot(lx,ly,34,rust);dot(lx-7,ly-7,19,'#ff5933');dot(lx-13,ly-13,7,ivory);
 if(q.mode===1)beacon(lx,ly,51);
 // Filament lamp
 g.save();if(q.mode>=2){g.shadowBlur=42;g.shadowColor='#ffbf17'}
 dot(1014,556,78,brass);dot(1014,556,72,q.mode>=2?'#fff5a8':'#20515a');
 g.restore();for(let d of [-1,1])lineF(1014+d*12,623,1014+d*23,545,6,rust);
 for(let j=0;j<6;j++)lineF(991+8*j,545+9*(j%2),999+8*j,554-9*(j%2),4,rust);
 for(let j=0;j<4;j++)bar(974,613+j*13,80,13);
 if(q.mode===2)beacon(1014,556,92);
 bar(400,773,740,42);
 for(let j=0;j<21;j++)cog(425+j*34,758,16,8,a*5,brass);
 for(let j=0;j<6;j++){
 const x=beltF(j);
 g.fillStyle=ivory;g.fillRect(x-22,699,44,44);label('RAFEL✦'[j],x,723,33,inkBlue)
 }
 if(q.mode===2&&taskF()){
 const letter=taskF()[q.part],ok=abs(beltF('RAFEL'.indexOf(letter))-554)<=45;
 g.strokeStyle=t-q.bad<.22?'#ff3e1a':jade;g.lineWidth=8;
 g.strokeRect(509,690,90,64);if(ok)g.strokeRect(501,682,106,80);
 dot(1014,556,51,ok?jade:inkBlue);label(letter,1014,559,68,ok?inkBlue:ivory);
 }
 const flight=t-q.fly;
 worker(770+65*sin(a*2)+120*sin(flight*6)*max(0,1-flight),752-310*max(0,1-flight)*abs(sin(flight*5)),a*10);
 bar(412,804,716,29);g.restore();
 portrait(true);bar(419,798-q.lift*536,702,25);
 if(q.mode===3){
 g.save();g.translate(770,968);g.scale(1,clamp(u*2.1,.01,1));g.rotate(-.045);
 g.shadowColor='#0009';g.shadowBlur=23;g.fillStyle=ivory;g.fillRect(-389,-160,778,320);g.shadowBlur=0;
 for(let d of [-1,1])for(let i=0;i<19;i++)dot(-360+i*40,143*d,6,inkBlue);
 label('GEDACHTE  Nº '+String(q.count+1).padStart(3,'0'),0,-99,25,rust);
 g.font='italic bold 57px Georgia';g.fillStyle=inkBlue;
 ideas[q.count%ideas.length].forEach((l,i)=>g.fillText(l,0,-28+i*63,724));
 label('✦    TIK VOOR DE VOLGENDE    ✦',0,104,22,rust);g.restore();
 for(let i=0;i<50;i++)sparkle(770+sin(i*4)*(250+u*345),565+cos(i*4)*u*400+u*u*80,max(0,24-u*10),gold,i+u)
 }
 g.restore();g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H)
}

// Koppig — vijf bedrijven in een strip
let hunt,screenDots;
const pen='#181424',paper='#fff8e6',lemon='#ffdc26';
function huntField(){
 const y=small?112:min(118,H*.19),bottom=H-(small?180:min(155,H*.20));
 return {y,h:max(115,bottom-y)}
}
function startHunt(){
 hunt={n:0,list:[],hits:0,miss:0,begin:null,last:t,until:0,fx:[],best:Number(localStorageSafe('koppig31'))||0,stop:null,ready:t,hand:false};
 art.style.cursor='crosshair';$('tip').textContent=pages[6][1];wave()
}
function wave(){
 let q=hunt,N=2**q.n,{y,h}=huntField(),cols=Math.ceil(Math.sqrt(N*W/h*.77));cols=min(cols,N);
 let rows=Math.ceil(N/cols);
 q.until=0;
 q.list=Array.from({length:N},(_,i)=>{
 const j=Math.floor(i/cols),c=min(cols,N-j*cols);
 return {x:(i%cols+.5)*W/c,y:y+(j+.5)*h/rows,v:0,w:0,seed:3.17*i+q.n*19,wait:t+.55+i*.041,next:t+2.6+i*.39,hide:0,edge:0}
 });
 q.ready=t+.18;
}
function radius(){
 const {h}=huntField();
 return max(21,min(W*.32,h*.33,Math.sqrt(W*h/2**hunt.n)*.26,190)*[1,.89,.76,.72,.69][hunt.n])
}
function huntTap(x,y){
 let q=hunt;
 if(q.stop!==null){if(t>q.ready)startHunt();return}
 if(q.until||t<q.ready)return;
 const r=radius(),i=q.list.findLastIndex(o=>((x-o.x)/(r*1.04))**2+((y-o.y)/(r*1.41))**2<1);
 if(i<0){
 if(q.begin!==null)q.miss++;
 q.fx.push({x,y,at:t,txt:q.begin===null?'MIS!':'+1 s',bad:true});sound(80,.12);return
 }
 const o=q.list.splice(i,1)[0];q.nap=0;q.hits++;q.begin??=performance.now()/1000;
 q.fx.push({x:o.x,y:o.y,at:t,txt:['PAF!','HOP!','BAM!','ZAP!'][q.hits%4]});
 sound(210+q.n*75+(q.hits%4)*40,.19);
 if(!q.list.length){
 if(q.n<4){q.until=t+.77;sound(660,.38)}
 else{
 q.stop=performance.now()/1000-q.begin+q.miss;q.ready=t+.85;
 q.record=!q.best||q.stop<q.best;
 if(q.record){q.best=q.stop;localStorageSafe('koppig31',q.best)}
 $('tip').textContent='Tik voor een nieuwe jacht.';[330,440,554,660,880].forEach((v,j)=>setTimeout(()=>{if(idx===6)sound(v,.5)},105*j))
 }
 }
}
function comicFace(o,r,sleep){
 const a=clamp(o.v/(W+50),-.3,.3)+.066*sin(4*t+o.seed);
 g.save();g.translate(o.x,o.y);g.rotate(a);g.scale(r/390,r/390);g.translate(-770,-980);
 g.lineJoin='round';g.lineWidth=66;g.strokeStyle=pen;g.save();g.translate(24,30);g.stroke(outline);g.fillStyle=pen;g.fill(outline);g.restore();
 g.stroke(outline);g.lineWidth=40;g.strokeStyle=paper;g.stroke(outline);g.drawImage(head,320,380);
 const blink=sleep||sin(2.6*t+o.seed)>.994;
 for(const [x,y] of [[844,707],[1015,758]]){
 g.save();g.translate(x,y);g.rotate(.29);g.scale(.72,.72);
 if(blink){
 g.lineCap='round';lineF(-72,0,72,0,40,paper);lineF(-67,0,67,0,24,pen)
 }else{
 ellipse(0,0,102,91,pen);ellipse(0,0,94,83,paper);
 let dx=px<0?sin(t*3)*200:px-o.x-(x-770)*r/390,dy=px<0?100:py-o.y;
 const len=max(35,Math.hypot(dx,dy));dx*=47/len;dy*=37/len;
 dot(dx,dy,43,pen);dot(dx-13,dy-15,13,paper)
 }
 g.restore()
 }
 if(o.hide>t||sleep){ellipse(887,920,72,43,pen);ellipse(887,938,56,20,'#fc5c70')}
 g.restore()
}
function popText(x,y,str,size){
 g.save();g.translate(x,y);g.rotate(-.105);g.font='italic 1000 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.lineWidth=size*.19;g.strokeStyle=pen;g.strokeText(str,2,4);g.strokeText(str,0,0);g.fillStyle=paper;g.fillText(str,0,0);g.restore()
}
function chase(dt){
 const q=hunt,{y,h}=huntField(),r=radius(),mid=y+h/2;
 if(px>=0&&(!q.hand||down)&&t-q.last>1.05){q.nap=t+1.15;q.last=t+1.3}
 const sleep=t<q.nap;
 if(q.until&&q.until<=t){q.n++;wave()}
 g.save();
 const bg=['#ffdc26','#ff9970','#70ded3','#ffa5cc','#ffda1a'][q.n];
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 const R=W+H;
 for(let j=0;j<30;j++){
 const a=j*tau/30+t*.032;
 g.beginPath();g.moveTo(X,mid);g.lineTo(X+R*cos(a),mid+R*sin(a));g.lineTo(X+R*cos(a+.094),mid+R*sin(a+.094));g.fillStyle='#fff9bf53';g.fill()
 }
 if(!screenDots||screenDots.width!==W||screenDots.height!==H){
 screenDots=canvas(W,H);const ctx=screenDots.getContext('2d');ctx.beginPath();
 for(let j=0;j<H/14;j++)for(let i=0;i<W/14;i++){
 const x=i*14+j%2*7,v=j*14,k=clamp(3.9-10*min(x/W,1-x/W),0,3.8);
 if(k){ctx.moveTo(x+k,v);ctx.arc(x,v,k,0,tau)}
 }
 ctx.fillStyle='#71102e30';ctx.fill()
 }
 g.drawImage(screenDots,0,0);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H);
 for(let i=0;i<q.list.length;i++){
 const o=q.list[i],b=o.seed,dx=o.x-px,dy=o.y-py,d=max(1,Math.hypot(dx,dy)),speed=min(W,h)*(.32+.068*q.n);
 if(t>o.next&&!sleep){
 o.edge=o.x<X?-1:1;o.hide=t+1.15;o.next=t+4.4+sin(b+t);o.fool=t+.32
 }
 if(sleep)o.hide=0;
 const hiding=o.hide>t;
 let ax=cos(t*2.35+b)*.7,ay=sin(t*2.7+b*1.2)*.61;
 if(q.n===0){ax*=.46;ay*=.36}
 if(d<r*1.8+53&&!sleep){
 ax+=1.38*dx/d;ay+=1.38*dy/d;
 if(q.n>1){ax+=sin(b+3*t)*dy/d;ay-=sin(b+3*t)*dx/d}
 }
 if(hiding){ax=(o.edge<0?.12*r:W-.12*r)-o.x;ax*=5/speed;ay=.14*sin(6*t)}
 for(let j=0;j<i;j++){
 const p=q.list[j],a=o.x-p.x,c=o.y-p.y,m=max(1,Math.hypot(a,c));
 if(m<2.32*r){ax+=a/m*1.85;ay+=c/m*1.85}
 }
 const slow=sleep||t<o.wait?0:speed;
 o.v+=(clamp(ax,-2,2)*slow-o.v)*min(1,dt*7);o.w+=(clamp(ay,-1.3,1.3)*slow-o.w)*min(1,dt*7);
 o.x+=dt*o.v;o.y+=dt*o.w;
 if(!hiding&&o.x<r){o.x+=dt*(r-o.x)*6;o.v=max(o.v,speed*.5)}
 if(!hiding&&o.x>W-r){o.x-=dt*(o.x-W+r)*6;o.v=min(o.v,-speed*.5)}
 o.x=clamp(o.x,.1*r,W-.1*r);o.y=clamp(o.y,y+r*1.31,y+h-r*1.31);
 if(o.y===y+r*1.31||o.y===y+h-r*1.31)o.w*=-.7;
 comicFace(o,r,sleep);
 if(sleep)popText(clamp(o.x+r*.65,26,W-26),o.y-r,'Zzz',max(17,r*.3));
 else if(!q.n){
 let fs=min(36,W/16),left=o.x>X,tx=clamp(o.x+(left?-1:1)*r*1.18,fs*3.6,W-fs*3.6),ty=o.y-r*.95;
 g.save();g.translate(tx,ty);g.rotate(left?-.14:.14);
 g.fillStyle=pen;g.beginPath();g.moveTo(0,0);g.lineTo((o.x-tx)*.6,fs*2);g.lineTo(fs,0);g.fill();
 ellipse(3,5,fs*3.52,fs*1.35,pen);ellipse(0,0,fs*3.42,fs*1.25,paper);
 label(hiding?'Joehoe!':q.miss?'Mis!':'Pak me dan!',0,1,fs,pen);g.restore()
 }
 }
 for(const p of q.fx){
 const a=(t-p.at)/.68;if(a>1)continue;
 g.save();g.globalAlpha=min(1,(1-a)*3);g.translate(p.x,p.y-48*a);
 for(let i=0;i<14;i++){let b=i*2.4; sparkle(112*a*cos(b),112*a*sin(b),15*(1-a),i%2?pen:paper,b)}
 if(!p.bad&&q.n<4)for(let d of [-1,1])cutout(d*a*110,-90*sin(a*3),54,d*a);
 popText(0,0,p.txt,38);g.restore()
 }
 q.fx=q.fx.filter(p=>t-p.at<.7);
 const sec=v=>v.toFixed(1).replace('.',',')+' s';
 if(q.stop!==null){
 for(let j=0;j<100;j++)sparkle(W*(.5+.49*sin(j*91)),(j*81+t*119)%H,9,j%2?'#ff533d':paper,j+t);
 const k=min(W/480,h/395,1.3);g.save();g.translate(X,mid);g.scale(k,k);
 cutout(0,-95,134,.12*sin(t*4));popText(0,4,'31 GEVANGEN!',49);
 tag((q.record?'RECORD   ':'TIJD   ')+sec(q.stop),0,76,26,pen,paper);
 label(q.miss+' missers   ·   Beste '+sec(q.best),0,124,20,pen);tag('NOG EENS',0,176,21,paper,pen);g.restore()
 }else{
 const text='RONDE '+(q.n+1)+' / 5    •    '+q.hits+' / 31    •    '+sec(q.begin===null?0:performance.now()/1000-q.begin+q.miss);
 tag(text,X,small?90:W<930?min(98,H*.23):min(76,H*.15),min(17,W/23,H/26),pen,paper);
 if(q.until)popText(X,mid,'× '+2**(q.n+1)+' !',min(90,W/6));
 if(q.begin!==null){const tip=sleep?'Slaapkoppen! Tik er snel eentje aan.':q.hand?'Houd je vinger stil om ze in slaap te sussen.':'Houd je muis stil om ze in slaap te sussen.';if($('tip').textContent!==tip)$('tip').textContent=tip}
 }
 g.restore()
}

// Gezichtsbedrog. Each passage joins two camera frames at the same scale.
let trip,miniHead;
const realms=['Ondersteboven','De stille diepte','Rivièra bij avond','De maanparade'];
function journey(){
 if(!miniHead){miniHead=canvas(48,64);miniHead.getContext("2d").drawImage(head,0,0,48,64)}
 trip={depth:0,route:[],stage:0,at:0,back:false,focus:1,seen:new Set(),wheel:0};
 art.style.cursor='zoom-in';tripText()
}
function tripText(){
 const q=trip;
 $('returnTrip').hidden=!q.route.length;
 $('tip').textContent=q.stage?clue():'Tik op de achtergrond of duik door een brilglas.';
 $('number').textContent='08 / 11   ·   LAAG '+(q.depth+1);
 $('title').textContent=q.stage?realms[q.scene]:'Gezichtsbedrog'
}
function passage(back=false,which=null){
 const q=trip;if(q.at||back&&!q.route.length)return;
 if(back){const old=q.route.pop();Object.assign(q,old)}
 else{
 q.focus=which??(q.stage?1:px>=0&&px<X+160*min(W/1020,H*.88/1200)?0:1);
 if(!q.stage)q.scene=q.pair?q.pair[q.focus]:q.focus;
 q.route.push({depth:q.depth,focus:q.focus,stage:q.stage,scene:q.scene,pair:q.pair})
 }
 q.back=back;q.at=performance.now()||.001;art.style.cursor='wait';
 try{audioOn()}catch{soundOn=false}const pitch=[196,146.83,220,164.81][q.scene];
 [1,1.5,2].forEach((ratio,i)=>setTimeout(()=>{if(idx===7&&trip===q)sound(pitch*(back?2/ratio:ratio),1.2)},i*145))
}
$('returnTrip').onclick=()=>passage(true);
function through(){
 const q=trip;
 if(!q.back){
 if(q.stage){q.depth++;q.pair=nextPair(q.scene,q.focus)}
 else q.seen.add(q.scene);
 q.stage=1-q.stage
 }
 q.peek=null;q.party=-10;q.at=0;q.back=false;art.style.cursor='zoom-in';tripText()
}
function nextPair(m,j){return [(m+1+j)%4,(m+1+(j+1)%3)%4]}
const treasures=new Set();
function foundHere(m){return [0,1,2].filter(i=>treasures.has(m*3+i)).length}
function clue(){
 const m=trip.scene;
 if(foundHere(m)===3)return treasures.size===12?'Alle twaalf gevonden! Tik op een koppie voor een toegift.':'Alle drie gevonden! Reis verder via een portret met een ster.';
 return 'Zoek drie koppies '+['achter de deuren','in de kwallen','in de luchtballonnen','op de planeten'][m]+'. Tik op een ster om verder te reizen.'
}
function hideout(j){return [(j-1)*286+26*sin(t*.71+j*3),(j===1?-192:-149)+16*sin(t*1.1+j*7)]}
function seekTarget(x,y){
 const k=tripScale(),a=(x-X)/k,b=(y-tripY())/k;
 for(let j=0;j<3;j++){
 const [u,v]=hideout(j);
 if(Math.hypot(a-u,b-v)<max(74,24/k))return j
 }
 for(let j=0;j<3;j++){
 const [u,v]=walker(j);
 if(abs(a-u)<max(63,23/k)&&b>v-115&&b<v+119)return 3+j
 }
 return -1
}
function tripClick(x,y){
 const q=trip;if(!q||q.at)return;
 const s=max(.08,min(W/1020,(small?H-250:H*.88)/1200));
 if(!q.stage&&abs(x-X-160*s)<max(54,225*s)&&abs(y-tripY()+248*s)<max(35,135*s)){passage(false,x<X+160*s?0:1);return}
 const j=q.stage?seekTarget(x,y):-1;
 if(j>=3){passage(false,j-3);return}
 try{audioOn()}catch{}
 if(j<0){
 q.peek={x:clamp(x,35,W-35),y:clamp(y,90,H-90),time:t};
 sound(130+Math.random()*180,.43,Math.floor(Math.random()*4));return
 }
 const id=q.scene*3+j,again=treasures.has(id);
 treasures.add(id);q.flare={id,time:t};q.peek=null;
 $('tip').textContent=clue();
 sound([196,247,294,392][q.scene]*[1,1.25,1.5][j],.7,j);
 if(!again&&foundHere(q.scene)===3){
 q.party=t;
 [1,1.25,1.5,2].forEach((v,i)=>setTimeout(()=>{if(idx===7&&trip===q)sound(260*v,.8)},150*(i+1)))
 }
}
function searchArt(){
 const q=trip,k=tripScale(),m=q.scene;
 if(q.at)return;
 const hover=q.stage?seekTarget(px,py):-1;
 art.style.cursor=hover>=3?'zoom-in':hover>=0?'pointer':q.stage?'default':'zoom-in';
 if(q.stage){
 g.save();g.translate(X,tripY());g.scale(k,k);
 for(let j=0;j<3;j++){
 const [x,y]=hideout(j),id=m*3+j,found=treasures.has(id);
 const age=q.flare?.id===id?t-q.flare.time:99;
 const accent=[['#ffb152','#60d8bb','#fe6962'],['#80fff6','#ff98d3','#ffcf69'],['#ff414a','#1f9f9e','#b63d82'],['#ff9b60','#78f7fb','#fe83c3']][m][j];
 g.save();g.translate(x,y);
 if(hover===j)g.scale(1.12,1.12);
 const pulse=sin(3*t+j*2);
 if(m===0){
 g.rotate(.07*sin(t+j));g.fillStyle=pen;g.fillRect(-43,-69,86,138);
 g.strokeStyle=cream;g.lineWidth=4;g.strokeRect(-43,-69,86,138);
 g.save();g.translate(-40,0);if(found)g.scale(-.55,1);
 g.fillStyle=accent;g.fillRect(0,-65,80,130);g.strokeStyle=pen;g.lineWidth=3;
 g.strokeRect(9,-54,61,51);g.strokeRect(9,8,61,46);dot(70,0,6,pen);dot(69,-1,3,cream);g.restore()
 }else if(m===1){
 for(let d=-3;d<=3;d++){
 g.beginPath();g.strokeStyle=accent;g.lineWidth=3;
 for(let h=0;h<80;h++)g.lineTo(d*13+10*sin(t*3+h*.084+d),h);g.stroke()
 }
 const l=g.createRadialGradient(-12,-27,4,0,0,69);l.addColorStop(0,cream);l.addColorStop(.7,accent);l.addColorStop(1,accent+'55');
 g.fillStyle=l;g.beginPath();g.ellipse(0,3,65,58+4*pulse,0,Math.PI,tau);g.fill();ellipse(0,2,65,9,accent);
 for(let h=-2;h<=2;h++)dot(h*18,-13,4,cream)
 }else if(m===2){
 for(let d of [-1,1])lineF(d*32,19,d*13,57,3,pen);
 g.fillStyle=pen;g.fillRect(-16,56,32,18);
 for(let a=3;a>0;a--)ellipse(0,-18,a*17,56,a%2?accent:cream);
 rim(0,-18,52,2,cream)
 }else planet(0,0,53,accent);
 if(found){
 const grow=age<.6?1-Math.exp(-7*age)*cos(16*age):1;
 g.save();g.scale(grow,grow);
 cutout(0,m===2?-15:0,80+6*sin(3*t+j),.22*sin(t*3+j));g.restore();
 if(age<1)for(let i=0;i<16;i++)sparkle(120*age*cos(i*2.4),120*age*sin(i*2.4),17*(1-age),i%2?cream:lemon,i+t)
 }else sparkle(34,-48,11+7*pulse,cream,t*.6);
 g.restore()
 }
 g.restore();
 tag(foundHere(m)+' / 3  HIER     ·     '+treasures.size+' / 12  TOTAAL',X,small?94:H*.12,min(14,W/24),pen,cream);
 if(t-q.party<3){
 for(let j=0;j<52;j++)sparkle(W*(.5+.49*sin(j*91)),(j*81+(t-q.party)*219)%H,9,j%2?lemon:cream,j+t);
 tag(treasures.size===12?'ALLE 12 GEVONDEN!':'DRIE OP EEN RIJ!',X,tripY()+k*240,18,lemon,pen)
 }
 }
 if(q.peek){
 const a=t-q.peek.time;
 if(a<1.2){
 g.save();g.globalAlpha=min(1,(1.2-a)*3);
 cutout(q.peek.x,q.peek.y-48*a,78*min(1,a*9),.47*sin(a*8));g.restore()
 }
 }
}
art.addEventListener('wheel',e=>{
 if(idx!==7||$('list').open)return;e.preventDefault();
 if(trip&&!trip.at&&Math.abs(e.deltaY)>2)passage(e.deltaY<0&&trip.route.length>0)
},{passive:false});
function tripScale(){return min(W/925,H/(small?1480:840))}
function tripY(){return small?(H-100)*.5:H*.49}
function walker(j){return [(j-1)*300+47*sin(t*.71+j*3),[72,-15,94][j]+4*sin(t*5+j)]}
function heavens(){
 const v=g.createRadialGradient(X,tripY(),0,X,tripY(),max(H,W)*.71);
 ['#ac5099','#4f308b','#19184d','#090724'].forEach((col,i)=>v.addColorStop(i/3,col));
 g.fillStyle=v;g.fillRect(0,0,W,H);
 for(let i=0;i<270;i++){let x=W*((i*.618+t*.001)%1),y=H*(.5+.49*cos(i*101));dot(x,y,.4+abs(sin(t+i)),i%3?cream:'#ffc466');if(i%21===0)sparkle(x,y,6+4*sin(t+i),cream)}
}
function planet(x,y,r,col){
 g.save();g.translate(x,y);g.rotate(-.43);
 dot(0,0,r,col);g.beginPath();g.arc(0,0,r,0,tau);g.clip();
 for(let j=-9;j<10;j++)lineF(-r,j*r*.1,r,j*r*.1,r*.056,'#33103c33');
 g.restore();g.save();g.translate(x,y);g.rotate(-.43);g.lineWidth=r*.066;g.strokeStyle=cream;g.beginPath();g.ellipse(0,0,1.72*r,r*.29,0,-.55,Math.PI+.55);g.stroke();g.restore()
}
const previews=[],march=[];
function thumbWorld(m){
 let entry=previews[m];
 if(!entry||t-entry.time>.10){
 const img=entry?.img||canvas(540,390),screen=g;
 try{
 g=img.getContext('2d');g.setTransform(.30,0,0,.30,270,195);
 horizonWorld(m,false);previews[m]={img,time:t}
 }finally{g=screen}
 }
 g.drawImage(previews[m].img,-900,-650,1800,1300)
}
function marchRows(pal){
 for(let k=0;k<12;k++){
 let strip=march[k];
 if(!strip){
 strip=march[k]=canvas(76,46);
 const ctx=strip.getContext('2d');
 for(let i=0;i<4;i++){ctx.fillStyle=k%2?pal[0]:cream;ctx.fillRect(7+i*19,25,5,17);ctx.drawImage(miniHead,1+i*19,4+2*sin(i),17,23)}
 }
 g.save();g.globalAlpha*=.79-k*.051;
 const b=238+22*k,delta=((k%2?1:-1)*t*23+k*17)%38;
 for(let i=-26;i<=26;i++){
 const x=i*38+delta,y=b+19*sin(.008*x+t*.46+k*.21)+.000065*x*x;
 g.drawImage(strip,x,y-22,38,23)
 }
 g.restore()
 }
}
function horizonWorld(m,detail){
 const pal=[['#311753','#f74752','#ffbb77','#581f50'],['#020c35','#064d74','#00cbb6','#031236'],['#482279','#fe6658','#ffd880','#402257'],['#100631','#4136aa','#ef71b4','#160c48']][m];
 let grad=g.createLinearGradient(0,-560,0,480);
 [0,.45,.62,1].forEach((v,i)=>grad.addColorStop(v,pal[i]));
 g.fillStyle=grad;g.fillRect(-5000,-3000,10000,6000);
 for(let j=0;j<(detail?178:25);j++)sparkle(sin(j*77)*1130,cos(j*17)*570,3+2*sin(t+j),cream,j);
 if(m===0){
 dot(-146,-150,147,'#ffecac');
 for(let i=-6;i<=6;i++){
 g.save();g.translate(i*193,193+66*cos(i*3));if(i%2)g.scale(1,-1);
 g.fillStyle=i%2?'#8f3059':'#662051';g.fillRect(-86,0,172,1400);
 g.fillStyle='#ffab67';g.fillRect(-86,0,35,1400);
 for(let j=0;j<11;j++){g.fillStyle='#ffdf9a';g.fillRect(-86+16*j,-11*j,17,12);g.fillStyle='#b64252';g.fillRect(-86+16*j,12-11*j,17,11*j)}
 g.fillStyle='#270f41';g.beginPath();g.arc(12,107,45,Math.PI,tau);g.lineTo(57,320);g.lineTo(-33,320);g.fill();g.restore()
 }
 if(!detail)for(let i=0;i<7;i++){g.save();g.translate(300*sin(i*7)+740*cos(i*2),-280+115*sin(t*.4+i));g.rotate(.15*sin(t+i));g.fillStyle='#512042';g.fillRect(-28,-60,56,120);g.fillStyle='#ffd481';g.fillRect(-22,-55,44,110);dot(12,6,4,pal[0]);g.restore()}
 }else if(m===1){
 for(let j=0;j<12;j++){
 const x=detail?(j%2?-1:1)*(482+270*cos(j*71+t*.06)*.44):780*cos(j*71+t*.06),y=-235+180*sin(t*.59+j*7),r=43+34*sin(j*91);
 g.save();g.translate(x,y);
 for(let k=-3;k<=3;k++){
 g.strokeStyle=k%2?'#6cffffa1':'#ffbceaab';g.lineWidth=3;g.beginPath();g.moveTo(k*r*.23,0);
 for(let z=0;z<21;z++)g.lineTo(k*r*.23+r*.21*sin(z*.56+t*2+k),z*r*.13);g.stroke()
 }
 const l=g.createRadialGradient(0,-r*.45,0,0,0,r);l.addColorStop(0,'#fffada');l.addColorStop(1,j%2?'#7bfff8a8':'#f76cbfac');
 g.beginPath();g.arc(0,0,r,Math.PI,tau);g.fillStyle=l;g.fill();g.restore()
 }
 for(let j=0;j<80;j++)rim(910*sin(j*3+t*.15),560-(j*19+39*t)%1120,3+j%9,1.6,'#acfffdb0')
 }else if(m===2){
 dot(175,-187,137,'#ffeca7');
 for(let d of [-1,1])for(let i=0;i<24;i++){
 let x=d*(188+i*43),y=42-i*10+51*cos(i*41+d);
 g.fillStyle=['#bc4355','#713463','#ee744c','#ffe098'][i%4];g.fillRect(x,y,46,440);
 g.fillStyle='#44224c';g.fillRect(x-2,y,50,6);
 for(let j=0;j<8;j++){g.fillStyle=j%3?cream:pal[0];g.fillRect(x+6,y+14+j*22,9,13);g.fillRect(x+26,y+14+j*22,9,13)}
 }
 g.fillStyle='#213474';g.fillRect(-3200,150,6400,2100);
 for(let i=0;i<145;i++)lineF(710*cos(i)+13*sin(t+i),155+i*3,710*cos(i)+50,155+i*3,4,i%2?'#ff9b6b':'#667de7');
 for(let i=0;i<9;i++){let x=730*sin(i*3+t*.08),y=42*sin(i*87)-210;for(let d of [-1,1])lineF(x,y,x+d*24,y+12*sin(t*4+i),5,pal[3])}
 }else{
 if(!detail){planet(-195,-163,126,'#ff9c6a');planet(316,-211,52,'#82fff2')}
 for(let i=0;i<12;i++){
 g.save();g.translate(0,433+i*38);g.rotate(.07*sin(t*.5+i));g.strokeStyle='#e99dea';g.lineWidth=3;g.beginPath();g.ellipse(0,0,1040,212,0,0,tau);g.stroke();g.restore()
 }
 }
 // Crowds travel along suspended paths in alternating directions.
 if(detail)marchRows(pal)
}
function glassHead(pair,active,detail){
 g.save();g.translate(-770,-980);g.strokeStyle='#ffe2a2';g.lineWidth=9;g.lineJoin='round';g.stroke(outline);g.drawImage(head,320,380);
 for(let i=0;i<2;i++){
 g.save();g.clip(lenses);g.beginPath();g.rect(i?930:720,590,210,310);g.clip();
 g.translate(i?1015:844,i?758:707);g.scale(.12,.12);
 if(detail&&i===active){horizonWorld(pair[i],true);procession(pair[i],false,-1,0)}
 else thumbWorld(pair[i]);
 g.restore()
 }rafaelaFrames();
 g.restore()
}
function procession(m,detail,focus,fade){
 for(let j=0;j<3;j++){
 if(j===focus)continue;
 traveler(m,j,detail,0)
 }
 if(focus>=0)traveler(m,focus,true,fade)
}
function traveler(m,j,detail,fade){
 const [x,y]=walker(j),k=t*5+j;
 g.save();g.translate(x,y);g.globalAlpha*=1-fade;
 if(detail){
 for(let d of [-1,1]){
 const h=103+d*9*cos(k);
 lineF(0,72,d*20*sin(k),h,10,pen);lineF(d*20*sin(k),h,d*20*sin(k)+13,h,8,cream);
 lineF(0,50,d*26,53+d*18*sin(k),9,cream)
 }
 g.fillStyle=[lemon,'#fe4938',jade][j];g.fillRect(-15,36,30,42);
 lineF(-87,116,87,116,6,cream);
 for(let d of [-1,1])lineF(d*87,116,d*1500,116+470,2,'#ffedccaa');
 sparkle(0,-83,16+6*sin(3*t+j),lemon,t*.35)
 }
 g.restore();
 if(detail){
 g.save();g.translate(x,y);g.scale(.092,.092);glassHead(nextPair(m,j),-1,false);g.restore()
 }else g.drawImage(head,x-42,y-55,84,110)
}
function illusion(){
 const q=trip,s=max(.08,min(W/1020,(small?H-250:H*.88)/1200)),k=tripScale(),cy=tripY();
 const raw=q.at?clamp((performance.now()-q.at)/1920,0,1):0,u=q.back?1-raw:raw,p=u*u*(3-2*u);
 if(q.light){
 if(q.stage){
 g.save();g.translate(X,cy);g.scale(k,k);horizonWorld(q.scene,false);
 for(let i=0;i<3;i++){const [x,y]=walker(i);g.drawImage(head,x-48,y-64,96,128);sparkle(x,y-87,16,cream)}
 g.restore()
 }else{
 g.drawImage(head,X-450*s,cy-600*s,900*s,1200*s);
 for(let i of [-1,1])sparkle(X+i*190*s,cy,40*s,cream)
 }
 searchArt();if(q.at)through();return
 }
 heavens();g.save();g.translate(X,cy);
 if(!q.stage){
 const scale=s*Math.pow(k/(.12*s),p),cx=q.focus?245:74,dy=q.focus?-222:-273;
 g.save();g.scale(scale,scale);g.translate(-p*cx,-p*dy);
 if(p<.62){
 g.save();g.globalAlpha=1-p/.62;
 for(let j=0;j<86;j++){
 let a=j*tau/86+t*.03;
 lineF(470*cos(a),470*sin(a),710*cos(a),710*sin(a),j%2?2:6,'#ffc47181')
 }
 rim(0,0,629,3,'#ffce98');rim(0,0,640,1.5,cream);
 planet(-527,-332,82,'#ffa353');planet(508,291,56,'#f888ad');
 for(let j=0;j<23;j++){let a=t*.125+tau*j/23;g.drawImage(miniHead,707*cos(a)-22,565*sin(a)-32,44,61)}
 g.restore()
 }
 const pair=q.pair||[0,1];if(p<.999)glassHead(pair,q.at?q.focus:-1,p>.16&&p<=.68);
 if(p<.28)for(let d of [-1,1])sparkle(160+d*178,d<0?-298:-210,37+10*sin(3*t+d),cream,t*.25);
 g.restore();
 if(p>.68){
 g.save();g.globalAlpha=(p-.68)/.32;g.scale(.12*scale,.12*scale);g.translate(cx*(1-p)/.12,dy*(1-p)/.12);
 horizonWorld(q.scene,true);procession(q.scene,true,-1,0);g.restore()
 }
 }else{
 const [x,y]=walker(q.focus),scale=k*Math.pow(s/(.092*k),p),fade=clamp((p-.61)/.39,0,1);
 g.scale(scale,scale);g.translate(-p*x,-p*y);
 if(fade<1){g.save();g.globalAlpha=1-fade;horizonWorld(q.scene,p<.52);for(let j=0;j<3;j++)if(j!==q.focus)traveler(q.scene,j,true,0);g.restore()}
 traveler(q.scene,q.focus,true,fade)
 }
 g.restore();g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,W,H);
 searchArt();
 if(q.stage){
 const shade=g.createLinearGradient(0,H*.68,0,H);
 shade.addColorStop(0,'#09062500');shade.addColorStop(1,'#090625dd');g.fillStyle=shade;g.fillRect(0,H*.68,W,H*.32)
 }
 if(q.at&&raw>=1)through()
}

// De kunstroof
const schools=['Barok','Japonisme','Kubisme','Popart','Surrealisme'];
let heist;
function museumStart(){
 heist={room:0,walk:0,phase:0,mode:'play',hold:false,strikes:0,at:t,step:0,began:null};
 art.style.cursor='pointer';$('tip').textContent=pages[8][1]
}
function sneak(yes){
 const h=heist;
 if(yes&&['free','lost'].includes(h.mode)){if(t-h.at>.8)museumStart();return}
 h.hold=yes&&h.mode==='play'
}
function patrol(h){
 const safe=2.45-h.room*.28+.32*sin(h.step*5),warn=.71-h.room*.055;
 return {safe,warn,look:h.phase>=safe+warn,turn:h.phase>=safe,total:safe+warn+1.43+.4*cos(h.step*4)}
}
function tickMuseum(dt){
 const h=heist,p=patrol(h),age=t-h.at;
 if(h.mode==='caught'&&age>1.3){h.mode='play';h.walk=0;h.phase=0;h.step++}
 if(h.mode==='arrived'&&age>1.65){h.room++;h.walk=0;h.phase=0;h.step++;h.mode='play'}
 if(h.mode!=='play')return;
 if(h.hold){
 h.began??=t;
 if(p.look){
 h.mode=++h.strikes===3?'lost':'caught';h.hold=false;h.at=t;sound(74,.55);sound(97,.43);return
 }
 h.walk+=dt/(2.75+h.room*.35);
 if(h.walk>=1){
 h.walk=1;h.hold=false;h.mode=h.room===3?'free':'arrived';h.at=t;h.time=t-h.began;
 sound(580,.32);sound(880,.54);return
 }
 }
 if(!p.turn&&h.phase+dt>=p.safe)sound(310,.25);
 h.phase+=dt;if(h.phase>p.total){h.phase=0;h.step++}
}
function panel(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function museumPortrait(n,w){
 g.save();g.scale(w/900,w/900);g.translate(-450,-600);
 if(n===0){g.filter='sepia(85%)';g.drawImage(head,0,0)}
 else if(n===2){
 for(let j=0;j<4;j++){
 g.save();g.beginPath();g.moveTo(456,634);g.lineTo(...[[-50,-50],[960,-50],[960,1280],[-50,1280]][j]);g.lineTo(...[[960,-50],[960,1280],[-50,1280],[-50,-50]][j]);g.closePath();g.clip();g.translate(450,600);g.rotate([-.14,.13,-.09,.12][j]);g.drawImage(prints[[0,1,3,2][j]],-450,-600);g.restore()
 }
 }else g.drawImage(n===4?head:prints[n===1?3:0],0,0);
 g.restore()
}
function masterpiece(n,occupied){
 const shades=['#281815','#f2d9a1','#007b79','#ffdb27','#65bdd4'];
 panel(-130,-154,260,308,shades[n]);
 if(n===0){
 const v=g.createRadialGradient(-30,-63,0,0,0,180);v.addColorStop(0,'#ba8144');v.addColorStop(1,'#180f0c');panel(-130,-154,260,308,v);
 for(let d of [-1,1])for(let i=0;i<5;i++)ellipse(d*(124-i*9),-139,17,220-i*21,i%2?'#611d18':'#8c2c1f');
 ellipse(0,149,109,74,'#171119');for(let i=0;i<24;i++)ellipse(66*cos(i*tau/24),83+21*sin(i*tau/24),10,16,i%2?'#dbba80':cream)
 }else if(n===1){
 dot(26,-56,78,'#d5412e');
 for(let i=0;i<9;i++)for(let j=-13;j<=13;j++){
 let y=56+i*14+22*sin(j*.26+i*.7);dot(j*13,y,16,cream);dot(j*13,y+4,15,i%2?'#25445a':'#246b81')
 }
 for(let i=0;i<9;i++){let x=-113+20*i,y=-109+17*sin(i*7);for(let d of [-1,1])lineF(x,y,x+d*8,y-5,2,pen)}
 }else if(n===2){
 for(let i=0;i<16;i++){
 g.save();g.translate(101*sin(i*43),120*cos(i*71));g.rotate(i*.79);panel(-54,-52,94,105,['#ec8241','#17243a','#f9d377','#a53736','#336062'][i%5]);lineF(-54,-52,40,53,4,pen);g.restore()
 }
 }else if(n===3){
 for(let j=0;j<20;j++){g.save();g.rotate(j*tau/20);panel(-8,0,16,222,'#ff4972');g.restore()}
 for(let j=-11;j<12;j++)for(let i=-13;i<14;i++)dot(j*12,i*12,2.1,'#55103b57')
 }else{
 for(let j=0;j<8;j++){let x=((t*9+j*73)%342)-171,y=-125+j*30;ellipse(x,y,36,8,cream);ellipse(x+8,y-7,17,11,cream)}
 panel(-130,79,260,80,'#29527b');panel(-130,115,260,40,'#b57649');
 ellipse(0,147,73,6,'#39223688')
 }
 if(occupied){
 g.save();g.translate(0,-11+3*sin(t*2));museumPortrait(n,151);
 if(n===4){ellipse(0,-91,80,10,pen);panel(-51,-143,102,54,pen);dot(0,21,24,'#8ebc28');ellipse(9,-4,12,5,'#2d6524')}
 g.restore()
 }
}
function giltFrame(n,x,occupied){
 g.save();g.translate(x,0);
 g.shadowColor='#080012aa';g.shadowBlur=22;g.shadowOffsetY=14;
 panel(-154,-178,308,356,'#3f1c10');g.shadowBlur=0;g.shadowOffsetY=0;
 for(let [i,c] of [[23,'#ffe392'],[21,'#ad6425'],[18,metal(-170,340)],[14,'#5d3119'],[10,'#edb554'],[7,'#91511f'],[4,'#ffdd8c'],[2,'#43220f']])panel(-130-i,-154-i,260+i*2,308+i*2,c);
 for(let d of [-1,1]){
 for(let i=-15;i<=15;i++)dot(d*143,i*10,2.6,'#ffe195');
 for(let i=-13;i<=13;i++)dot(i*10,d*167,2.6,'#ffe195');
 for(let s of [-1,1]){dot(d*141,s*165,13,'#673718');sparkle(d*141,s*165,16,'#ffdf84')}
 }
 g.save();g.beginPath();g.rect(-130,-154,260,308);g.clip();masterpiece(n,occupied);g.restore();
 panel(-98,191,196,37,'#442114');panel(-96,193,192,32,'#dfae63');label(schools[n].toUpperCase(),0,210,18,'#382113');
 for(let d of [-1,1])dot(d*88,209,2,'#733619');
 g.restore()
}
function custodian(x,y,look,turn){
 g.save();g.translate(x,y);
 const suit='#172039';
 for(let d of [-1,1]){
 lineF(d*13,57,d*(18+11*sin(t*7)),110,18,suit);ellipse(d*(18+11*sin(t*7)),111,16,7,pen);
 lineF(d*29,12,d*48,turn&&d===1?-55:57,17,suit);dot(d*48,turn&&d===1?-55:57,9,'#e29460')
 }
 ellipse(0,34,41,46,suit);panel(-37,33,74,38,suit);
 for(let d of [-1,1])panel(d*31-10,2,20,7,gold);
 dot(0,-24,36,'#d38b5e');
 if(look){
 for(let d of [-1,1]){dot(d*14,-30,10,cream);dot(d*14,-33,5,pen);ellipse(d*10,-10,14,6,pen)}
 dot(0,-19,7,'#efac74');for(let j=0;j<3;j++)dot(0,23+15*j,3,gold)
 }else{ellipse(0,-30,35,37,'#43242a');label('MUSEO',0,36,13,cream)}
 ellipse(0,-64,51,19,suit);panel(-38,-64,76,19,suit);panel(-38,-50,76,4,gold);
 if(look){ellipse(0,-46,42,6,pen);sparkle(0,-62,12,gold)}
 g.restore()
}
function gallery(dt){
 tickMuseum(dt);
 const h=heist,p=patrol(h),age=t-h.at,caught=h.mode==='caught'||h.mode==='lost',win=h.mode==='free',alert=caught||p.look&&h.mode==='play',warn=!alert&&p.turn&&h.mode==='play';
 const top=small?75:H*.105,bottom=small?H-180:H*.88;
 const s=min(W/875,(bottom-top)/835),cy=(top+bottom)/2;
 g.save();g.lineCap='round';
 const wall=g.createLinearGradient(0,0,0,H);
 wall.addColorStop(0,'#280f20');wall.addColorStop(.4,'#893440');wall.addColorStop(1,'#140b1d');panel(0,0,W,H,wall);
 for(let x=0;x<W;x+=19)panel(x,0,7,H,'#28041923');
 const floor=cy+248*s;
 panel(0,floor,W,H-floor,'#301b20');
 for(let j=0;j<14;j++){
 let y=floor+j*j*2.7*s,w=(50+11*j)*s;
 for(let i=-Math.ceil(X/w)-1;i<X/w+1;i++)panel(X+i*w+(j%2)*w*.5,y,w-1,(2*j+1)*2.7*s-1,(i+j)%2?'#513236':'#40242e')
 }
 panel(0,floor-11,W,11,'#1a1021');panel(0,floor-10,W,2,'#d7a65a');
 g.translate(X,cy);g.scale(s,s);
 let shift=h.mode==='arrived'?clamp((age-.74)/.9,0,1):0;shift=shift*shift*(3-2*shift);
 const offset=h.room+shift;
 for(let i=0;i<5;i++){
 const x=(i-offset-.5)*458;if(abs(x)>W/s/2+170)continue;
 const v=g.createLinearGradient(0,-294,0,205);v.addColorStop(0,'#ffe6a95c');v.addColorStop(1,'#ffe6a900');
 g.fillStyle=v;g.beginPath();g.moveTo(x-45,-288);g.lineTo(x+45,-288);g.lineTo(x+244,240);g.lineTo(x-244,240);g.fill();
 bar(x-57,-292,114,13);
 giltFrame(i,x,(i===h.room&&!h.walk)||(i===h.room+1&&h.walk===1));
 }
 if(h.walk>0&&h.walk<1){
 let a=h.walk,x=-229+458*a,y=-11-127*sin(Math.PI*a),r=sin(a*39);
 g.save();g.translate(x,y);
 for(let d of [-1,1]){
 lineF(0,50,24*d,51+d*r*29,10,pen);dot(24*d,51+d*r*29,7,cream);
 lineF(0,80,d*23*r,117,11,pen);ellipse(d*23*r,117,13,6,cream)
 }
 ellipse(0,62,20,29,pen);for(let j=0;j<3;j++)panel(-18,50+j*13,36,5,cream);
 g.rotate(.12*r);museumPortrait(h.room,94+57*Math.pow(abs(2*a-1),5));g.restore()
 }
 const guy=win?0:142*sin(t*1.35);
 if(alert){
 g.fillStyle='#ff303427';g.beginPath();g.moveTo(guy,260);g.lineTo(-510,-311);g.lineTo(510,-311);g.fill()
 }
 custodian(guy,289,alert,warn);
 if(warn||alert)tag(warn?'?':'!',guy+75,203,26,warn?gold:'#f34332',pen);
 const text=win?'VRIJ!':caught?'BETRAPT!':h.mode==='arrived'?schools[h.room+1].toUpperCase():alert?'STA STIL':warn?'LAAT LOS!':'SLUIP →';
 const size=small?max(28,14/s):26;
 tag(text,0,-353,size,alert?'#be2032':warn?gold:'#97e9ba',alert?cream:pen);
 if(h.mode==='play'&&!alert){
 const ratio=clamp(1-h.phase/(p.safe+p.warn),0,1);panel(-100,-310,200,6,pen);panel(-100,-310,200*ratio,6,warn?gold:cream)
 }
 for(let i=0;i<3;i++){dot(217+38*i,-353,13,i<3-h.strikes?'#fcce71':'#481223');rim(217+38*i,-353,13,2,cream)}
 label((h.room+1)+' / 4',-267,-351,size,cream);
 if(win||h.mode==='lost'){
 panel(-455,-296,910,536,'#10081ce8');
 if(win){g.save();g.translate(0,-107);museumPortrait(4,156);g.restore();for(let i=0;i<38;i++)sparkle(sin(i*42)*371,cos(i*13+t)*211,11,gold,t)}
 else {g.save();g.translate(0,-133);g.scale(1.7,1.7);custodian(0,0,true,false);g.restore()}
 label(win?'ONTSNAPT!':'OP HETERDAAD',0,51,58,cream);
 label(win?'Vier sprongen in '+h.time.toFixed(1).replace('.',',')+' seconden':'De suppoost heeft je drie keer betrapt.',0,110,28,cream);
 tag('NOG EENS',0,181,29,gold,pen)
 }
 g.restore();
 const tip=win||h.mode==='lost'?'Tik om opnieuw te spelen.':h.mode==='caught'?'Terug naar je laatste lijst. Wacht tot hij wegkijkt.':h.mode==='arrived'?'Nieuwe vermomming! Laat los voor de volgende sprong.':pages[8][1];
 if($('tip').textContent!==tip)$('tip').textContent=tip
}

function frame(now){
 requestAnimationFrame(frame);
 let dt=min(idx===4?.5:idx===8?.10:.033,(now-last)/1000);last=now;
 if(idx===9&&$('list').open)zilla.last=performance.now();if(!$('list').open){
 t+=dt;g.setTransform(D,0,0,D,0,0);g.fillStyle=pages[idx][2];g.fillRect(0,0,W,H);
 if(idx===7){
 if(!trip)journey();
 try{illusion()}catch(err){
 console.error(err);art.width=art.width;
 if(trip.at)through();
 trip.light=true
 }
 }else if(idx===10)pressDraw();else if(idx===9)zillaFrame(min(.25,(performance.now()-zilla.last)/1000));else if(idx===8)gallery(dt);else [cover,sand,puzzle,coast,chorus,factory,chase][idx](dt);
 }
}
art.onpointerdown=e=>{
 if(!e.isPrimary)return;
 art.setPointerCapture(e.pointerId);down=true;px=oldX=sx=e.clientX;py=oldY=sy=e.clientY;dist=0;
 if(idx===0){audioOn();horizonSound(false)}if(idx===1){art.focus({preventScroll:true});bat(px);launch()}
 if(idx===2){
  if(won){level++;shuffle();check();return}
  const a=gridSize(),x=(px-X)/a+.5,y=(py-Y)/a+.5;
  axis=null;slide=0;held=x>=0&&x<1&&y>=0&&y<1?Math.floor(y*4)*4+Math.floor(x*4):-1
 }
 if(idx!==7)audioOn();   // aanvulling: ook scènes 1–3 hebben geluid (Gezichtsbedrog blijft stil, zoals bij Bram)
 if(idx===3){art.focus({preventScroll:true});serve()}
 if(idx===4)choirTap(px,py);
 if(idx===5)machineTap(px,py);
 if(idx===8)sneak(true);if(idx===9)zillaDown();if(idx===10)pressDown(px,py);
 if(idx===6){hunt.hand=e.pointerType==='touch';hunt.last=t;huntTap(px,py)}
};
art.onpointermove=e=>{
 if(!e.isPrimary)return;px=e.clientX;py=e.clientY;if(idx===10)pressMove(px,py);
 if(idx===6){hunt.hand=e.pointerType==='touch';hunt.last=t}
 if(idx===3&&(down||e.pointerType==='mouse'))beach.target=(px-X)/stage().s;
 if(idx===1&&(down||e.pointerType==='mouse'))bat(px);
 if(!down)return;
 let dx=px-oldX,dy=py-oldY;dist+=Math.hypot(dx,dy);
 if(idx===0){pan-=dx/S;horizon=max(-55,min(58,horizon+dy/S*.45));horizonSound(false)}
 if(idx===2&&held>=0){
  if(axis===null&&dist>7)axis=abs(px-sx)<abs(py-sy);
  if(axis!==null)slide=axis?py-sy:px-sx
 }
 oldX=px;oldY=py
};
art.onpointerup=e=>{
 if(idx===10&&e.isPrimary)pressUp(e.clientX,e.clientY);if(idx===8&&e.isPrimary)sneak(false);if(idx===9&&e.isPrimary)zillaUp(e.clientX,e.clientY);
 if(idx!==7||!down||!e.isPrimary)return;
 down=false;
 const dy=e.clientY-sy;
 if(abs(dy)>36&&abs(dy)>abs(e.clientX-sx))passage(dy>0&&trip.route.length>0);
 else tripClick(e.clientX,e.clientY)
};
art.onpointercancel=()=>{if(idx===7)down=false};
art.onlostpointercapture=()=>{
 if(idx===10)press.drag=null;if(idx===9)zilla.held=null;if(idx===8)sneak(false);
 if(!down)return;down=false;
 if(idx===0){if(dist<9)world=(world+1)%3;horizonSound(dist<9)}
 if(idx===2&&held>=0){
  const n=Math.round(slide*4/gridSize())%4;
  if(n){const l=axis?held%4:Math.floor(held/4);shift(axis,l,n);trail.push([axis,l,n]);moves++;check()}
  axis=null;held=-1;slide=0
 }
};
onkeydown=e=>{
 if($('list').open)return;
 if(idx===8&&e.code==='Space'&&e.target.tagName!=='BUTTON'){
 e.preventDefault();if(!e.repeat){audioOn();sneak(true)}return
 }
 if(idx===7&&['ArrowUp','ArrowDown','Backspace',' '].includes(e.key)&&e.target.tagName!=='BUTTON'){
 e.preventDefault();if(!e.repeat)passage(e.key==='ArrowDown'||e.key==='Backspace');return
 }
 if(idx===5&&e.code==='Space'&&e.target.tagName!=='BUTTON'){
 e.preventDefault();if(e.repeat)return;audioOn();
 const {s,y,cy}=fScale(),[x1,y1]=[[520,589],[731,600],[1014,556],[770,968]][f.mode];
 machineTap(X+s*(x1-770),y+s*(y1-cy));return
 }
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
onkeyup=e=>{keys[e.key]=false;if(idx===8&&e.code==='Space')sneak(false)};
onblur=()=>{keys={};if(idx===10)press.drag=null;if(idx===8)sneak(false)};
onresize=resize;img.onload=prepare;img.src='rafaela.png';

let zilla;
function zillaStart(){
 zilla={last:performance.now(),mode:'poster',clock:60,x:.29,score:0,round:1,n:W<600?12:21,held:null,fx:[],lost:'',stun:0,next:0,heli:5,step:0,bob:0,age:0};
 zillaStreet();
}
function zillaStreet(){
 const z=zilla;
 z.blocks=Array.from({length:z.n},(_,i)=>{
 return {hp:3,rows:4+Math.floor(Math.random()*5),l:'',flash:0}
 });
 for(let i=0;i<naam.length;i++){if(!z.lost.includes(String(i))){const b=z.blocks[Math.floor(((i+.12+.76*Math.random()))*z.n/naam.length)];b.l=naam[i];b.slot=i}}
}
function zSound(f,end,len,type='sawtooth'){
 if(!ac||!soundOn)return;
 const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime;
 o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
 v.gain.setValueAtTime(.065,a);v.gain.exponentialRampToValueAtTime(.0001,a+len);
 o.connect(v);v.connect(ac.destination);o.start();o.stop(a+len);playing.push(o);o.onended=()=>playing=playing.filter(q=>q!==o)
}
function zillaDown(){
 const z=zilla;
 if(z.mode!=='run'){
 if(z.mode==='end'){if(z.delay>0)return;zillaStart()}
 zilla.mode='run';zilla.last=performance.now();zSound(54,145,1);zSound(57,42,1.3);return
 }
 if(z.stun<=0&&!z.next)z.held=z.clock
}
function zLayout(){
 const floor=H-(H<550?62:small?max(145,H*.2):max(109,H*.167)),top=max(76,.114*H),h=floor-top;
 return {floor,top,h,w:W/zilla.n,s:min(h/470,W/370)}
}
function zillaUp(x,y){
 const z=zilla;
 if(z.held===null||z.mode!=='run')return;
 const {floor,w,h}=zLayout(),beam=z.held-z.clock>=.62,i=clamp(Math.floor(x/w),0,z.n-1);
 z.held=null;
 if(z.chop&&Math.hypot(z.chop.x-x,z.chop.y-y)<max(34,w*.65)){
 z.heli=6;z.score+=250;z.fx.push({x,y,msg:'+250',life:.8,vx:0,vy:-40});z.shot={x,y,beam:true,life:.23};zSound(900,42,.35);return
 }
 if(!z.blocks[i].hp&&!beam)return;
 
 z.shot={x:(i+.5)*w,y:floor-h*z.blocks[i].rows*z.blocks[i].hp/100,beam,life:.25};
 zSound(beam?1360:133,32,.35,beam?'square':'triangle');
 for(let j=0;j<z.n;j++){
 const b=z.blocks[j];if(!b.hp||abs(i-j)>(beam?1:0))continue;
 const tx=(j+.5)*w,ty=floor-h*b.rows*b.hp/100;
 b.hp=max(0,b.hp-(beam?3:1));b.flash=.15;
 if(!b.hp&&b.l)z.lost+=String(b.slot);
 const points=b.l?0:b.hp?30:300;z.score+=points;
 z.fx.push({x:tx,y:ty,msg:b.l?(b.hp?'!':b.l+' ×'):'+'+points,life:.85,vx:0,vy:-55});
 for(let k=0;k<(b.hp?10:43);k++)z.fx.push({x:tx,y:ty,vx:(Math.random()-.5)*310,vy:-Math.random()*280,life:1.1,c:['#ffae43','#fa456c','#64f9ff','#8575af','#fff5a4'][k%5],car:k===30});
 if(!b.hp){zSound(82,17,.67);zSound(3550,490,.19,'triangle')}
 }
 if(z.blocks.every(b=>!b.hp||b.l))z.next=1.1
}
function zillaFrame(dt){
 const z=zilla,{floor,top,h,w,s}=zLayout(),now=performance.now(),play=z.mode==='run',poster=z.mode==='poster';
 z.last=now;z.age+=dt;
 if(z.mode==='end'){z.delay-=dt;zillaPaper();return}
 const a=z.age,ink='#100e2e',cyan='#51ffe9',pink='#ff4475',amber='#ffca50';
 if(play){
 z.clock=max(0,z.clock-dt);z.stun-=dt;z.heli-=dt;
 if(z.next&&(z.next-=dt)<=0){z.next=0;z.round++;zillaStreet()}
 if(z.heli<=0&&z.heli+dt>0){zSound(420,830,.7,'sine');zSound(790,370,1,'sine')}
 if(z.heli<-5){z.heli=6;z.stun=.85;z.held=null;zSound(230,49,.6)}
 const dx=clamp((px<0?z.x:px/W)-z.x,-dt*.72,dt*.72);
 if(z.stun<=0){z.x+=dx;z.step+=abs(dx)*28;if(z.step>Math.PI){z.step-=Math.PI;zSound(79,24,.23,'triangle')}}
 }
 const charge=z.held===null?0:min(1,(z.held-z.clock)/.62),ready=charge>=1;
 if(ready&&!z.lit)zSound(320,1250,.19,'triangle');z.lit=ready;
 const grad=g.createLinearGradient(0,0,0,floor);['#090b2b','#271754','#803584','#fb527a','#ffad61'].forEach((v,i)=>grad.addColorStop(i/4,v));panel(0,0,W,floor,grad);
 const cx=W*z.x;
 for(let i=0;i<115;i++)panel((i*213.3+z.x*11)%W,(i*133.2)%(floor*.64),i%4?1:3,2,i%5?cream:cyan);
 const sunX=W*(small?.47:.29)+(z.x-.29)*W*.12,sunY=top+h*(small?.44:.37),r=min(h*.31,W*.31);
 g.save();g.shadowColor='#ff5a47';g.shadowBlur=65;dot(sunX,sunY,r,'#ffb35a');g.restore();
 for(let i=0;i<10;i++){let f=i/11;let l=r*Math.sqrt(1-f*f);panel(sunX-l,sunY+r*f,l*2,1+i*.7,'#eb4665')}
 for(let m=0;m<2;m++)for(let i=-1;i<45;i++){
 const bw=W/41,x=i*bw+(z.x-.5)*bw*(m+1),y=floor-h*(.18+.16*(1+sin(i*54+m*9))*.5+m*.045);
 panel(x,y,bw+1,floor-y,m?'#31225e':'#654088');panel(x+bw*.3,y-9,bw*.4,10,'#4d326e');
 for(let k=1;k<7;k++)panel(x+4,y+k*9,bw*.38,3,k%3?pink:amber)
 }
 panel(0,floor-h*.16,W,h*.16,'#282d68');
 for(let i=0;i<100;i++)panel((i*87+12*sin(i+a))%W,floor-h*(.01+.15*(i%13)/13),16,2,i%3?'#4565ad':'#ff829a');
 const yy=floor-h*(poster&&small?.46:.59)+sin(a*3)*4+abs(sin(z.step))*7+max(0,1-a*1.1)**2*h*.64;
 const xx=poster&&small?X:cx,scale=poster&&small?s*.82:s;
 g.save();g.translate(xx,yy);g.scale(scale,scale);
 const jade='#178d89',deep='#103454',mint='#48e5ba';
 for(let i=22;i>=0;i--){
 let x=-48-i*8,y=221-i*4+sin(i*.18+a*2)*16;
 if(i%3===0)panel(x,y-46+i,13,28,pink);
 dot(x,y,39-i*1.5,deep);dot(x,y-4,32-i*1.3,jade)
 }
 for(let i=0;i<8;i++){let x=-81-i*5,y=19+i*25;panel(x-18,y,31,22,'#bb2760');panel(x-24,y-6,32,14,pink);panel(x-24,y-6,13,6,amber)}
 ellipse(0,161,111,156,deep);ellipse(1,151,101,146,jade);ellipse(13,178,69,106,mint);
 for(let i=0;i<6;i++)panel(-39,109+23*i,104,6,jade);
 for(let d of [-1,1]){
 const q=z.shot&&!z.shot.beam&&d*(z.shot.x-xx)>=0?sin(z.shot.life*12.56):0;
 let fx=d*112+q*((z.shot?.x-xx)/scale-d*112),fy=106+sin(a*3)*8+q*((z.shot?.y-yy)/scale-136);
 lineF(d*69,83,fx,fy,52,deep);lineF(d*69,81,fx,fy,39,jade);dot(fx,fy,32,deep);dot(fx,fy-5,26,mint);
 for(let j=-1;j<=1;j++)panel(fx+j*15-5,fy+8,10,16,cream);
 }
 g.drawImage(prints[1],-93,-137,186,248);g.drawImage(head,-88,-132,176,235);
 if(charge||z.shot?.beam)for(let d of [-1,1]){g.shadowColor=cyan;g.shadowBlur=22;dot(31+d*17,-63+d*5,ready||z.shot?11:charge*10,cyan);dot(31+d*17,-63+d*5,charge*6,cream)}
 g.restore();
 for(let i=0;i<z.n;i++){
 const b=z.blocks[i],x=i*w+2,bw=w-4,bh=b.hp?h*b.rows*b.hp/100:7,y=floor-bh;
 b.flash-=dt;
 panel(x-2,y-2,bw+4,bh+2,ink);panel(x,y,bw,bh,b.flash>0?cream:['#35407d','#392559','#593567'][i%3]);
 panel(x,y,bw,4,b.l?cyan:i%2?pink:amber);panel(x+bw*.76,y+4,bw*.24,bh-4,'#0c0a2b88');
 if(!b.hp)continue;
 for(let j=0;j<Math.floor(bh/14)-1;j++)for(let k=0;k<5;k++)panel(x+(k+.5)*bw/6,y+9+j*14,bw*.11,7,[ink,amber,'#fe6d88',ink,cyan][(i+j*j+k*13)%5]);
 if(b.l){
 const sz=min(48,bw*.95,h*.13);
 panel(x+bw/2-sz*.5,y-sz,sz,sz,cyan);label(b.l,x+bw/2,y-sz/2,sz*.84,ink)
 }else if(i%3===0&&bw>48){panel(x+2,y+7,bw-4,17,ink);label(['BAR','HOTEL','CASINÒ','ARISTON'][i%4],x+bw/2,y+16,min(14,bw*.18),pink)}
 else {panel(x+bw*.32,y-15,3,15,ink);dot(x+bw*.32,y-15,2,pink)}
 }
 panel(0,floor,W,H-floor,ink);panel(0,floor,W,3,pink);
 for(let j=1;j<z.n;j+=4){
 const x=j*w,y=floor-min(h*.13,68);
 lineF(x+4,floor,x,y,6,ink);
 for(let d of [-1,1])for(let b=0;b<3;b++)
 for(let i=0;i<6;i++)panel(x+d*i*4-3,y+b*6-i*(5-b)+i*i*.85,7,5,b===0?'#089e91':ink)
 }
 for(let i=0;i<18;i++){
 const x=(W*100+i*187+(i%2?1:-1)*a*(play?106:29))%W;
 if(i%4===0){panel(x,floor-10,32,10,i%8?pink:amber);panel(x+6,floor-16,16,6,cream);for(let d of [5,24])dot(x+d,floor,4,'#020416')}
 else {panel(x,floor-13,5,8,cream);panel(x,floor-18,5,5,amber);for(let d of [-1,1])lineF(x+2,floor-5,x+2+4*d*sin(a*17),floor,2,cream)}
 }
 z.chop=null;
 if(play&&z.heli<=0){
 const x=W*(.1-.16*z.heli),y=top+.17*h+sin(a*4)*13;
 z.chop={x,y};g.save();g.translate(x,y);g.scale(small?.68:1,small?.68:1);
 panel(-51,-7,48,7,ink);panel(-54,-18,8,20,pink);ellipse(0,0,30,15,ink);panel(4,-9,17,9,cyan);panel(-3,-21,6,9,ink);panel(-43,-23,86,3,cream);dot(27,0,4,pink);g.restore();label('− '+Math.ceil(5+z.heli),x,y+25,14,cream)
 }
 if(z.shot){
 const j=z.shot;
 if(j.beam)for(let d of [-1,1]){lineF(xx+(31+d*17)*scale,yy+(-63+d*5)*scale,j.x,j.y,13,cyan);lineF(xx+(31+d*17)*scale,yy+(-63+d*5)*scale,j.x,j.y,5,cream)}
 sparkle(j.x,j.y,75*j.life*4,amber,a*6);
 if((j.life-=dt)<=0)z.shot=null
 }
 z.fx=z.fx.filter(p=>{
 p.x+=dt*p.vx;p.y+=dt*p.vy;if(!p.msg)p.vy+=dt*620;
 if(p.msg){panel(p.x-25,p.y-12,50,24,ink);label(p.msg,p.x,p.y,17,amber)}
 else if(p.y<floor){g.save();g.translate(p.x,p.y);g.rotate(p.life*8);panel(-4,-4,p.car?30:8,8,p.c);if(p.car){dot(0,5,4,ink);dot(20,5,4,ink)}g.restore()}
 return (p.life-=dt)>0&&p.y<floor+20
 });
 if(poster){
 const x=small?X:W*.72,y=top+h*(small?.13:.32),k=min(W/(small?540:1030),h/(small?680:414));
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.07);
 panel(-149,-104,298,34,pink);label('ラファエラジラ   •   SANREMO',0,-86,20,cream);
 g.transform(1,0,-.12,1,0,0);
 g.font='1000 91px Arial';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 for(let i=12;i>=0;i-=3){g.lineWidth=7;g.strokeStyle=ink;g.strokeText('RAFAELAZILLA',0,i,482);g.fillStyle=i?pink:amber;g.fillText('RAFAELAZILLA',0,i,482)}
 g.restore();
 const by=small?floor-h*.26:y+112*k,bk=max(.75,min(1.3,k));
 panel(x-115*bk,by-26*bk,230*bk,61*bk,ink);panel(x-111*bk,by-25*bk,222*bk,50*bk,cyan);label('▶︎  SPEEL   /   60 SEC',x,by,19*bk,ink)
 }else{
 const f=min(23,W/23,h*.09);
 panel(0,top-5,W,f*1.9,ink);
 label(Math.ceil(z.clock)+' SEC',W*.15,top+f*.7,f,z.clock<10?pink:cream);
 label(String(z.score).padStart(6,'0'),X,top+f*.7,f,amber);
 [...'RAFAELA'].forEach((l,i)=>label(z.lost.includes(String(i))?'×':l,W*.823+(i-3)*f*.99,top+f*.7,f*.88,z.lost.includes(String(i))?pink:cyan));
 if(z.next||z.stun>0||ready){panel(X-117,top+h*.31-22,234,44,ink);label(z.next?'WIJK '+(z.round+1):z.stun>0?'VERDOOFD!':'LAAT LOS!',X,top+h*.31,22,cyan)}
 if(px>=0&&py>=0){
 const i=clamp(Math.floor(px/w),0,z.n-1);
 for(let j=0;j<z.n;j++)if(abs(j-i)<=(ready?1:0))panel(j*w+1,floor+5,w-2,6,z.blocks[j].l?pink:cyan);
 if(charge){panel(px-36,py-38,72,8,ink);panel(px-36,py-38,72*charge,8,cyan)}
 }
 if(!z.clock){
 z.mode='end';z.delay=.6;z.held=null;z.photo=canvas(800,400);z.photo.getContext('2d').drawImage(art,0,(top+f*2)*D,W*D,(h-f*2)*D,0,0,800,400);
 z.total=z.score*(8-z.lost.length);zSound(170,38,.78);
 $('tip').textContent='Tik voor een nieuwe ronde. Bewaar de voorpagina met de downloadknop.'
 }
 }
}
function zillaPaper(){
 const z=zilla,{top,h}=zLayout(),k=min(W/620,h/542),ink='#1a1626';
 g.save();g.translate(X,top+h*.5);g.scale(k,k);g.rotate(-.025);
 panel(-290,-258,580,516,'#ffeece');label('サンレモ新聞     •     SANREMO',0,-225,26,ink);panel(-269,-201,538,4,ink);
 label(z.lost.length?'RAFAELAZILLA SLAAT TOE':'RAFAELA BLIJFT STAAN!',0,-166,32,ink);
 const ratio=W/(h-40),tw=min(520,235*ratio);
 g.drawImage(z.photo,-tw/2,-137,tw,235);
 label(z.score+' PUNTEN   ×   '+(8-z.lost.length)+'   =   '+z.total,0,126,25,ink);
 label('Wijk '+z.round+'   •   '+(7-z.lost.length)+' van 7 letters gered',0,160,20,ink);
 panel(-114,186,228,48,'#d63441');label('NOG EENS',0,210,23,cream);g.restore()
}

let press;
function pressStart(){
 const order=[0,1,2,3,4,5];
 for(let i=5;i>0;i--){let j=Math.floor(Math.random()*i);[order[i],order[j]]=[order[j],order[i]]}
 const pts=[[-168,-181,5,-181,168,-181],[-168,-51,-7,-37,168,-45],[-168,111,10,99,168,113],[-168,251,-4,251,168,251]];
 const parts=order.map((id,i)=>{
 const r=Math.floor(id/2),j=id%2*2,P=new Path2D(),corners=[...pts[r].slice(j,j+4),...pts[r+1].slice(j+2,j+4),...pts[r+1].slice(j,j+2)];
 P.moveTo(...corners.slice(0,2));for(let l=2;l<8;l+=2)P.lineTo(corners[l],corners[l+1]);P.closePath();
 return {id,i,P,x:id%2?84:-84,y:-109+144*r,a:[-.105,.067,-.084,.099,-.063,.11][i],cut:false,fit:false,at:-10}
 });
 press={parts,drag:null,seams:[[0,-107,0],[-84,-44,1.64],[83,-41,1.52],[2,34,0],[4,100,1.57]],tape:[],done:false,error:0};
 press.print=canvas(672,864);
 const p=press.print.getContext('2d');p.fillStyle='#eee2c9';p.fillRect(0,0,672,864);p.filter='contrast(150%)';p.drawImage(head,0,0,672,864);p.filter='none';
 p.globalCompositeOperation='multiply';p.fillStyle='#f1dcb7';p.fillRect(0,0,672,864);
 p.fillStyle='#43250d33';for(let y=0;y<864;y+=5)for(let x=y%2*2;x<672;x+=5)p.fillRect(x,y,2,2);
 p.globalCompositeOperation='source-over';p.fillStyle=p.createPattern(grain,'repeat');p.fillRect(0,0,672,864);
 pressTip()
}
function pressTip(){
 const q=press,n=q.parts.filter(b=>b.fit).length;
 $('number').textContent='11 / 11   ·   '+(n<6?n+' VAN 6 STUKKEN':q.tape.length+' VAN 5 NADEN');
 $('tip').textContent=q.done?'Operatie geslaagd! Bewaar je voorpagina of tik voor een nieuwe editie.':n===6?'Sleep vanaf de gele pijlen dwars over de naden om te plakken.':q.error>t?'Dat stukje hoort ergens anders. Kijk naar de pony en de scheurranden.':q.parts.some(b=>b.cut&&!b.fit)?'Sleep het losse stuk naar de juiste plek op de voorpagina.':'Knip over een rode stippellijn of tik op de schaar.'
}
function pressLayout(){
 const v=W/H<.92,top=H<520?56:max(70,H*.096),bottom=H-(small?152:H<550?70:max(118,H*.15));
 return {v,k:min(W/(v?640:1110),(bottom-top)/(v?991:685)),mx:X,my:(top+bottom)/2}
}
function pressPoint(x,y){
 const {mx,my,k}=pressLayout();return [(x-mx)/k,(y-my)/k]
}
function pressSlot(b){
 const {v}=pressLayout(),i=b.i;
 return v?[(i%3-1)*207,i<3?-387:387,.83]:[i<3?-375:375,(i%3-1)*217,1]
}
function paperFX(tape=false){
 if(!ac||!soundOn)return;
 const len=tape?.29:.13,buf=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),arr=buf.getChannelData(0);
 for(let i=0;i<arr.length;i++){let f=i/arr.length;arr[i]=(Math.random()-.5)*(tape?.38*(.6+.4*sin(i*.042)):.9*(Math.exp(-f*13)+Math.exp(-abs(f-.57)*27)))}
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=tape?1350:5300;
 src.buffer=buf;src.connect(filter);filter.connect(ac.destination);src.start()
}
function pressDown(x,y){
 const [a,b]=pressPoint(x,y),q=press;
 if(q.done){if(t-q.finish>.65)pressStart();return}
 if(q.parts.every(p=>p.fit)){
 const i=q.seams.findIndex(([u,v],i)=>!q.tape.includes(i)&&Math.hypot(u-a,v-b)<46);
 if(i>=0)q.drag={i,a,b,u:a,v:b};return
 }
 for(const p of q.parts){
 if(p.fit)continue;
 const [cx,cy,r]=pressSlot(p),u=((a-cx)*cos(p.a)+(b-cy)*sin(p.a))/r,v=((b-cy)*cos(p.a)-(a-cx)*sin(p.a))/r;
 if(abs(u)>115||abs(v)>105)continue;
 q.drag={p,a,b,u:a,v:b,cx,cy,dx:cx-a,dy:cy-b,cut:!p.cut,start:u};
 q.drag.scissors=!p.cut&&u<-56&&v<-28
 return
 }
}
function pressMove(x,y){
 const d=press.drag;if(!d)return;
 [d.u,d.v]=pressPoint(x,y);
 if(d.cut&&abs(d.u-d.a)>83&&abs(d.b-d.cy+69)<48){
 d.p.cut=true;d.p.at=t;paperFX();pressTip();d.cut=false;d.a=d.u;d.b=d.v;d.dx=d.cx-d.u;d.dy=d.cy-d.v
 }
}
function pressUp(x,y){
 const q=press,d=q.drag;if(!d)return;pressMove(x,y);q.drag=null;
 if(!d.p){
 const [cx,cy,ang]=q.seams[d.i],length=(d.u-d.a)*cos(ang)+(d.v-d.b)*sin(ang);
 if(abs(length)>29){q.tape.push(d.i);paperFX(true);if(q.tape.length===5){q.done=true;q.finish=t}pressTip()}
 return
 }
 const p=d.p;
 if(d.cut&&d.scissors){p.cut=true;p.at=t;paperFX();pressTip();return}
 if(!p.cut||Math.hypot(d.a-d.u,d.b-d.v)<12||d.scissors&&abs(d.v-d.cy)<110&&abs(d.u-d.cx)<142)return;
 if(Math.hypot(d.u+d.dx-p.x,d.v+d.dy-p.y)<73||Math.hypot(d.u-p.x,d.v-p.y)<69){p.fit=true;p.at=t;paperFX();q.error=0}
 else q.error=t+1.6;
 pressTip()
}
function pressDraw(){
 const q=press,{mx,my,k}=pressLayout(),ink='#292521',rust='#c73724',paper='#f2e7ca',d=q.drag;
 if(q.error&&t>q.error){q.error=0;pressTip()}
 g.save();
 const bg=g.createRadialGradient(mx,my,5,mx,my,max(W,H)*.65);bg.addColorStop(0,'#2b6557');bg.addColorStop(1,'#0b322f');panel(0,0,W,H,bg);
 const pitch=max(16,k*25);
 for(let i=0;i<W/pitch;i++)panel(i*pitch,0,1,H,i%5?'#c2ffcd12':'#c2ffcd26');
 for(let i=0;i<H/pitch;i++)panel(0,i*pitch,W,1,i%5?'#c2ffcd12':'#c2ffcd26');
 g.translate(mx,my);g.scale(k,k);
 function type(text,x,y,size,color=ink,width=400,font='bold Georgia'){
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=font.replace('Georgia',size+'px Georgia').replace('monospace',size+'px monospace');g.fillText(text,x,y,width)
 }
 function shadow(on){g.shadowColor=on?'#040d0aa8':'transparent';g.shadowBlur=on?13:0;g.shadowOffsetY=on?7:0}
 function news(x,y,w,h,seed){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#443d32';g.textAlign='left';g.textBaseline='top';g.font='7px Georgia';
 const copy=['De ochtend begon met een vreemd bericht uit Sanremo.','Wie herkent het gezicht van het meisje op de foto?','Van onze correspondent aan de Italiaanse kust.','De redactie zoekt nog naar de ontbrekende helft.','Twee ogen en een neus, zorgvuldig verpakt in papier.'];
 for(let i=0;i<h/8;i++)g.fillText(copy[(i+seed)%5],x,y+i*8);g.restore()
 }
 function grainPaper(x,y,w,h){g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(x,y,w,h)}
 shadow(true);panel(-208,-278,424,575,'#bba781');panel(-212,-287,424,575,paper);shadow(false);
 type('SANREMO    •    OCHTENDEDITIE    •    N° 11',0,-271,11,ink,370,'bold monospace');
 panel(-197,-261,394,2,ink);type('De Koppost',0,-225,61,ink,385,'bold italic Georgia');
 panel(-197,-191,394,4,ink);news(-199,-181,25,434,2);news(175,-181,25,434,1);
 type('EEN GEZICHT IN ZES STUKKEN',0,269,14,ink,380,'bold monospace');
 grainPaper(-212,-287,424,575);
 panel(-168,-181,336,432,'#c6b99b');g.globalAlpha=.13;g.drawImage(q.print,-168,-181,336,432);g.globalAlpha=1;
 function face(p,u,v,a,r){
 g.save();g.translate(u,v);g.rotate(a);g.scale(r,r);g.translate(-p.x,-p.y);
 shadow(!p.fit);g.fillStyle=paper;g.fill(p.P);shadow(false);
 g.clip(p.P);g.drawImage(q.print,-168,-181,336,432);
 g.lineWidth=p.fit?2:6;g.strokeStyle=paper;g.stroke(p.P);g.restore()
 }
 for(const p of q.parts){
 if(p.fit){face(p,p.x,p.y,0,1);continue}
 g.save();g.setLineDash([6,5]);g.lineWidth=1.6;g.strokeStyle='#514333aa';g.stroke(p.P);g.restore();
 const [x,y,r]=pressSlot(p);
 if(!p.cut){
 g.save();g.translate(x,y);g.scale(r,r);g.rotate(p.a);
 shadow(true);panel(-112,-96,224,192,p.i%2?'#e4d7b6':'#f6edd6');shadow(false);
 type(['CRONACA','ULTIMA ORA','La Riviera','NOTIZIE','IL GIORNO','Sanremo'][p.i],8,-81,20,ink,171);
 news(-106,-63,99,153,p.i);news(0,-63,105,153,p.i+2);grainPaper(-112,-96,224,192);
 g.restore()
 }
 const dragging=d?.p===p&&!d.cut&&Math.hypot(d.u-d.a,d.v-d.b)>10;
 if(!dragging)face(p,x,y+(p.cut?-6:9),p.a,r*(p.cut?1:.94));
 if(!p.cut){
 g.save();g.translate(x,y);g.scale(r,r);g.rotate(p.a);g.setLineDash([7,4]);lineF(-87,-65,110,-65,3,rust);g.setLineDash([]);
 const shift=d?.p===p?clamp(abs(d.u-d.a)*2,0,175):0;
 g.translate(-92+shift,-65);dot(0,0,23,rust);
 for(let j of [-1,1]){rim(-9,j*6,4.7,2.4,cream);lineF(-5,j*4,15,-j*(5+sin(t*5)*2),2.6,cream)}
 g.restore()
 }
 }
 if(d?.p&&!d.cut&&Math.hypot(d.u-d.a,d.v-d.b)>10)face(d.p,d.u+d.dx,d.v+d.dy,0,1);
 if(q.parts.every(p=>p.fit)){
 q.seams.forEach(([x,y,a],i)=>{
 g.save();g.translate(x,y);g.rotate(a);
 if(q.tape.includes(i)||d?.i===i){
 const len=q.tape.includes(i)?78:clamp(Math.hypot(d.u-d.a,d.v-d.b)*2,12,78);
 panel(-len/2,-13,len,26,'#ffde81a6');panel(-len/2,-12,len,3,'#fffada88');panel(-len/2,12,len,1,'#67441388')
 }else{dot(0,0,17+sin(t*5)*2,'#ffd64b');lineF(-11,0,11,0,3,ink);for(let e of [-1,1])for(let f of [-1,1])lineF(e*11,0,e*5,f*6,2.5,ink)}
 g.restore()
 })
 }
 if(q.done){
 g.translate(129,212);g.rotate(-.25);g.strokeStyle=rust;g.lineWidth=4;g.strokeRect(-97,-26,194,52);type('GESLAAGD',0,1,32,rust,185,'bold monospace')
 }
 g.restore()
}
