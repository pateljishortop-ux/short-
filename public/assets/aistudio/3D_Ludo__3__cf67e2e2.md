<meta charset="utf-8">
<title>3D Ludo</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>
/* Layout: full-bleed 3D board; HUD floats on top (player chips + tools) and bottom (dice badge + message). Single dark look by choice. */
:root{
  --bg:#0f1428;
  --panel:rgba(18,24,50,.84);
  --ink:#f3f5ff;
  --muted:#a3acd6;
  --line:rgba(255,255,255,.16);
  --red:#e5484d;
  --green:#30a46c;
  --yellow:#f5b700;
  --blue:#3e63dd;
  --accent:#ffd166;
  --accent-ink:#1a1630;
  --font-display:'Baloo 2','Nunito',system-ui,sans-serif;
  --font-body:'Nunito',system-ui,sans-serif;
  color-scheme:dark;
}
[hidden]{display:none!important}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-body);overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#app{position:relative;height:100%;overflow:hidden;touch-action:none;background:var(--bg)}
#c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.hud{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;gap:8px;
  padding-block:10px;
  padding-left:max(16px,env(safe-area-inset-left,0px));
  padding-right:max(16px,env(safe-area-inset-right,0px));
  pointer-events:none}
.top{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;justify-content:space-between}
.players{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex:1 1 300px;max-width:440px}
.chip{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px 9px;min-width:0;transition:box-shadow .2s,border-color .2s}
.chip .r1{display:flex;align-items:center;gap:6px;font:800 15px/1.1 var(--font-display)}
.chip .dot{width:10px;height:10px;border-radius:50%;background:var(--pc);flex:none}
.chip .ct{font-size:12px;color:var(--muted);margin-top:2px;white-space:nowrap}
.chip.on{border-color:var(--pc);box-shadow:0 0 0 2px var(--pc),0 8px 22px -8px var(--pc)}
.tools{display:flex;flex-wrap:wrap;gap:6px;pointer-events:auto}
.btn{font:800 13px/1 var(--font-body);color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:0 12px;min-height:40px;cursor:pointer}
.btn:hover{border-color:var(--muted)}
.btn:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.btn[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}
.btn.primary{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-size:16px;min-height:50px;font-family:var(--font-display);font-weight:800}
.btn.primary:hover{filter:brightness(1.06)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn.ghost{font-size:15px;min-height:46px}
.bottom{--msgc:#ffd166;display:flex;gap:10px;align-items:center;align-self:center;width:min(560px,100%);pointer-events:none}
.dice{flex:none;width:56px;height:56px;border-radius:14px;display:grid;place-items:center;background:var(--panel);border:3px solid var(--msgc);font:800 30px/1 var(--font-display);font-variant-numeric:tabular-nums}
.dice.rolling{animation:pulse .5s ease-in-out infinite alternate}
@keyframes pulse{from{transform:scale(1)}to{transform:scale(1.08)}}
.msg{margin:0;flex:1;min-width:0;background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--msgc);border-radius:12px;padding:10px 14px;font:700 15px/1.3 var(--font-body)}
.hint{position:absolute;left:0;right:0;bottom:84px;text-align:center;font-size:12px;color:var(--muted);pointer-events:none;padding-inline:max(16px,env(safe-area-inset-left,0px))}
.sheet{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:rgba(10,14,32,.72);padding-block:16px;
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));overflow:auto}
.card{width:min(460px,100%);background:#171e3f;border:1px solid var(--line);border-radius:20px;padding:24px;box-sizing:border-box}
.card h1{margin:0 0 6px;font:800 44px/1 var(--font-display);letter-spacing:.01em;text-wrap:balance}
.card p{margin:0 0 14px;color:var(--muted);line-height:1.5;font-size:15px}
.card ul{margin:0 0 18px;padding-left:18px;color:var(--ink);line-height:1.55;font-size:14px}
.card .row{display:flex;flex-direction:column;gap:10px}
.swatches{display:flex;gap:6px;margin-bottom:14px}
.swatches i{width:28px;height:8px;border-radius:4px;display:block}
@media (prefers-reduced-motion:reduce){.dice.rolling{animation:none}.chip{transition:none}}
</style>

<div id="app">
  <canvas id="c" aria-label="3D Ludo board"></canvas>

  <div class="hud">
    <div class="top">
      <div class="players" id="players"></div>
      <div class="tools">
        <button class="btn" id="bAuto" aria-pressed="false">Auto chaal</button>
        <button class="btn" id="bZoom" aria-pressed="true">Camera zoom</button>
        <button class="btn" id="bSound" aria-pressed="true">Awaaz</button>
        <button class="btn" id="bVoice" aria-pressed="false" title="Bol kar batao: Hindi / English">Bolna: Off</button>
        <button class="btn" id="bNew">Naya khel</button>
      </div>
    </div>
    <div class="bottom" id="bottom">
      <div class="dice" id="diceBadge" aria-live="polite">-</div>
      <p class="msg" id="msg">Taiyar ho jao</p>
    </div>
  </div>

  <div class="sheet" id="start">
    <div class="card">
      <div class="swatches"><i style="background:#e5484d"></i><i style="background:#30a46c"></i><i style="background:#f5b700"></i><i style="background:#3e63dd"></i></div>
      <h1>3D Ludo</h1>
      <p>50 alag 3D characters hain: Duck, Cat, Penguin, Alien, Robot, Panda, Dragon, Pirate, Wizard aur bahut se. Har khel mein 16 alag characters random chune jate hain, har goti ka apna.</p>
      <ul>
        <li>Dice apne aap ghoomta hai, number random aata hai.</li>
        <li>Goti chalti hai to camera uspar zoom karta hai.</li>
        <li>6 aaye to goti bahar nikalo aur dobara chance lo.</li>
        <li>Dushman ki goti kaato, sabse pehle 4 goti ghar le jao.</li>
      </ul>
      <div class="row">
        <button class="btn primary" id="playHuman">Khud khelo (Laal team)</button>
        <button class="btn ghost" id="playAuto">Sab auto chalega, main dekhunga</button>
      </div>
    </div>
  </div>

  <div class="sheet" id="win" hidden>
    <div class="card">
      <h1 id="winTitle">Jeet gaya!</h1>
      <p id="winText">Chaaron goti ghar pahunch gayi.</p>
      <div class="row"><button class="btn primary" id="again">Dobara khelo</button></div>
    </div>
  </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
(function(){
'use strict';
if(!window.THREE){
  document.getElementById('start').innerHTML='<div class="card"><h1>3D Ludo</h1><p>3D library load nahi hui. Page dobara kholo.</p></div>';
  return;
}
var V3=THREE.Vector3;
var CANCEL={cancel:true};
var T=window.__LUDO_TEST__||null;
function logEv(e){if(T){if(T.log)T.log.push(e);if(T.onEvent)T.onEvent(e);}}
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v));};
function lerpAngle(a,b,t){var d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;}
var ez={lin:function(t){return t;},inOut:function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;},out:function(t){return 1-(1-t)*(1-t);}};

/* ---------- game data ---------- */
var COLORS=[0xe5484d,0x30a46c,0xf5b700,0x3e63dd];
var CSSCOL=['#e5484d','#30a46c','#f5b700','#3e63dd'];
var NAMES=['Laal','Hara','Peela','Neela'];
var START=[0,13,26,39];
var SAFE=new Set([0,13,26,39,8,21,34,47]);
var DIR=[[-1,0],[0,-1],[1,0],[0,1]];

var PATH=[];
function seg(c,r,dc,dr,n){for(var i=0;i<n;i++){PATH.push([c+dc*i,r+dr*i]);}}
seg(1,6,1,0,5);seg(6,5,0,-1,6);seg(7,0,1,0,2);seg(8,1,0,1,5);
seg(9,6,1,0,6);seg(14,7,0,1,2);seg(13,8,-1,0,5);seg(8,9,0,1,6);
seg(7,14,-1,0,2);seg(6,13,0,-1,5);seg(5,8,-1,0,6);seg(0,7,0,-1,2);
var HOME=[
  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  [[7,1],[7,2],[7,3],[7,4],[7,5]],
  [[13,7],[12,7],[11,7],[10,7],[9,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9]]
];
var BASE_CELLS=[
  [[1.5,1.5],[3.5,1.5],[1.5,3.5],[3.5,3.5]],
  [[10.5,1.5],[12.5,1.5],[10.5,3.5],[12.5,3.5]],
  [[10.5,10.5],[12.5,10.5],[10.5,12.5],[12.5,12.5]],
  [[1.5,10.5],[3.5,10.5],[1.5,12.5],[3.5,12.5]]
];

/* ---------- renderer, scene ---------- */
var app=document.getElementById('app');
var canvas=document.getElementById('c');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true});
var COARSE=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,COARSE?1.5:2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x0f1428);
var cam=new THREE.PerspectiveCamera(38,1,.1,300);
var W=1,H=1;
function resize(){
  W=Math.max(1,app.clientWidth);H=Math.max(1,app.clientHeight);
  renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
}
if(window.ResizeObserver){new ResizeObserver(resize).observe(app);}
window.addEventListener('resize',resize);
resize();

canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();setMsg('Graphics ruk gayi. Page dobara kholo.');});
scene.add(new THREE.HemisphereLight(0xe8eeff,0x23294a,.55));
var sun=new THREE.DirectionalLight(0xffffff,.62);
sun.position.set(7,16,9);sun.castShadow=true;sun.shadow.mapSize.set(COARSE?1024:2048,COARSE?1024:2048);
var sc=sun.shadow.camera;sc.left=-11;sc.right=11;sc.top=11;sc.bottom=-11;sc.near=4;sc.far=45;
sun.shadow.bias=-.0006;
scene.add(sun);
var fill=new THREE.DirectionalLight(0xbfd0ff,.22);fill.position.set(-8,8,-6);scene.add(fill);

