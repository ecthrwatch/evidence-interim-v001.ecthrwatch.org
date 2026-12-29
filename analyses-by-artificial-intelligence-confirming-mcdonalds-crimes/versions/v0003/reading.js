'use strict';
const el=k=>document.getElementById(k);
const pr=el('print');
pr.hidden=false;
pr.onclick=()=>window.print();
const copy=el('copy');
if(copy){
 copy.hidden=false;
 copy.onclick=async()=>{
 const txt=[el('brief').innerText,...Array.from(document.querySelectorAll('section.row[id^=s] aside a')).map(a=>a.href)].join('\n');
 try {await navigator.clipboard.writeText(txt);el('feedback').innerText=copy.dataset.success;}
 catch { window.prompt(copy.innerText,txt); }
 };
}
const refs=document.querySelectorAll('article a[href^="#user-content-fn-"]');
if(el('fn')) for(const a of refs){
 const show=()=>{const n=el(decodeURIComponent(a.hash.slice(1)));if(n){el('fn').innerText=n.innerText;el('fn').hidden=false;}};
 a.addEventListener('focus',show);a.addEventListener('mouseenter',show);
}
const controls=Array.from(document.querySelectorAll('nav li a[href^="#"]'));
const parts=controls.map(a=>el(decodeURIComponent(a.hash.slice(1))));
function mark(){
 let n=0;
 parts.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.3)n=i;});
 controls.forEach((a,i)=>a.classList.toggle('active',i===n));
}
window.addEventListener('scroll',mark,{passive:true});mark();
window.addEventListener('beforeprint',()=>{document.querySelectorAll('article img').forEach(i=>i.loading='eager');});
