(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const book = window.farmLog;
  const rub = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
  const longDate = date => new Intl.DateTimeFormat('ru-RU',{
    timeZone:'UTC', year:'numeric', month:'long', day:date.length>7?'numeric':undefined
  }).format(new Date(date));
  function line(container, text) {
    const item = document.createElement('li');
    item.textContent=text;
    container.append(item);
  }

  function journal() {
    const harvest=book.harvest.map(row=>[row.date,'Собрали яиц — '+row.eggs+' шт.']);
    [...book.notes,...harvest].sort(([a],[b])=>b.localeCompare(a)).forEach(([date,note])=>{
      line(id('farm-records'),longDate(date)+' · '+note);
    });
  }

  function donations() {
    const costs = [...document.querySelectorAll('#support [data-cost]')];
    const budget = costs.reduce((a,e)=>a+Number(e.dataset.cost),0);
    const total = list => list.reduce((sum,gift)=>sum+gift.rub,0);
    const gifts = book.gifts, sum = total(gifts), spent = total(book.expenses);
    const common = total(gifts.filter(g=>!g.goal));
    const log = id('aid-log');
    let running = 0;
    for(let i=0;i<Math.max(10,gifts.length);i++){
      const gift=gifts[i],row=log.insertRow();
      if(gift)running+=gift.rub;
      [i+1,gift?'Без имени':'—',gift?rub(gift.rub):'—',gift?rub(running):'—']
        .forEach(value=>row.insertCell().textContent=value);
    }
    for(const [key,value] of Object.entries({sum,total:sum,budget,left:Math.max(0,budget-sum)})){
      id('aid-'+key).textContent=rub(value);
    }
    function meter(root, label, amount, cost) {
      const text = document.createElement('p'), progress = document.createElement('progress');
      const percent = (100*amount/cost).toLocaleString('ru-RU',{maximumFractionDigits:3});
      text.textContent = label+' · '+rub(amount)+' из '+rub(cost)+' ('+percent+' %)';
      progress.max=cost;
      progress.value=Math.min(amount,cost);
      progress.setAttribute('aria-label',text.textContent);
      root.append(text,progress);
    }
    meter(id('common-progress'),'На технику',sum,budget);
    id('aid-breakdown').textContent='В общем сборе без назначения — '+rub(common)+'. Эти деньги учитываем один раз. Под каждой покупкой показаны только целевые взносы.';
    for(const tag of costs){
      const key = tag.closest('article').id.slice(5);
      const root = document.createElement('div');
      root.className='aid-meter';
      tag.after(root);
      meter(root,'На '+(key==='tractor'?'трактор':'гранулятор'),total(gifts.filter(g=>g.goal===key)),Number(tag.dataset.cost));
    }
    id('aid-asof').textContent='Записи на '+longDate(book.updated)+'. Поступило '+rub(sum)+'. Остаток по журналу — '+rub(sum-spent)+'.';
    if (!book.expenses.length) line(id('expense-log'),'В журнале пока нет записей о расходах.');
    for(const row of book.expenses) line(id('expense-log'),longDate(row.date)+' · '+row.title+' — '+rub(row.rub));
  }

  function photoIndex() {
    const chapters=[...document.querySelectorAll('.photo-chapter')];
    const index=document.createElement('div');
    index.className='album-index';
    index.setAttribute('role','group');
    index.setAttribute('aria-label','Раздел фотоальбома');
    chapters[0].before(index);
    const links=chapters.map((chapter,i) => {
      const heading=chapter.querySelector('h3');
      const link=document.createElement('button');
      link.textContent=heading.textContent+' · '+chapter.querySelectorAll('.photo-tile').length;
      link.type='button';
      link.addEventListener('click',()=>{
        select(i);
        history.replaceState(null,'','#'+heading.id);
      });
      index.append(link);
      return link;
    });
    function select(i) {
      chapters.forEach((c,j)=>{
        c.hidden=i!==j;
        links[j].setAttribute('aria-pressed',String(i===j));
      });
    }
    function fromHash(scroll) {
      const pos=chapters.findIndex(c=>'#'+c.querySelector('h3').id===location.hash);
      if(pos>=0) {
        select(pos);
        if(scroll)index.scrollIntoView({block:'start'});
      }
      return pos>=0;
    }
    if(!fromHash(false))select(0);
    window.addEventListener('hashchange',()=>fromHash(true));
    if(location.hash.startsWith('#photo-'))window.addEventListener('load',()=>fromHash(true),{once:true});
  }
  if (book) {journal(); donations();}
  photoIndex();
})();

(() => {
  const panel=document.querySelector('.yard-game');
  const buttons=[...panel.querySelectorAll('[data-task]')];
  const result=document.getElementById('yard-result');
  const count=document.getElementById('yard-count');
  const done=new Set();
  const messages={
    grain:'Курочки клюют зерно. Пора заглянуть в гнездо!',
    eggs:'Собрали три яйца. Из них можно приготовить омлет.',
    goat:'Коза съела кусочек тыквы и кивнула.',
    ducks:'Утки плывут к бережку.',
    hive:'Пчёлы кружат над летком. Это вход в улей.',
    water:'Дубок подрос. Настоящим дубам нужны годы!'
  };
  function draw(message){
    buttons.forEach(b=>{
      const key=b.dataset.task;
      const complete=done.has(key);
      panel.classList.toggle('did-'+key,complete);
      b.classList.toggle('finished',complete);
      b.disabled=complete || (key==='eggs' && !done.has('grain'));
    });
    const all=done.size===buttons.length;
    count.textContent=done.size+' из '+buttons.length+' дел';
    result.textContent=all?'Все дела сделаны! В корзинке три яйца.':message;
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    done.add(button.dataset.task);
    draw(messages[button.dataset.task]);
  });
  document.getElementById('yard-reset').addEventListener('click',()=>{
    done.clear();
    draw('Начните с зерна для курочек.');
    buttons[0].focus();
  });
})();