var ground=new THREE.Mesh(new THREE.CircleGeometry(70,48),new THREE.MeshStandardMaterial({color:0x151b38,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.52;ground.receiveShadow=true;scene.add(ground);

/* ---------- helpers for meshes ---------- */
var matCache=new Map(),geoCache=new Map();
function mat(color,o){
  var key=new THREE.Color(color).getHex()+JSON.stringify(o||{});
  var m=matCache.get(key);
  if(!m){m=new THREE.MeshStandardMaterial(Object.assign({color:color,roughness:.55,metalness:.05},o||{}));matCache.set(key,m);}
  return m;
}
function geo(key,make){var g=geoCache.get(key);if(!g){g=make();geoCache.set(key,g);}return g;}
function lighten(c,t){return new THREE.Color(c).lerp(new THREE.Color(0xffffff),t);}
function shade(c,t){return new THREE.Color(c).multiplyScalar(t);}
function put(m,x,y,z){m.position.set(x,y,z);m.castShadow=true;return m;}
function sph(r,m,x,y,z,sx,sy,sz){
  var w=r>=.14?(COARSE?16:24):(r>=.06?12:8);
  var s=put(new THREE.Mesh(geo('s'+r+','+w,function(){return new THREE.SphereGeometry(r,w,Math.max(6,Math.round(w*.7)));}),m),x,y,z);
  s.scale.set(sx||1,sy||1,sz||1);s.castShadow=r>=.09;return s;
}
function box(w,h,d,m,x,y,z){var b=put(new THREE.Mesh(geo('b'+w+','+h+','+d,function(){return new THREE.BoxGeometry(w,h,d);}),m),x,y,z);b.castShadow=Math.max(w,h,d)>=.18;return b;}
function cyl(rt,rb,h,m,x,y,z,seg){seg=seg||14;var c=put(new THREE.Mesh(geo('c'+rt+','+rb+','+h+','+seg,function(){return new THREE.CylinderGeometry(rt,rb,h,seg);}),m),x,y,z);c.castShadow=Math.max(rt,rb,h/2)>=.09;return c;}
function cone(r,h,m,x,y,z){var c=put(new THREE.Mesh(geo('n'+r+','+h,function(){return new THREE.ConeGeometry(r,h,12);}),m),x,y,z);c.castShadow=r>=.07||h>=.22;return c;}

/* ---------- board ---------- */
function drawBoard(){
  var S=128,N=S*16,cv=document.createElement('canvas');cv.width=cv.height=N;
  var g=cv.getContext('2d');
  var px=function(c){return (c+1)*S;};
  g.fillStyle='#1c2547';g.fillRect(0,0,N,N);
  g.fillStyle='#e9edf8';g.fillRect(S/2,S/2,S*15,S*15);
  function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  var OC=[0,9,9,0],OR=[0,0,9,9];
  for(var p=0;p<4;p++){
    g.fillStyle=CSSCOL[p];rr((OC[p]+.5)*S,(OR[p]+.5)*S,6*S,6*S,18);g.fill();
    g.fillStyle='#f6f8ff';rr((OC[p]+1.5)*S,(OR[p]+1.5)*S,4*S,4*S,14);g.fill();
    for(var i=0;i<4;i++){
      var sc2=BASE_CELLS[p][i];
      g.beginPath();g.arc(px(sc2[0]),px(sc2[1]),.4*S,0,Math.PI*2);
      g.fillStyle=CSSCOL[p]+'33';g.fill();g.lineWidth=5;g.strokeStyle=CSSCOL[p];g.stroke();
    }
  }
  function cell(c,r,fill){
    g.fillStyle=fill;g.fillRect((c+.5)*S,(r+.5)*S,S,S);
    g.lineWidth=3;g.strokeStyle='#bfc6de';g.strokeRect((c+.5)*S,(r+.5)*S,S,S);
  }
  PATH.forEach(function(rc){cell(rc[0],rc[1],'#ffffff');});
  for(var q=0;q<4;q++){
    var s=PATH[START[q]];cell(s[0],s[1],CSSCOL[q]);
    HOME[q].forEach(function(rc){cell(rc[0],rc[1],CSSCOL[q]);});
  }
  [8,21,34,47].forEach(function(i){
    var rc=PATH[i],cx=px(rc[0]),cy=px(rc[1]);
    g.beginPath();
    for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,r=k%2?.15*S:.34*S;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
    g.closePath();g.fillStyle='#8f99bd';g.fill();
  });
  var a0=6.5*S,a1=9.5*S,m=8*S;
  function tri(x1,y1,x2,y2,col){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(m,m);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=3;g.strokeStyle='#ffffff';g.stroke();}
  tri(a0,a0,a0,a1,CSSCOL[0]);tri(a0,a0,a1,a0,CSSCOL[1]);tri(a1,a0,a1,a1,CSSCOL[2]);tri(a0,a1,a1,a1,CSSCOL[3]);
  var tex=new THREE.CanvasTexture(cv);
  tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  return tex;
}
var slab=new THREE.Mesh(new THREE.BoxGeometry(16.5,.5,16.5),mat(0x141b38,{roughness:.6}));
slab.position.y=-.25;slab.receiveShadow=true;slab.castShadow=true;scene.add(slab);
var boardPlane=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshStandardMaterial({map:drawBoard(),roughness:.85,metalness:0}));
boardPlane.rotation.x=-Math.PI/2;boardPlane.position.y=.002;boardPlane.receiveShadow=true;scene.add(boardPlane);

var glows=[[-4.5,-4.5],[4.5,-4.5],[4.5,4.5],[-4.5,4.5]].map(function(xz,i){
  var m=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:COLORS[i],transparent:true,opacity:0,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(xz[0],.014,xz[1]);scene.add(m);return m;
});

/*CHARS_BEGIN*/
/* ---------- 50 characters ---------- */
var INK=0x151a30,WHITE=0xffffff;
function torus(R,r,m,x,y,z,rx,arc,rz){
  var a=arc||Math.PI*2;
  var t=put(new THREE.Mesh(geo('t'+R+','+r+','+a,function(){return new THREE.TorusGeometry(R,r,8,a<6?14:24,a);}),m),x,y,z);
  t.rotation.set(rx===undefined?Math.PI/2:rx,0,rz||0);t.castShadow=false;return t;
}
function add(g){for(var i=1;i<arguments.length;i++)g.add(arguments[i]);return g;}
function rt(m,x,y,z){m.rotation.set(x||0,y||0,z||0);return m;}
function sc3(m,x,y,z){m.scale.set(x,y,z);return m;}
function eyes(g,y,z,sp,r,iris){
  var w=mat(WHITE,{roughness:.2}),p=mat(iris||INK,{roughness:.15}),h=mat(WHITE,{emissive:0xffffff,emissiveIntensity:.7});
  [-1,1].forEach(function(s){add(g,sph(r,w,s*sp,y,z),sph(r*.64,p,s*sp,y,z+r*.55),sph(r*.2,h,s*sp+r*.22,y+r*.24,z+r*1.05));});
}
function beads(g,y,z,sp,r){
  var p=mat(INK,{roughness:.1}),h=mat(WHITE,{emissive:0xffffff,emissiveIntensity:.7});
  [-1,1].forEach(function(s){add(g,sph(r,p,s*sp,y,z),sph(r*.3,h,s*sp+r*.25,y+r*.3,z+r*.8));});
}
function cheeks(g,y,z,sp,r,c){var m=mat(c||0xff8fa3,{roughness:.8});[-1,1].forEach(function(s){add(g,sph(r,m,s*sp,y,z,1,.65,.4));});}
function smile(g,x,y,z,R,dk){add(g,torus(R,.011,dk,x,y,z,0,Math.PI,Math.PI));}
function scarf(g,col,y,R,z){
  var m=mat(col,{roughness:.6});z=z||0;
  add(g,torus(R,.05,m,0,y,z),rt(box(.08,.17,.035,m,.075,y-.1,z+R*.9),0,0,.18),rt(box(.07,.12,.035,m,-.015,y-.08,z+R*.94),0,0,-.1));
}
function whisk(g,y,z,sp,dk){
  [-1,1].forEach(function(s){for(var i=-1;i<=1;i++)add(g,rt(cyl(.005,.005,.15,dk,s*(sp+.07),y+i*.025,z),0,0,Math.PI/2+s*i*.18));});
}
function surfZ(hr,hs,hz,dx,dy){var t=1-Math.pow(dx/(hr*hs[0]),2)-Math.pow(dy/(hr*hs[1]),2);return hz+hs[2]*hr*Math.sqrt(Math.max(t,.02));}

/* generic cute animal: body, belly, arms, legs, head, ears, snout, eyes, tail, team scarf; hooks for extras */
function critter(o,col){
  var g=new THREE.Group();
  var skin=mat(o.skin),lim=mat(o.limb||o.skin),belly=mat(o.belly||o.skin),acc=mat(o.acc||0xff9fb2),dk=mat(o.dark||INK,{roughness:.35});
  var mz=mat(o.muzzle||o.skin),nose=mat(o.nose||INK,{roughness:.25}),bodyM=mat(o.bodyc||o.skin),foot=mat(o.foot||o.limb||o.skin);
  var bs=o.bs||[1,1.05,.92],hr=o.hr||.25,hy=o.hy||.74,hs=o.hs||[1,.94,.96],hz=o.hz===undefined?.03:o.hz;
  var zf=hz+hr*hs[2],sy=hy-.075;
  var c={skin:skin,lim:lim,belly:belly,acc:acc,dk:dk,mz:mz,nose:nose,hr:hr,hy:hy,hz:hz,hs:hs,zf:zf,sy:sy,col:col,
    surf:function(dx,dy){return surfZ(hr,hs,hz,dx,dy);}};
  add(g,sph(.085,foot,-.12,.06,.07,1,.62,1.45),sph(.085,foot,.12,.06,.07,1,.62,1.45));
  add(g,sph(.27,bodyM,0,.32,0,bs[0],bs[1],bs[2]));
  if(o.belly)add(g,sph(.19,belly,0,.3,.15,.95,1.12,.5));
  if(o.arms!==false)add(g,rt(sph(.075,lim,-.29,.34,.03,.8,1.5,.8),0,0,.35),rt(sph(.075,lim,.29,.34,.03,.8,1.5,.8),0,0,-.35),sph(.058,lim,-.35,.2,.05),sph(.058,lim,.35,.2,.05));
  add(g,sph(hr,skin,0,hy,hz,hs[0],hs[1],hs[2]));
  var tc=mat(o.tailc||o.skin),tip=mat(o.tip||o.tailc||o.skin);
  switch(o.tail){
    case 'puff':add(g,sph(.075,tc,0,.24,-.3));break;
    case 'long':add(g,sph(.055,tc,0,.2,-.3),sph(.05,tc,0,.27,-.4),sph(.045,tc,0,.38,-.44),sph(.04,tip,0,.5,-.42));break;
    case 'bushy':add(g,sph(.12,tc,0,.3,-.34,.8,.9,1.5),sph(.075,tip,0,.34,-.47,.9,.9,1.1));break;
    case 'curl':add(g,torus(.05,.016,tc,0,.3,-.29,0,4.6));break;
    case 'tuft':add(g,rt(cyl(.016,.016,.3,tc,0,.28,-.34),-.5),sph(.06,tip,0,.42,-.43,.8,1.4,.8));break;
    case 'dino':add(g,sph(.12,tc,0,.26,-.3),sph(.085,tc,0,.22,-.42),sph(.05,tc,0,.2,-.5));break;
  }
  var ex=o.ex||.15,eR=o.eR||.09,ec=mat(o.earc||o.skin),etp=mat(o.eartip||o.earc||o.skin);
  switch(o.ears){
    case 'round':[-1,1].forEach(function(s){add(g,sph(eR,ec,s*ex,hy+hr*.78,hz-.02,1,1,.55),sph(eR*.62,acc,s*ex,hy+hr*.78,hz+.0,1,1,.4));});break;
    case 'point':[-1,1].forEach(function(s){add(g,rt(cone(eR,eR*2.3,ec,s*ex,hy+hr*.86,hz-.01),0,0,-s*.28),rt(cone(eR*.6,eR*1.7,acc,s*ex,hy+hr*.84,hz+.025),0,0,-s*.28));});break;
    case 'long':[-1,1].forEach(function(s){add(g,rt(sph(.07,ec,s*.09,hy+hr+.13,hz-.03,.55,2.9,.45),0,0,-s*.12),rt(sph(.042,acc,s*.09,hy+hr+.13,hz-.005,.4,2.5,.3),0,0,-s*.12));});break;
    case 'floppy':[-1,1].forEach(function(s){add(g,rt(sph(.085,ec,s*hr*.86,hy-.01,hz-.02,.5,1.7,.75),0,0,-s*.28));});break;
    case 'big':[-1,1].forEach(function(s){add(g,rt(sph(.17,ec,s*.27,hy+.0,hz-.05,.3,1.05,1),0,s*.3,0),rt(sph(.12,acc,s*.275,hy+.0,hz-.03,.25,.9,.85),0,s*.3,0));});break;
  }
  if(o.pre)o.pre(g,c);
  switch(o.snout){
    case 'short':add(g,sph(.115,mz,0,sy,zf-.04,1.2,.82,.85),sph(.036,nose,0,sy+.04,zf+.055,1.3,.9,.9));break;
    case 'long':add(g,sph(.125,mz,0,sy-.01,zf+.01,.88,.72,1.55),sph(.042,nose,0,sy+.03,zf+.17,1.2,.9,.9));break;
    case 'pig':add(g,rt(cyl(.105,.105,.11,mz,0,sy,zf+.03),Math.PI/2),sph(.02,dk,-.04,sy,zf+.092,1,1.4,.5),sph(.02,dk,.04,sy,zf+.092,1,1.4,.5));break;
    case 'beak':add(g,rt(cone(.07,.16,mat(o.beak||0xffa31a),0,hy-.04,zf+.06),Math.PI/2));break;
    case 'wide':add(g,sph(.17,mz,0,sy-.01,zf-.02,1.35,.8,1.05),sph(.026,dk,-.07,sy+.075,zf+.12),sph(.026,dk,.07,sy+.075,zf+.12));break;
    case 'trunk':add(g,sph(.088,mz,0,hy-.07,zf+.0),sph(.08,mz,0,hy-.135,zf+.05),sph(.072,mz,0,hy-.2,zf+.085),sph(.066,mz,0,hy-.265,zf+.105),sph(.06,mz,0,hy-.33,zf+.1),sph(.056,mat(0x8d99b0),0,hy-.385,zf+.085));break;
  }
  if(!o.noEyes){
    var er=o.er||.052,esp=o.esp||.095,ey=hy+(o.ey===undefined?.035:o.ey);
    if(o.beady)beads(g,ey,c.surf(esp,ey-hy)-er*.4,esp,er*.85);else eyes(g,ey,c.surf(esp,ey-hy)-er*.38,esp,er,o.iris);
  }
  if(o.cheek)cheeks(g,hy-.045,c.surf(.15,-.045)-.02,.15,.04,o.cheek);
  if(o.mouth)smile(g,0,sy-.05,zf+.015,.045,dk);
  scarf(g,col,hy-.2,o.scR||.185,hz-.03);
  if(o.x)o.x(g,c);
  return g;
}

/* ---------- characters 1-4: Duck, Cat, Penguin, Alien ---------- */
function makeDuck(col){
  var g=new THREE.Group(),y=mat(0xffd23f),yl=mat(0xffea8a),or=mat(0xff9a1f),or2=mat(0xf08a10),dk=mat(INK);
  add(g,box(.15,.035,.22,or,-.1,.018,.1),box(.15,.035,.22,or,.1,.018,.1));
  add(g,sph(.3,y,0,.3,-.02,.95,.9,1.2),sph(.2,yl,0,.27,.17,.95,1,.55));
  add(g,rt(cone(.1,.24,y,0,.45,-.36),-1.0));
  add(g,rt(sph(.15,mat(0xf5b81c),-.29,.33,-.02,.4,.95,1.05),0,0,.28),rt(sph(.15,mat(0xf5b81c),.29,.33,-.02,.4,.95,1.05),0,0,-.28));
  add(g,sph(.215,y,0,.75,.1));
  add(g,rt(cone(.035,.11,y,0,.98,.06),-.4),rt(cone(.03,.09,y,-.04,.97,.05),-.4,0,.5));
  add(g,sph(.1,or,0,.7,.3,1.3,.42,1.45),sph(.09,or2,0,.66,.29,1.2,.35,1.3),sph(.012,dk,-.03,.715,.4),sph(.012,dk,.03,.715,.4));
  eyes(g,.8,.275,.09,.05);cheeks(g,.7,.27,.15,.04);
  scarf(g,col,.58,.17,.08);
  return g;
}
function makeCat(col){
  return critter({skin:0xf2a65a,belly:0xfff1e0,acc:0xff9fb2,snout:'short',nose:0xff7f9a,ears:'point',tail:'long',mouth:1,cheek:0xff8fa3,
    x:function(g,c){
      var s=mat(0xc2681f);
      add(g,box(.026,.09,.02,s,0,c.hy+.2,c.hz+.17),rt(box(.02,.07,.02,s,-.06,c.hy+.19,c.hz+.16),0,0,.3),rt(box(.02,.07,.02,s,.06,c.hy+.19,c.hz+.16),0,0,-.3));
      add(g,rt(box(.1,.03,.02,s,-.27,.42,.08),0,0,.35),rt(box(.1,.03,.02,s,.27,.42,.08),0,0,-.35));
      whisk(g,c.sy,c.zf-.0,.07,c.dk);
    }},col);
}
function makePenguin(col){
  var g=new THREE.Group(),body=mat(0x2a3552),white=mat(0xffffff),or=mat(0xff9a1f),or2=mat(0xf08a10);
  add(g,box(.16,.04,.22,or,-.12,.02,.1),box(.16,.04,.22,or,.12,.02,.1));
  add(g,sph(.31,body,0,.4,0,1,1.22,.95),sph(.25,white,0,.37,.17,1,1.2,.5));
  add(g,sph(.22,body,0,.86,0),sph(.14,white,0,.82,.12,1.1,.9,.8));
  add(g,rt(sph(.1,body,-.34,.42,0,.4,1.4,.8),0,0,.32),rt(sph(.1,body,.34,.42,0,.4,1.4,.8),0,0,-.32));
  add(g,sph(.06,or,0,.8,.24,1.3,.45,1.5),sph(.05,or2,0,.77,.235,1.2,.35,1.3));
  eyes(g,.9,.19,.085,.048);cheeks(g,.8,.2,.15,.035);
  add(g,rt(cone(.07,.14,body,0,.3,-.3),-1.2));
  scarf(g,col,.68,.19,.0);
  return g;
}
function makeAlien(col){
  var g=new THREE.Group(),body=mat(col,{roughness:.5}),sk=mat(0x7ad36b),sk2=mat(0x98e68a),blk=mat(0x0c1020,{roughness:.15}),wh=mat(WHITE),ball=mat(0xfff3a0,{emissive:0xffd54a,emissiveIntensity:.9});
  add(g,sph(.08,sk,-.1,.05,.05,1,.6,1.4),sph(.08,sk,.1,.05,.05,1,.6,1.4));
  add(g,sph(.2,body,0,.27,0,1,1.2,.95),rt(sph(.06,sk,-.24,.31,.02,.8,1.5,.8),0,0,.5),rt(sph(.06,sk,.24,.31,.02,.8,1.5,.8),0,0,-.5));
  add(g,rt(box(.12,.03,.03,mat(0xffffff),0,.3,.18),0,0,0));
  add(g,sph(.3,sk,0,.7,0,1.1,1,1),sph(.22,sk2,0,.77,.08,1,.8,.7));
  [-1,1].forEach(function(s){
    add(g,rt(sph(.1,blk,s*.14,.72,.22,1,1.45,.5),0,0,-s*.42),sph(.025,wh,s*.12,.78,.28),sph(.012,wh,s*.17,.68,.285));
    add(g,rt(cyl(.014,.014,.26,blk,s*.12,1.03,0,8),0,0,s*.3),sph(.055,ball,s*.19,1.16,0));
  });
  add(g,sph(.014,blk,-.03,.6,.29),sph(.014,blk,.03,.6,.29));
  smile(g,0,.58,.285,.04,blk);
  scarf(g,col,.5,.17,.0);
  return g;
}

/* ---------- characters 5-30 ---------- */
function makeRobot(col){
  var g=new THREE.Group(),met=mat(0xcfd8ea,{metalness:.4,roughness:.3}),dark=mat(0x2a3150),glow=mat(0x8cf6ff,{emissive:0x2fc8dc,emissiveIntensity:1}),red=mat(0xff5a5f,{emissive:0xff2a30,emissiveIntensity:.9}),tm=mat(col,{emissive:col,emissiveIntensity:.35});
  add(g,cyl(.09,.09,.06,dark,-.12,.05,.02,12),cyl(.09,.09,.06,dark,.12,.05,.02,12),box(.2,.1,.14,dark,-.12,.14,.02),box(.2,.1,.14,dark,.12,.14,.02));
  add(g,box(.5,.38,.34,met,0,.4,0),box(.2,.12,.02,dark,0,.42,.175),sph(.035,tm,-.06,.42,.19),sph(.035,glow,.0,.42,.19),sph(.035,red,.06,.42,.19));
  add(g,box(.1,.07,.2,dark,0,.62,0));
  [-1,1].forEach(function(s){add(g,cyl(.045,.045,.3,dark,s*.33,.38,0,10),sph(.07,met,s*.33,.52,0),box(.12,.1,.1,met,s*.33,.2,.04),box(.04,.07,.07,dark,s*.33,.15,.1));});
  add(g,box(.44,.34,.36,met,0,.84,0),box(.34,.16,.02,dark,0,.86,.185),box(.5,.05,.4,dark,0,.67,0));
  [-1,1].forEach(function(s){add(g,sph(.06,glow,s*.09,.87,.2,1,1,.5),sph(.02,mat(WHITE),s*.09+.015,.89,.225),cyl(.04,.04,.06,dark,s*.23,.84,0,10));});
  add(g,rt(box(.14,.025,.02,glow,0,.78,.19),0,0,0));
  add(g,cyl(.016,.016,.16,dark,0,1.08,0,8),sph(.05,red,0,1.18,0));
  scarf(g,col,.66,.2,.0);
  return g;
}
function makeDog(col){
  return critter({skin:0xd29a5e,belly:0xfff0d8,snout:'long',muzzle:0xf3d9b4,nose:INK,ears:'floppy',earc:0x8a5530,tail:'long',tailc:0xd29a5e,tip:0xd29a5e,mouth:0,cheek:0xff9aa8,
    x:function(g,c){
      add(g,sph(.1,mat(0x8a5530),.1,c.hy+.06,c.surf(.1,.06)-.04,1,1.1,.4),sph(.03,mat(0xff7f9a),0,c.sy-.075,c.zf+.1,1,.4,1.3));
    }},col);
}
function makeRabbit(col){
  return critter({skin:0xf3f0f6,belly:0xffffff,snout:'short',muzzle:0xffffff,nose:0xff8fa3,ears:'long',tail:'puff',tailc:0xffffff,acc:0xffb3c6,mouth:1,cheek:0xffb3c6,
    x:function(g,c){var w=mat(WHITE);add(g,box(.026,.04,.015,w,-.014,c.sy-.075,c.zf+.045),box(.026,.04,.015,w,.014,c.sy-.075,c.zf+.045));}},col);
}
function makeBear(col){
  return critter({skin:0x9a6a43,belly:0xd9b38c,snout:'short',muzzle:0xdcb98f,nose:INK,ears:'round',eR:.085,ex:.17,tail:'puff',acc:0xd9a27a,mouth:1,cheek:0xe48a7a},col);
}
function makePanda(col){
  var blk=0x24272f;
  return critter({skin:0xffffff,limb:blk,belly:0xffffff,snout:'short',muzzle:0xffffff,nose:blk,ears:'round',earc:blk,acc:0x555a66,eR:.085,ex:.18,tail:'puff',tailc:0xffffff,beady:1,mouth:1,cheek:0xffb3c6,
    pre:function(g,c){var b=mat(blk,{roughness:.5});[-1,1].forEach(function(s){add(g,rt(sph(.062,b,s*.095,c.hy+.03,c.surf(.095,.03)-.012,1,1.35,.45),0,0,-s*.5));});}},col);
}
function makeFrog(col){
  return critter({skin:0x5fc46b,belly:0xdff5b0,hs:[1.18,.78,.98],hy:.7,hr:.26,snout:'none',tail:'none',noEyes:1,cheek:0xff9aa8,
    x:function(g,c){
      var sk=mat(0x5fc46b),w=mat(WHITE,{roughness:.2}),p=mat(INK,{roughness:.15});
      [-1,1].forEach(function(s){add(g,sph(.075,sk,s*.14,c.hy+.17,c.hz+.04),sph(.058,w,s*.14,c.hy+.2,c.hz+.09),sph(.036,p,s*.14,c.hy+.2,c.hz+.135),sph(.012,w,s*.15,c.hy+.215,c.hz+.165));});
      add(g,torus(.11,.012,c.dk,0,c.hy-.06,c.hz+.2,0,Math.PI,Math.PI));
      add(g,sph(.012,c.dk,-.025,c.hy+.02,c.hz+.245),sph(.012,c.dk,.025,c.hy+.02,c.hz+.245));
      var sp=mat(0x3f9f50);add(g,sph(.04,sp,-.1,.5,-.15,1,.5,1),sph(.035,sp,.12,.45,-.12,1,.5,1),sph(.03,sp,.02,.55,-.2,1,.5,1));
    }},col);
}
function makeOwl(col){
  return critter({skin:0x8a6a4a,limb:0x6f5238,belly:0xe8d2a8,foot:0xff9a1f,snout:'beak',beak:0xffa31a,ears:'point',eR:.07,ex:.14,earc:0x6f5238,acc:0x8a6a4a,er:.07,esp:.1,iris:0xe59a00,tail:'none',hs:[1.08,.92,.95],
    pre:function(g,c){var d=mat(0xf0e0bd);[-1,1].forEach(function(s){add(g,sph(.12,d,s*.1,c.hy+.03,c.surf(.1,.03)-.02,1,1,.4));});},
    x:function(g,c){var f=mat(0xc9a878);for(var i=0;i<3;i++)for(var j=-1;j<=1;j++)add(g,sph(.025,f,j*.08,.4-i*.09,.255-i*.01,1,.7,.5));}},col);
}
function makeElephant(col){
  return critter({skin:0xa0abc0,belly:0xc7cfdd,snout:'trunk',muzzle:0xa0abc0,ears:'big',earc:0x8d99b0,acc:0xe6a1b0,tail:'tuft',tailc:0xa0abc0,tip:0x7a869c,hs:[1.04,.95,.95],hr:.26,
    x:function(g,c){
      var iv=mat(0xfff1d6);
      [-1,1].forEach(function(s){add(g,rt(cone(.028,.14,iv,s*.09,c.hy-.15,c.zf-.01),1.9,0,0),rt(box(.05,.03,.02,iv,s*.1,.07,.18),0,0,0));});
    }},col);
}
function makeLion(col){
  var mane=mat(0x9a5a1e);
  return critter({skin:0xe5a63e,belly:0xf6dca0,snout:'short',muzzle:0xf6dca0,nose:0x7a3b1b,ears:'round',eR:.07,ex:.17,earc:0xe5a63e,tail:'tuft',tailc:0xe5a63e,tip:0x9a5a1e,mouth:1,
    pre:function(g,c){
      add(g,sph(.34,mane,0,c.hy-.01,c.hz-.1,1,1,.75));
      for(var i=0;i<9;i++){var a=i/9*Math.PI*2;add(g,sph(.085,mane,Math.sin(a)*.3,c.hy-.01+Math.cos(a)*.3,c.hz-.04,1,1,.9));}
    }},col);
}
function makeMonkey(col){
  return critter({skin:0x9b6a45,belly:0xe8c9a0,snout:'short',muzzle:0xf0cfa6,nose:0x4a2f1e,ears:'round',eR:.105,ex:.25,acc:0xf0b899,tail:'long',tailc:0x9b6a45,tip:0x9b6a45,mouth:1,hr:.24,
    pre:function(g,c){add(g,sph(.17,mat(0xf0cfa6),0,c.hy-.02,c.surf(0,-.02)-.05,1.15,1.05,.45));},
    x:function(g,c){add(g,torus(.09,.025,mat(0xffd23f,{roughness:.5}),.37,.3,.13,0,2.6,1.9),sph(.018,mat(0x5a4a22),.43,.23,.13));}},col);
}
function makeFox(col){
  return critter({skin:0xea7a2e,belly:0xffffff,muzzle:0xffffff,snout:'long',nose:INK,ears:'point',earc:0xea7a2e,acc:0x2b2220,tail:'bushy',tailc:0xea7a2e,tip:0xffffff,mouth:0,limb:0x3a2a22,foot:0x3a2a22,
    x:function(g,c){var w=mat(WHITE);[-1,1].forEach(function(s){add(g,sph(.085,w,s*.15,c.hy-.07,c.hz+.1,1,.8,.6));add(g,sph(.03,mat(0x2b2220),s*.17,c.hy+.23,c.hz-.01,1,1.2,1));});}},col);
}
function makePig(col){
  return critter({skin:0xf5a9ba,belly:0xf9c4cf,snout:'pig',muzzle:0xf08ca3,ears:'point',eR:.08,ex:.16,earc:0xf08ca3,acc:0xe879a0,tail:'curl',tailc:0xf08ca3,cheek:0xff7fa0,hs:[1.06,.92,.96]},col);
}
function makeCow(col){
  var blk=mat(0x25262e),pink=0xf4a6b0;
  return critter({skin:0xffffff,belly:0xffffff,snout:'short',muzzle:pink,nose:0xe0707f,ears:'floppy',earc:0x25262e,eR:.08,tail:'tuft',tailc:0xffffff,tip:0x25262e,mouth:1,limb:0xffffff,foot:0x25262e,
    pre:function(g,c){var h=mat(0xfff0c9);[-1,1].forEach(function(s){add(g,rt(cone(.03,.12,h,s*.12,c.hy+.22,c.hz-.02),0,0,-s*.5));});},
    x:function(g,c){
      add(g,sph(.13,mat(pink),0,c.sy-.01,c.zf-.02,1.3,.78,.8),sph(.022,mat(0xe0707f),-.045,c.sy,c.zf+.075),sph(.022,mat(0xe0707f),.045,c.sy,c.zf+.075));
      add(g,sph(.1,blk,.11,c.hy+.1,c.surf(.11,.1)-.03,1,1.1,.4),sph(.11,blk,.2,.4,.1,.6,1,1),sph(.1,blk,-.12,.28,.18,1,.9,.5),sph(.08,blk,-.02,.5,-.2,1,1,.5));
    }},col);
}
function makeChicken(col){
  var red=mat(0xe5383b);
  return critter({skin:0xfdfdfd,belly:0xffffff,snout:'beak',beak:0xffb21f,ears:'none',tail:'none',foot:0xffb21f,limb:0xf0eee8,
    x:function(g,c){
      add(g,sph(.05,red,0,c.hy+c.hr*.95,c.hz+.02),sph(.055,red,0,c.hy+c.hr*.95+.03,c.hz-.04),sph(.05,red,0,c.hy+c.hr*.9,c.hz-.1),sph(.034,red,0,c.hy-.14,c.zf+.01,.8,1.6,.6));
      var f=mat(0xf0eee8);
      add(g,rt(cone(.08,.3,f,0,.5,-.3),-.55),rt(cone(.07,.26,f,-.08,.46,-.3),-.55,0,.4),rt(cone(.07,.26,f,.08,.46,-.3),-.55,0,-.4));
    }},col);
}
function makeMouse(col){
  return critter({skin:0xbfc0d0,belly:0xefeff6,snout:'short',muzzle:0xe3e3ee,nose:0xff8fa3,ears:'round',eR:.12,ex:.19,acc:0xffb3c6,tail:'long',tailc:0xffb3c6,tip:0xffb3c6,hs:[.95,.98,.98],hr:.24,mouth:1,cheek:0xff9aa8,
    x:function(g,c){whisk(g,c.sy+.01,c.zf+.0,.07,c.dk);}},col);
}
function makeHedgehog(col){
  var sp=mat(0x6b4a33),sp2=mat(0x8a6446);
  return critter({skin:0xe6c9a0,belly:0xf2dfc0,snout:'long',muzzle:0xe6c9a0,nose:INK,ears:'round',eR:.06,ex:.15,earc:0xe6c9a0,tail:'none',hs:[.98,.92,1.02],mouth:0,cheek:0xff9aa8,limb:0xe6c9a0,
    x:function(g,c){
      add(g,sph(.3,sp,0,.36,-.12,.95,.95,.85));
      for(var rr=0;rr<3;rr++)for(var k=0;k<7;k++){
        var aa=(k/6-.5)*2.6;
        add(g,rt(cone(.05,.16,rr%2?sp2:sp,Math.sin(aa)*(.3+rr*.0),.38+Math.cos(aa)*.27-rr*.1,-.16-rr*.07),-.6-rr*.15,0,-aa));
      }
    }},col);
}
function makeKoala(col){
  return critter({skin:0xa9b2bf,belly:0xe9edf2,snout:'short',muzzle:0xa9b2bf,nose:INK,ears:'round',eR:.13,ex:.2,earc:0xa9b2bf,acc:0xeef1f5,tail:'none',hr:.26,mouth:0,
    x:function(g,c){add(g,sph(.06,mat(INK,{roughness:.25}),0,c.sy+.045,c.zf+.04,1.2,1.5,.9));}},col);
}
function makeGiraffe(col){
  var gold=0xf2c14e,br=mat(0xb5782a);
  return critter({skin:gold,belly:0xfff0c7,snout:'short',muzzle:0xfff0c7,nose:0x7a4a1e,ears:'point',eR:.06,ex:.14,earc:gold,acc:0xb5782a,tail:'tuft',tailc:gold,tip:0x7a4a1e,hy:1.12,hr:.19,hs:[.92,1,1.05],er:.045,esp:.075,scR:.12,bs:[.95,1,.92],mouth:0,
    x:function(g,c){
      add(g,cyl(.085,.11,.46,mat(gold),0,.78,0,14));
      [-1,1].forEach(function(s){add(g,cyl(.012,.012,.12,mat(0xc99a3c),s*.06,c.hy+.2,c.hz-.02,6),sph(.03,br,s*.06,c.hy+.27,c.hz-.02));});
      add(g,sph(.04,br,.1,.4,.15,1,1,.4),sph(.045,br,-.12,.28,.17,1,1,.4),sph(.04,br,.12,.22,-.12,1,1,.4),sph(.04,br,-.1,.46,-.18,1,1,.4),sph(.034,br,0,.9,.085,1,1,.5),sph(.03,br,.04,.7,.095,1,1,.5),sph(.03,br,-.04,.6,.1,1,1,.5),sph(.03,br,.05,.82,-.08,1,1,.5));
      add(g,sph(.018,mat(INK),-.025,c.sy+.01,c.zf+.12),sph(.018,mat(INK),.025,c.sy+.01,c.zf+.12));
    }},col);
}
function makeZebra(col){
  var blk=mat(0x23242c);
  return critter({skin:0xfafafa,belly:0xffffff,snout:'long',muzzle:0xe9e9ef,nose:0x23242c,ears:'point',eR:.07,ex:.13,earc:0xfafafa,acc:0x23242c,tail:'tuft',tailc:0x23242c,tip:0x23242c,foot:0x23242c,mouth:0,hr:.24,
    pre:function(g,c){for(var i=0;i<6;i++)add(g,sph(.04,blk,0,c.hy+.22-i*.075,c.hz-.17-.0,1.3,1.2,1.6));},
    x:function(g,c){
      for(var i=0;i<4;i++){var dy=-.15+i*.1,rx=.27*Math.sqrt(1-Math.pow(dy/.28,2));add(g,sc3(torus(rx*1.0,.028,blk,0,.32+dy,0),1,.92,1));}
      [-1,1].forEach(function(s){for(var j=0;j<2;j++)add(g,rt(box(.012,.06,.02,blk,s*(.1+j*.06),c.hy+.12-j*.05,c.surf(s*(.1+j*.06),.12-j*.05)-.01),0,0,s*.5));});
    }},col);
}
function makeHippo(col){
  return critter({skin:0x9a8fc0,belly:0xc9c0e4,snout:'wide',muzzle:0xb3a8d6,ears:'round',eR:.06,ex:.17,earc:0x9a8fc0,acc:0xe6a1c8,tail:'puff',hs:[1.1,.9,1.0],hr:.26,mouth:0,
    x:function(g,c){var w=mat(WHITE);add(g,box(.03,.03,.015,w,-.06,c.sy-.1,c.zf+.12),box(.03,.03,.015,w,.06,c.sy-.1,c.zf+.12));}},col);
}
function makeTiger(col){
  var blk=mat(0x1f1d22);
  return critter({skin:0xf08c2a,belly:0xfff1e0,muzzle:0xfff1e0,snout:'short',nose:0xff7f9a,ears:'round',eR:.08,ex:.17,earc:0xf08c2a,tail:'long',tailc:0xf08c2a,tip:0x1f1d22,mouth:1,
    x:function(g,c){
      add(g,box(.02,.08,.02,blk,0,c.hy+.2,c.hz+.17),rt(box(.02,.07,.02,blk,-.07,c.hy+.19,c.hz+.16),0,0,.35),rt(box(.02,.07,.02,blk,.07,c.hy+.19,c.hz+.16),0,0,-.35));
      [-1,1].forEach(function(s){add(g,rt(box(.07,.016,.02,blk,s*.2,c.hy-.02,c.hz+.12),0,s*.7,0),rt(box(.07,.016,.02,blk,s*.2,c.hy-.07,c.hz+.12),0,s*.7,0));});
      for(var i=0;i<4;i++){var dy=-.15+i*.1,rx=.27*Math.sqrt(1-Math.pow(dy/.28,2));add(g,sc3(torus(rx,.024,blk,0,.32+dy,0),1,.92,1));}
      whisk(g,c.sy,c.zf,.07,c.dk);
    }},col);
}
function makeWolf(col){
  return critter({skin:0x7e8aa0,belly:0xdfe5ee,muzzle:0xb9c3d3,snout:'long',nose:INK,ears:'point',eR:.085,earc:0x7e8aa0,acc:0x4a5368,tail:'bushy',tailc:0x7e8aa0,tip:0xdfe5ee,mouth:0,hs:[1.02,.94,.96],
    x:function(g,c){var f=mat(0xdfe5ee);[-1,1].forEach(function(s){add(g,rt(cone(.05,.12,f,s*.19,c.hy-.09,c.hz+.0),0,0,s*1.7));});add(g,rt(cone(.035,.1,f,0,.64,.13),Math.PI,0,0));}},col);
}
function makeSheep(col){
  var wool=mat(0xf6f3ea,{roughness:.95});
  return critter({skin:0x3b3a44,bodyc:0xf6f3ea,belly:0xf6f3ea,limb:0x3b3a44,snout:'short',muzzle:0x4a4954,nose:INK,ears:'floppy',eR:.075,earc:0x3b3a44,tail:'puff',tailc:0xf6f3ea,hr:.22,hs:[.95,1,.96],mouth:0,iris:0x6b4b2a,
    x:function(g,c){
      for(var i=0;i<6;i++){var a=i/6*Math.PI*2;add(g,sph(.1,wool,Math.sin(a)*.2,.32+Math.cos(a)*.22,.0,1,1,1));}
      add(g,sph(.13,wool,-.1,.34,.1),sph(.13,wool,.1,.34,.1),sph(.11,wool,0,c.hy+c.hr*.85,c.hz-.02),sph(.07,wool,-.1,c.hy+c.hr*.78,c.hz+.0),sph(.07,wool,.1,c.hy+c.hr*.78,c.hz+.0));
    }},col);
}
function makeHorse(col){
  var mane=mat(0x3b2416);
  return critter({skin:0xb2764a,belly:0xb2764a,muzzle:0xc99264,snout:'long',nose:INK,ears:'point',eR:.07,ex:.11,earc:0xb2764a,acc:0x6b4026,tail:'bushy',tailc:0x3b2416,tip:0x3b2416,foot:0xefe6d4,hr:.24,hs:[.92,1,.98],mouth:0,
    pre:function(g,c){for(var i=0;i<5;i++)add(g,sph(.06,mane,0,c.hy+.2-i*.08,c.hz-.17-i*.0,.9,1.1,1.1));add(g,sph(.06,mane,0,c.hy+.22,c.hz+.1,1,1.2,1));},
    x:function(g,c){add(g,box(.034,.15,.014,mat(WHITE),0,c.hy+.04,c.surf(0,.04)-.0));}},col);
}
function makeParrot(col){
  var red=mat(0xe5383b),blue=mat(0x2a6fdb),yel=mat(0xffc93a),g2=mat(0x2fb36a);
  return critter({skin:0xe5383b,belly:0xff8a5b,limb:0x2a6fdb,foot:0x555a66,snout:'none',ears:'none',tail:'none',hs:[.98,.95,.96],noEyes:1,
    x:function(g,c){
      var w=mat(WHITE,{roughness:.2}),p=mat(INK,{roughness:.15}),bk=mat(0xf4f0e6);
      [-1,1].forEach(function(s){add(g,sph(.06,mat(0xf4f0e6),s*.1,c.hy+.04,c.surf(.1,.04)-.02,1,1,.5),sph(.036,p,s*.1,c.hy+.04,c.surf(.1,.04)+.015),sph(.012,w,s*.11,c.hy+.055,c.surf(.1,.04)+.04));});
      add(g,sph(.1,bk,0,c.hy-.06,c.zf-.0,1.1,.9,1.3),rt(cone(.07,.15,mat(0x3a3a44),0,c.hy-.1,c.zf+.1),1.9,0,0));
      add(g,rt(cone(.04,.16,yel,0,c.hy+.27,c.hz-.02),-.3),rt(cone(.035,.14,red,-.06,c.hy+.26,c.hz-.04),-.3,0,.5),rt(cone(.035,.14,red,.06,c.hy+.26,c.hz-.04),-.3,0,-.5));
      add(g,rt(cone(.06,.38,blue,0,.3,-.36),-1.3),rt(cone(.05,.34,yel,-.07,.28,-.34),-1.3,0,.25),rt(cone(.05,.34,g2,.07,.28,-.34),-1.3,0,-.25));
      add(g,rt(box(.02,.12,.12,yel,-.33,.3,.0),0,0,.3),rt(box(.02,.12,.12,yel,.33,.3,.0),0,0,-.3));
    }},col);
}
function makeBat(col){
  var wing=mat(0x3d3258,{side:THREE.DoubleSide}),rib=mat(0x2b2240),w=mat(WHITE);
  return critter({skin:0x5a4a7a,belly:0x8b7bb0,limb:0x5a4a7a,snout:'short',muzzle:0x6b5a8c,nose:0xff8fa3,ears:'point',eR:.11,ex:.13,earc:0x5a4a7a,acc:0xff9fb2,tail:'none',mouth:0,iris:0xff4f6f,
    x:function(g,c){
      [-1,1].forEach(function(s){
        add(g,rt(sph(.25,wing,s*.34,.55,-.2,1,1.05,.07),0,s*.5,s*.45),rt(cyl(.013,.013,.46,rib,s*.33,.56,-.19,6),0,s*.5,s*1.1),rt(cyl(.011,.011,.34,rib,s*.4,.64,-.2,6),0,s*.5,s*.5));
        add(g,rt(cone(.014,.05,w,s*.035,c.sy-.075,c.zf+.025),Math.PI,0,0));
      });
    }},col);
}

/* ---------- characters 31-50 ---------- */
function makeTurtle(col){
  var g=new THREE.Group(),sk=mat(0x8fd16a),sk2=mat(0xb5e68c),sh=mat(0x3f9f50),sh2=mat(0x2a7a3a),rim=mat(0xd9c27a);
  add(g,sph(.09,sk,-.2,.07,.14,1,.7,1.3),sph(.09,sk,.2,.07,.14,1,.7,1.3),sph(.09,sk,-.2,.07,-.16,1,.7,1.3),sph(.09,sk,.2,.07,-.16,1,.7,1.3));
  add(g,sph(.3,sk2,0,.2,-.02,1,.55,1.05),sph(.34,sh,0,.36,-.04,1,.7,1.05),sc3(torus(.32,.03,rim,0,.26,-.04),1,1.05,1));
  add(g,sph(.11,sh2,0,.6,-.04,1,.45,1));
  for(var i=0;i<6;i++){var a=i/6*Math.PI*2;add(g,sph(.09,sh2,Math.sin(a)*.22,.5,-.04+Math.cos(a)*.22,1,.45,1));}
  add(g,sph(.12,sk,0,.38,.24,1,1.2,1),sph(.2,sk,0,.56,.3));
  eyes(g,.61,.455,.085,.048);cheeks(g,.52,.46,.13,.03);smile(g,0,.5,.49,.045,mat(INK));
  add(g,rt(cone(.05,.12,sk,0,.2,-.4),-1.4));
  scarf(g,col,.42,.14,.24);
  return g;
}
function makeOctopus(col){
  var g=new THREE.Group(),sk=mat(0xb06ad8),sk2=mat(0xd49af0),dk=mat(INK);
  for(var i=0;i<8;i++){
    var a=i/8*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
    add(g,sph(.085,sk,s*.19,.3,c*.19),sph(.07,sk,s*.29,.16,c*.29),sph(.055,sk2,s*.35,.07,c*.35));
  }
  add(g,sph(.3,sk,0,.68,0,1,1.1,1),sph(.04,sk2,-.14,.92,.1),sph(.032,sk2,.1,.95,.06),sph(.03,sk2,.2,.84,.1),sph(.036,sk2,-.05,.97,-.04));
  eyes(g,.66,.255,.11,.075);cheeks(g,.55,.27,.2,.045);smile(g,0,.52,.285,.06,dk);
  scarf(g,col,.44,.26,.0);
  return g;
}
function makeFish(col){
  var g=new THREE.Group(),or=mat(0xff8a3d),or2=mat(0xff6a2b),bel=mat(0xffd9a8),wh=mat(WHITE),pk=mat(0xff7f9a),dk=mat(INK),eyeW=mat(WHITE,{roughness:.2}),eyeP=mat(INK,{roughness:.15});
  add(g,sph(.3,or,0,.4,0,.8,1,1.2),sph(.22,bel,0,.31,.05,.75,.7,1.1));
  add(g,sc3(torus(.283,.03,wh,0,.4,-.12,0),.8,1,1),sc3(torus(.21,.03,wh,0,.4,-.26,0),.8,1,1));
  add(g,sph(.22,or2,0,.4,-.42,.1,1.2,.9),sph(.12,or2,0,.6,-.52,.1,1,1),sph(.12,or2,0,.22,-.52,.1,1,1),sph(.14,or2,0,.7,-.04,.1,1,1.3));
  add(g,rt(sph(.1,or2,-.25,.32,.02,.1,.7,1.1),0,0,.6),rt(sph(.1,or2,.25,.32,.02,.1,.7,1.1),0,0,-.6));
  [-1,1].forEach(function(s){add(g,sph(.08,eyeW,s*.2,.5,.2),sph(.05,eyeP,s*.255,.5,.215),sph(.016,wh,s*.265,.52,.235),sph(.04,pk,s*.22,.36,.2,.6,.8,.8));});
  add(g,sph(.06,pk,0,.37,.37,1.3,.9,1),sph(.012,dk,0,.37,.42));
  add(g,sc3(torus(.3,.038,mat(col,{roughness:.6}),0,.4,.06,0),.8,1,1));
  var w=new THREE.Group();w.add(g);w.rotation.y=-1.05;/* show the fish in profile, not head-on */
  return w;
}
function makeDino(col){
  var or=mat(0xff9a3d);
  return critter({skin:0x6cc070,belly:0xe6f2b5,snout:'long',muzzle:0x6cc070,nose:0x3f8f4a,ears:'none',tail:'dino',tailc:0x6cc070,hr:.26,hs:[.95,.9,1.08],mouth:0,iris:0x2a7a3a,
    x:function(g,c){
      add(g,rt(cone(.05,.12,or,0,c.hy+.25,c.hz-.05),-.5),rt(cone(.055,.13,or,0,.6,-.13),-.7),rt(cone(.055,.13,or,0,.52,-.22),-.9),rt(cone(.05,.12,or,0,.42,-.3),-1.1));
      add(g,sph(.012,c.dk,-.035,c.sy+.05,c.zf+.17),sph(.012,c.dk,.035,c.sy+.05,c.zf+.17));
      var w=mat(WHITE);for(var i=0;i<3;i++)add(g,rt(cone(.014,.04,w,-.05+i*.05,c.sy-.06,c.zf+.07+i*.0),Math.PI,0,0));
    }},col);
}
function makeDragon(col){
  var wing=mat(0xa47ae8,{side:THREE.DoubleSide}),rib=mat(0x5b3aa0),cream=mat(0xfff0c9),or=mat(0xff6a3d);
  return critter({skin:0x8a5bd6,belly:0xe8d6ff,snout:'short',muzzle:0xa47ae8,nose:0x5b3aa0,ears:'none',tail:'long',tailc:0x8a5bd6,tip:0xff6a3d,mouth:1,cheek:0xff9fb8,iris:0xffb02e,
    pre:function(g,c){[-1,1].forEach(function(s){add(g,rt(cone(.04,.2,cream,s*.12,c.hy+.2,c.hz-.02),-.2,0,-s*.4));});},
    x:function(g,c){
      [-1,1].forEach(function(s){
        add(g,rt(sph(.25,wing,s*.34,.55,-.2,1,1.05,.07),0,s*.5,s*.45),rt(cyl(.013,.013,.46,rib,s*.33,.56,-.19,6),0,s*.5,s*1.1),rt(cyl(.011,.011,.34,rib,s*.4,.64,-.2,6),0,s*.5,s*.5));
      });
      add(g,rt(cone(.04,.1,or,0,.6,-.14),-.7),rt(cone(.04,.1,or,0,.5,-.24),-.95),rt(cone(.035,.09,or,0,.4,-.32),-1.2));
    }},col);
}
function makeUnicorn(col){
  var gold=mat(0xffd54a,{metalness:.4,roughness:.3}),rb=[0xff6f91,0xffa94d,0xffe66d,0x6fe39a,0x66b2ff];
  return critter({skin:0xfdfbff,belly:0xffffff,snout:'long',muzzle:0xffe6f0,nose:0xff9fb8,ears:'point',eR:.065,ex:.1,earc:0xfdfbff,acc:0xffb3c6,tail:'bushy',tailc:0xff8fd0,tip:0x8fd0ff,foot:0xffd54a,hr:.24,hs:[.92,1,.98],mouth:0,iris:0x8a5bd6,
    pre:function(g,c){for(var i=0;i<5;i++)add(g,sph(.06,mat(rb[i]),0,c.hy+.2-i*.08,c.hz-.17,.9,1.1,1.1));},
    x:function(g,c){
      var bx=0,by=c.hy+.34,bz=c.hz+.1,ax=[0,Math.cos(.4),Math.sin(.4)];
      add(g,rt(cone(.055,.48,gold,bx,by,bz),.4));
      [[-.13,.05],[-.02,.037],[.09,.024],[.18,.012]].forEach(function(k){add(g,torus(k[1]+.012,.01,gold,0,by+ax[1]*k[0],bz+ax[2]*k[0],Math.PI/2+.4));});
      add(g,sph(.035,mat(0xffffff,{emissive:0xffe6f8,emissiveIntensity:.8}),.28,.66,.1),sph(.03,mat(0xffffff,{emissive:0xe6f0ff,emissiveIntensity:.8}),-.26,.74,.12));
    }},col);
}
function makeGhost(col){
  var g=new THREE.Group(),w=mat(0xf4f6ff,{emissive:0xdfe6ff,emissiveIntensity:.25}),blk=mat(0x1a1f3a,{roughness:.15}),wh=mat(WHITE);
  add(g,sph(.3,w,0,.52,0,.95,1.3,.95));
  for(var i=0;i<7;i++){var a=i/7*Math.PI*2;add(g,sph(.1,w,Math.sin(a)*.23,.13+(i%2)*.025,Math.cos(a)*.23));}
  add(g,rt(sph(.07,w,-.3,.46,.05,.7,1.4,.7),0,0,.8),rt(sph(.07,w,.3,.46,.05,.7,1.4,.7),0,0,-.8));
  [-1,1].forEach(function(s){add(g,sph(.055,blk,s*.1,.66,.265,.8,1.4,.4),sph(.016,wh,s*.1+.012,.7,.285));});
  cheeks(g,.55,.27,.16,.04);add(g,sph(.04,blk,0,.52,.285,1,1.25,.4));
  add(g,torus(.28,.045,mat(col,{roughness:.6}),0,.4,0));
  return g;
}
function makePumpkin(col){
  var g=new THREE.Group(),o1=mat(0xf28a1f),o2=mat(0xe07a10),gr=mat(0x4f8f3a),gl=mat(0xffe27a,{emissive:0xffc14a,emissiveIntensity:.9});
  add(g,sph(.1,o2,-.14,.05,.1,1,.7,1.2),sph(.1,o2,.14,.05,.1,1,.7,1.2));
  add(g,sph(.25,o1,0,.35,0,1.1,.95,1.05),sph(.2,o2,-.2,.35,0,.8,.95,1),sph(.2,o2,.2,.35,0,.8,.95,1),sph(.2,o1,-.1,.35,.1,.8,.95,.9),sph(.2,o1,.1,.35,.1,.8,.95,.9));
  add(g,cyl(.04,.05,.12,gr,0,.67,0,10),rt(sph(.06,gr,.07,.7,0,1.3,.35,.8),0,0,.5),rt(torus(.045,.012,gr,-.03,.75,0,0,4.5)));
  [-1,1].forEach(function(s){add(g,rt(box(.07,.07,.02,gl,s*.11,.44,.265),0,0,Math.PI/4));});
  for(var i=0;i<5;i++)add(g,rt(box(.05,.045,.02,gl,-.12+i*.06,.28+(i%2)*.03,.27),0,0,(i%2?.3:-.3)));
  add(g,torus(.1,.025,mat(col,{roughness:.6}),0,.62,0));
  return g;
}
function makeSnowman(col){
  var g=new THREE.Group(),w=mat(0xfdfdff),blk=mat(0x23242c),or=mat(0xff8a2b),wood=mat(0x7a5230);
  add(g,sph(.27,w,0,.27,0),sph(.2,w,0,.63,0),sph(.155,w,0,.92,0));
  [-1,1].forEach(function(s){add(g,rt(cyl(.012,.012,.28,wood,s*.3,.64,0,6),0,0,-s*1.0),sph(.03,blk,s*.06,.97,.145),sph(.012,w,s*.065,.985,.168));});
  add(g,rt(cone(.03,.15,or,0,.92,.2),Math.PI/2));
  for(var i=0;i<5;i++)add(g,sph(.014,blk,Math.sin((i-2)*.28)*.08,.87+Math.cos((i-2)*.28)*.02-.0,.135));
  for(var j=0;j<3;j++)add(g,sph(.025,blk,0,.7-j*.1,.185));
  add(g,cyl(.13,.13,.2,blk,0,1.14,0,14),cyl(.21,.21,.025,blk,0,1.05,0,18),torus(.13,.022,mat(col,{roughness:.6}),0,1.08,0));
  scarf(g,col,.78,.18,.0);
  return g;
}
function makeNinja(col){
  var g=new THREE.Group(),blk=mat(0x23263a),blk2=mat(0x333861),sk=mat(0xf2c9a0),steel=mat(0xc9d2e0,{metalness:.5,roughness:.3}),tm=mat(col,{roughness:.6});
  add(g,sph(.09,blk,-.11,.1,.03,1,1.4,1.1),sph(.09,blk,.11,.1,.03,1,1.4,1.1),box(.17,.04,.2,blk2,-.11,.03,.08),box(.17,.04,.2,blk2,.11,.03,.08));
  add(g,sph(.25,blk,0,.34,0,1,1.15,.9),torus(.25,.035,tm,0,.27,0),box(.06,.14,.03,tm,.06,.2,.24));
  add(g,rt(sph(.075,blk,-.3,.38,.05,.8,1.5,.8),0,0,.4),rt(sph(.075,blk,.3,.38,.05,.8,1.5,.8),0,0,-.4),sph(.05,sk,-.37,.24,.07),sph(.05,sk,.37,.24,.07));
  add(g,sph(.23,blk,0,.78,0),sph(.2,sk,0,.8,.09,.98,.3,.82));
  eyes(g,.8,.2,.07,.04);
  [-1,1].forEach(function(s){add(g,rt(box(.09,.02,.02,blk,s*.07,.86,.2),0,0,-s*.35));});
  add(g,torus(.21,.032,tm,0,.88,0),rt(box(.05,.2,.02,tm,-.05,.82,-.23),.25,0,.2),rt(box(.05,.17,.02,tm,.06,.8,-.24),.25,0,-.25));
  add(g,rt(box(.05,.5,.03,steel,.0,.52,-.27),0,0,.6),rt(box(.04,.14,.04,blk2,-.14,.78,-.27),0,0,.6));
  return g;
}
function makePirate(col){
  var g=new THREE.Group(),sk=mat(0xf0c29a),wh=mat(0xf5f5f0),nv=mat(0x2b3f7a),blk=mat(0x1b1b22),boot=mat(0x4a2f1e),gold=mat(0xffd54a,{metalness:.5,roughness:.3}),tm=mat(col,{roughness:.6});
  add(g,sph(.09,boot,-.11,.08,.03,1,1.3,1.2),sph(.09,boot,.11,.08,.03,1,1.3,1.2),box(.17,.05,.22,boot,-.11,.03,.08),box(.17,.05,.22,boot,.11,.03,.08));
  add(g,sph(.26,wh,0,.34,0,1,1.1,.9));
  [-.1,0,.1].forEach(function(dy){add(g,sc3(torus(.26*Math.sqrt(1-Math.pow(dy/.286,2)),.014,nv,0,.34+dy,0),1,.9,1));});
  add(g,torus(.25,.04,tm,0,.2,0),box(.07,.18,.03,tm,.1,.12,.23));
  add(g,rt(sph(.075,wh,-.3,.38,.05,.8,1.5,.8),0,0,.4),rt(sph(.075,wh,.3,.38,.05,.8,1.5,.8),0,0,-.4),sph(.05,sk,.37,.24,.07),rt(torus(.04,.012,mat(0xb9c4d6,{metalness:.5}),-.38,.2,.1,0,4.2),0,.5,0));
  add(g,sph(.22,sk,0,.76,.02),sph(.04,sk,0,.72,.235),sph(.035,mat(0xe8a98a),0,.72,.255));
  eyes(g,.82,.17,.09,.042);
  add(g,sph(.065,blk,-.09,.82,.205,1,1,.4),rt(box(.34,.015,.015,blk,0,.87,.1),0,0,.3));
  add(g,sph(.1,blk,0,.6,.13,1.25,.85,.8),sph(.07,blk,-.13,.65,.12),sph(.07,blk,.13,.65,.12));
  add(g,sc3(sph(.3,blk,0,.97,0),1,.28,1),sph(.19,blk,0,1.03,0,1,.7,1),torus(.2,.022,tm,0,.99,0),sph(.03,wh,0,1.04,.18,1,1,.4),rt(box(.08,.014,.014,wh,0,1.0,.19),0,0,.4));
  add(g,torus(.03,.008,gold,.21,.7,0,0));
  return g;
}
function makeWizard(col){
  var g=new THREE.Group(),robe=mat(0x3a4db5),robe2=mat(0x2c3a94),sk=mat(0xf0c29a),wh=mat(0xf4f4f8),star=mat(0xffe66d,{emissive:0xffd23f,emissiveIntensity:.8}),wood=mat(0x7a5230),orb=mat(0x8cf6ff,{emissive:0x2fc8dc,emissiveIntensity:1}),tm=mat(col,{roughness:.6});
  add(g,box(.14,.04,.2,mat(0x3a2a22),-.12,.02,.1),box(.14,.04,.2,mat(0x3a2a22),.12,.02,.1));
  add(g,cone(.34,.62,robe,0,.33,0),torus(.145,.035,tm,0,.4,0));
  [[-.1,.2],[.08,.26],[-.04,.35],[.12,.16]].forEach(function(p){add(g,sph(.018,star,p[0],p[1],.2+(.34-p[1])*-.0,1,1,.4));});
  add(g,rt(sph(.07,robe2,-.2,.4,.1,.8,1.4,.8),.5,0,.5),rt(sph(.07,robe2,.2,.4,.1,.8,1.4,.8),.5,0,-.5),sph(.05,sk,-.26,.3,.18),sph(.05,sk,.26,.3,.18));
  add(g,sph(.2,sk,0,.78,.02),sph(.045,sk,0,.74,.22,1,1.1,1));
  eyes(g,.83,.175,.08,.04);
  add(g,rt(box(.09,.02,.02,wh,-.08,.9,.2),0,0,.2),rt(box(.09,.02,.02,wh,.08,.9,.2),0,0,-.2));
  add(g,rt(cone(.17,.38,wh,0,.55,.1),Math.PI,0,0),sph(.055,wh,-.06,.72,.2,1.6,.7,.7),sph(.055,wh,.06,.72,.2,1.6,.7,.7));
  add(g,cyl(.31,.31,.03,robe2,0,.95,0,20),rt(cone(.22,.5,robe,0,1.2,0),.12,0,.15),torus(.2,.03,tm,0,.99,0),sph(.025,star,0,1.0,.22));
  add(g,cyl(.015,.015,.9,wood,.36,.45,.14,8),sph(.065,orb,.36,.95,.14));
  return g;
}
function makeKnight(col){
  var g=new THREE.Group(),st=mat(0xb9c4d6,{metalness:.5,roughness:.3}),st2=mat(0x8d99b0,{metalness:.5,roughness:.35}),dk=mat(0x1a1f2e),tm=mat(col,{roughness:.5}),gold=mat(0xffd54a,{metalness:.5,roughness:.3});
  add(g,cyl(.07,.08,.2,st2,-.1,.13,0,10),cyl(.07,.08,.2,st2,.1,.13,0,10),box(.15,.05,.2,st,-.1,.03,.07),box(.15,.05,.2,st,.1,.03,.07));
  add(g,sph(.26,st,0,.37,0,1,1.1,.9),box(.13,.15,.02,tm,0,.38,.235),torus(.25,.03,gold,0,.24,0));
  add(g,sph(.1,st,-.28,.52,0),sph(.1,st,.28,.52,0),rt(sph(.07,st2,-.31,.38,.05,.8,1.5,.8),0,0,.3),rt(sph(.07,st2,.31,.38,.05,.8,1.5,.8),0,0,-.3));
  add(g,sph(.17,tm,-.4,.34,.1,.2,1.15,.9),sph(.04,gold,-.45,.34,.1),rt(box(.03,.42,.015,st,.4,.52,.14),0,0,-.1),box(.12,.025,.03,gold,.4,.33,.14));
  add(g,sph(.24,st,0,.8,0),box(.22,.045,.06,dk,0,.8,.205),box(.04,.14,.06,dk,0,.74,.215));
  add(g,sph(.018,mat(WHITE),-.06,.8,.225),sph(.018,mat(WHITE),.06,.8,.225));
  for(var i=0;i<4;i++)add(g,sph(.065-i*.007,tm,0,1.02-i*.03,-.02-i*.07,1,1.2,1.1));
  add(g,torus(.22,.025,gold,0,.64,0));
  return g;
}
function makeAstronaut(col){
  var g=new THREE.Group(),w=mat(0xf6f8ff,{roughness:.5}),gr=mat(0xb9c2d4),vis=mat(0x1c2b55,{roughness:.08,metalness:.6}),tm=mat(col,{roughness:.5}),red=mat(0xff4f4f,{emissive:0xff2a2a,emissiveIntensity:.6}),blu=mat(0x4fa3ff,{emissive:0x2f7fff,emissiveIntensity:.6});
  add(g,sph(.1,gr,-.11,.1,.04,1,1.1,1.3),sph(.1,gr,.11,.1,.04,1,1.1,1.3));
  add(g,sph(.28,w,0,.34,0,1,1.1,.95),box(.2,.12,.03,gr,0,.37,.26),sph(.025,red,-.05,.37,.285),sph(.025,blu,.05,.37,.285),box(.3,.34,.14,gr,0,.4,-.27),cyl(.03,.03,.1,gr,-.1,.18,-.3,8));
  add(g,rt(sph(.08,w,-.3,.38,.05,.8,1.5,.8),0,0,.4),rt(sph(.08,w,.3,.38,.05,.8,1.5,.8),0,0,-.4),sph(.06,gr,-.38,.24,.07),sph(.06,gr,.38,.24,.07),box(.07,.045,.02,tm,-.33,.46,.1));
  add(g,sph(.28,w,0,.84,0),sph(.2,vis,0,.84,.13,1.15,.95,.92),sph(.05,mat(0xdbe9ff,{emissive:0xbcd4ff,emissiveIntensity:.7}),-.09,.93,.31,1,.6,.3),sph(.03,mat(0xdbe9ff,{emissive:0xbcd4ff,emissiveIntensity:.6}),-.04,.97,.32,1,.5,.3));
  add(g,sph(.03,mat(0xfff3a0,{emissive:0xffd54a,emissiveIntensity:.9}),-.07,.82,.31),sph(.03,mat(0xfff3a0,{emissive:0xffd54a,emissiveIntensity:.9}),.07,.82,.31));
  add(g,cyl(.012,.012,.2,gr,.2,1.1,-.06,6),sph(.035,red,.2,1.21,-.06),torus(.22,.04,tm,0,.62,0));
  return g;
}
function makeCrab(col){
  var g=new THREE.Group(),r1=mat(0xe5483f),r2=mat(0xff7a63),dk=mat(INK);
  add(g,sph(.3,r1,0,.34,0,1.15,.78,.95),sph(.2,r2,0,.3,.12,1,.55,.6));
  [-1,1].forEach(function(s){
    add(g,cyl(.012,.012,.14,r1,s*.1,.58,.16,6));
    add(g,rt(cyl(.03,.03,.2,r1,s*.4,.38,.1,8),0,0,s*.9),sph(.12,r1,s*.5,.5,.22,1,.8,1.1),rt(cone(.05,.14,r1,s*.45,.54,.35),Math.PI/2,0,-s*.25),rt(cone(.05,.14,r1,s*.55,.54,.35),Math.PI/2,0,s*.25));
    for(var i=0;i<3;i++)add(g,rt(cyl(.012,.012,.22,r1,s*.38,.14,-.12+i*.1,6),0,0,s*.9));
  });
  eyes(g,.67,.17,.1,.055);
  cheeks(g,.33,.29,.17,.04);smile(g,0,.34,.3,.05,dk);
  add(g,sc3(torus(.3,.04,mat(col,{roughness:.6}),0,.34,0),1.15,.95,1));
  return g;
}
function makeBee(col){
  var g=new THREE.Group(),y=mat(0xffd23f),blk=mat(0x23242c),wing=mat(0xcfefff,{transparent:true,opacity:.65,emissive:0x9fd8ff,emissiveIntensity:.2});
  add(g,sph(.08,blk,-.1,.06,.06,1,.7,1.3),sph(.08,blk,.1,.06,.06,1,.7,1.3));
  add(g,sph(.27,y,0,.34,0,1,1.05,.95));
  [.18,.3,.42].forEach(function(yy){var dy=yy-.34;add(g,sc3(torus(.27*Math.sqrt(1-Math.pow(dy/.284,2)),.03,blk,0,yy,0),1,.95,1));});
  add(g,sph(.22,y,0,.8,.02));
  eyes(g,.82,.2,.09,.05);cheeks(g,.72,.2,.15,.035);smile(g,0,.7,.22,.045,blk);
  [-1,1].forEach(function(s){add(g,rt(cyl(.012,.012,.2,blk,s*.07,1.07,.0,6),0,0,s*.3),sph(.04,blk,s*.13,1.17,0));});
  [-1,1].forEach(function(s){add(g,rt(sph(.2,wing,s*.22,.64,-.22,.14,1.2,.7),.0,0,-s*.5));});
  add(g,rt(cone(.04,.1,blk,0,.22,-.28),-1.7));
  scarf(g,col,.62,.19,.02);
  return g;
}
function makeLadybug(col){
  var g=new THREE.Group(),red=mat(0xe5383b),blk=mat(0x23242c),r2=mat(0xff6a5f);
  [-1,1].forEach(function(s){for(var i=0;i<3;i++)add(g,sph(.045,blk,s*.3,.07,-.2+i*.17,1,1.2,1));add(g,rt(cyl(.012,.012,.16,blk,s*.07,.7,.35,6),-.2,0,s*.4),sph(.03,blk,s*.11,.78,.35));});
  add(g,sph(.32,red,0,.34,-.04,1,.85,1.05),sph(.06,r2,-.13,.54,-.0,1,.4,1.4));
  add(g,rt(box(.014,.02,.6,blk,0,.6,-.05),0,0,0));
  [[-.14,.1],[.14,.1],[-.19,-.1],[.19,-.1],[-.08,-.24],[.08,-.24]].forEach(function(p){var yy=.34+.272*Math.sqrt(Math.max(.02,1-Math.pow(p[0]/.32,2)-Math.pow((p[1]+.04)/.336,2)));add(g,sph(.05,blk,p[0],yy-.012,p[1],1,.45,1));});
  add(g,sph(.19,blk,0,.4,.3,1.1,.9,.9));
  eyes(g,.46,.43,.085,.05);
  add(g,torus(.17,.04,mat(col,{roughness:.6}),0,.34,.28));
  return g;
}
function makeSnail(col){
  var g=new THREE.Group(),b=mat(0xf3d38b),b2=mat(0xffe9b5),sh=mat(0xd9733a),sh2=mat(0xa4491f),w=mat(WHITE),dk=mat(INK);
  add(g,sph(.3,b,0,.14,.04,.75,.5,1.25),sph(.15,b,0,.38,.24,1,1.25,1));
  add(g,sph(.3,sh,0,.5,-.1,.82,1,1));
  [-1,1].forEach(function(s){
    add(g,rt(torus(.21,.03,sh2,s*.165,.5,-.1,0),0,Math.PI/2,0),rt(torus(.13,.03,sh2,s*.17,.5,-.1,0),0,Math.PI/2,0),rt(torus(.06,.03,sh2,s*.175,.5,-.1,0),0,Math.PI/2,0));
    add(g,cyl(.012,.012,.2,b,s*.07,.55,.27,6),sph(.052,w,s*.07,.67,.28),sph(.03,dk,s*.07,.67,.32));
  });
  cheeks(g,.34,.38,.1,.03);smile(g,0,.33,.39,.04,dk);
  scarf(g,col,.3,.13,.24);
  return g;
}
function makeCactus(col){
  var g=new THREE.Group(),gr=mat(0x4fb06a),gd=mat(0x3a8f55),pot=mat(0xc46a3f),wh=mat(WHITE),pk=mat(0xff7fb0),ye=mat(0xffd23f),tm=mat(col,{roughness:.6});
  add(g,cyl(.24,.19,.17,pot,0,.085,0,18),torus(.24,.03,tm,0,.17,0));
  add(g,cyl(.2,.21,.6,gr,0,.46,0,16),sph(.2,gr,0,.76,0));
  for(var i=0;i<6;i++){var a=i/6*Math.PI*2;add(g,cyl(.01,.01,.6,gd,Math.sin(a)*.208,.46,Math.cos(a)*.208,5));}
  add(g,rt(cyl(.07,.07,.2,gr,.28,.44,0,10),0,0,Math.PI/2),cyl(.07,.07,.22,gr,.38,.54,0,10),sph(.07,gr,.38,.65,0),rt(cyl(.06,.06,.16,gr,-.25,.38,0,10),0,0,Math.PI/2),cyl(.06,.06,.16,gr,-.33,.46,0,10),sph(.06,gr,-.33,.54,0));
  [[.1,.42],[-.12,.5],[.0,.62],[.15,.6],[-.16,.38]].forEach(function(p){add(g,rt(cone(.012,.05,wh,p[0],p[1],.21),Math.PI/2,0,0));});
  eyes(g,.6,.19,.075,.045);cheeks(g,.5,.2,.13,.033);smile(g,0,.48,.205,.04,mat(INK));
  for(var k=0;k<5;k++){var aa=k/5*Math.PI*2;add(g,sph(.045,pk,Math.sin(aa)*.07,.99,Math.cos(aa)*.07,1,.7,1));}
  add(g,sph(.04,ye,0,1.0,0));
  return g;
}
function makeMushroom(col){
  var g=new THREE.Group(),st=mat(0xf6e7c9),red=mat(0xe5383b),wh=mat(0xfff8ec),dk=mat(INK);
  add(g,sph(.09,st,-.1,.05,.06,1,.6,1.3),sph(.09,st,.1,.05,.06,1,.6,1.3));
  add(g,cyl(.14,.17,.34,st,0,.2,0,18),cyl(.33,.33,.03,mat(0xfff3dc),0,.42,0,22),sph(.34,red,0,.46,0,1,.74,1));
  [[0,0],[.18,.04],[-.18,.04],[.05,.21],[-.1,-.2],[.14,-.16],[-.05,.22]].forEach(function(p){var yy=.46+.34*.74*Math.sqrt(Math.max(.02,1-(p[0]*p[0]+p[1]*p[1])/.1156));add(g,sph(.06,wh,p[0],yy-.012,p[1],1,.4,1));});
  eyes(g,.28,.13,.065,.042);cheeks(g,.22,.145,.1,.03);smile(g,0,.2,.158,.04,dk);
  add(g,torus(.165,.04,mat(col,{roughness:.6}),0,.37,0));
  return g;
}

var ROSTER=[
  {n:'Duck',f:makeDuck},{n:'Cat',f:makeCat},{n:'Penguin',f:makePenguin},{n:'Alien',f:makeAlien},{n:'Robot',f:makeRobot},
  {n:'Dog',f:makeDog},{n:'Rabbit',f:makeRabbit},{n:'Bear',f:makeBear},{n:'Panda',f:makePanda},{n:'Frog',f:makeFrog},
  {n:'Owl',f:makeOwl},{n:'Elephant',f:makeElephant},{n:'Lion',f:makeLion},{n:'Monkey',f:makeMonkey},{n:'Fox',f:makeFox},
  {n:'Pig',f:makePig},{n:'Cow',f:makeCow},{n:'Chicken',f:makeChicken},{n:'Mouse',f:makeMouse},{n:'Hedgehog',f:makeHedgehog},
  {n:'Koala',f:makeKoala},{n:'Giraffe',f:makeGiraffe,s:.68},{n:'Zebra',f:makeZebra},{n:'Hippo',f:makeHippo},{n:'Tiger',f:makeTiger},
  {n:'Wolf',f:makeWolf},{n:'Sheep',f:makeSheep},{n:'Horse',f:makeHorse},{n:'Parrot',f:makeParrot},{n:'Bat',f:makeBat},
  {n:'Turtle',f:makeTurtle,s:.78},{n:'Octopus',f:makeOctopus,s:.8},{n:'Fish',f:makeFish,s:.8},{n:'Dino',f:makeDino},{n:'Dragon',f:makeDragon},
  {n:'Unicorn',f:makeUnicorn},{n:'Ghost',f:makeGhost},{n:'Pumpkin',f:makePumpkin},{n:'Snowman',f:makeSnowman,s:.7},{n:'Ninja',f:makeNinja},
  {n:'Pirate',f:makePirate,s:.78},{n:'Wizard',f:makeWizard,s:.74},{n:'Knight',f:makeKnight,s:.78},{n:'Astronaut',f:makeAstronaut,s:.78},{n:'Crab',f:makeCrab,s:.8},
  {n:'Bee',f:makeBee},{n:'Ladybug',f:makeLadybug,s:.8},{n:'Snail',f:makeSnail,s:.8},{n:'Cactus',f:makeCactus,s:.78},{n:'Mushroom',f:makeMushroom}
];

/*CHARS_END*/

var tokens=[];
for(var pl=0;pl<4;pl++){
  for(var ti=0;ti<4;ti++){
    var group=new THREE.Group(),rig=new THREE.Group();
    rig.position.y=.07;group.add(rig);
    var slot=new THREE.Group();rig.add(slot);
    group.add(cyl(.36,.4,.07,mat(shade(COLORS[pl],.6)),0,.035,0,28));
    var rim=new THREE.Mesh(new THREE.TorusGeometry(.38,.025,8,32),mat(0xffffff,{roughness:.4}));
    rim.rotation.x=Math.PI/2;rim.position.y=.07;group.add(rim);
    var ring=new THREE.Mesh(new THREE.RingGeometry(.46,.58,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.y=.1;ring.visible=false;group.add(ring);
    var hit=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.2,12),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    hit.position.y=.6;group.add(hit);
    scene.add(group);
    var tk={player:pl,idx:ti,p:-1,group:group,rig:rig,slot:slot,name:'',ci:-1,ring:ring,hit:hit,rest:new V3(),restScale:1,moving:false,selectable:false,phase:Math.random()*6.28};
    hit.userData.tk=tk;tokens.push(tk);
  }
}

function shuffled(n){var a=[],i,j,k,t;for(i=0;i<n;i++)a.push(i);for(j=n-1;j>0;j--){k=Math.floor(Math.random()*(j+1));t=a[j];a[j]=a[k];a[k]=t;}return a;}
/* every game: 16 different characters out of the 50, one per token */
function assignCharacters(){
  var order=shuffled(ROSTER.length);
  tokens.forEach(function(tk,i){
    var ci=order[i],R=ROSTER[ci];
    while(tk.slot.children.length)tk.slot.remove(tk.slot.children[0]);
    tk.slot.add(R.f(COLORS[tk.player]));
    tk.slot.scale.setScalar(R.s||.82);
    tk.ci=ci;tk.name=R.n;
  });
}
/* build each character once in every team colour so all shared geometry and materials exist before play */
ROSTER.forEach(function(R){COLORS.forEach(function(c){R.f(c);});});
assignCharacters();

/* ---------- path lights: the cells a token will cross light up in a new colour, then switch off ---------- */
var HLCOL=0x19d3ff;
var tileGeo=new THREE.PlaneGeometry(.94,.94);
var tiles=[];
for(var hi=0;hi<7;hi++){
  var tmesh=new THREE.Mesh(tileGeo,new THREE.MeshBasicMaterial({color:HLCOL,transparent:true,opacity:0,depthWrite:false}));
  tmesh.rotation.x=-Math.PI/2;tmesh.position.y=.02;tmesh.visible=false;scene.add(tmesh);
  tiles.push({mesh:tmesh,target:0,op:0,wait:0,strong:false});
}
var ringMesh=new THREE.Mesh(new THREE.RingGeometry(.3,.43,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
ringMesh.rotation.x=-Math.PI/2;ringMesh.position.y=.03;ringMesh.visible=false;scene.add(ringMesh);
var ringT={target:0,op:0,wait:0};
function litCells(){return tiles.filter(function(t){return t.target>0;}).map(function(t){return [t.mesh.position.x,t.mesh.position.z];});}
function lightCells(list,kind,ringAtEnd){
  for(var i=0;i<tiles.length;i++){
    var t=tiles[i];
    if(i<list.length){t.mesh.position.set(list[i].x,.02,list[i].z);t.target=1;t.wait=kind==='trail'?i*.09:0;t.strong=(i===list.length-1);}
    else t.target=0;
  }
  if(ringAtEnd&&list.length){var e=list[list.length-1];ringMesh.position.set(e.x,.03,e.z);ringT.target=1;ringT.wait=kind==='trail'?list.length*.09:0;}
  else ringT.target=0;
  logEv({t:'light',kind:kind,n:list.length,cells:list.map(function(p){return [p.x,p.z];})});
}
function lightOff(){
  tiles.forEach(function(t){t.target=0;});ringT.target=0;
  logEv({t:'lightoff'});
}
function lightsClear(){
  tiles.forEach(function(t){t.target=0;t.op=0;t.wait=0;t.mesh.visible=false;t.mesh.material.opacity=0;});
  ringT.target=0;ringT.op=0;ringT.wait=0;ringMesh.visible=false;ringMesh.material.opacity=0;
}
function updateLights(dt){
  tiles.forEach(function(t){
    if(t.target>0&&t.wait>0)t.wait-=dt;
    else t.op+=(t.target-t.op)*(1-Math.exp(-dt*(t.target?16:7)));
    t.mesh.visible=t.op>.02;
    t.mesh.material.opacity=t.op*(t.strong?.82:.58)*(.88+.12*Math.sin(time*7));
  });
  if(ringT.target>0&&ringT.wait>0)ringT.wait-=dt;
  else ringT.op+=(ringT.target-ringT.op)*(1-Math.exp(-dt*(ringT.target?16:7)));
  ringMesh.visible=ringT.op>.02;
  ringMesh.material.opacity=ringT.op*.95;
  ringMesh.scale.setScalar(1+.08*Math.sin(time*7));
}
function destOf(tk,roll){return posOf(tk,tk.p===-1?0:tk.p+roll);}
function trailOf(tk,roll){
  if(tk.p===-1)return [posOf(tk,0)];
  var out=[];for(var k=1;k<=roll;k++)out.push(posOf(tk,tk.p+k));return out;
}

/* ---------- dice ---------- */
var PIPS={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.28,.28],[.5,.5],[.72,.72]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],
  5:[[.28,.28],[.72,.28],[.5,.5],[.28,.72],[.72,.72]],6:[[.28,.25],[.72,.25],[.28,.5],[.72,.5],[.28,.75],[.72,.75]]};
function pipTex(n){
  var cv=document.createElement('canvas');cv.width=cv.height=128;var g=cv.getContext('2d');
  g.fillStyle='#f7f8ff';g.fillRect(0,0,128,128);g.lineWidth=6;g.strokeStyle='#d3d8ec';g.strokeRect(3,3,122,122);
  PIPS[n].forEach(function(pt){g.beginPath();g.arc(pt[0]*128,pt[1]*128,n===1?17:11,0,Math.PI*2);g.fillStyle=n===1?'#e5484d':'#1b2144';g.fill();});
  return new THREE.CanvasTexture(cv);
}
var FACE_VALS=[2,5,1,6,3,4];
var NORMAL={1:[0,1,0],6:[0,-1,0],2:[1,0,0],5:[-1,0,0],3:[0,0,1],4:[0,0,-1]};
var dice=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.1,1.1),FACE_VALS.map(function(v){return new THREE.MeshStandardMaterial({map:pipTex(v),roughness:.4});}));
dice.castShadow=true;dice.visible=false;dice.position.set(0,1.2,0);scene.add(dice);

/* ---------- animation system ---------- */
var gen=0,anims=[];
function tween(dur,fn,ease){
  var g=gen;
  return new Promise(function(res,rej){anims.push({g:g,dur:Math.max(dur,.0001),t:0,fn:fn,ease:ease||ez.inOut,res:res,rej:rej});});
}
function sleep(ms){return tween(ms/1000,function(){},ez.lin);}
function runAnims(dt){
  for(var i=anims.length-1;i>=0;i--){
    var a=anims[i];
    if(a.g!==gen){anims.splice(i,1);a.rej(CANCEL);continue;}
    a.t+=dt;var p=Math.min(a.t/a.dur,1);a.fn(a.ease(p),p);
    if(p>=1){anims.splice(i,1);a.res();}
  }
}

/* ---------- spoken announcements (Hindi / English / off) ---------- */
var voiceLang='off',NAMES_HI=['लाल','हरा','पीला','नीला'],NAMES_EN=['Red','Green','Yellow','Blue'];
var voices=[];
function loadVoices(){try{voices=window.speechSynthesis?speechSynthesis.getVoices():[];}catch(e){voices=[];}}
try{if(window.speechSynthesis){loadVoices();if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',loadVoices);}}catch(e){}
var HI_NUM=['','एक','दो','तीन','चार','पाँच','छह'];
/* say(): hi/en are functions of the colour index so one call speaks in whichever language is on */
function say(hi,en,pl){
  if(voiceLang==='off'||!soundOn)return;
  try{
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    var txt=voiceLang==='hi'?hi:en,lang=voiceLang==='hi'?'hi-IN':'en-IN';
    var u=new SpeechSynthesisUtterance(txt);u.lang=lang;u.rate=1.05;u.volume=1;
    if(!voices.length)loadVoices();
    var v=voices.filter(function(x){return x.lang&&x.lang.replace('_','-').toLowerCase().indexOf(voiceLang==='hi'?'hi':'en')===0;})[0];
    if(v)u.voice=v;
    speechSynthesis.cancel();speechSynthesis.speak(u);
    logEv({t:'say',lang:voiceLang,text:txt});
  }catch(e){}
}
function nameHi(pl){return NAMES_HI[pl];}
function nameEn(pl){return NAMES_EN[pl];}

/* ---------- sound ---------- */
var actx=null,soundOn=true;
function tone(f,d,type,v,f2){
  if(!soundOn||!actx)return;
  try{
    var t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d+.02);
  }catch(e){}
}

/* ---------- positions ---------- */
function posOf(tk,p){
  if(p===undefined)p=tk.p;
  var pl=tk.player,c,r;
  if(p===-1){var b=BASE_CELLS[pl][tk.idx];return new V3(b[0]-7,0,b[1]-7);}
  if(p<=50){var pc=PATH[(START[pl]+p)%52];return new V3(pc[0]-7,0,pc[1]-7);}
  if(p<=55){var hc=HOME[pl][p-51];return new V3(hc[0]-7,0,hc[1]-7);}
  var d=DIR[pl],off=(tk.idx-1.5)*.36;
  return new V3(d[0]*1.05+(-d[1])*off,0,d[1]*1.05+d[0]*off);
}
function layout(instant){
  var groups=new Map();
  tokens.forEach(function(tk){
    var b=posOf(tk);tk._base=b;
    var key=tk.p===-1?'b'+tk.player+tk.idx:tk.p===56?'f'+tk.player+tk.idx:b.x.toFixed(2)+','+b.z.toFixed(2);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(tk);
  });
  groups.forEach(function(arr){
    var n=arr.length;
    arr.forEach(function(tk,i){
      var ox=0,oz=0,s=1;
      if(n===2){ox=i?.2:-.2;s=.85;}
      else if(n===3){ox=[-.22,.22,0][i];oz=[.14,.14,-.22][i];s=.8;}
      else if(n>=4){
        /* any number of tokens can share a safe cell: lay them out on a grid so no two ever coincide */
        var cols=n<=4?2:n<=9?3:4,rows=Math.ceil(n/cols),sp=n<=4?.44:n<=9?.34:.25;
        ox=(i%cols-(cols-1)/2)*sp;oz=(Math.floor(i/cols)-(rows-1)/2)*sp;
        s=n<=4?.75:n<=9?.6:.5;
      }
      tk.rest.set(tk._base.x+ox,0,tk._base.z+oz);tk.restScale=s;
      if(instant){tk.group.position.copy(tk.rest);tk.group.scale.setScalar(s);}
    });
  });
}

/* ---------- HUD ---------- */
var state={turn:0,auto:false,started:false,over:false,winner:-1};
var bAuto=null,bZoom=null;
var msgEl=document.getElementById('msg'),bottomEl=document.getElementById('bottom'),badge=document.getElementById('diceBadge');
var playersEl=document.getElementById('players');
var chips=NAMES.map(function(n,i){
  var d=document.createElement('div');d.className='chip';d.style.setProperty('--pc',CSSCOL[i]);
  d.innerHTML='<div class="r1"><i class="dot"></i>'+n+'</div><div class="ct">0/4 ghar</div>';
  playersEl.appendChild(d);return d;
});
function setMsg(t,pl){msgEl.textContent=t;if(pl!==undefined&&pl!==null)bottomEl.style.setProperty('--msgc',CSSCOL[pl]);}
function updateHud(){
  chips.forEach(function(c,i){
    var n=tokens.filter(function(t){return t.player===i&&t.p===56;}).length;
    c.querySelector('.ct').textContent=n+'/4 ghar';
    c.classList.toggle('on',state.started&&!state.over&&state.turn===i);
  });
  if(bAuto){bAuto.disabled=state.over;bZoom.disabled=state.over;}
}

/* ---------- camera ---------- */
var view={az:0,elev:1.0,zoomMul:1,follow:null,zoomOn:true,focusHome:null};
var cur={target:new V3(),az:0,elev:.7,dist:60};
var cvel={x:0,y:0,z:0,az:0,elev:0,dist:0};
var tgt=new V3();
var time=0;
/* critically damped spring: no sudden jolt at the start, no overshoot at the end */
function damp(c,t,key,st,dt){
  var om=2/st,x=om*dt,e=1/(1+x+.48*x*x+.235*x*x*x),ch=c-t,tmp=(cvel[key]+om*ch)*dt;
  cvel[key]=(cvel[key]-om*tmp)*e;
  return t+(ch+tmp)*e;
}
function updateCamera(dt){
  if(!state.started)view.az=Math.sin(time*.2)*.6;
  var tanH=Math.tan(cam.fov*Math.PI/360),aspect=W/H;
  var needV=(7.4*Math.sin(view.elev)+1.6)/tanH,needH=8.8/(tanH*aspect);
  var over=Math.max(needV,needH)*1.04*view.zoomMul;
  var dist=over,el=view.elev,st=.55;
  tgt.set(0,0,0);
  if(view.follow&&view.zoomOn){
    tgt.copy(view.follow.group.position);tgt.y=.45;
    dist=Math.min(over,6.4*Math.max(.8,view.zoomMul));
    el=clamp(view.elev-.22,.55,1.0);st=.42;
  }else if(view.focusHome!==null&&view.zoomOn){
    /* dice rolling: show the home yard of whoever rolled (dice stays in frame, it sits at the board centre) */
    var hb=BASE_CELLS[view.focusHome];
    var hx=(hb[0][0]+hb[3][0])/2-7,hz=(hb[0][1]+hb[3][1])/2-7;
    tgt.set(hx*.55,.2,hz*.55);
    dist=over*.72;st=.5;
  }
  cur.target.set(damp(cur.target.x,tgt.x,'x',st,dt),damp(cur.target.y,tgt.y,'y',st,dt),damp(cur.target.z,tgt.z,'z',st,dt));
  cur.dist=damp(cur.dist,dist,'dist',st,dt);
  cur.elev=damp(cur.elev,el,'elev',st,dt);
  cur.az=damp(cur.az,view.az,'az',.16,dt);
  var ce=Math.cos(cur.elev);
  cam.position.set(cur.target.x+cur.dist*ce*Math.sin(cur.az),cur.target.y+cur.dist*Math.sin(cur.elev),cur.target.z+cur.dist*ce*Math.cos(cur.az));
  cam.lookAt(cur.target);
}

/* ---------- token idle/selection update ---------- */
function updateTokens(dt){
  var k=1-Math.exp(-dt*9),kr=1-Math.exp(-dt*5);
  tokens.forEach(function(tk){
    if(tk.moving)return;
    tk.group.position.lerp(tk.rest,k);
    tk.group.scale.setScalar(tk.group.scale.x+(tk.restScale-tk.group.scale.x)*k);
    tk.group.rotation.y=lerpAngle(tk.group.rotation.y,cur.az,kr);
    var y=.07;
    if(tk.selectable)y+=Math.abs(Math.sin(time*5+tk.phase))*.16;
    if(state.winner===tk.player)y+=Math.abs(Math.sin(time*6+tk.phase))*.35;
    tk.rig.position.y=y;
    tk.rig.scale.set(1,1+Math.sin(time*2.2+tk.phase)*.015,1);
    tk.ring.visible=tk.selectable;
    if(tk.selectable)tk.ring.scale.setScalar(1+Math.sin(time*6)*.08);
  });
  glows.forEach(function(m,i){
    var on=state.started&&!state.over&&state.turn===i;
    m.material.opacity=on?.2+.1*Math.sin(time*3):0;
  });
}

/* ---------- game rules ---------- */
function movable(pl,roll){
  return tokens.filter(function(t){
    if(t.player!==pl)return false;
    if(t.p===-1)return roll===6;
    return t.p+roll<=56;
  });
}
function tokensAt(abs,exceptPl){
  return tokens.filter(function(t){return t.player!==exceptPl&&t.p>=0&&t.p<=50&&(START[t.player]+t.p)%52===abs;});
}
function threat(abs,pl){
  var n=0;
  tokens.forEach(function(t){
    if(t.player===pl||t.p<0||t.p>50)return;
    var d=(abs-(START[t.player]+t.p)%52+52)%52;
    if(d>=1&&d<=6)n++;
  });
  return n;
}
function evalMove(tk,roll){
  var pl=tk.player,np=tk.p===-1?0:tk.p+roll,s=0;
  if(np===56)s+=100;
  if(tk.p>=0&&tk.p<=50){var from=(START[pl]+tk.p)%52;if(!SAFE.has(from)&&threat(from,pl))s+=25;}
  if(np<=50){
    var abs=(START[pl]+np)%52;
    if(SAFE.has(abs))s+=15;
    else{
      var v=tokensAt(abs,pl);
      if(v.length)s+=60+v[0].p*.5;
      else s-=threat(abs,pl)*12;
    }
  }
  if(tk.p===-1)s+=45;
  if(np>=51)s+=20;
  return s+np*.4;
}
function aiPick(pl,roll,opts){
  var best=null,bs=-1e9;
  opts.forEach(function(tk){var s=evalMove(tk,roll)+Math.random()*6;if(s>bs){bs=s;best=tk;}});
  return best;
}
function isHuman(pl){return !state.auto&&pl===0;}

/* ---------- dice roll (automatic) ---------- */
function hideDice(){
  if(!dice.visible)return Promise.resolve();
  var s0=dice.scale.x;
  return tween(.25,function(t){dice.scale.setScalar(s0*(1-t));},ez.out).then(function(){dice.visible=false;});
}
function rollValue(){
  if(T&&T.rolls&&T.rolls.length)return T.rolls.shift();
  return 1+Math.floor(Math.random()*6);
}
async function rollDice(pl){
  view.focusHome=pl;
  setMsg(NAMES[pl]+' ka dice ghoom raha hai...',pl);
  badge.textContent='?';badge.classList.add('rolling');
  var val=rollValue();
  var n=NORMAL[val];
  var qa=new THREE.Quaternion().setFromUnitVectors(new V3(n[0],n[1],n[2]),new V3(0,1,0));
  var qy=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),Math.random()*Math.PI*2);
  var qt=qy.multiply(qa);
  var r1=.6+Math.random()*.8,r2=.6+Math.random()*.8,r3=.6+Math.random()*.8;
  var qs=new THREE.Quaternion(),eu=new THREE.Euler(),qo=new THREE.Quaternion(),lastTick=0;
  dice.visible=true;dice.scale.setScalar(.01);
  await tween(1.15,function(t,p){
    dice.scale.setScalar(Math.min(1,p*8));
    var f=Math.pow(1-p,1.5)*14;
    eu.set(r1*f,r2*f,r3*f);qs.setFromEuler(eu);
    var w=clamp((p-.55)/.45,0,1);w=w*w*(3-2*w);
    qo.copy(qs).slerp(qt,w);dice.quaternion.copy(qo);
    dice.position.y=1.15+2.1*Math.abs(Math.cos(p*Math.PI*2.5))*(1-p);
    if(p-lastTick>.09&&p<.9){lastTick=p;tone(300+Math.random()*200,.05,'square',.03);}
  },ez.lin);
  dice.quaternion.copy(qt);dice.position.y=1.15;
  badge.classList.remove('rolling');badge.textContent=String(val);
  tone(660,.12,'triangle',.07);
  logEv({t:'roll',pl:pl,val:val});
  setMsg(NAMES[pl]+' ko '+val+' aaya',pl);
  say(nameHi(pl)+' का पासा: '+HI_NUM[val],nameEn(pl)+' rolled '+val,pl);
  await sleep(550);
  return val;
}

