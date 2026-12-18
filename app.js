(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* header solid on scroll */
var header = document.querySelector("header");
function onScroll(){ if(header) header.classList.toggle("solid", window.scrollY > window.innerHeight * 0.72); }
window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

/* jar menu */
var overlay = document.getElementById("menuOverlay");
var openBtn = document.getElementById("jarMenuBtn");
var closeBtn = document.getElementById("menuCloseBtn");
function setMenu(open){
  if(!overlay) return;
  overlay.classList.toggle("open", open);
  overlay.setAttribute("aria-hidden", String(!open));
  if(openBtn) openBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
  if(open && closeBtn) closeBtn.focus();
}
if(openBtn) openBtn.addEventListener("click", function(){ setMenu(true); });
if(closeBtn) closeBtn.addEventListener("click", function(){ setMenu(false); if(openBtn) openBtn.focus(); });
document.addEventListener("keydown", function(e){ if(e.key === "Escape") setMenu(false); });
if(overlay) overlay.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });

/* cart */
var count = parseInt(localStorage.getItem("ilewa-cart") || "0", 10) || 0;
var toast = document.getElementById("toast");
var toastTimer;
function paintCart(){ document.querySelectorAll(".cart-count").forEach(function(el){ el.textContent = count; }); }
function showToast(msg){
  if(!toast) return;
  toast.textContent = msg; toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 2600);
}
function addToCart(name, qty){
  count += qty;
  localStorage.setItem("ilewa-cart", String(count));
  paintCart();
  showToast(name + " added to your cart");
  document.querySelectorAll(".cart-btn").forEach(function(b){
    b.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}], {duration:380, easing:"ease-out"});
  });
}
paintCart();
document.querySelectorAll("[data-add]").forEach(function(btn){
  btn.addEventListener("click", function(){ addToCart(btn.getAttribute("data-add"), 1); });
});
document.querySelectorAll(".cart-btn").forEach(function(b){
  b.addEventListener("click", function(){
    showToast(count === 0 ? "Your cart is empty. The butter is waiting." :
      count + (count === 1 ? " jar" : " jars") + " in your cart. Pay on delivery in Ibadan.");
  });
});

/* scent selector */
var SCENTS = {
  original:{name:"Original", notes:"Unscented, just warm shea and a hint of coconut. The one most first-time buyers come back for.", price:8500, bg:"#f3e7d3", stage:"radial-gradient(circle at 50% 38%,#fff8ec,#ecd9ba)"},
  vanilla:{name:"Vanilla Amber", notes:"Madagascar vanilla folded into warm amber. Smells like being hugged by somebody who bakes.", price:9000, bg:"#f6e8cf", stage:"radial-gradient(circle at 50% 38%,#fff6e2,#f0d9a8)"},
  plum:{name:"Midnight Plum", notes:"Dark plum and a little musk. The evening jar, for skin that has somewhere to be.", price:9500, bg:"#eadfe4", stage:"radial-gradient(circle at 50% 38%,#fdf2f5,#dfc3d2)"},
  forest:{name:"Forest Rain", notes:"Green leaves after rain, vetiver underneath. Clean, calm, never loud.", price:9000, bg:"#e3ead9", stage:"radial-gradient(circle at 50% 38%,#f4f9ec,#c8d8b2)"}
};
var scentSection = document.getElementById("scents");
function naira(n){ return "₦" + n.toLocaleString("en-NG"); }
document.querySelectorAll("[data-scent]").forEach(function(pill){
  pill.addEventListener("click", function(){
    var key = pill.getAttribute("data-scent"), s = SCENTS[key];
    if(!s) return;
    document.querySelectorAll("[data-scent]").forEach(function(p){ p.classList.toggle("active", p === pill); });
    var nameEl = document.getElementById("scentName"),
        notesEl = document.getElementById("scentNotes"),
        priceEl = document.getElementById("scentPrice"),
        stageEl = document.getElementById("scentStage"),
        addEl = document.getElementById("scentAdd");
    if(nameEl) nameEl.textContent = s.name;
    if(notesEl) notesEl.textContent = s.notes;
    if(priceEl) priceEl.textContent = naira(s.price) + " · 200g";
    if(stageEl) stageEl.style.background = s.stage;
    if(scentSection) scentSection.style.background = s.bg;
    if(addEl) addEl.setAttribute("data-add", "ILEWA " + s.name);
    var jar = document.getElementById("scentJar");
    if(jar && window.gsap && !reduced) gsap.fromTo(jar, {rotation:-6, scale:.94}, {rotation:0, scale:1, duration:.7, ease:"elastic.out(1,.55)"});
  });
});
var scentAdd = document.getElementById("scentAdd");
if(scentAdd) scentAdd.addEventListener("click", function(){ addToCart(scentAdd.getAttribute("data-add") || "ILEWA Original", 1); });

