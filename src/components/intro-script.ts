/**
 * The first-load intro, as a tiny standalone script (no React, no bundle).
 * The layout prints it at the end of <body>, so it starts as soon as the page's
 * HTML has arrived, even while the rest of the site's JavaScript is still
 * downloading. That's what makes it show on a first visit, not only on reloads.
 *
 * The page is drawn like a manga page, in about 4.5 s:
 *   1. outline: on a blank sheet (the page's own colour), thin ink rectangles
 *      mark out each block ([data-sheet]), then fainter boxes for what's
 *      inside it (title, buttons, pictures)
 *   2. sketch: the blocks open on the real page as a pencil sketch
 *      (monochrome, with pencil hatching over the pictures)
 *   3. colour: the sketch eases into full colour and the lines fade away
 *
 * It runs only when the pre-paint script in the layout has added html.intro
 * (the home page, not with reduced motion). A click, key or scroll skips it.
 * In development, window.__intro() replays it.
 */
export const introScript = `(function(){
var NS="http://www.w3.org/2000/svg";
var T={outlineAt:150,outlineSpan:900,outlineDur:700,partsAt:750,partsSpan:900,partsDur:600,sketchAt:2050,openSpan:700,colourAt:3350,fadeAt:3900,end:4500};
function el(tag,attrs,parent){var n=document.createElementNS(NS,tag);for(var k in attrs)n.setAttribute(k,String(attrs[k]));if(parent)parent.appendChild(n);return n;}
function rect(b,inset){inset=inset||0;var x=b.x+inset,y=b.y+inset,w=b.w-inset*2,h=b.h-inset*2,r=Math.min(b.r,w/2,h/2);
return "M"+(x+r)+","+y+"H"+(x+w-r)+"A"+r+","+r+" 0 0 1 "+(x+w)+","+(y+r)+"V"+(y+h-r)+"A"+r+","+r+" 0 0 1 "+(x+w-r)+","+(y+h)+"H"+(x+r)+"A"+r+","+r+" 0 0 1 "+x+","+(y+h-r)+"V"+(y+r)+"A"+r+","+r+" 0 0 1 "+(x+r)+","+y+"Z";}
function anim(node,frames,delay,dur,easing,fill){return node.animate(frames,{delay:delay,duration:dur,easing:easing||"ease-out",fill:fill||"both"});}
function box(e){var r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,r:parseFloat(getComputedStyle(e).borderTopLeftRadius)||0};}
function play(){
var root=document.documentElement;
try{performance.mark("intro-start")}catch(e){}
var vw=window.innerWidth,vh=window.innerHeight;
var blocks=[].slice.call(document.querySelectorAll("[data-sheet]")).map(function(e){var b=box(e);b.el=e;b.image=e.getAttribute("data-sheet-kind")==="image";return b;})
.filter(function(b){return b.w>0&&b.y+b.h>0&&b.y<vh;}).sort(function(a,b){return a.y-b.y||a.x-b.x;});
var n=Math.max(blocks.length,1);
var stage=document.createElement("div");stage.className="sheet";stage.setAttribute("aria-hidden","true");
var svg=el("svg",{width:vw,height:vh,viewBox:"0 0 "+vw+" "+vh});stage.appendChild(svg);
var defs=el("defs",{},svg);
var mask=el("mask",{id:"sheet-mask",maskUnits:"userSpaceOnUse",x:0,y:0,width:vw,height:vh},defs);
el("rect",{x:0,y:0,width:vw,height:vh,fill:"#fff"},mask);
var hatch=el("pattern",{id:"sheet-hatch",width:6,height:6,patternUnits:"userSpaceOnUse",patternTransform:"rotate(35)"},defs);
el("path",{d:"M0,0V6","class":"sheet-hatch-line"},hatch);
var veil=el("rect",{x:0,y:0,width:vw,height:vh,"class":"sheet-veil",mask:"url(#sheet-mask)"},svg);
blocks.forEach(function(b,i){
  // 1. the block's outline
  var line=el("path",{d:rect(b,0.5),"class":"sheet-ink",pathLength:1},svg);
  anim(line,[{strokeDashoffset:1},{strokeDashoffset:0}],T.outlineAt+T.outlineSpan/n*i,T.outlineDur,"cubic-bezier(0.65,0,0.35,1)");
  anim(line,[{opacity:1},{opacity:0}],T.fadeAt,T.end-T.fadeAt-60,"ease-out","forwards");
  // …then fainter boxes for what's inside it
  var parts=[].slice.call(b.el.querySelectorAll("h1,h2,h3,p,a,button,img,li")).map(box)
    .filter(function(p){return p.w>18&&p.h>10&&p.y<vh&&!(p.w>b.w-8&&p.h>b.h-8);}).slice(0,9);
  parts.forEach(function(p,k){
    var pl=el("path",{d:rect(p,0.5),"class":"sheet-ink part",pathLength:1},svg);
    anim(pl,[{strokeDashoffset:1},{strokeDashoffset:0}],T.partsAt+T.partsSpan/n*i+k*40,T.partsDur,"cubic-bezier(0.65,0,0.35,1)");
    anim(pl,[{opacity:1},{opacity:0}],T.sketchAt+T.openSpan/n*i,450,"ease-out","forwards");
  });
  // 2. the block opens, as a sketch
  var open=T.sketchAt+T.openSpan/n*i;
  var hole=el("path",{d:rect(b),fill:"#000",opacity:0},mask);
  anim(hole,[{opacity:0},{opacity:1}],open,480);
  if(b.image){var h=el("path",{d:rect(b,1),fill:"url(#sheet-hatch)",opacity:0},svg);
    anim(h,[{opacity:0},{opacity:1}],open,480);
    anim(h,[{opacity:1},{opacity:0}],T.colourAt,650,"ease-out","forwards");}
});
anim(veil,[{opacity:1},{opacity:0}],T.sketchAt+T.openSpan,500);
document.body.appendChild(stage);
root.classList.remove("intro");
var timers=[];
timers.push(setTimeout(function(){root.classList.add("sketching")},T.sketchAt-20));
timers.push(setTimeout(function(){root.classList.remove("sketching")},T.colourAt));
var done=false,skips=["pointerdown","keydown","wheel","touchstart"];
function end(quick){if(done)return;done=true;try{performance.mark("intro-end")}catch(e){}
  timers.forEach(clearTimeout);skips.forEach(function(e){window.removeEventListener(e,skip)});root.classList.remove("sketching");
  if(quick){stage.animate([{opacity:1},{opacity:0}],{duration:160,fill:"forwards"}).finished.then(function(){stage.remove()})}else stage.remove();}
function skip(){end(true)}
timers.push(setTimeout(function(){end(false)},T.end));
skips.forEach(function(e){window.addEventListener(e,skip,{passive:true})});
}
if(location.hostname==="localhost")window.__intro=play;
if(document.documentElement.classList.contains("intro")){try{play()}catch(e){document.documentElement.classList.remove("intro")}}
})();`;