/* ---------- picking a token ---------- */
var pending=null;
function pickToken(opts,pl,roll){
  return new Promise(function(res,rej){
    view.focusHome=null; /* human must see every movable token, so go back to the full board */
    opts.forEach(function(t){t.selectable=true;});
    lightCells(opts.map(function(t){return destOf(t,roll);}),'preview',false);
    pending={opts:opts,rej:rej,res:function(tk){opts.forEach(function(t){t.selectable=false;});pending=null;res(tk);},pl:pl,roll:roll};
    setMsg('Chamakti goti par tap karo ('+roll+' chalna hai)',pl);
    say('चमकती गोटी चुनो','Tap a glowing token to move',pl);
  });
}
var ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function handleTap(e){
  if(!pending||state.over)return;
  var rc=canvas.getBoundingClientRect();
  ndc.set(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);
  ray.setFromCamera(ndc,cam);
  var hits=ray.intersectObjects(pending.opts.map(function(t){return t.hit;}),false);
  if(hits.length)pending.res(hits[0].object.userData.tk);
}

/* ---------- moving ---------- */
async function hopTo(tk,dest,dur,h){
  var from=tk.group.position.clone();
  var yaw=Math.atan2(dest.x-from.x,dest.z-from.z),yaw0=tk.group.rotation.y;
  tone(400+Math.random()*80,.08,'triangle',.06);
  await tween(dur,function(t){
    tk.group.position.set(from.x+(dest.x-from.x)*t,h*4*t*(1-t),from.z+(dest.z-from.z)*t);
    tk.group.rotation.y=lerpAngle(yaw0,yaw,Math.min(1,t*3));
    var sq=Math.sin(t*Math.PI);tk.rig.scale.set(1-.08*sq,1+.14*sq,1-.08*sq);
  },ez.lin);
  tk.rig.scale.set(1,1,1);
}
async function flyHome(v){
  view.follow=v;v.moving=true;v.group.scale.setScalar(1);
  var from=v.group.position.clone();v.p=-1;var dest=posOf(v);
  tone(260,.5,'sawtooth',.05,70);
  await tween(.95,function(t){
    v.group.position.set(from.x+(dest.x-from.x)*t,2.6*4*t*(1-t),from.z+(dest.z-from.z)*t);
    v.rig.rotation.y=t*Math.PI*4;
  });
  v.rig.rotation.set(0,0,0);v.moving=false;
}
async function moveToken(tk,roll){
  var pl=tk.player,res={captured:false,home:false},from=tk.p;
  setMsg(NAMES[pl]+' ka '+tk.name+' chala',pl);
  view.follow=tk;tk.moving=true;tk.group.scale.setScalar(1);
  if(tk.p===-1){
    tk.p=0;await hopTo(tk,posOf(tk),.5,.6);
  }else{
    var target=tk.p+roll;
    while(tk.p<target){tk.p++;await hopTo(tk,posOf(tk),.3,.32);}
  }
  tk.moving=false;
  logEv({t:'move',pl:pl,idx:tk.idx,from:from,to:tk.p,roll:roll});
  lightOff();
  if(tk.p<=50){
    var abs=(START[pl]+tk.p)%52;
    if(!SAFE.has(abs)){
      var victims=tokensAt(abs,pl);
      if(victims.length){
        res.captured=true;
        logEv({t:'capture',pl:pl,cell:abs,victims:victims.map(function(v){return {pl:v.player,idx:v.idx,p:v.p};})});
        setMsg(NAMES[pl]+' ne kaat diya! '+NAMES[victims[0].player]+' ki goti wapas ghar',pl);say(nameHi(pl)+' ने '+nameHi(victims[0].player)+' की गोटी काट दी',nameEn(pl)+' captured a '+nameEn(victims[0].player)+' token',pl);
        for(var i=0;i<victims.length;i++){await flyHome(victims[i]);}
        view.follow=tk;
      }
    }
  }
  if(tk.p===56){res.home=true;tone(520,.12,'triangle',.07);tone(780,.2,'triangle',.07);setMsg(NAMES[pl]+' ki goti ghar pahunch gayi!',pl);say(nameHi(pl)+' की गोटी घर पहुँच गई',nameEn(pl)+' token reached home',pl);}
  layout();updateHud();
  await sleep(450);
  view.follow=null;
  await sleep(350);
  return res;
}

