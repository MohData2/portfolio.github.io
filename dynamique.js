(function(){
"use strict";
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
var FINE=matchMedia("(hover:hover) and (pointer:fine)").matches;
var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var histoire=/histoire/.test(location.pathname);
function sur(f){try{f();}catch(e){}}

/* 2. halo qui suit la souris */
sur(function(){
  if(!FINE||RM)return;
  var h=document.createElement("div");h.id="halo";var p=document.createElement("div");p.id="halo-pt";
  document.body.appendChild(h);document.body.appendChild(p);
  var x=0,y=0,hx=0,hy=0,on=false;
  addEventListener("pointermove",function(e){x=e.clientX;y=e.clientY;if(!on){on=true;hx=x;hy=y;h.classList.add("vu");p.classList.add("vu");}
    p.style.transform="translate("+x+"px,"+y+"px)";
    var l=e.target.closest&&e.target.closest("a,button,.mac-card,.noeud,.cj,[role=button],.filter-btn,.battant");
    h.classList.toggle("lien",!!l);},{passive:true});
  document.addEventListener("mouseleave",function(){on=false;h.classList.remove("vu");p.classList.remove("vu");});
  addEventListener("pointerdown",function(){h.classList.add("clic");});
  addEventListener("pointerup",function(){h.classList.remove("clic");});
  var r=0;(function boucle(){hx+=(x-hx)*.2;hy+=(y-hy)*.2;h.style.transform="translate("+hx+"px,"+hy+"px)";r=(Math.abs(x-hx)+Math.abs(y-hy)>.5)?requestAnimationFrame(boucle):0;})();
  addEventListener("pointermove",function(){if(!r)r=requestAnimationFrame(function b(){hx+=(x-hx)*.2;hy+=(y-hy)*.2;h.style.transform="translate("+hx+"px,"+hy+"px)";r=(Math.abs(x-hx)+Math.abs(y-hy)>.5)?requestAnimationFrame(b):0;});},{passive:true});
});

/* 3. boutons magnétiques */
sur(function(){
  if(!FINE||RM)return;
  $(".bouton,.btn-nav,.filter-btn").forEach(function(el){
    el.classList.add("magn");
    el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect();
      var dx=(e.clientX-r.left-r.width/2)/r.width,dy=(e.clientY-r.top-r.height/2)/r.height;
      el.style.transform="translate("+dx*10+"px,"+dy*8+"px)";});
    el.addEventListener("pointerleave",function(){el.style.transform="";});
  });
});

/* 4. cartes : inclinaison 3D + spot lumineux */
sur(function(){
  if(histoire)return;
  $(".mac-card,.skill-block,.stage-big-card").forEach(function(el){
    el.classList.add("spot");
    var tilt=!el.classList.contains("stage-big-card")&&FINE&&!RM;
    if(tilt)el.classList.add("tilt");
    el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect();
      var px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.setProperty("--mx",px*100+"%");el.style.setProperty("--my",py*100+"%");
      if(tilt)el.style.transform="perspective(900px) rotateX("+(.5-py)*7+"deg) rotateY("+(px-.5)*9+"deg) translateY(-4px)";});
    el.addEventListener("pointerleave",function(){if(tilt)el.style.transform="";});
  });
});

/* 5. titres : mots qui montent un à un */
sur(function(){
  if(histoire)return;
  var k=0;
  function cut(n){
    Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var parts=c.nodeValue.split(/(\s+)/),f=document.createDocumentFragment();
        parts.forEach(function(s){
          if(!s)return;
          if(/^\s+$/.test(s)){f.appendChild(document.createTextNode(s));return;}
          var w=document.createElement("span");w.className="mot";var i=document.createElement("i");i.style.setProperty("--k",k++);i.textContent=s;w.appendChild(i);f.appendChild(w);
        });
        c.parentNode.replaceChild(f,c);
      }else if(c.nodeType===1&&c.tagName!=="BR"&&c.tagName!=="SVG"){cut(c);}
    });
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("mots-ok");io.unobserve(e.target);}});},{threshold:.3});
  $("main h1,main h2,.seuil h1,.tete h1,.section-head h2,#parcours h1,h1,h2").forEach(function(h,i,arr){
    if(arr.indexOf(h)!==i||h.dataset.mots||h.closest(".modal,#modal"))return;
    h.dataset.mots=1;k=0;cut(h);io.observe(h);
  });
});

/* 6. chiffres qui comptent */
sur(function(){
  $(".chiffres *").forEach(function(el){
    if(el.children.length)return;
    var m=/^(\D*)(\d+)(.*)$/.exec(el.textContent.trim());
    if(!m||m[2].length>4)return;
    var fin=+m[2];el.dataset.fin=fin;el.dataset.pre=m[1];el.dataset.suf=m[3];
  });
  var els=$("[data-fin]");if(!els.length)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;io.unobserve(e.target);var el=e.target,fin=+el.dataset.fin,t0=performance.now();
    if(RM)return;
    (function f(t){var p=Math.min(1,(t-t0)/1400),v=Math.round(fin*(1-Math.pow(1-p,3)));
      el.textContent=el.dataset.pre+v+el.dataset.suf;if(p<1)requestAnimationFrame(f);})(t0);
  });},{threshold:.6});
  els.forEach(function(el){if(!RM)el.textContent=el.dataset.pre+"0"+el.dataset.suf;io.observe(el);});
});

