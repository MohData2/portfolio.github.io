/* Menu mobile accessible + confort de navigation */
(function(){
"use strict";
var h=document.querySelector("header"),nav=h&&h.querySelector("nav");
if(h&&nav){
  var b=document.createElement("button");b.className="burger";b.type="button";b.setAttribute("aria-label","Ouvrir le menu");b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","menu-nav");b.innerHTML="<span></span>";
  nav.id="menu-nav";h.insertBefore(b,nav);
  function set(o){nav.classList.toggle("ouvert",o);b.setAttribute("aria-expanded",o);b.setAttribute("aria-label",o?"Fermer le menu":"Ouvrir le menu");}
  b.addEventListener("click",function(){set(!nav.classList.contains("ouvert"));});
  nav.addEventListener("click",function(e){if(e.target.closest("a"))set(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nav.classList.contains("ouvert")){set(false);b.focus();}});
  document.addEventListener("click",function(e){if(!h.contains(e.target))set(false);});
  addEventListener("resize",function(){if(innerWidth>760)set(false);});
}
/* images hors écran : chargement différé et décodage asynchrone */
[].forEach.call(document.querySelectorAll("img:not([loading])"),function(i,k){if(i.closest(".tete,.seuil,.pro,header"))return;i.loading="lazy";i.decoding="async";});
})();