/* ---------- turns ---------- */
async function takeTurn(pl){
  var again=true;
  while(again&&!state.over){
    again=false;state.turn=pl;updateHud();
    var roll=await rollDice(pl);
    var opts=movable(pl,roll),tk;
    if(!opts.length){
      logEv({t:'skip',pl:pl,roll:roll});
      setMsg(NAMES[pl]+' ki koi goti nahi chal sakti',pl);
      say(nameHi(pl)+' की कोई गोटी नहीं चल सकती',nameEn(pl)+' has no move',pl);
      await sleep(1100);await hideDice();view.focusHome=null;
      again=(roll===6);
      if(again)logEv({t:'extra',pl:pl,why:'six'});
      continue;
    }
    if(opts.length===1){tk=opts[0];await sleep(450);}
    else if(isHuman(pl)){tk=await pickToken(opts,pl,roll);}
    else{await sleep(700);tk=aiPick(pl,roll,opts);}
    lightCells(trailOf(tk,roll),'trail',true);
    await hideDice();
    view.focusHome=null;
    var res=await moveToken(tk,roll);
    if(tokens.filter(function(t){return t.player===pl&&t.p===56;}).length===4){await declareWin(pl);return;}
    if(roll===6||res.captured||res.home){
      again=true;
      logEv({t:'extra',pl:pl,why:roll===6?'six':res.captured?'capture':'home'});
      setMsg(NAMES[pl]+' ko dobara chance',pl);say(nameHi(pl)+' को दोबारा मौका',nameEn(pl)+' gets another turn',pl);await sleep(500);
    }
  }
}
async function declareWin(pl){
  state.over=true;state.winner=pl;updateHud();
  logEv({t:'win',pl:pl});
  tone(523,.15,'triangle',.08);tone(659,.15,'triangle',.08);tone(784,.3,'triangle',.08);
  setMsg(NAMES[pl]+' jeet gaya!',pl);say(nameHi(pl)+' जीत गया!',nameEn(pl)+' wins the game!',pl);
  await sleep(1400);
  document.getElementById('winTitle').textContent=NAMES[pl]+' jeet gaya!';
  document.getElementById('winText').textContent=isHuman(pl)?'Badhai ho, tumhari team pehle ghar pahunchi.':'Chaaron goti ghar pahunch gayi.';
  document.getElementById('win').hidden=false;
}
async function runGame(){
  try{
    while(!state.over){
      await takeTurn(state.turn);
      if(state.over)break;
      state.turn=(state.turn+1)%4;
    }
  }catch(e){if(e!==CANCEL)console.error(e);}
}
function reset(ps,turn){
  if(!Array.isArray(ps))ps=null;
  gen++;
  assignCharacters();lightsClear();view.focusHome=null;
  logEv({t:'reset',ps:ps,turn:(ps&&turn!==undefined)?turn:0});
  if(pending){var pr=pending.rej;pending=null;pr(CANCEL);}
  tokens.forEach(function(t,i){t.p=ps?ps[i]:-1;t.moving=false;t.selectable=false;t.rig.rotation.set(0,0,0);t.rig.scale.set(1,1,1);t.group.rotation.y=0;});
  state.over=false;state.winner=-1;state.turn=(ps&&turn!==undefined)?turn:0;
  document.getElementById('win').hidden=true;
  dice.visible=false;dice.scale.setScalar(1);badge.classList.remove('rolling');badge.textContent='-';view.follow=null;
  layout(true);updateHud();
  setMsg('Khel shuru',0);
  runGame();
}

