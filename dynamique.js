(function(){
"use strict";
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
var FINE=matchMedia("(hover:hover) and (pointer:fine)").matches;
var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var histoire=/histoire/.test(location.pathname);
function sur(f){try{f();}catch(e){}}

/* 1. barre de progression */
sur(function(){
  var b=document.createElement("div");b.id="prog";document.body.appendChild(b);
  var t=false;
  function m(){t=false;var h=document.documentElement.scrollHeight-innerHeight;b.style.transform="scaleX("+(h>0?Math.min(1,scrollY/h):0)+")";}
  addEventListener("scroll",function(){if(!t){t=true;requestAnimationFrame(m);}},{passive:true});m();
});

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
  (function boucle(){hx+=(x-hx)*.18;hy+=(y-hy)*.18;h.style.transform="translate("+hx+"px,"+hy+"px)";requestAnimationFrame(boucle);})();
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
  var fl=$(".decor,.grande-frise");fl.forEach(function(e){e.classList.add("flotte");});
  var t=false;
  function m(){t=false;fl.forEach(function(e){var r=e.getBoundingClientRect();
    if(r.bottom<-200||r.top>innerHeight+200)return;e.style.translate="0 "+(r.top*-.06).toFixed(1)+"px";});}
  addEventListener("scroll",function(){if(!t){t=true;requestAnimationFrame(m);}},{passive:true});m();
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
  var ids=[".seuil","#parcours","#stage","#sae","#competences","footer"];
  var P=ids.map(function(s){return document.querySelector(s);}).filter(Boolean);
  var ch=document.querySelector("#parcours .chiffres");
  var tt=document.querySelector("#parcours>.tete");
  if(tt)P[1]=tt;
  var H=58,lock=false;
  function top(e){return e.getBoundingClientRect().top+scrollY;}
  function bot(e){return (e===tt&&ch?ch:e).getBoundingClientRect().bottom+scrollY;}
  function maxY(){return document.documentElement.scrollHeight-innerHeight;}
  function va(y){lock=true;scrollTo({top:Math.max(0,Math.min(maxY(),y)),behavior:"smooth"});setTimeout(function(){lock=false;},750);}
  function courant(){var y=scrollY+H+4,c=0;P.forEach(function(e,i){if(top(e)<=y)c=i;});return c;}
  addEventListener("wheel",function(e){
    if(e.ctrlKey||document.querySelector(".modal.open,#modal.open,.modal[style*='flex'],.modal-overlay.open"))return;
    var dy=e.deltaY;if(Math.abs(dy)<4)return;
    e.preventDefault();if(lock)return;
    var i=courant(),p=P[i];
    if(dy>0){
      var rest=bot(p)-(scrollY+innerHeight);
      if(rest>2&&rest>dy){scrollBy(0,dy);return;}
      if(rest>2){va(bot(p)-innerHeight);return;}
      if(i<P.length-1){var n=P[i+1];va(n===P[P.length-1]?maxY():top(n)-H);}
    }else{
      var haut=scrollY+H-top(p);
      if(haut>2&&haut>-dy+2){scrollBy(0,dy);return;}
      if(haut>2){va(i?top(p)-H:0);return;}
      if(i>0){var q=P[i-1],h=bot(q)-top(q);va(h>innerHeight-H?bot(q)-innerHeight:(i-1?top(q)-H:0));}
    }
  },{passive:false});
});
})();
