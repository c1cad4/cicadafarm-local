(() => {
  const month = Number(new Intl.DateTimeFormat('en-US', {month:'numeric', timeZone:'Asia/Vladivostok'}).format());
  const period = ['winter','spring','summer','autumn'][Math.floor(month%12/3)];
  document.documentElement.dataset.folkSeason=period;
  const entry=document.querySelector('[data-period="'+period+'"]');
  if (entry)entry.open=true;
  const controls=[...document.querySelectorAll('[data-tree]')];
  const plots=[...document.querySelectorAll('.tree-text')];
  if (!plots.length) return;
  function show(key){
    controls.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tree===key)));
    plots.forEach(plot=>{plot.hidden=plot.id!=='trees-'+key;});
  }
  function fromHash(){
    const plot=plots.find(item=>'#'+item.id===location.hash);
    show(plot?plot.id.slice(6):'0');
  }
  controls.forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.tree;
    show(key);
    history.replaceState(null,'','#trees-'+key);
    if(button.classList.contains('tree-pin') && window.matchMedia('(max-width: 760px)').matches) {
      document.querySelector('.tree-guide').scrollIntoView({block:'nearest'});
    }
  }));
  fromHash();
  window.addEventListener('hashchange',fromHash);
})();