/* ---------- controls ---------- */
bAuto=document.getElementById('bAuto');bZoom=document.getElementById('bZoom');var bSound=document.getElementById('bSound');
function syncButtons(){
  bAuto.setAttribute('aria-pressed',String(state.auto));
  bZoom.setAttribute('aria-pressed',String(view.zoomOn));
  bSound.setAttribute('aria-pressed',String(soundOn));
}
bAuto.addEventListener('click',function(){
  state.auto=!state.auto;syncButtons();
  if(state.auto&&pending){var p=pending;p.res(aiPick(p.pl,p.roll,p.opts));}
});
bZoom.addEventListener('click',function(){view.zoomOn=!view.zoomOn;syncButtons();});
bSound.addEventListener('click',function(){soundOn=!soundOn;if(!soundOn){try{speechSynthesis.cancel();}catch(e){}}syncButtons();});
var bVoice=document.getElementById('bVoice');
var VOICE_LABEL={off:'Bolna: Off',hi:'Bolna: हिन्दी',en:'Bolna: English'};
function setVoice(l){
  voiceLang=l;bVoice.textContent=VOICE_LABEL[l];bVoice.setAttribute('aria-pressed',String(l!=='off'));
  if(l==='off'){try{speechSynthesis.cancel();}catch(e){}}
  else{var was=soundOn;soundOn=true;say('आवाज़ चालू। हिन्दी में बोलूँगा','Voice on. I will speak in English');soundOn=was;}
}
bVoice.addEventListener('click',function(){setVoice(voiceLang==='off'?'hi':voiceLang==='hi'?'en':'off');});
document.getElementById('bNew').addEventListener('click',function(){reset();});
document.getElementById('again').addEventListener('click',function(){reset();});
function begin(auto){
  if(state.started)return;
  state.auto=auto;
  try{actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.resume)actx.resume();}catch(e){}
  document.getElementById('start').hidden=true;
  state.started=true;view.az=0;syncButtons();reset();
}
document.getElementById('playHuman').addEventListener('click',function(){begin(false);});
document.getElementById('playAuto').addEventListener('click',function(){begin(true);});

