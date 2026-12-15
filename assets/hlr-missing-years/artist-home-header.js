(()=>{const button=document.getElementById('menuBtn'),menu=document.getElementById('site-menu'),path=document.getElementById('menuPath');if(!button||!menu||!path)return;
const set=(open,focus=false)=>{menu.hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close menu':'Menu');path.setAttribute('d',open?'M5 6l14 12M19 6L5 18':'M3 6h18M3 12h18M3 18h18');if(focus)button.focus()};
button.addEventListener('click',()=>set(menu.hidden));menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)set(false,true)});
document.documentElement.classList.add('js');
})();
