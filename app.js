const installBtn=document.getElementById('installBtn');
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installBtn.hidden=false;});
installBtn?.addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installBtn.hidden=true;});
const motion=document.getElementById('motionToggle');
motion?.addEventListener('change',()=>document.body.classList.toggle('reduce-motion',motion.checked));
const feedback=document.getElementById('feedbackToggle');
document.querySelectorAll('a,button').forEach(el=>el.addEventListener('click',()=>{if(feedback?.checked&&navigator.vibrate)navigator.vibrate(10);}));
document.querySelectorAll('.bottom-nav a').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.bottom-nav a').forEach(x=>x.classList.remove('active'));a.classList.add('active');}));
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