var ptrs=new Map(),moved=0,pinch0=0;
function pdist(){var a=Array.from(ptrs.values());return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;}
canvas.addEventListener('pointerdown',function(e){
  try{canvas.setPointerCapture(e.pointerId);}catch(err){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)moved=0;
  if(ptrs.size===2)pinch0=pdist();
});
canvas.addEventListener('pointermove',function(e){
  var p=ptrs.get(e.pointerId);if(!p)return;
  var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===1){
    moved+=Math.abs(dx)+Math.abs(dy);
    if(state.started){view.az-=dx*.006;view.elev=clamp(view.elev+dy*.004,.6,1.3);}
  }else if(ptrs.size===2){
    var d=pdist();view.zoomMul=clamp(view.zoomMul*pinch0/d,.55,1.25);pinch0=d;moved+=20;
  }
});
canvas.addEventListener('pointerup',function(e){
  var had=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);
  if(had&&ptrs.size===0&&moved<8)handleTap(e);
});
canvas.addEventListener('pointercancel',function(e){ptrs.delete(e.pointerId);});
canvas.addEventListener('wheel',function(e){e.preventDefault();view.zoomMul=clamp(view.zoomMul*Math.exp(e.deltaY*.001),.55,1.25);},{passive:false});

/* ---------- main loop ---------- */
layout(true);updateHud();syncButtons();
var raf=(T&&T.raf)||window.requestAnimationFrame.bind(window);
var last=null;
function frame(now){
  raf(frame);
  if(last===null)last=now;
  var dt=Math.min((now-last)/1000,.05)*((T&&T.speed)||1);last=now;time+=dt;
  runAnims(dt);updateTokens(dt);updateLights(dt);updateCamera(dt);
  renderer.render(scene,cam);
  if(T&&T.onFrame)T.onFrame(dt);
}
raf(frame);

