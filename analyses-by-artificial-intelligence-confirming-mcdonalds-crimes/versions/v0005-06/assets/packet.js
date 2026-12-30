(()=>{
const trigger=document.getElementById('packet');
if(!trigger || !window.crypto?.subtle)return;
trigger.hidden=false;
trigger.addEventListener('click',async()=>{
const label=document.getElementById('packet-status');
trigger.disabled=true; label.textContent='Preparing the evidence files…';
try {
const parts=await Promise.all(["UEsDBBQAAAAAAAAAnl1bo8DFnIssAJyLLAANAAAAZXhoaWJpdC1BLm1wNA==", "https://evidence-interim-v001.ecthrwatch.org/analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/versions/v0005-06/assets/05/US-2011.mp4", "UEsDBBQAAAAAAAAAnl0VAKNXWioCAFoqAgAPAAAAZnJhbWUtMDUuMHMucG5n", "https://evidence-interim-v001.ecthrwatch.org/analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/versions/v0005-06/assets/05/US-2011-05.0s.png", "UEsDBBQAAAAAAAAAnl081g3OOIwDADiMAwAPAAAAZnJhbWUtMDguM3MucG5n", "https://evidence-interim-v001.ecthrwatch.org/analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/versions/v0005-06/assets/05/US-2011-08.3s.png", "UEsDBBQAAAAAAAAAnl0fzk/+wlEDAMJRAwAPAAAAZnJhbWUtMTguNXMucG5n", "https://evidence-interim-v001.ecthrwatch.org/analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/versions/v0005-06/assets/05/US-2011-18.5s.png", "UEsDBBQAAAAAAAAAnl0K3XIqPgMAAD4DAAAMAAAAcXVlc3Rpb24udHh0", "https://evidence-interim-v001.ecthrwatch.org/analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/versions/v0005-06/assets/05/question.txt", "UEsDBBQAAAAAAAAAnl3JXtvTlQEAAJUBAAAOAAAAU0hBMjU2U1VNUy50eHQyZGZlODNkZGZiODA0NTU0N2Q3NmI1YjI5N2MwZGViMWZiYzZkYWUwN2NkNDdjN2I4NWVjYzJmZjQ2ZjBmN2Q0ICBleGhpYml0LUEubXA0CjlmODBjNTJlMDU4MDEwZWM1ZjFhOTg2MDY5YzIyYzE5NmNhYjQyZDcyNWY2NjdhOWIwMjFmNjk0MWRjNmU5ZDAgIGZyYW1lLTA1LjBzLnBuZwpiNTBmMzZlNzFmZmZlYjE3ODY0N2U2MjVhNzVhYmY1ODhlOTgzNmZiZDU1NTIxN2MwNDM3MDAzZDg5NmUxZDJiICBmcmFtZS0wOC4zcy5wbmcKYzE1NDJmNmNjMDczNThmZTc5ZWFjYjM5NTdlZTYzZTQyZWFiYTYwZWNkOTAwNDJlNzg0ZmQwNTkzYjdjZjIyNyAgZnJhbWUtMTguNXMucG5nCmJiMTIzYzBkZWUxOWI2YjFlMDBjZTMyZGRjZWZiZjc3NjA4ZGY1OWE3NWQ1NTRiZjM5ODcwNjRiYTVmNWFiY2MgIHF1ZXN0aW9uLnR4dApQSwECFAMUAAAAAAAAAJ5dW6PAxZyLLACciywADQAAAAAAAAAAAAAAgAEAAAAAZXhoaWJpdC1BLm1wNFBLAQIUAxQAAAAAAAAAnl0VAKNXWioCAFoqAgAPAAAAAAAAAAAAAACAAceLLABmcmFtZS0wNS4wcy5wbmdQSwECFAMUAAAAAAAAAJ5dPNYNzjiMAwA4jAMADwAAAAAAAAAAAAAAgAFOti4AZnJhbWUtMDguM3MucG5nUEsBAhQDFAAAAAAAAACeXR/OT/7CUQMAwlEDAA8AAAAAAAAAAAAAAIABs0IyAGZyYW1lLTE4LjVzLnBuZ1BLAQIUAxQAAAAAAAAAnl0K3XIqPgMAAD4DAAAMAAAAAAAAAAAAAACAAaKUNQBxdWVzdGlvbi50eHRQSwECFAMUAAAAAAAAAJ5dyV7b05UBAACVAQAADgAAAAAAAAAAAAAAgAEKmDUAU0hBMjU2U1VNUy50eHRQSwUGAAAAAAYABgBoAQAAy5k1AAAA"].map(async(s,i)=>{
 if(i%2===0)return Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const res=await fetch(s,{mode:'same-origin'}); if(!res.ok)throw Error();return res.arrayBuffer();
}));
const file=new Blob(parts,{type:'application/zip'});
const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
if(hash!=='3c138b678de8c30b70d48cad339e65bb003179586300bf2ab1c8f2b0af6f52cc')throw Error();
const a=document.createElement('a');a.download='exhibit-A.zip';a.href=URL.createObjectURL(file);document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),60000);label.textContent='Archive verified. If the download did not start, use the individual links below.';
} catch {label.textContent='The packet could not be verified. Use the individual links below.';}
finally{trigger.disabled=false;}
});
})();