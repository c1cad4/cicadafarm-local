const zones = {
  pond: {
    title: 'Пруд и утки', status: 'У воды',
    text: 'Утки любят гулять по берегу. Если присмотреться к пруду на карте, можно увидеть, как они расходятся по воде и снова плывут вместе.'
  },
  grove: {
    title: 'Сад и молодые дубы', status: 'Цикада Лес',
    text: 'В саду растут яблони и груши. А для будущей дубравы мы собирали жёлуди. За два года посадили более 3 200 дубов.'
  },
  apiary: {
    title: 'Пасека', status: 'Работает',
    text: 'В нижнем левом углу участка живут наши пчёлы. Четыре роя мы поймали сами, ещё три семьи нам подарили. Сеем для них фацелию и даём цвести дикому разнотравью. Хотим развивать пасеку с минимальным применением химических средств и следить за здоровьем семей.'
  },
  barns: {
    title: 'Птичник и козы', status: 'Работает',
    text: 'Белые постройки стоят в верхней части карты. Здесь курятник, индюшатник, помещения для индоуток и гусей и козлятник. У нас две козы и козёл. Для животных выращиваем тыквы и кабачки, в корм используем сою, кукурузу и пшено. Для кроликов планируем отдельный вольер.'
  },
  garden: {
    title: 'Огород и ягоды', status: 'Работает',
    text: 'На грядках растут тыквы и кабачки. В ягоднике собираем клубнику, смородину и крыжовник. Когда приходит сезон, собираем и сушим иван-чай.'
  },
  field: {
    title: 'Медоносное поле', status: 'Сеем каждый сезон',
    text: 'Сеем фацелию и сохраняем цветущее разнотравье для пчёл. С приобретением трактора хотим расширить посевы медоносов, кукурузы и картофеля, а часть зерновых использовать для собственных кормов.'
  },
  compost: {
    title: 'Компостер', status: 'Часть хозяйства',
    text: 'Компостируем навоз и растительные остатки. Созревший компост идёт на грядки, а по наличию предлагаем его тем, кто хочет улучшить землю у себя.'
  },
  house: {
    title: 'Апидомик «Медовый дом»', status: 'Планируем',
    text: 'Рядом с пасекой хотим поставить домик на двоих. Сюда можно будет прийти почитать, помедитировать или вздремнуть под тихий гул пчёл.',
    description: 'В «Медовом доме» планируем две кушетки, панорамное окно и отдельный отсек для ульев. Хочется, чтобы гости могли спокойно полежать, услышать жужжание и почувствовать запах мёда и воска. На эскизе показаны фасад, план помещения и устройство ульевого отсека.',
    image: 'assets/apihouse-plan.jpg',
    alt: 'Эскиз апидомика с фасадом, планом помещения и рисунком отсека для ульев',
    caption: 'Эскиз. Нажмите на изображение, чтобы открыть его в полном размере.'
  },
  capsules: {
    title: 'Капсулы «Рассвет»', status: 'Концепция',
    text: 'У левого края поля хотим разместить панорамные капсулы для отдыха на природе летом и зимой.',
    description: 'Летом под прозрачным куполом можно будет наблюдать за листвой и полевыми травами. Зимой — укутаться в плед и смотреть на снег и рассвет. Планируем сделать капсулы удобными для тихого отдыха в оба сезона.',
    seasons: {
      summer: { image: 'assets/rassvet-summer.jpg', alt: 'Капсула «Рассвет» среди летней зелени', caption: 'Летняя визуализация проекта.' },
      winter: { image: 'assets/rassvet-winter.jpg', alt: 'Капсула «Рассвет» в заснеженном лесу', caption: 'Зимняя визуализация проекта.' }
    }
  }
};