/* buy card */
var sizePrice = 8500, sizeLabel = "200g", qty = 1;
var totalEl = document.getElementById("buyTotal"), qtyEl = document.getElementById("qtyOut");
function paintBuy(){ if(totalEl) totalEl.textContent = naira(sizePrice * qty); if(qtyEl) qtyEl.textContent = qty; }
document.querySelectorAll("[data-size]").forEach(function(pill){
  pill.addEventListener("click", function(){
    document.querySelectorAll("[data-size]").forEach(function(p){ p.classList.toggle("active", p === pill); });
    sizePrice = parseInt(pill.getAttribute("data-price"), 10);
    sizeLabel = pill.getAttribute("data-size");
    paintBuy();
  });
});
var minus = document.getElementById("qtyMinus"), plus = document.getElementById("qtyPlus");
if(minus) minus.addEventListener("click", function(){ qty = Math.max(1, qty - 1); paintBuy(); });
if(plus) plus.addEventListener("click", function(){ qty = Math.min(24, qty + 1); paintBuy(); });
var buyAdd = document.getElementById("buyAdd");
if(buyAdd) buyAdd.addEventListener("click", function(){ addToCart(qty + " x ILEWA Original " + sizeLabel, qty); });
paintBuy();

/* faq */
document.querySelectorAll(".faq").forEach(function(item){
  var btn = item.querySelector("button"), ans = item.querySelector(".ans");
  if(!btn || !ans) return;
  btn.addEventListener("click", function(){
    var open = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    ans.style.maxHeight = open ? ans.scrollHeight + "px" : "0px";
  });
});

/* motion */
if(!window.gsap){ document.documentElement.classList.add("no-gsap"); return; }
gsap.registerPlugin(ScrollTrigger);
if(reduced){ gsap.set(".reveal", {opacity:1, y:0}); return; }

gsap.utils.toArray(".reveal").forEach(function(el){
  gsap.to(el, {opacity:1, y:0, duration:.95, ease:"power3.out",
    scrollTrigger:{trigger:el, start:"top 88%"}});
});
gsap.utils.toArray("[data-count]").forEach(function(el){
  var end = parseFloat(el.getAttribute("data-count")), dec = el.getAttribute("data-dec") ? 1 : 0;
  var obj = {v:0};
  gsap.to(obj, {v:end, duration:1.8, ease:"power2.out",
    scrollTrigger:{trigger:el, start:"top 90%"},
    onUpdate:function(){
      el.textContent = dec ? obj.v.toFixed(1) : Math.round(obj.v).toLocaleString("en-NG") + (el.getAttribute("data-suffix") || "");
    }});
});
var texBg = document.querySelector(".texture .bg");
if(texBg) gsap.fromTo(texBg, {yPercent:-7}, {yPercent:7, ease:"none",
  scrollTrigger:{trigger:".texture", start:"top bottom", end:"bottom top", scrub:true}});

/* follower jar: enters at second section, peeks from edges, never narrows layout */
var follower = document.getElementById("follower");
var journey = document.querySelector("[data-journey]");
if(follower && journey){
  var vw = function(){ return window.innerWidth; };
  var peek = function(){ return vw() < 700 ? 14 : -30; }; /* mobile peeks from edge, desktop travels fully inside the margin */
  gsap.set(follower, {x: peek(), rotation:7, autoAlpha:0});
  var tl = gsap.timeline({scrollTrigger:{trigger:journey, start:"top 62%", end:"bottom 55%", scrub:1.1}});
  tl.to(follower, {autoAlpha:1, x:peek(), rotation:7, duration:.6, ease:"power2.out"})
    .to(follower, {left:0, right:"auto", x:-peek(), rotation:-8, duration:1.4, ease:"power1.inOut"}, "+=.7")
    .to(follower, {left:"auto", right:0, x:peek(), rotation:8, duration:1.4, ease:"power1.inOut"}, "+=.7")
    .to(follower, {left:0, right:"auto", x:-peek(), rotation:-7, duration:1.4, ease:"power1.inOut"}, "+=.7")
    .to(follower, {left:"auto", right:0, x:peek(), rotation:6, duration:1.4, ease:"power1.inOut"}, "+=.7")
    .to(follower, {autoAlpha:0, y:40, duration:.6, ease:"power2.in"});
  gsap.to(follower, {y:"+=12", duration:2.2, yoyo:true, repeat:-1, ease:"sine.inOut"});
}
})();
