import {ease, rng, sample, seg, tween, type P} from "./engine";

type Pen = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
const random = rng(21964);
const particles = Array.from({length:55}, () => ({
  x: random(), y: random(), z: random(), phase: random() * tau, hue: Math.floor(random()*4)
}));
const teamColors = ["#9cffe0", "#ffd35d", "#69e7ff", "#efa1ff"];
const paperColors = ["#ffd14c", "#e681f4", "#78ebdd", "#f78b72"];
const fraction = (value:number) => value - Math.floor(value);
const wave = (value:number) => .5 + .5 * Math.sin(value);

function line(c:Pen, x:number, y:number, toX:number, toY:number, color:string, width:number) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(toX,toY);
  c.strokeStyle=color; c.lineWidth=width; c.stroke();
}

function glow(c:Pen, x:number, y:number, r:number, color:string) {
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color); light.addColorStop(1,color.substring(0,7)+"00");
  c.fillStyle=light; c.fillRect(x-r,y-r,r*2,r*2);
}

function sparkle(c:Pen, x:number, y:number, radius:number, color:string) {
  c.fillStyle=color;
  c.beginPath(); c.moveTo(x,y-radius);
  c.quadraticCurveTo(x+radius*.12,y-radius*.14,x+radius*.76,y);
  c.quadraticCurveTo(x+radius*.12,y+radius*.14,x,y+radius);
  c.quadraticCurveTo(x-radius*.12,y+radius*.14,x-radius*.76,y);
  c.quadraticCurveTo(x-radius*.12,y-radius*.14,x,y-radius); c.fill();
}

// Sweeping cape trails move around the outside of the cover rather than across the faces.
const capeTrails=[
  {color:"#8ef5d5", path:[[-50,.93],[16,.78],[69,.72],[95,.60],[143,.56]]},
  {color:"#b5c8ff", path:[[-35,1.13],[53,.96],[119,.91],[181,.78],[225,.71]]},
  {color:"#ffba77", path:[[340,-.06],[400,.04],[471,.07],[516,.14],[565,.17]]},
  {color:"#efa7ff", path:[[503,1.08],[594,.93],[661,.90],[709,.79],[742,.73]]}
].map(trail=>({...trail,path:sample(trail.path as P[],false,16)}));

function flight(c:Pen,t:number,h:number) {
  for (const [index,trail] of capeTrails.entries()) {
    const p=fraction(t*.55+.18+index*.22);
    const end=Math.floor(p*(trail.path.length-1)), start=Math.max(0,end-22);
    const [x,y]=trail.path[end];
    c.globalAlpha=.86*Math.sin(p*Math.PI);
    c.strokeStyle=trail.color; c.lineWidth=4.4; c.shadowColor=trail.color; c.shadowBlur=7;
    c.beginPath();
    for(let j=start;j<=end;j++){const point=trail.path[j]; if(j===start)c.moveTo(point[0],point[1]*h);else c.lineTo(point[0],point[1]*h);}
    c.stroke(); sparkle(c,x,y*h,7,trail.color); c.shadowBlur=0;
  }
  // Speed ribbons fan outward from the edges, keeping the heroes' faces clear.
  for (const p of particles.slice(0,28)) {
    const angle=p.phase, travel=fraction(p.y+t*(.24+p.z*.18));
    const from=.39+travel*.42, to=from+.02+p.z*.11;
    const dx=Math.cos(angle)*900, dy=Math.sin(angle)*h;
    c.globalAlpha=Math.sin(Math.PI*travel)*(.25+.47*p.z);
    line(c,450+dx*from,h*.51+dy*from,450+dx*to,h*.51+dy*to,
      p.hue%2 ? "#ffedb0" : "#b7d9ff",1+p.z*3);
  }
  c.globalAlpha=1;
}

function rings(c:Pen, x:number, y:number, t:number, size:number) {
  for (let i=0;i<3;i++) {
    const p=fraction(t*.66+i/3);
    c.globalAlpha=.82*(1-p); c.strokeStyle="#ffe397";
    c.lineWidth=4*(1-p)+1; c.beginPath();
    c.arc(x,y,size*(.62+p*.84),-2.72,-1.97);
    c.stroke(); c.beginPath(); c.arc(x,y,size*(.62+p*.84),-1.17,-.42); c.stroke();
  }
  c.globalAlpha=1;
}

