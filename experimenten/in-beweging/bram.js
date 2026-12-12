"use strict";
const $ = id => document.getElementById(id);
const art = $("art"), ctx = art.getContext("2d");
const dialog = document.querySelector("dialog");
const scenes = [
  ["Lucht","#f7f7f4","#121212","air","#e3e7fb"],
  ["Pluis","#b4ed9a","#240b19","fur","#ffc2da"],
  ["Turbo","#090418","#fff","metal","#bfc6d1"],
  ["Drukpers","#d8ff3f","#111210","echo","#d8ff3f"],
  ["Vloed","#ffbb93","#fff","jelly","#ffdaa0"],
  ["Kosmos","#06051c","#fff8fd","dots","#19131e"]
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const assets = {};
const letters = Array.from("BRAM", () => ({x:0,y:0,vx:0,vy:0}));
const pointer = {x:-500,y:-500,held:-1};
let w,h,size,cx,cy,ratio;
let scene=0, variant=0, clock=0, elapsed=0, last=0;
let auto=!reduced, audio=null, enabled=false;
const tau=Math.PI*2;
const {sin,cos,min,max,abs}=Math;
for(let i=0;i<8;i++){
  const ray=document.createElement("i");
  ray.style.transform="rotate("+i*22.5+"deg)";
  $("mark").append(ray);
}
function surface(width,height){
  const c=document.createElement("canvas");
  c.width=width;c.height=height;
  return c;
}
async function load(key){
  const img=new Image();
  img.src=key+".webp";
  await img.decode();
  const c=surface(img.width,img.height), g=c.getContext("2d");
  g.drawImage(img,0,0);
  // Remove the studio white so objects can overlap as they move.
  const pixels=g.getImageData(0,0,c.width,c.height), data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const value=min(data[i],data[i+1],data[i+2]);
    data[i+3]=min(255,max(0,(250-value)*12));
  }
  g.putImageData(pixels,0,0);
  assets[key]=c;
}
function cutAir(){
  const cuts=[
    [[0,0],[363,0],[363,270],[372,345],[372,530],[0,530]],
    [[363,0],[736,0],[736,232],[713,407],[713,530],[372,530],[372,345],[363,270]],
    [[736,0],[1101,0],[1101,226],[1113,410],[1113,530],[713,530],[713,407],[736,232]],
    [[1101,0],[1536,0],[1536,530],[1113,530],[1113,410],[1101,226]]
  ];
  return cuts.map(points=>{
    const left=min(...points.map(p=>p[0])),right=max(...points.map(p=>p[0]));
    const c=surface(right-left,530),g=c.getContext("2d");
    for(const [x,y] of points)g.lineTo(x-left,y);
    g.clip();g.drawImage(assets.air,-left,0);
    return {image:c,center:(left+right)/2/1536-.5};
  });
}
function glyph(g,char,x,y,width,height,outline=false){
  g.save();
  g.font="1000 200px Arial, sans-serif";
  const m=g.measureText(char);
  g.translate(x,y);
  g.scale(width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),height/m.actualBoundingBoxAscent);
  if(outline)g.strokeText(char,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  else g.fillText(char,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  g.restore();
}
const mask=surface(148,46),mg=mask.getContext("2d");
for(let i=0;i<4;i++)glyph(mg,"BRAM"[i],i*37,0,35,46);
const grid=mg.getImageData(0,0,148,46).data;
function preview(i){
  const b=document.createElement("button"),c=surface(160,160),g=c.getContext("2d");
  b.style.background=scenes[i][4];
  b.title=scenes[i][0];b.setAttribute("aria-label",b.title);
  b.onclick=()=>choose(i);
  if(i===3){
    for(let n=6;n>=0;n--){g.fillStyle=n%2?"#d8ff3f":"#111";glyph(g,"B",20+n*4,15+n*4,95,107);}
  }else if(i===5){
    g.fillStyle="#ff633c";
    for(let y=0;y<46;y+=3)for(let x=0;x<35;x+=3)if(grid[(y*148+x)*4+3]>100)g.fillRect(26+x*3,13+y*3,6,6);
  }else{
    const img=assets[scenes[i][3]];
    g.drawImage(img,0,0,[370,627,478,0,395][i],i===1?627:img.height,i===0?32:8,12,i===0?96:144,136);
  }
  b.append(c);$("choices").append(b);
}
function resize(){
  w=art.clientWidth;h=art.clientHeight;
  ratio=min(2,devicePixelRatio,2400/w);
  art.width=w*ratio;art.height=h*ratio;
  const narrow=w<=940&&h>600||w<=h;
  size=min(w*.865,h*(narrow?1.06:1.55));
  cx=w/2;cy=h*(narrow?.415:.462);
}
function tone(i){
  if(!enabled)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.type=["sine","triangle","sine","square","sine","triangle"][scene];
  const pitch=[196,246.94,293.66,392][i]*[1,2,1.5,.75,1.25,2][scene];
  osc.frequency.setValueAtTime(pitch*1.6,now);
  osc.frequency.exponentialRampToValueAtTime(pitch,now+.12);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(.067,now+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.55);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+.6);
}
function kick(i){
  letters[i].vy=-size*.011;letters[i].vx=size*.004*(i%2?1:-1);
  tone(i);
}
function choose(index,remixing=false){
  const next=(index+6)%6;
  variant=remixing||next===scene?variant+1:0;
  scene=next;elapsed=0;resetScene();
  art.style.filter=variant?"hue-rotate("+((variant*79)%360)+"deg)":"none";
  const [title,paper,ink]=scenes[scene];
  document.documentElement.style.setProperty("--paper",paper);
  document.documentElement.style.setProperty("--ink",ink);
  $("counter").textContent="0"+(scene+1)+" / 06";
  $("name").textContent=title;
  $("mark").style.transform="rotate("+(scene*50+variant*75)+"deg)";
  [...$("choices").children].forEach((b,i)=>b.setAttribute("aria-pressed",i===scene));
  letters.forEach((p,i)=>{p.x=p.y=p.vx=0;p.vy=reduced?0:size*.009*sin(i*2+1);});
  tone(scene%4);
  if(!reduced)art.animate([{opacity:.18,scale:".93"},{opacity:1,scale:"1"}],{duration:420,easing:"ease-out"});
}
function prop(key,x,y,s,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(assets[key],-s/2,-s/2,s,s);ctx.restore();
}
function ornaments(t){
  const top=min(h*.24,size*.215),base=min(h*.235,size*.218);
  const items=[
    ["ball",-.352,-top,.081],["star",.323,-top*.94,.135],
    ["blue",.44,base*.79,.058],["ring",-.302,base,.105],
    ["ball",.197,base*.97,.046],["blue",-.107,-top*1.05,.036]
  ];
  items.forEach(([key,x,y,s],i)=>{
    const phase=t*.78+i*3.1+variant;
    const px=x*size+sin(phase)*size*.012+sin(i+variant*4)*size*.036;
    const py=y+cos(phase)*size*.012;
    const dx=cx+px-pointer.x,dy=cy+py-pointer.y;
    const repulsion=max(0,1-Math.hypot(dx,dy)/(size*.2));
    prop(key,px+dx*repulsion,py+dy*repulsion,size*s*(1+.1*sin(phase)),sin(phase)*.36+variant*.8);
  });
}
function drawAir(t){
  assets.parts.forEach(({image,center},i)=>{
    const p=letters[i],x=center*size;
    const near=max(0,1-Math.hypot(cx+x-pointer.x,cy-pointer.y)/(size*.23));
    const phase=t*1.35+i*2+variant*3;
    ctx.save();
    ctx.translate(x+p.x,p.y+size*(.016*sin(phase)+.019*cos(i*2+variant)-.018*near));
    ctx.rotate(.055*sin(phase)+[-.077,.018,-.042,.059][i]+p.vx/size*3);
    const scale=size/1536*(1+.048*near);
    ctx.scale(scale,scale);
    ctx.drawImage(image,-image.width/2,-265);
    ctx.restore();
  });
}
const hints=["Sleep de letters uit elkaar","Tik de letters aan","Houd ingedrukt voor turbo","Sleep om de drukpers te draaien","Tik om een golf te maken","Houd vast om de sterren los te laten"];
let score=0, speed=0, distance=0, rotation=0, scatter=0, localTime=0;
let holes=[], waves=[], caught=[0,0,0,0];
const random=i=>Math.abs(sin(i*42.73+12.74)*12774)%1;
function disc(x,y,r,color,aspect=1){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,0,0,tau);ctx.fill();
}
function resetScene(){
  score=speed=distance=rotation=scatter=localTime=0;
  caught.fill(0);holes=[];waves=[];
  $("hint").lastChild.textContent=hints[scene];
  $("hint").style.opacity=1;
  document.body.dataset.scene=scene;
}
function play(i){
  if(scene===1){
    const target=holes[i];
    if(!target||target.rise<.33||caught[i]>clock)return;
    caught[i]=clock+.85;
    score++;
    $("hint").lastChild.textContent=score+" gevangen";
  }
  if(scene===4){
    if(pointer.x<0){pointer.x=cx;pointer.y=cy;}
    waves.push({x:pointer.x-cx,y:pointer.y-cy,time:clock});
    waves=waves.slice(-6);
  }
  if(scene===5)scatter=1;
  if(scene===2)speed=1;
  if(scene===3)rotation+=.13;
  kick(i);
}
function arcade(t){
  const unit=min(w*.4,h*.3);
  const gap=min(w*.23,unit*.85);
  holes=[];
  for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*gap, y=(i<2?-.07:.88)*unit;
    const age=caught[i]-clock;
    const rise=age>0?0:reduced?.87:min(1,max(.02,1.15+sin(t*2.7+i*4.4+variant)*.93+.37*cos(t*4+i)));
    const radius=unit*.57;
    const top=y-unit*.83*rise;
    holes.push({x,y,top,rise,radius});
    disc(x,y+5,radius,"#f8ffac",.19);
    disc(x,y,radius,"#183429",.19);
    disc(x,y,radius*.91,"#112018",.14);
    ctx.save();
    ctx.beginPath();ctx.ellipse(x,y,radius*.93,radius*.145,0,0,Math.PI);
    ctx.lineTo(x-radius,y-unit*1.25);ctx.lineTo(x+radius,y-unit*1.25);ctx.clip();
    ctx.translate(x,top+unit*.435);
    ctx.rotate(.13*sin(t*3+i));
    const side=assets.fur.width/2;
    ctx.drawImage(assets.fur,i%2*side,Math.floor(i/2)*side,side,side,-unit*.444,-unit*.444,unit*.888,unit*.888);
    ctx.restore();
    if(age>0){
      ctx.fillStyle="#13261c";ctx.textAlign="center";ctx.font="900 "+unit*.22+"px Arial";
      ctx.fillText("+1",x,y-unit*(1-age*.66));
    }
  }
}
function turbo(t,dt){
  speed+=((pointer.held>=0?1:0)-speed)*min(1,dt*4);
  distance+=reduced?0:dt*(.24+speed*2.6);
  const horizon=-h*.045;
  const glow=ctx.createRadialGradient(0,horizon,0,0,horizon,h*.7);
  glow.addColorStop(0,"#ff3524");glow.addColorStop(.42,"#800820");glow.addColorStop(1,"#070318");
  ctx.fillStyle=glow;ctx.fillRect(-cx,-cy,w,h);
  const r=min(h*.29,w*.38);
  ctx.save();
  ctx.beginPath();ctx.arc(0,horizon,r,0,tau);ctx.clip();
  for(let i=0;i<34;i++){
    ctx.fillStyle="hsl("+(42-i*1.24)+" 100% 60%)";
    ctx.fillRect(-r,horizon-r+i*r/27,r*2,r/27*(1.1-i*.02));
  }
  ctx.restore();
  ctx.fillStyle="#0d061d";ctx.fillRect(-cx,horizon,w,h);
  ctx.lineWidth=1.3;ctx.strokeStyle="#fa214f";ctx.beginPath();
  for(let i=-23;i<=23;i++){ctx.moveTo(0,horizon);ctx.lineTo(i*w*.1,h);}
  for(let i=0;i<22;i++){
    const y=horizon+h*((i+distance*8)%22/22)**3;
    ctx.moveTo(-cx,y);ctx.lineTo(cx,y);
  }
  ctx.stroke();
  for(let i=0;i<150;i++){
    const a=i*2.4,d=(random(i)+distance*.66)%1;
    const x=cos(a)*d*w,y=sin(a)*d*h;
    ctx.strokeStyle=i%3?"#ffb99899":"#ff544d";ctx.beginPath();
    ctx.moveTo(x,horizon+y);ctx.lineTo(x*(1.03+speed*.32),horizon+y*(1.03+speed*.32));ctx.stroke();
  }
  ctx.save();
  ctx.translate(sin(t)*size*.04,cos(t*3)*h*.025);
  ctx.rotate(-.11+.045*sin(t*1.8));
  const span=size*(.81+speed*.24);
  ctx.drawImage(assets.metal,-span/2,-span*.105,span,span*.21);
  ctx.restore();
  ctx.textAlign="center";ctx.font="italic 900 "+min(32,w*.051)+"px monospace";
  ctx.fillStyle="#fff";ctx.fillText(Math.round(84+speed*268+sin(t*5)*3)+" KM/U",0,h*.22);
}
function press(t){
  ctx.save();
  ctx.rotate(-.22+rotation+.08*sin(t));
  const row=min(w*.21,h*.156),span=row*3.65;
  const reach=Math.hypot(w,h)*.69;
  for(let y=-Math.ceil(reach/row);y<=reach/row;y++){
    const dir=y%2?1:-1;
    const x0=dir*((t*.24+variant*.2)%1)*span;
    for(let n=-Math.ceil(reach/span)-1;n<=reach/span+1;n++){
      const left=x0+n*span-span/2;
      if(abs(left)>reach+span)continue;
      for(let i=0;i<4;i++){
        const x=left+span*i*.25;
        ctx.fillStyle=ctx.strokeStyle=y===0?"#fa4125":"#101400";
        ctx.lineWidth=2;
        glyph(ctx,"BRAM"[i],x,y*row-row*.46,span*.238,row*.91,y%2!==0);
      }
    }
  }
  ctx.restore();
}
function lagoon(t){
  const surfaceY=-h*.17;
  const sea=ctx.createLinearGradient(0,surfaceY,0,h*.58);
  sea.addColorStop(0,"#2ae4ed");sea.addColorStop(.47,"#0075d7");sea.addColorStop(1,"#141052");
  function swell(x){
    let value=sin(x/w*12+t*2)*.021+cos(x/w*19-t)*.012;
    for(const wave of waves){
      const age=max(0,clock-wave.time);
      value+=.13*Math.exp(-age*1.65)*cos(abs(x-wave.x)*.032-age*12)*Math.exp(-abs(abs(x-wave.x)/w-age*.43)*6);
    }
    return value*h;
  }
  waves=waves.filter(wave=>clock-wave.time<3);
  disc(w*.23,surfaceY-h*.056,min(w*.17,h*.126),"#fff5b4");
  for(let i=0;i<3;i++){
    ctx.fillStyle=["#ff985d","#fff7dc",sea][i];ctx.beginPath();
    ctx.moveTo(-cx,h);
    for(let x=-cx;x<=cx+5;x+=5)ctx.lineTo(x,surfaceY+swell(x+50-i*25)+i*14);
    ctx.lineTo(cx,h);ctx.fill();
  }
  for(let i=0;i<65;i++){
    const x=(random(i)-.5)*w+9*sin(i+t), y=h*(.59-(random(i+80)+t*.06)% .69);
    const r=2+random(i+200)*size*.012;
    disc(x,y,r,"#ffffff28");disc(x-r*.35,y-r*.35,r*.18,"#ffffffbd");
  }
  const span=size*.9;
  for(let i=0;i<1536;i+=3){
    const x=(i/1536-.5)*span;
    const offset=swell(x)*.72+sin(i*.007+t*2)*size*.03;
    const height=span*(.21+.024*sin(i*.011-t));
    ctx.drawImage(assets.jelly,i,0,3,306,x,offset-height*.5+h*.05,span/512+.7,height);
  }
  for(const wave of waves){
    const age=max(0,clock-wave.time);
    ctx.strokeStyle="rgba(255,255,255,"+max(0,1-age)+")";
    ctx.beginPath();ctx.ellipse(wave.x,wave.y,age*size*.34,age*size*.14,0,0,tau);ctx.stroke();
  }
}
/* Kosmos: sterren en stippen worden één keer voorberekend en als kleine
   sprites getekend, in plaats van elke frame duizenden cirkels te tekenen. */