/* 7. parallaxe : photo d'accueil à la souris, décors au défilement */
sur(function(){
  if(RM)return;
  var hero=document.querySelector(".seuil");
  if(hero&&FINE){
    var ph=hero.querySelectorAll("img,.pro img,.arche,.porte");
    hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();
      var dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;
      ph.forEach(function(el,i){el.style.translate=(-dx*(8+i*4))+"px "+(-dy*(6+i*3))+"px";});});
    hero.addEventListener("pointerleave",function(){ph.forEach(function(el){el.style.translate="";});});
  }
});

/* 8. lien du menu actif selon la section visible */
sur(function(){
  var liens=$("header nav a[href*='#']:not(.btn-nav)");
  if(!liens.length)return;
  var cibles=liens.map(function(a){return document.getElementById(a.getAttribute("href").split("#")[1]);}).filter(Boolean);
  if(!cibles.length)return;
  var cur=document.querySelector("header nav a[aria-current]");
  function m(){var s=scrollY+innerHeight*.35,act=null;cibles.forEach(function(c){if(c.offsetTop<=s)act=c;});
    liens.forEach(function(a){a.classList.toggle("on-s",!!act&&a.getAttribute("href").split("#")[1]===act.id);});
    if(cur)cur.style.opacity=act?".6":"";}
  addEventListener("scroll",m,{passive:true});m();
});

/* 9. étiquette de code qui se tape en boucle */
sur(function(){
  var tag=document.querySelector(".seuil .code-tag");if(!tag||RM)return;
  var mots=["data_analyst.sport()","coach.football(u16)","etudiant.sorbonne_paris_nord()","master.objectif()"];
  var i=0;
  setTimeout(function cycle(){
    var s=mots[i%mots.length],n=0;tag.textContent="";
    var c=document.createElement("span");c.className="curseur";c.innerHTML="&nbsp;";
    (function taper(){tag.textContent=s.slice(0,n);tag.appendChild(c);
      if(n++<s.length)setTimeout(taper,55);else{i++;setTimeout(function(){
        (function eff(){if(n-->0){tag.textContent=s.slice(0,n);tag.appendChild(c);setTimeout(eff,28);}else cycle();})();},2200);}
    })();
  },4500);
});

/* 10. défilement section par section (accueil, ordinateur) : jamais deux sections à moitié */
sur(function(){
  if(!document.documentElement.classList.contains("snap")||!FINE||RM)return;
  var P=[".seuil",".tete#x",null].length&&[document.querySelector(".seuil"),document.querySelector("#parcours>.tete"),document.getElementById("stage"),document.getElementById("sae"),document.getElementById("competences"),document.querySelector("footer")].filter(Boolean);
  var ch=document.querySelector("#parcours .chiffres"),tt=document.querySelector("#parcours>.tete");
  var H=58,lockUntil=0,lastW=0,idle=0;
  function top(e){return e.getBoundingClientRect().top+scrollY;}
  function bot(e){return (e===tt&&ch?ch:e).getBoundingClientRect().bottom+scrollY;}
  function maxY(){return document.documentElement.scrollHeight-innerHeight;}
  function bornes(i){var e=P[i],lo=i?top(e)-H:0,hi=Math.max(lo,bot(e)-innerHeight);if(i===P.length-1)hi=maxY();return[Math.max(0,lo),Math.min(maxY(),hi)];}
  function va(y){lockUntil=performance.now()+700;scrollTo({top:Math.max(0,Math.min(maxY(),y)),behavior:"smooth"});}
  function courant(){var y=scrollY+H+4,c=0;P.forEach(function(e,i){if(top(e)<=y)c=i;});return c;}
  function recale(){
    var y=scrollY,best=null,bd=1e9;
    for(var i=0;i<P.length;i++){var b=bornes(i);if(y>=b[0]-2&&y<=b[1]+2)return;
      var t=y<b[0]?b[0]:b[1],d=Math.abs(t-y);if(d<bd){bd=d;best=t;}}
    if(best!==null)va(best);
  }
  addEventListener("scroll",function(){clearTimeout(idle);idle=setTimeout(function(){if(performance.now()>lockUntil)recale();},140);},{passive:true});
  addEventListener("resize",function(){clearTimeout(idle);idle=setTimeout(recale,200);});
  addEventListener("wheel",function(e){
    if(e.ctrlKey||document.querySelector(".modal.open,#modal.open,.modal[style*='flex'],.modal-overlay.open"))return;
    var dy=e.deltaY;if(Math.abs(dy)<2)return;
    var now=performance.now(),gap=now-lastW;lastW=now;
    var i=courant(),b=bornes(i),y=scrollY;
    var tall=b[1]-b[0]>4;
    if(dy>0&&tall&&y<b[1]-2&&y+dy<b[1]-30)return;      /* défilement normal dans une grande section */
    if(dy<0&&tall&&y>b[0]+2&&y+dy>b[0]+30)return;
    e.preventDefault();
    if(now<lockUntil||gap<70)return;                    /* un geste = une section, l'inertie du pavé est ignorée */
    if(dy>0){
      if(tall&&y<b[1]-2){va(b[1]);return;}
      if(i<P.length-1)va(bornes(i+1)[0]);
    }else{
      if(tall&&y>b[0]+2){va(b[0]);return;}
      if(i>0)va(bornes(i-1)[1]);
    }
  },{passive:false});
  setTimeout(recale,600);
});
})();