function morning(c:Pen,t:number,h:number) {
  const drift=11*Math.sin(t*.55);
  c.save();
  for (let i=0;i<3;i++) {
    const start=690+i*81+drift, end=start-273;
    const light=c.createLinearGradient(start,0,end,h);
    light.addColorStop(0,"#fff5b659"); light.addColorStop(1,"#ffeb9a00");
    c.fillStyle=light; c.beginPath(); c.moveTo(start,0); c.lineTo(start+29,0);
    c.lineTo(end+59,h); c.lineTo(end-14,h); c.fill();
  }
  c.restore();
  rings(c,99,h*.677,t,54);
  for(const p of particles.slice(0,15)) {
    const x=550+p.x*360+Math.sin(t*.6+p.phase)*16, y=fraction(p.y-t*.035)*h;
    c.globalAlpha=.36+.47*wave(t+p.phase); sparkle(c,x,y,2+p.z*3,"#fff4ba");
  }
}

function leaves(c:Pen,t:number,h:number,count:number,storm=false) {
  for(const p of particles.slice(0,count)) {
    const u=fraction(p.x+t*(storm ? .128 : .072)*(1+p.z));
    const x=-34+u*968, y=(.025+p.y*(storm ? .57 : .70))*h+Math.sin(u*8+p.phase)*(18+12*p.z);
    c.save(); c.translate(x,y); c.rotate(Math.sin(u*12+p.phase)+u*4);
    c.scale(.25+Math.abs(Math.cos(t*2+p.phase))*.75,1);
    const size=4+p.z*7;
    c.fillStyle=storm ? "#c39d68" : ["#98b641","#b8bd44","#dfaa38","#8da448"][p.hue];
    c.globalAlpha=.82; c.beginPath(); c.moveTo(-size,0);
    c.quadraticCurveTo(0,-size*.88,size,0); c.quadraticCurveTo(1,size*.52,-size,0); c.fill();
    line(c,-size,0,size,0,"#6b6039",.9); c.restore();
  }
}

function ride(c:Pen,t:number,h:number) {
  leaves(c,t,h,11);
  // Passing sunlight sweeps across the silver car and its window.
  const u=fraction(t/4+.14);
  c.save(); c.beginPath(); c.rect(653,h*.29,247,h*.66); c.clip();
  c.translate(500+u*580,0); c.transform(1,0,-.31,1,0,0);
  const reflection=c.createLinearGradient(0,0,68,0);
  reflection.addColorStop(0,"#ffe8aa00"); reflection.addColorStop(.55,"#fff5cb44"); reflection.addColorStop(1,"#fff5cb00");
  c.fillStyle=reflection; c.fillRect(0,0,68,h); c.restore();
}
function arrival(c:Pen,t:number,h:number) {
  leaves(c,t,h,12); rings(c,745,h*.15,t*.8,55);
}
function blackout(c:Pen,t:number,h:number) {
  const cycle=t%9;
  const power=tween(cycle,.65,1.75,ease.inOutSine)*(1-tween(cycle,6.9,8.7,ease.inOutSine));
  c.fillStyle="rgba(8,19,49,"+(.49*power)+")"; c.fillRect(0,0,900,h);
  const daylight=c.createLinearGradient(0,0,450,h*.16);
  daylight.addColorStop(0,"rgba(181,216,255,"+(.25*power)+")"); daylight.addColorStop(1,"#aaceff00");
  c.fillStyle=daylight; c.fillRect(0,0,900,h);
  c.save(); c.translate(629,h*.095); c.rotate(-.074);
  const lamp=c.createRadialGradient(0,0,0,0,0,153);
  lamp.addColorStop(0,"#fff1a8bb"); lamp.addColorStop(1,"#fff7b100");
  c.scale(1,.21); c.globalAlpha=.87*(1-power); c.fillStyle=lamp; c.fillRect(-153,-153,306,306);
  line(c,-106,0,103,0,"#fff9db",7); c.restore();
}
function sky(c:Pen,t:number,h:number) {
  leaves(c,t,h,17,true);
  for(const p of particles.slice(0,9)) {
    const u=fraction(p.x+t*.19);
    const x=u*1070-85, y=(.09+p.y*.4)*h+Math.sin(u*tau+p.phase)*13;
    c.globalAlpha=.14+.17*Math.sin(u*Math.PI);
    c.beginPath(); c.moveTo(x-63,y+9); c.quadraticCurveTo(x-27,y-3,x,y);
    c.strokeStyle="#f4ede1"; c.lineWidth=1.6+p.z; c.stroke();
  }
}