// Photo archive key, alternative text and next destination for each stop.
const zoneMedia = {
  apiary: ['archive-16','Улей среди зелени','apiary/','Пойти на пасеку'],
  barns: ['archive-00','Козлята в деревянном домике','#photo-farm-life','Посмотреть животных'],
  garden: ['vegetables','Овощи с наших грядок','#photo-harvest','Что мы собрали'],
  field: ['archive-22','Пчела на цветке','apiary/#meadow','Что цветёт для пчёл'],
  compost: ['archive-27','Работы на участке, где готовим почву','#photo-ground','Первые грядки'],
  house: ['apihouse-plan','Эскиз апидомика'],
  capsules: ['rassvet-summer','Летний эскиз капсулы'],
  pond: ['pond-ducks','Утки на берегу пруда','#yard','Заглянуть во двор'],
  grove: ['archive-21','Груша на ветке','forest/','Открыть карту посадок']
};

const pins = [...document.querySelectorAll('[data-zone]')];
const zoneLink = document.querySelector('#zone-link');
const dialog = document.querySelector('#project-dialog');
const seasonSwitch = document.querySelector('#season-switch');
const seasons = [...document.querySelectorAll('[data-season]')];
const projectImage = document.querySelector('#project-image');
const projectImageLink = document.querySelector('#project-image-link');
let selectedZone = 'apiary';

function selectZone(key) {
  const zone = zones[key];
  selectedZone = key;
  pins.forEach(pin => pin.setAttribute('aria-pressed', pin.dataset.zone === key));
  const [image,alt,href,label] = zoneMedia[key];
  const photo = document.querySelector('#zone-photo');
  const next = document.querySelector('#zone-next');
  const base = 'assets/photo-story/'+image;
  photo.alt = alt;
  photo.src = zone.description ? 'assets/'+image+'.jpg' : base+'-small.webp';
  photo.parentElement.href = zone.description ? photo.src : base+'.webp';
  next.hidden = !href;
  if (href) { next.href = href; next.textContent = label; }
  zonePicker.value = key;
  document.querySelector('#zone-title').textContent = zone.title;
  document.querySelector('#zone-status').textContent = zone.status;
  document.querySelector('#zone-text').textContent = zone.text;
  zoneLink.hidden = !zone.description;
}

function displayProjectImage(visual) {
  projectImage.alt = visual.alt;
  projectImage.src = visual.image;
  projectImageLink.href = visual.image;
  document.querySelector('#project-caption').textContent = visual.caption;
}

function selectSeason(season) {
  seasons.forEach(button => button.setAttribute('aria-pressed', button.dataset.season === season));
  displayProjectImage(zones.capsules.seasons[season]);
}

function openProject(key) {
  const project = zones[key];
  document.querySelector('#project-title').textContent = project.title;
  document.querySelector('#project-description').textContent = project.description;
  seasonSwitch.hidden = !project.seasons;
  if (project.seasons) selectSeason('summer');
  else displayProjectImage(project);
  dialog.showModal();
}

const zonePicker = document.querySelector('#zone-picker');
for (const pin of pins) {
  const name = pin.textContent.trim();
  pin.setAttribute('aria-label',name);
  zonePicker.add(new Option(name,pin.dataset.zone));
}
zonePicker.addEventListener('change',()=>selectZone(zonePicker.value));
pins.forEach(pin => pin.addEventListener('click', () => {
  selectZone(pin.dataset.zone);
  if (zones[pin.dataset.zone].description) openProject(pin.dataset.zone);
}));
zoneLink.addEventListener('click', () => openProject(selectedZone));
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project)));
seasons.forEach(button => button.addEventListener('click', () => selectSeason(button.dataset.season)));
selectZone(selectedZone);


const photoDialog = document.querySelector('#photo-dialog');
const photoLinks = [...document.querySelectorAll('.photo-tile a')];
const fullPhoto = document.querySelector('#photo-full');
const photoCaption = document.querySelector('#photo-caption');
const photoNumber = document.querySelector('#photo-number');
let photoIndex = 0;

function showPhoto(index) {
  photoIndex = (index + photoLinks.length) % photoLinks.length;
  const link = photoLinks[photoIndex];
  fullPhoto.alt = link.querySelector('img').alt;
  fullPhoto.src = link.href;
  photoCaption.textContent = link.nextElementSibling.textContent;
  photoNumber.textContent = `${photoIndex + 1} / ${photoLinks.length}`;
}

photoLinks.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPhoto(index);
  photoDialog.showModal();
}));
document.querySelector('#photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
document.querySelector('#photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
photoDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

