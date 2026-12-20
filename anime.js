/* Animations de la page anime : une scène canvas par personnage, seule la scène ouverte tourne */
(function(){
"use strict";
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
var pans=[].slice.call(document.querySelectorAll(".pan"));
var R=Math.random;
function Scene(pan,type){
  var cv=pan.querySelector("canvas"),c=cv.getContext("2d"),W=0,H=0,P=[],t=0,mx=-1,my=-1,run=false,raf=0,S={};
  function size(){var r=pan.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);}
  var T={
  itachi:{bg:"#141c26",init:function(){P=[];for(var i=0;i<14;i++)P.push({x:R()*W,y:R()*H*.7,v:.6+R()*1.2,s:1+R()*1.3,p:R()*6,f:0,vx:0,vy:0});S.m=0},
    draw:function(){var g=c.createRadialGradient(W*.72,H*.22,10,W*.72,H*.22,W*.5);g.addColorStop(0,"rgba(233,80,47,.45)");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
      c.fillStyle="rgba(235,215,200,.9)";c.beginPath();c.arc(W*.72,H*.22,Math.min(W,H)*.11,0,7);c.fill();
      P.forEach(function(b){var dx=b.x-mx,dy=b.y-my,d=Math.hypot(dx,dy);if(d<130&&mx>=0){b.vx+=dx/d*1.4;b.vy+=dy/d*1.4;}
        b.x+=b.v*2+b.vx;b.y+=Math.sin(t/40+b.p)*.7+b.vy;b.vx*=.94;b.vy*=.94;if(b.x>W+40){b.x=-40;b.y=R()*H*.7}
        var w=Math.sin(t/6+b.p)*10*b.s;c.fillStyle="#050205";c.beginPath();c.moveTo(b.x-14*b.s,b.y+w*.4);c.quadraticCurveTo(b.x-6*b.s,b.y-w-8*b.s,b.x,b.y);c.quadraticCurveTo(b.x+6*b.s,b.y-w-8*b.s,b.x+14*b.s,b.y+w*.4);c.quadraticCurveTo(b.x+4*b.s,b.y+5*b.s,b.x,b.y+8*b.s);c.quadraticCurveTo(b.x-4*b.s,b.y+5*b.s,b.x-14*b.s,b.y+w*.4);c.fill();});
      c.fillStyle="#03050c";c.beginPath();c.moveTo(W*.28,H);c.quadraticCurveTo(W*.62,H*.72,W,H*.62);c.lineTo(W,H);c.fill();c.strokeStyle="#e9502f";c.lineWidth=3;c.beginPath();c.moveTo(W*.28,H);c.quadraticCurveTo(W*.62,H*.72,W,H*.62);c.stroke();}},
  marco:{bg:"#04101f",init:function(){P=[]},
    draw:function(){if(P.length<150)for(var k=0;k<3;k++)P.push({x:(mx>=0&&R()<.5?mx:W*.5)+(R()-.5)*W*.6,y:H+10,vy:1.6+R()*3,r:16+R()*34,l:1,dx:(R()-.5)*.6});
      c.globalCompositeOperation="lighter";
      for(var i=P.length-1;i>=0;i--){var p=P[i];p.y-=p.vy;p.x+=p.dx+Math.sin(t/20+i)*.5;p.l-=.006;p.r*=.995;if(p.l<=0){P.splice(i,1);continue}
        var g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);var m=p.l>.5;g.addColorStop(0,m?"rgba(60,160,255,"+p.l*.5+")":"rgba(255,200,110,"+p.l*.45+")");g.addColorStop(1,"rgba(20,80,200,0)");c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}
      c.globalCompositeOperation="source-over";}},
  nagi:{bg:"#050b24",init:function(){S.b={x:W*.5,y:H*.5,vx:0,vy:0};S.tr=[]},
    draw:function(){var b=S.b;c.strokeStyle="rgba(120,160,255,.14)";c.lineWidth=1;for(var i=0;i<8;i++){c.beginPath();c.moveTo(0,H*(.2+i*.1));c.lineTo(W,H*(.2+i*.1));c.stroke()}
      var tx=mx>=0?mx:W*.5+Math.cos(t/60)*W*.25,ty=my>=0?my:H*.45+Math.sin(t/45)*H*.15;
      b.vx+=(tx-b.x)*.012;b.vy+=(ty-b.y)*.012;b.vx*=.88;b.vy*=.88;b.x+=b.vx;b.y+=b.vy;S.tr.push([b.x,b.y]);if(S.tr.length>26)S.tr.shift();
      S.tr.forEach(function(q,i){c.fillStyle="rgba(120,170,255,"+i/90+")";c.beginPath();c.arc(q[0],q[1],3+i*.25,0,7);c.fill()});
      var r=34;c.save();c.translate(b.x,b.y);c.rotate(t/30);c.fillStyle="#f4f7ff";c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle="#0a1030";for(var k=0;k<5;k++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(r*.45,0);c.lineTo(r*.8,r*.22);c.lineTo(r*.8,-r*.22);c.fill()}c.beginPath();c.arc(0,0,r*.28,0,7);c.fill();c.restore();}},
  aomine:{bg:"#050818",init:function(){S.f=0;S.bolts=[]},
    draw:function(){var g=c.createLinearGradient(0,H,0,0);g.addColorStop(0,"rgba(30,80,255,.35)");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
      var bx=W*.5+Math.sin(t/25)*W*.12,by=H*.62+Math.abs(Math.sin(t/14))*-H*.22;c.fillStyle="#e86a1f";c.beginPath();c.arc(bx,by,40,0,7);c.fill();c.strokeStyle="#2a1005";c.lineWidth=2;c.beginPath();c.arc(bx,by,40,0,7);c.moveTo(bx-40,by);c.lineTo(bx+40,by);c.moveTo(bx,by-40);c.lineTo(bx,by+40);c.stroke();
      if(R()<(mx>=0?.25:.05)){var x=mx>=0?mx:R()*W,pts=[[x,0]],y=0;while(y<H){y+=30+R()*40;pts.push([x+(R()-.5)*60,y])}S.bolts.push({p:pts,l:1})}
      for(var i=S.bolts.length-1;i>=0;i--){var o=S.bolts[i];o.l-=.07;if(o.l<=0){S.bolts.splice(i,1);continue}c.strokeStyle="rgba(150,200,255,"+o.l+")";c.lineWidth=2.5*o.l;c.shadowColor="#4aa0ff";c.shadowBlur=14;c.beginPath();o.p.forEach(function(q,j){j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke();c.shadowBlur=0}}},
  gohan:{bg:"#120d02",init:function(){P=[]},
    draw:function(){var cx=mx>=0?mx:W*.5;for(var k=0;k<6;k++)P.push({x:cx+(R()-.5)*W*.5,y:H+6,vy:2.5+R()*4,l:1,w:1.5+R()*3});
      c.globalCompositeOperation="lighter";for(var i=P.length-1;i>=0;i--){var p=P[i];p.y-=p.vy;p.l-=.012;if(p.l<=0){P.splice(i,1);continue}c.strokeStyle="rgba(255,"+(190+p.l*50|0)+",60,"+p.l*.8+")";c.lineWidth=p.w;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.sin(t/10+i)*3,p.y+30+p.vy*6);c.stroke()}
      var g=c.createRadialGradient(W*.5,H,0,W*.5,H,H*.9);g.addColorStop(0,"rgba(255,210,70,"+(.3+Math.sin(t/8)*.08)+")");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
      if(R()<.05){c.strokeStyle="rgba(255,255,200,.9)";c.lineWidth=2;c.beginPath();var x=R()*W,y=H*.2;c.moveTo(x,y);for(var j=0;j<6;j++){x+=(R()-.5)*40;y+=18+R()*20;c.lineTo(x,y)}c.stroke()}
      c.globalCompositeOperation="source-over";}}
  }[type];
  function frame(){t++;c.fillStyle=T.bg;c.globalAlpha=type==="marco"||type==="gohan"||type==="nagi"?.35:1;if(type==="itachi"||type==="aomine")c.globalAlpha=type==="aomine"?.28:.4;c.fillRect(0,0,W,H);c.globalAlpha=1;T.draw();if(run)raf=requestAnimationFrame(frame);}
  function fond(){c.setTransform(1,0,0,1,0,0);c.fillStyle=T.bg;c.fillRect(0,0,cv.width,cv.height);size();}
  this.start=function(){if(run||RM)return;run=true;raf=requestAnimationFrame(frame);};
  this.stop=function(){run=false;cancelAnimationFrame(raf);};
  pan.addEventListener("pointermove",function(e){var r=pan.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;},{passive:true});
  pan.addEventListener("pointerleave",function(){mx=-1;my=-1;});
  new ResizeObserver(function(){size();T.init();}).observe(pan);
  size();T.init();c.fillStyle=T.bg;c.fillRect(0,0,W,H);for(var i=0;i<(RM?40:20);i++){if(RM||i<12)T.draw();}
  this.t=T;
}
/* images optionnelles : images/anime/<nom>.jpg|png|webp ; si absentes, seul le symbole animé s'affiche */
pans.forEach(function(p){
  var im=p.querySelector(".perso-img"),base=p.dataset.img,ex=["jpg","png","webp","jpeg"],i=0;if(!im||!base)return;
  (function essai(){if(i>=ex.length)return;var u=base+"."+ex[i++],t=new Image();t.onload=function(){im.src=u;im.hidden=false;};t.onerror=essai;t.src=u;})();
  p.addEventListener("pointermove",function(e){var r=p.getBoundingClientRect();im.style.setProperty("--px",((e.clientX-r.left)/r.width-.5)*-18+"px");im.style.setProperty("--py",((e.clientY-r.top)/r.height-.5)*-12+"px");},{passive:true});
});
var sc=pans.map(function(p){return new Scene(p,p.dataset.scene);});
function ouvre(i){pans.forEach(function(p,k){var on=k===i;p.classList.toggle("on",on);p.setAttribute("aria-expanded",on);on?sc[k].start():sc[k].stop();});}
var lx=-1,ly=-1,tm=0;
pans.forEach(function(p,i){
  p.addEventListener("click",function(){ouvre(i);});
  p.addEventListener("pointermove",function(e){
    if(e.pointerType!=="mouse"||p.classList.contains("on"))return;
    /* seulement si la souris bouge vraiment : évite qu'un panneau qui s'ouvre en rouvre un autre sous le curseur */
    if(Math.hypot(e.clientX-lx,e.clientY-ly)<4&&lx>=0)return;
    clearTimeout(tm);tm=setTimeout(function(){if(p.matches(":hover"))ouvre(i);},160);
  },{passive:true});
  p.addEventListener("pointerleave",function(){clearTimeout(tm);});
});
addEventListener("pointermove",function(e){lx=e.clientX;ly=e.clientY;},{passive:true});
ouvre(0);
})();
