(() => {
  const hero = document.querySelector('.hero');
  const effects = document.querySelector('#season-effects');
  const seasonSelect = document.querySelector('#hero-season-select');
  const seasonLabel = document.querySelector('#season-label');
  const farmMonth = new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    timeZone: 'Asia/Vladivostok'
  });
  const calendarSeasons = ['winter', 'spring', 'summer', 'autumn'];
  const particleCounts = { winter: 38, spring: 36, summer: 21, autumn: 25 };

  function showSeason() {
    const currentSeason = calendarSeasons[Math.floor(Number(farmMonth.format()) % 12 / 3)];
    const season = seasonSelect.value === 'auto' ? currentSeason : seasonSelect.value;
    if (hero.dataset.season === season) return;

    document.documentElement.dataset.folkSeason = season;
    hero.dataset.season = season;
    seasonLabel.textContent = seasonSelect.querySelector(`option[value="${season}"]`).textContent;
    seasonLabel.hidden = false;
    effects.replaceChildren();

    for (let i = 0; i < particleCounts[season]; i++) {
      const particle = document.createElement('span');
      particle.className = 'season-particle';
      particle.style.setProperty('--position', Math.random());
      particle.style.setProperty('--variation', Math.random());
      particle.style.setProperty('--delay', Math.random());
      effects.append(particle);
    }
  }

  seasonSelect.value = 'auto';
  showSeason();
  seasonSelect.addEventListener('change', showSeason);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && seasonSelect.value === 'auto') showSeason();
  });

  const audio = document.querySelector('#farm-audio');
  const trackSelect = document.querySelector('#farm-track');
  const status = document.querySelector('#music-status');
  const heroMusic = document.querySelector('#hero-music');
  const playHint = 'Нажмите кнопку воспроизведения, чтобы включить музыку.';
  trackSelect.selectedIndex = 0;

  async function playTrack() {
    try {
      await audio.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      status.textContent = audio.error ? 'Не удалось загрузить песню. Можно выбрать другую.' : playHint;
    }
  }

  function chooseTrack() {
    audio.src = `assets/music/${trackSelect.value}.mp3`;
    void playTrack();
  }

  trackSelect.addEventListener('change', chooseTrack);
  heroMusic.addEventListener('click', () => {
    if (audio.paused) void playTrack();
    else audio.pause();
  });
  audio.addEventListener('playing', () => {
    heroMusic.textContent = 'Пауза';
    status.textContent = `Играет «${trackSelect.selectedOptions[0].textContent}»`;
  });
  audio.addEventListener('pause', () => {
    heroMusic.textContent = 'Включить музыку';
    if (audio.ended || audio.currentTime === 0) return;
    status.textContent = 'Музыка на паузе.';
  });
  audio.addEventListener('ended', () => {
    const next = trackSelect.selectedIndex + 1;
    if (next === trackSelect.options.length) {
      heroMusic.textContent = 'Включить музыку';
      status.textContent = 'Плейлист закончился. Выберите песню, чтобы продолжить.';
      return;
    }
    trackSelect.selectedIndex = next;
    chooseTrack();
  });
  audio.addEventListener('error', () => {
    status.textContent = 'Не удалось загрузить песню. Можно выбрать другую.';
  });

})();