if(T){
  T.api={
    tokens:tokens,state:state,view:view,cur:cur,cam:cam,dice:dice,badge:badge,
    PATH:PATH,HOME:HOME,START:START,SAFE:SAFE,BASE_CELLS:BASE_CELLS,NORMAL:NORMAL,
    ROSTER:ROSTER,assignCharacters:assignCharacters,lit:litCells,voiceLang:function(){return voiceLang;},tiles:tiles,ring:ringMesh,ringT:ringT,
    anims:function(){return anims.length;},
    pending:function(){return pending?{pl:pending.pl,roll:pending.roll,idx:pending.opts.map(function(t){return t.idx;})}:null;},
    posOf:posOf,movable:movable,tokensAt:tokensAt,
    setup:function(ps,turn){state.started=true;document.getElementById('start').hidden=true;reset(ps,turn);},
    project:function(v){
      var tan=Math.tan(cam.fov*Math.PI/360),f=new V3().copy(cur.target).sub(cam.position).normalize();
      var r=new V3(f.z*-1,0,f.x).normalize(),u=new V3().crossVectors(r,f);
      var d=new V3().copy(v).sub(cam.position),z=d.dot(f),x=d.dot(r),y=d.dot(u);
      var rc=canvas.getBoundingClientRect();
      return {x:rc.left+(x/(z*tan*cam.aspect)*.5+.5)*rc.width,y:rc.top+(.5-y/(z*tan)*.5)*rc.height,z:z};
    }
  };
}
})();
</script>
