(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const zone = 'Asia/Vladivostok';
  const hour = 3600000;
  const farmDay = new Intl.DateTimeFormat('sv-SE', {timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit'});
  const farmTime = new Intl.DateTimeFormat('ru-RU', {timeZone: zone, hour:'2-digit', minute:'2-digit'});
  const dayLabel = new Intl.DateTimeFormat('ru-RU', {timeZone:zone, weekday:'long', day:'numeric', month:'long'});
  const forecastTime = new Intl.DateTimeFormat('ru-RU', {timeZone:zone, day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const latitude = 44.75, longitude = 136.28;
  const hero = document.querySelector('.hero');
  const skyMode = byId('sky-mode');
  const season = byId('hero-season-select');
  const labels = {night:'ночь',day:'день',dawn:'рассвет',dusk:'закат'};
  const minutesText = m => [Math.floor(m/60),m%60].map(n => String(n).padStart(2,'0')).join(':');

  // Approximate solar transit and apparent horizon for Plastun (UTC+10).
  function sunlight(date) {
    const year = Number(date.slice(0,4)), start = Date.UTC(year,0,1);
    const gamma = 2*Math.PI*(Date.parse(date)-start)/(Date.UTC(year+1,0,1)-start);
    const {sin,cos,tan,acos,PI} = Math, rad = PI/180;
    const eq = 229.18*(.000075+.001868*cos(gamma)-.032077*sin(gamma)-.014615*cos(2*gamma)-.040849*sin(2*gamma));
    const decl = .006918-.399912*cos(gamma)+.070257*sin(gamma)-.006758*cos(2*gamma)
      +.000907*sin(2*gamma)-.002697*cos(3*gamma)+.00148*sin(3*gamma);
    const angle = acos(cos(90.833*rad)/(cos(latitude*rad)*cos(decl))-tan(latitude*rad)*tan(decl))/rad;
    const noon = 720 - 4*longitude - eq + 600;
    return [Math.round(noon-4*angle),Math.round(noon+4*angle)];
  }

  const layer = document.querySelector('.weather-layer');
  for (let i=0; i<68; i++) {
    const dot = document.createElement('i');
    dot.style.setProperty('--x', Math.random()*110+'%');
    dot.style.setProperty('--y', Math.random()*100+'%');
    dot.style.setProperty('--delay', -Math.random()*12+'s');
    dot.style.setProperty('--speed', .7+Math.random()*.55);
    layer.append(dot);
  }
  const descriptions = {
    clearsky:'ясно', fair:'малооблачно', partlycloudy:'переменная облачность',
    cloudy:'пасмурно', fog:'туман', rain:'дождь', snow:'снег', sleet:'мокрый снег', thunder:'гроза'
  };
  function weatherCode(symbol) {
    if (!symbol) return '';
    for (const word of ['thunder','sleet','snow','rain']) {
      if (symbol.includes(word)) return word;
    }
    const key=symbol.split('_')[0];
    return Object.hasOwn(descriptions,key)?key:'';
  }
  let forecast = [], loading = false, reuseUntil=0;
  function nearest() {
    const now = Date.now();
    const [point] = forecast.filter(p => Math.abs(p.at-now)<=hour && now-p.issued<24*hour)
      .sort((a,b) => Math.abs(a.at-now)-Math.abs(b.at-now));
    return point;
  }
  function parse(data) {
    const issued = Date.parse(data?.properties?.meta?.updated_at);
    if (!Number.isFinite(issued) || issued>Date.now()+hour || Date.now()-issued>=24*hour) return [];
    const rows=data.properties.timeseries;
    if (!Array.isArray(rows)) return [];
    return rows.map(p=>{
      const details=p.data?.instant?.details || {};
      const {air_temperature:temp,wind_speed:speed,wind_from_direction:degrees}=details;
      const direction=Number.isFinite(degrees) ? ['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'][Math.round(degrees/45)%8] : '';
      const interval=p.data?.next_1_hours || p.data?.next_6_hours;
      return {issued,at:Date.parse(p.time),temp,speed,direction,code:weatherCode(interval?.summary?.symbol_code)};
    }).filter(p=>Number.isFinite(p.at) && Number.isFinite(p.temp) && p.temp>=-75 && p.temp<=60);
  }
  const decimal = number => number.toLocaleString('ru-RU',{maximumFractionDigits:1});
  function tick() {
    const now = new Date(), date = farmDay.format(now);
    const clock = farmTime.format(now);
    const [h,m] = clock.split(':').map(Number), minutes = 60*h+m;
    const [rise,set] = sunlight(date);
    const phase = Math.abs(minutes-rise)<=30 ? 'dawn' : Math.abs(minutes-set)<=30 ? 'dusk' :
      minutes>rise && minutes<set ? 'day':'night';
    const progress = Math.max(0,Math.min(1,(minutes-rise)/(set-rise)));
    byId('sun-mark').setAttribute('cx',8+224*progress);
    byId('sun-mark').setAttribute('cy',71-244*progress*(1-progress));
    byId('sun-mark').style.visibility = phase==='night'?'hidden':'visible';
    byId('local-clock').textContent = clock;
    byId('local-phase').textContent = '· '+labels[phase];
    byId('local-date').textContent = dayLabel.format(now);
    byId('rise').textContent = minutesText(rise);
    byId('set').textContent = minutesText(set);
    const eggs = window.farmLog?.harvest.find(row => row.date===date)?.eggs;
    byId('daily-eggs').textContent = Number.isInteger(eggs) && eggs>=0 ? eggs+' шт.' : 'Нет записи';
    const point = nearest();
    const temp = point ? (point.temp>0?'+':'')+decimal(point.temp)+' °C' : '';
    const value = point ? temp+(point.code?' · '+descriptions[point.code]:'') : loading ? 'Уточняем погоду…' : 'Свежего прогноза нет';
    if (byId('weather-value').textContent!==value) byId('weather-value').textContent=value;
    byId('wind').textContent = Number.isFinite(point?.speed) && point.speed>=0 ? 'Ветер '+(point.direction||'')+' '+decimal(point.speed)+' м/с' : '';
    byId('forecast-time').textContent = point ? ' · '+forecastTime.format(point.at) : '';
    byId('weather-refresh').hidden = loading || !!point;
    const custom = skyMode.value, manual = custom!=='auto' || season.value!=='auto';
    byId('hero-now').textContent='Пластун · '+clock+(point?' · '+temp:'')+(manual?' · иллюстрация':'')+' ↓';
    hero.dataset.light = Object.hasOwn(labels,custom) ? custom : phase;
    let effect = 'none';
    if (custom!=='auto') effect = custom;
    else if (!point || season.value!=='auto') effect = 'season';
    else if (/snow|sleet/.test(point.code)) effect='snow';
    else if (/rain|thunder/.test(point.code)) effect='rain';
    else if (point.code==='fog') effect='fog';
    else if (/cloudy/.test(point.code)) effect='cloud';
    hero.dataset.weather = effect;
    document.documentElement.dataset.daylight = phase;
  }
  const key='cicada.plastun.met.1';
  async function loadWeather(force=false) {
    if (loading) return;
    if (Date.now()<reuseUntil && nearest()) {tick();return;}
    if (!force) {
      try {
        const cache=JSON.parse(localStorage.getItem(key));
        if (cache && Date.now()>=cache.saved && Date.now()<cache.expires) {
          forecast=parse(cache.data);
          if (nearest()) { reuseUntil=cache.expires; tick(); return; }
        }
      } catch { /* Storage is optional. */ }
    }
    loading=true;
    tick();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),9000);
    try {
      // A simple CORS request sends the site's Origin. No visitor coordinates.
      const url='https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+latitude+'&lon='+longitude;
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'origin'});
      if (!response.ok) return;
      if (response.status===203) console.warn('MET Norway Locationforecast version is being retired.');
      const data=await response.json();
      const points=parse(data);
      if (points.length) {
        forecast=points;
        const saved=Date.now();
        const cutoff=Date.parse(response.headers.get('Expires')) || 0;
        reuseUntil=Math.max(saved+hour,cutoff);
        if (nearest()) localStorage.setItem(key,JSON.stringify({data,saved,expires:reuseUntil}));
      }
    } catch { /* Keep a valid forecast, or display the manual retry. */ }
    finally { clearTimeout(timeout); loading=false; tick(); }
  }
  skyMode.addEventListener('change',tick);
  season.addEventListener('change',tick);
  byId('weather-refresh').addEventListener('click',()=>loadWeather(true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadWeather();});
  loadWeather();
  setInterval(()=>{if(!document.hidden)tick();},15000);
  setInterval(()=>{if(!document.hidden)loadWeather();},(30+Math.random()*5)*60000);
})();
