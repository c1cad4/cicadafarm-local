(() => {
  const drawing = document.querySelector('#farm-drawing');
  const ctx = drawing.getContext('2d');
  if (!ctx) return;

  const background = document.createElement('canvas');
  background.width = drawing.width;
  background.height = drawing.height;
  const land = background.getContext('2d');
  let randomSeed = 42;
  function random() {
    randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  }

  function polygon(g, points, fill, stroke, width = 2) {
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }

  function oval(g, x, y, rx, ry, fill) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }

  function tree(x, y, size, tint) {
    oval(land, x + size * .5, y + size * .4, size * 1.15, size * .61, '#293b303a');
    land.fillStyle = '#6d6541';
    land.fillRect(x - size * .13, y, size * .25, size * .79);
    oval(land, x, y, size, size * .83, tint);
    oval(land, x - size * .23, y - size * .25, size * .65, size * .48, '#dde29238');
  }

  function grove(startX, startY, endX, endY, count, scatter) {
    const trees = Array.from({ length: count }, () => {
      const along = random();
      return [
        startX + along * (endX - startX) + (random() - .5) * scatter,
        startY + along * (endY - startY) + (random() - .5) * scatter,
        9 + random() * 14,
        ['#597244', '#45684c', '#6f8653', '#567b51'][Math.floor(random() * 4)]
      ];
    });
    trees.sort((first, second) => first[1] - second[1]);
    trees.forEach(treeArgs => tree(...treeArgs));
  }

  function plot(points, base, colors, rotation, gap) {
    polygon(land, points, base, '#66754e', 2);
    land.save();
    land.clip();
    land.translate(500, 350);
    land.rotate(rotation);
    for (let x = -700; x < 700; x += gap) {
      land.fillStyle = colors[Math.floor((x + 700) / gap) % colors.length];
      land.fillRect(x, -690, gap * .57, 1380);
      for (let y = -690; y < 690; y += 12) {
        oval(land, x + gap * .21, y + random() * 6, 2.4, 1.5, '#fff8b653');
      }
    }
    land.restore();
  }

  function building(x, y, width, height, wall, roof, angle = -.13) {
    land.save();
    land.translate(x, y);
    land.rotate(angle);
    const edge = width / 2;
    oval(land, 9, 14, edge + 7, height * .44, '#36482a58');
    polygon(land, [[-edge,0],[edge,0],[edge,height*.53],[-edge,height*.53]], wall, '#705d44', 1);
    polygon(land, [[-edge-4,2],[-edge+5,-height*.55],[edge+9,-height*.55],[edge+5,2]], roof, '#645b4c', 1.4);
    polygon(land, [[edge-1,height*.53],[edge+6,3],[edge+9,-height*.55],[edge+12,height*.22]], '#797661');
    land.fillStyle = '#654a38';
    land.fillRect(-width*.18,height*.14,width*.15,height*.39);
    land.fillStyle = '#e9c387';
    land.fillRect(width*.12,height*.12,width*.15,height*.16);
    land.restore();
  }

  const boundary = [[457,34],[953,214],[535,667],[70,452]];
  land.fillStyle = '#cbd0a0';
  land.fillRect(0,0,1000,700);
  plot([[0,0],[415,0],[133,369],[0,307]], '#b6be88', ['#a4b67f','#bac491','#a8b481'], .63, 24);
  plot([[953,252],[1000,278],[1000,705],[591,705]], '#acb77e', ['#b7bf89','#99ad79'], .66, 21);
  polygon(land, boundary, '#aebe83');
  plot([[374,132],[486,78],[577,137],[477,292],[259,275]], '#92956e', ['#a4a283','#8b8b8c','#9a8f9e','#b3a78a'], .62, 16);
  plot([[523,288],[688,290],[722,371],[662,440],[458,407]], '#aa8c5e', ['#a0a16c','#719258','#d0a478','#819760'], -.19, 17);
  plot([[486,426],[645,459],[596,538],[451,491]], '#a98e62', ['#9aaa69','#759753','#c8ae77'], -.15, 15);
  for (let i = 0; i < 4300; i++) {
    oval(land, random()*1000, random()*700, 1+random()*1.9, .8, i % 2 ? '#f5eac146' : '#56714b31');
  }
  land.save();
  land.lineCap = 'round';
  land.beginPath();
  land.moveTo(947,218);
  land.bezierCurveTo(823,259,745,258,694,285);
  land.bezierCurveTo(638,331,768,391,706,461);
  land.bezierCurveTo(614,554,512,546,405,528);
  land.bezierCurveTo(310,514,252,486,215,429);
  land.strokeStyle = '#899366';
  land.lineWidth = 28;
  land.stroke();
  land.strokeStyle = '#e1cda0';
  land.lineWidth = 20;
  land.stroke();
  land.strokeStyle = '#f2e0b7';
  land.lineWidth = 4;
  land.setLineDash([12,10]);
  land.stroke();
  land.restore();

  grove(411,96,106,431,59,39);
  grove(478,53,905,212,59,39);
  grove(925,252,560,643,58,39);
  grove(92,462,511,650,57,38);
  grove(468,276,364,420,21,50);
  grove(395,467,468,594,23,60);
  grove(725,364,773,398,11,45);
  [[617,188,65,41],[701,204,62,38],[783,224,59,36]].forEach(args => building(...args,'#c7b89a','#f7f2de',.2));
  [[197,464],[229,477],[261,486],[168,488],[200,501],[232,515],[264,527]].forEach(([x,y]) => building(x,y,23,20,'#b57644','#e9c27a',.19));
  building(383,568,73,55,'#ac7649','#b88255',.2);
  [[206,331],[242,345]].forEach(([x,y]) => {
    oval(land,x+6,y+7,27,13,'#465b4360');
    oval(land,x,y,27,13,'#e5d6b3');
    oval(land,x-3,y-3,24,10,'#89a59d');
    oval(land,x-5,y-5,17,4,'#e2efe0ad');
  });
  [[686,492],[710,496],[733,499]].forEach(([x,y]) => building(x,y,22,18,'#8e6648','#7f7351',.1));
  polygon(land,boundary,null,'#fff6d2a8',3);

  // The pond sits beneath the lane, inside the schematic boundary.
  oval(land,537,580,68,31,'#af9f67');
  oval(land,535,578,64,28,'#739b93');
  oval(land,536,580,58,22,'#95b9a9');
  for(let i=0;i<11;i++) oval(land,483+random()*100,566+random()*20,4,1,'#d7e5cd');

  function duck(x,y,direction) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(direction,1);
    oval(ctx,-4,4,13,1.3,'#ecf5df');
    oval(ctx,0,0,8,4,'#ffecbb');
    oval(ctx,-2,-1,5,2.5,'#ae805e');
    oval(ctx,6,-5,4,4,'#314e40');
    polygon(ctx,[[9,-6],[15,-4],[9,-3]],'#ee9e48');
    ctx.restore();
  }

  function bee(x,y) {
    oval(ctx,x-3,y-4,3.8,2.4,'#fff8df');
    oval(ctx,x+3,y-4,3.8,2.4,'#fff8df');
    oval(ctx,x,y,5.3,3.25,'#edbb4d');
    ctx.fillStyle = '#48382a';
    ctx.fillRect(x-1,y-3,2,6);
  }

  function animal(x,y,kind) {
    const goat = kind === 'goat';
    oval(ctx,x+3,y+5,goat ? 13 : 7,3,'#33422a4d');
    if (goat) {
      ctx.fillStyle = '#524336';
      ctx.fillRect(x-6,y+2,2,7);
      ctx.fillRect(x+5,y+2,2,7);
    }
    oval(ctx,x,y,goat ? 10 : 6,goat ? 5 : 4,goat ? '#f6f0df' : '#f8db9c');
    oval(ctx,x+(goat ? 10 : 5),y-4,goat ? 4 : 2.8,3,goat ? '#896e50' : '#bd5745');
  }

  function farmer(x,y) {
    oval(ctx,x+3,y+8,7,3,'#39492760');
    ctx.fillStyle = '#435a48';
    ctx.fillRect(x-3,y+2,6,7);
    oval(ctx,x,y+1,4,5,'#8f5043');
    oval(ctx,x,y-5,3.5,3.5,'#f1bc86');
    oval(ctx,x,y-8,5.5,2.2,'#d7b97e');
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function render(time) {
    const phase = motion.matches ? 0 : time / 1000;
    ctx.drawImage(background,0,0);
    for (let i=0; i<3; i++) {
      const t=phase*.55+i*2.1;
      duck(532+Math.sin(t)*39,570+Math.cos(t)*10,Math.sign(Math.cos(t)) || 1);
    }
    for (let i=0; i<10; i++) bee(165+i*10+Math.cos(phase*1.7+i)*16,427+i%3*13+Math.sin(phase*2+i)*13);
    for (let i=0; i<6; i++) animal(590+i*23+Math.sin(phase+i)*13,216+i%2*13,'chicken');
    for (let i=0; i<3; i++) animal(731+i*24+Math.sin(phase*.75+i)*11,268+i%2*16,'goat');
    for (let i=0; i<3; i++) farmer(554+i*39+Math.cos(phase*.9+i)*10,375+i%2*25+Math.sin(phase*.7+i)*6);
  }

  let frame = 0;
  let previous = -100;
  let inView = true;
  function animate(time) {
    if (time - previous > 32) {
      render(time);
      previous = time;
    }
    frame = requestAnimationFrame(animate);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    render(0);
    if (!motion.matches && inView) frame = requestAnimationFrame(animate);
  }

  motion.addEventListener('change', updateMotion);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateMotion();
    }).observe(drawing);
  }
  updateMotion();
})();