const COSMOS=["#49bdfa","#8660ff","#ff5be9","#fff6de"];
let dots=null,sky=null,skyKey="",sprites=null;
function sprite(color,alpha){
  const c=surface(64,64),g=c.getContext("2d");
  g.globalAlpha=alpha;g.fillStyle=color;g.beginPath();g.arc(32,32,31,0,tau);g.fill();
  return c;
}
function galaxy(t,dt){
  scatter+=((pointer.held>=0?1:0)-scatter)*min(1,dt*3);
  if(!dots){
    dots=[];
    for(let y=0;y<46;y++)for(let x=0;x<148;x++){
      const id=y*148+x;
      if(grid[id*4+3]<120)continue;
      dots.push({gx:x-74,gy:y-23,ph:x*.08,rr:random(id),ang:id*2.4,col:Math.floor(random(id+120)*4),core:.22+.26*random(id+400)});
    }
    sprites=COSMOS.map(c=>({glow:sprite(c,.11),core:sprite(c,.9)}));
  }
  const key=w+"x"+h+"@"+ratio;
  if(skyKey!==key){
    sky=surface(w*ratio,h*ratio);const g=sky.getContext("2d");g.scale(ratio,ratio);g.fillStyle="#b9d4ff88";
    for(let i=0;i<700;i++){g.beginPath();g.arc((random(i))*w,random(i+172)*h,.6+.4*random(i+900),0,tau);g.fill();}
    skyKey=key;
  }
  ctx.drawImage(sky,-cx,-cy,w,h);
  for(let i=0;i<60;i++){
    const x=(random(i+3000)-.5)*w,y=random(i+3172)*h-cy;
    disc(x,y,.7+.7*abs(sin(t*2+i)),"#e4eeffcc");
  }
  const u=size/154,R=size*.65,near0=size*.2,pxr=pointer.x-cx,pyr=pointer.y-cy;
  const base=.009,gs=u*1.26;
  ctx.globalCompositeOperation="lighter";
  for(const d of dots){
    const dx=d.gx*u,dy=d.gy*u;
    const near=max(0,1-Math.hypot(dx-pxr,dy-pyr)/near0);
    const q=min(1,scatter+near*.74+base*(1+sin(t*2+d.ph)));
    const r=d.rr*R,a=d.ang+t*.6+r*.012+variant;
    const px=dx*(1-q)+cos(a)*r*q,py=dy*(1-q)+sin(a)*r*.64*q;
    const s=sprites[d.col],cs=u*d.core;
    ctx.drawImage(s.glow,px-gs,py-gs,gs*2,gs*2);
    ctx.drawImage(s.core,px-cs,py-cs,cs*2,cs*2);
  }
  ctx.globalCompositeOperation="source-over";
}
function render(dt){
  const t=reduced?0:localTime;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle=scenes[scene][1];ctx.fillRect(0,0,w,h);
  ctx.translate(cx,cy);ctx.textAlign="left";
  if(scene===0){ornaments(t);drawAir(t);}
  if(scene===1)arcade(t);
  if(scene===2)turbo(t,dt);
  if(scene===3)press(t);
  if(scene===4)lagoon(t);
  if(scene===5)galaxy(t,dt);
  if([2,3,4].includes(scene)){
    const fade=ctx.createLinearGradient(0,-cy,0,h-cy);
    const color=scene===3?"216,255,63":scene===4?"11,13,72":"8,3,21";
    fade.addColorStop(0,"rgba("+color+","+(scene===4?0:.99)+")");
    fade.addColorStop(.19,"transparent");fade.addColorStop(.68,"transparent");
    fade.addColorStop(.89,"rgba("+color+",.97)");
    ctx.fillStyle=fade;ctx.fillRect(-cx,-cy,w,h);
  }
}
function frame(now){
  const dt=min(.04,(now-last)/1000);last=now;
  if(!dialog.open){
    clock+=dt;localTime+=dt;
    if(auto&&pointer.held<0)elapsed+=dt;
    if(elapsed>10)choose(scene+1);
    letters.forEach((p,i)=>{
      if(pointer.held===i)return;
      const d=dt*60;
      for(const axis of ["x","y"]){
        const v="v"+axis;
        p[v]=(p[v]-p[axis]*.036*d)*Math.pow(.885,d);
        p[axis]+=p[v]*d;
      }
    });
    render(dt);
  }
  requestAnimationFrame(frame);
}
function setAuto(value){
  auto=value;elapsed=0;
  $("auto").setAttribute("aria-pressed",value);
}
function remix(){
  choose(scene,true);
  art.style.filter="hue-rotate("+((variant*79)%360)+"deg)";
}
function bind(){
  $("prev").onclick=()=>choose(scene-1);
  $("next").onclick=()=>choose(scene+1);
  $("auto").onclick=()=>setAuto(!auto);
  $("remix").onclick=remix;
  $("help").onclick=()=>dialog.showModal();
  $("audio").onclick=()=>{
    audio??=new AudioContext();audio.resume();
    enabled=!enabled;
    $("sound").textContent=enabled?"Geluid aan":"Geluid uit";
    $("audio").setAttribute("aria-pressed",enabled);
    tone(0);
  };
  if(!document.fullscreenEnabled)$("full").hidden=true;
  $("full").onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  $("save").onclick=()=>{
    const poster=surface(art.width,art.height),g=poster.getContext("2d");
    g.filter=art.style.filter||"none";
    g.drawImage(art,0,0);
    const link=document.createElement("a");
    link.download="BRAM-"+scenes[scene][0]+".png";
    poster.toBlob(blob=>{
      if(!blob)return;
      link.href=URL.createObjectURL(blob);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    },"image/png");
  };
  document.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||dialog.open||event.repeat)return;
    const i="BRAM".indexOf(event.key.toUpperCase());
    if(i>=0){play(i);elapsed=0;}
    if(event.key==="ArrowLeft")choose(scene-1);
    if(event.key==="ArrowRight")choose(scene+1);
    if(event.target.closest("button"))return;
    if(event.key===" "){event.preventDefault();setAuto(!auto);}
    if(event.key==="Enter")remix();
  });
  art.onpointerdown=e=>{
    if(!e.isPrimary)return;
    art.setPointerCapture(e.pointerId);
    pointer.x=pointer.startX=e.clientX;pointer.y=pointer.startY=e.clientY;
    pointer.held=max(0,min(3,Math.floor(((pointer.x-cx)/size+.5)*4)));
    elapsed=0;
    if(scene===1){
      pointer.held=holes.findIndex(p=>abs(pointer.x-cx-p.x)<p.radius&&pointer.y-cy>p.top&&pointer.y-cy<p.y);
      if(pointer.held>=0)play(pointer.held);
    }else if(scene===4)play(pointer.held);
    else tone(pointer.held);
    if(scene===0)$("hint").style.opacity=0;
    pointer.angle=rotation;
  };
  art.onpointermove=e=>{
    if(!e.isPrimary)return;
    pointer.x=e.clientX;pointer.y=e.clientY;
    if(pointer.held<0)return;
    if(scene===3)rotation=pointer.angle+(pointer.x-pointer.startX)/w*3+(pointer.y-pointer.startY)/h*2;
    if(scene!==0)return;
    const p=letters[pointer.held];
    p.x=size*.22*Math.tanh((pointer.x-pointer.startX)/(size*.22));
    p.y=size*.19*Math.tanh((pointer.y-pointer.startY)/(size*.19));
    p.vx=p.vy=0;
  };
  art.onlostpointercapture=()=>{
    const i=pointer.held;
    if(scene===3&&abs(pointer.x-pointer.startX)<5)rotation+=.2;
    if(scene===0&&i>=0&&Math.hypot(letters[i].x,letters[i].y)<6)kick(i);
    pointer.held=-1;
  };
  art.onpointerleave=()=>{pointer.x=pointer.y=-500;};
  window.addEventListener("resize",resize);
}
async function start(){
  await Promise.all(["air","star","blue","ring","ball","metal","fur","jelly"].map(load));
  assets.parts=cutAir();
  scenes.forEach((_,i)=>preview(i));
  resize();setAuto(auto);bind();resetScene();
  $("choices").firstChild.setAttribute("aria-pressed",true);
  requestAnimationFrame(frame);
}
start();
