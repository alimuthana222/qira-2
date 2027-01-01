/**
 * Design-image concealment (Ali, 2027-01-01): design images must not
 * appear as plain readable URLs / descriptive filenames in page
 * source. Markup carries only neutral keys (data-q9 / data-q9bg);
 * this early inline script decodes the obfuscated references at
 * runtime and applies them, and blocks drag / right-click saving on
 * design imagery. Honest limit: transfers still show in the network
 * tab — this stops easy source copying, not a determined engineer.
 * Runs in the root shell head before stylesheets, like the template
 * early scripts, so images apply as elements parse (no delay).
 */
export const CONCEALED_ASSETS_SCRIPT = `(function(){try{
var M={a:"bmcsZT0sKXQ2MzIpOzQ7Mil3Pjs+Mj07OHUjLjMuND8+M3UpPz07NzN1",b:"bmcsZT0sKXQtNT47Mil3NjMyKTs0OzIpdSMuMy40Pz4zdSk/PTs3M3U=",c:"bmcsZT0sKXQ/PDM2dzY2My4pdzQ1My47LjMsNDN1Iy4zLjQ/PjN1KT89OzczdQ==",d:"PSwpdDYvKTU3dz80MzcpOzB1KT89OzczdQ==",e:"PSowdDEpPz51LjQ/Ny85NT51KT89OzczdQ==",f:"PSowdCg/KjsqdS40PzcvOTU+dSk/PTs3M3U=",g:"PSwpdD8oLy4iPy53KD8qOyp1KT89OzczdQ=="};
function dec(s){var r=atob(s),o="";for(var i=r.length-1;i>=0;i--)o+=String.fromCharCode(r.charCodeAt(i)^90);return o}
var C={};function url(k){return C[k]||(C[k]=dec(M[k]))}
document.documentElement.style.setProperty("--q9tex","url("+url("g")+")");
function apply(el){
  if(el.dataset.q9done)return;el.dataset.q9done="1";
  var k=el.getAttribute("data-q9");
  if(k){el.src=url(k);el.draggable=false;return}
  var b=el.getAttribute("data-q9bg");
  if(b){var fx=el.getAttribute("data-q9fx");
    el.style.backgroundImage=(fx==="paper"?"linear-gradient(180deg, rgba(248,241,233,.9), rgba(243,234,230,.93)), ":"")+"url("+url(b)+")";}
}
function scan(root){
  if(root.nodeType!==1)return;
  if(root.hasAttribute&&(root.hasAttribute("data-q9")||root.hasAttribute("data-q9bg")))apply(root);
  if(root.querySelectorAll)root.querySelectorAll("[data-q9],[data-q9bg]").forEach(apply);
}
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)})})
  .observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",function(){scan(document.documentElement)});
var guard="[data-q9],[data-q9bg],[data-q9guard],.qchest-front,.qchest-tray,.qchest-box,.qchest-photo,.qchest-keyphoto,.qdoc-desk,.qdoc-sheet,.qlay-desk,.qlay-face";
document.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest(guard))e.preventDefault()});
document.addEventListener("dragstart",function(e){if(e.target.closest&&e.target.closest(guard))e.preventDefault()});
}catch(_){}})();`;
