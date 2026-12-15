(()=>{const menus=[...document.querySelectorAll('details.hlr-shell-more')];
document.addEventListener('click',e=>{for(const menu of menus)if(menu.open&&(!menu.contains(e.target)||e.target.closest('a')))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const menu of menus)if(menu.open){menu.open=false;menu.querySelector('summary').focus()}});
})();