function rain(c:Pen,t:number,h:number) {
  for (const p of particles) {
    const y=fraction(p.y+t*(.57+p.z*.64))*(h+65)-32;
    const x=fraction(p.x-y*.00029)*940-20;
    c.globalAlpha=.22+.38*p.z;
    line(c,x,y,x-2-p.z*5,y+10+p.z*18,"#d9eaff",1+p.z);
  }
  c.globalAlpha=1;
}
function necklaces(c:Pen,t:number,h:number) {
  rain(c,t,h);
  const points=[[.19,.44],[.414,.483],[.588,.368],[.721,.678]];
  for(const [i,[u,v]] of points.entries()) {
    const phase=fraction(t*.48-i*.085), x=u*900,y=v*h, intensity=1-phase;
    glow(c,x,y,24+phase*42,teamColors[i]+Math.round(128*intensity+15).toString(16).padStart(2,"0"));
    c.globalAlpha=intensity*.75; c.lineWidth=2.8; c.strokeStyle=teamColors[i];
    c.beginPath(); c.ellipse(x,y,5+phase*50,4+phase*30,-.35,0,tau); c.stroke();
    c.globalAlpha=1; sparkle(c,x,y,8+intensity*18,"#fffada");
  }
  // Trace the distant bolt once per storm cycle, with no full-screen flash.
  const phase=t%5.4, alpha=seg(phase,1.2,1.43)*(1-seg(phase,1.58,2.2));
  if (alpha>0) {
    c.globalAlpha=alpha*.87; c.beginPath();
    const points=[[.898,0],[.884,.041],[.9,.068],[.873,.092],[.856,.15],[.865,.111],[.836,.151]];
    points.forEach(([x,y],i)=>i?c.lineTo(x*900,y*h):c.moveTo(x*900,y*h));
    c.strokeStyle="#eadfff"; c.lineWidth=3; c.shadowColor="#c494ff"; c.shadowBlur=9;
    c.stroke(); c.shadowBlur=0; c.globalAlpha=1;
  }
}

function shield(c:Pen,t:number,h:number) {
  for(let i=0;i<3;i++) {
    const p=fraction(t*.48+i/3), shift=p*78;
    c.globalAlpha=(1-p)*.87;
    c.beginPath(); c.moveTo(553-shift,-5);
    c.bezierCurveTo(360-shift,15,215-shift,h*.64,308-shift,h*.91);
    c.strokeStyle=teamColors[(i+1)%4]; c.lineWidth=2+p*2; c.stroke();
  }
  c.globalAlpha=1;
  const impact=wave(t*3);
  glow(c,271,h*.575,30+impact*40,"#ffdb73a0");
  for(const p of particles.slice(0,15)) {
    const life=fraction(p.x+t*.64), reach=life*(39+p.z*100);
    const x=271+reach*Math.cos(p.phase), y=h*.575+reach*Math.sin(p.phase)*.68;
    c.globalAlpha=1-life; sparkle(c,x,y,2+4*p.z,"#fff6ae");
  }
}
function celebration(c:Pen,t:number,h:number) {
  for(const p of particles.slice(0,39)) {
    const fall=fraction(p.y+t*(.12+.08*p.z));
    const x=p.x*948-24+Math.sin(fall*8+p.phase)*29, y=fall*(h+44)-22;
    c.save(); c.translate(x,y); c.rotate(p.phase+fall*8); c.globalAlpha=.64+.32*p.z;
    c.fillStyle=paperColors[p.hue]; const radius=3+p.z*4;
    c.scale(.32+Math.abs(Math.cos(t*1.8+p.phase))*.68,1);
    if(p.hue===0) sparkle(c,0,0,radius*1.5,paperColors[0]);
    else c.fillRect(-radius,-radius*.55,radius*2,radius*1.1);
    c.restore();
  }
}

const effects:Record<string,(c:Pen, t:number, height:number)=>void> = {
  cover:flight,morning,ride,arrival,exam:blackout,"gray-sky":sky,pendants:necklaces,teamwork:shield,victory:celebration
};
export function drawEffects(c:Pen,scene:string,seconds:number,width:number,height:number) {
  c.clearRect(0,0,width,height); c.save(); c.scale(width/900,width/900);
  c.lineCap="round"; effects[scene]?.(c,seconds,height/width*900); c.restore();
}
