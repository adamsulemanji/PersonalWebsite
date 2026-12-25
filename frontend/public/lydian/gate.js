// ---------- password: every data file is AES-GCM encrypted, with the key derived from the password
export const V_='?v=2',SALT=Uint8Array.from(document.documentElement.dataset.salt.match(/../g),h=>parseInt(h,16)),KS='apartment-key';let key=null;export let nav=null;const $=i=>document.getElementById(i);
const derive=async p=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.trim().toLowerCase().normalize('NFKC')),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:SALT,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},true,['decrypt'])};
export const unlock=(b,k=key)=>{b=new Uint8Array(b);return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))};
export const get=async u=>{const r=await fetch(u+V_);if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()};
async function gate(){const locked=await get('nav.json');const read=async k=>{const j=JSON.parse(new TextDecoder().decode(await unlock(locked,k)));key=k;return j};
 try{const s=localStorage.getItem(KS);if(s)return await read(await crypto.subtle.importKey('raw',Uint8Array.from(atob(s),c=>c.charCodeAt(0)),'AES-GCM',true,['decrypt']))}catch{}
 $('load').classList.add('locked');$('pw').focus();return new Promise(done=>{$('gate').onsubmit=async e=>{e.preventDefault();const b=$('go');if(!$('pw').value||b.disabled)return;b.disabled=true;$('pe').textContent='';try{const j=await read(await derive($('pw').value));try{localStorage.setItem(KS,btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('raw',key)))))}catch{}$('pw').value='';$('pw').blur();$('load').classList.remove('locked');done(j)}catch{$('pe').textContent='That password isn’t right. Try again.';$('pw').select()}b.disabled=false}})}
// ask for the password first, then start the 3D view (or say why it can't start)
gate().then(async j=>{nav=j;let ok=false;try{ok=!!document.createElement('canvas').getContext('webgl2')}catch{}
 if(!ok){$('lt').textContent='This browser can’t show 3D. Try Safari or Chrome with graphics acceleration turned on.';$('lb').parentElement.hidden=true;return}
 await import('./viewer.js?v=5')}).catch(e=>{console.error(e);$('lt').textContent='The page didn’t load. Check your connection, then reload.'});
