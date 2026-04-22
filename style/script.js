(function () {


  var loader = document.getElementById('loader');

  window.addEventListener('load', function () {
    setTimeout(function () {
      loader.classList.add('hide');
      setTimeout(function () {
        loader.classList.add('gone');
      }, 850);
    }, 2000);
  });


  var canvas = document.getElementById('bg-canvas');
  var ctx = canvas.getContext('2d');
  var W, H, particles = [];
  var GOLD = '201,169,110';

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function Particle() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - .5) * .35;
    this.vy = (Math.random() - .5) * .35;
    this.r = Math.random() * 2.2 + .8;
    this.a = Math.random() * .55 + .35;
  }

  for (var i = 0; i < 80; i++) particles.push(new Particle());

  function drawBg() {
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < particles.length; i++) {
      for (var j = i + 1; j < particles.length; j++) {
        var dx = particles[i].x - particles[j].x;
        var dy = particles[i].y - particles[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(' + GOLD + ',' + (.28 * (1 - dist / 180)).toFixed(3) + ')';
          ctx.lineWidth = .8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + GOLD + ',' + p.a + ')';
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    requestAnimationFrame(drawBg);
  }
  drawBg();


  var cur = document.getElementById('cursor');
  var ring = document.getElementById('cursor-ring');
  var mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top = my + 'px';
  });

  document.addEventListener('mouseleave', function () {
    cur.style.opacity = '0';
    ring.style.opacity = '0';
  });

  document.addEventListener('mouseenter', function () {
    cur.style.opacity = '1';
    ring.style.opacity = '1';
  });

  (function loop() {
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .nav-link, .v-card, .sv-item, .stat, .c-link, .proj-card').forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      ring.style.width = '56px';
      ring.style.height = '56px';
      ring.style.borderColor = 'rgba(201,169,110,.7)';
    });
    el.addEventListener('mouseleave', function () {
      ring.style.width = '36px';
      ring.style.height = '36px';
      ring.style.borderColor = 'rgba(232,213,176,.5)';
    });
  });

  var ind = document.getElementById('navInd');
  var navInner = document.getElementById('navInner');

  function moveInd(link, instant) {
    if (!ind || !link || !navInner) return;
    var cR = navInner.getBoundingClientRect();
    var lR = link.getBoundingClientRect();
    var pad = 6;
    ind.style.transition = instant
      ? 'none'
      : 'left .65s cubic-bezier(.34,1.4,.64,1), width .65s cubic-bezier(.34,1.4,.64,1)';
    ind.style.left = (lR.left - cR.left + pad) + 'px';
    ind.style.width = (lR.width - pad * 2) + 'px';
    ind.classList.add('on');
  }

  var nav = document.getElementById('nav');
  var lastY = window.scrollY;

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y > lastY && y > 60) nav.classList.add('hidden');
    else if (y < lastY) nav.classList.remove('hidden');
    lastY = y;
  }, { passive: true });

  function reveal() {
    document.querySelectorAll('.page.active .r:not(.on)').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * .92)
        el.classList.add('on');
    });
  }
  window.addEventListener('scroll', reveal, { passive: true });

  var ORDER = ['about', 'home', 'services', 'company'];
  var current = 'home';
  var busy = false;

  function go(pageId, animate) {
    if (animate === undefined) animate = true;
    if (busy && animate) return;
    if (pageId === current && animate) return;

    var target = document.getElementById('page-' + pageId);
    var from = document.querySelector('.page.active');
    var link = document.querySelector('.nav-link[data-page="' + pageId + '"]');
    if (!target) return;

    var right = ORDER.indexOf(pageId) > ORDER.indexOf(current);

    document.querySelectorAll('.nav-link').forEach(function (l) {
      l.classList.toggle('active', l.dataset.page === pageId);
    });

    if (link) moveInd(link, !animate);
    current = pageId;

    if (!animate || !from) {
      if (from) from.classList.remove('active');
      target.classList.add('active');
      setTimeout(reveal, 60);
      return;
    }

    busy = true;
    window.scrollTo(0, 0);

    from.classList.remove('active');
    from.classList.add(right ? 'out-r' : 'out-l');

    setTimeout(function () {
      target.classList.add(right ? 'go-r' : 'go-l');

      function done() {
        target.removeEventListener('animationend', done);
        target.classList.remove('go-r', 'go-l');
        target.classList.add('active');
        from.classList.remove('out-r', 'out-l');
        busy = false;
        setTimeout(reveal, 60);
      }
      target.addEventListener('animationend', done);
    }, 100);
  }

  document.querySelectorAll('.nav-link, .btn[data-page]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      go(this.dataset.page);
    });
  });

  go('home', false);

  document.fonts.ready.then(function () {
    requestAnimationFrame(function () {
      var a = document.querySelector('.nav-link.active');
      if (a) moveInd(a, true);
      reveal();
    });
  });

  window.addEventListener('resize', function () {
    var a = document.querySelector('.nav-link.active');
    if (a) moveInd(a, true);
  });

  var TW_WORDS = ['Дизайнер', 'Программист', 'Иллюстратор', 'UI/UX специалист'];
  var twEl = document.getElementById('typewriter');
  var twIdx = 0, twChar = 0, twDeleting = false;

  function twTick() {
    if (!twEl) return;
    var word = TW_WORDS[twIdx];
    if (!twDeleting) {
      twChar++;
      twEl.textContent = word.slice(0, twChar);
      if (twChar === word.length) {
        twDeleting = true;
        setTimeout(twTick, 1800);
        return;
      }
      setTimeout(twTick, 85);
    } else {
      twChar--;
      twEl.textContent = word.slice(0, twChar);
      if (twChar === 0) {
        twDeleting = false;
        twIdx = (twIdx + 1) % TW_WORDS.length;
        setTimeout(twTick, 400);
        return;
      }
      setTimeout(twTick, 45);
    }
  }
  setTimeout(twTick, 1200);

  function animateCounter(el) {
    var target = +el.dataset.target;
    var start = 0;
    var dur = 1600;
    var step = 16;
    var inc = target / (dur / step);
    var timer = setInterval(function () {
      start += inc;
      if (start >= target) {
        start = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(start);
    }, step);
  }

  function animateBars(container) {
    container.querySelectorAll('.sb-fill').forEach(function (bar) {
      bar.style.width = bar.dataset.width + '%';
    });
  }

  var observed = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !observed.has(entry.target)) {
        observed.add(entry.target);
        if (entry.target.classList.contains('exp-counters')) {
          entry.target.querySelectorAll('.counter').forEach(animateCounter);
        }
        if (entry.target.classList.contains('author')) {
          animateBars(entry.target);
        }
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.exp-counters, .author').forEach(function (el) {
    io.observe(el);
  });

  var PROJECTS = [
    {
      num: '01',
      title: 'Каршеринг',
      tags: ['Веб-разработка', 'Дизайн', 'Backend'],
      desc: 'Полноценный сайт для сервиса аренды автомобилей, созданный в рамках учебной практики. Включает клиентскую часть с адаптивным дизайном и серверную часть для управления данными.',
      video: 'video/PulseDrive.mp4',
      meta: [
        { label: 'Год', val: '2024' },
        { label: 'Стек', val: 'HTML, CSS, JavaScript' },
        { label: 'Роль', val: 'Дизайнер + разработчик' }
      ]
    },
    {
      num: '02',
      title: 'Pac-Man',
      tags: ['Игра', 'JavaScript', 'Canvas'],
      desc: 'Классическая аркадная игра Pac-Man, реализованная на чистом JavaScript с использованием Canvas API. Проект для курсовой работы: игровая механика, анимации, система очков.',
      video: 'video/Pacman.mp4',
      meta: [
        { label: 'Год', val: '2024' },
        { label: 'Стек', val: 'HTML, CSS, JavaScript, Canvas API' },
        { label: 'Роль', val: 'Разработчик' }
      ]
    },
    {
      num: '03',
      title: 'Продукт хакатона',
      tags: ['UI/UX', 'Хакатон', 'Figma'],
      desc: 'Дизайн продукта для хакатона Моя профессия IT. Два года подряд участвовала в роли дизайнера продукта — и оба раза получала награду за лучший дизайн.',
      image: 'image/Project.jpg',
      meta: [
        { label: 'Год', val: '2023–2024' },
        { label: 'Инструменты', val: 'Figma, HTML, CSS' },
        { label: 'Роль', val: 'Дизайнер + верстка' },
        { label: 'Награда', val: '2x лучший дизайн' }
      ]
    },
    {
      num: '04',
      title: 'Планер',
      tags: ['Мобильное приложение', 'В разработке'],
      desc: 'Мобильное приложение для отслеживания задач и целей — мой текущий проект 2025 года. Уникальный дизайн и удобный интерфейс для планирования.',
      image: 'image/task.png',
      meta: [
        { label: 'Год', val: '2025' },
        { label: 'Статус', val: 'В разработке' },
        { label: 'Роль', val: 'Дизайнер + разработчик' }
      ]
    }
  ];

  var overlay = document.getElementById('proj-modal');
  var modalClose = document.getElementById('projModalClose');
  var modalVideo = document.getElementById('projModalVideo');
  var noVideo = document.getElementById('projModalNoVideo');
  var videoWrap = document.getElementById('projModalVideoWrap');
  var modalImage = null;

  function getModalImage() {
    if (!modalImage) {
      modalImage = document.createElement('img');
      modalImage.id = 'projModalImage';
      modalImage.style.width = '100%';
      modalImage.style.height = 'auto';
      modalImage.style.maxHeight = '400px';
      modalImage.style.objectFit = 'contain';
      modalImage.style.display = 'none';
      modalImage.style.borderRadius = '12px';
      modalImage.style.backgroundColor = '#0a0a1a';
      videoWrap.appendChild(modalImage);
    }
    return modalImage;
  }

  function openModal(idx) {
    var p = PROJECTS[idx];
    
    document.getElementById('projModalNum').textContent = p.num;
    document.getElementById('projModalTitle').textContent = p.title;
    document.getElementById('projModalDesc').textContent = p.desc;

    var tagsEl = document.getElementById('projModalTags');
    tagsEl.innerHTML = p.tags.map(function (t) {
      return '<span>' + t + '</span>';
    }).join('');

    var metaEl = document.getElementById('projModalMeta');
    metaEl.innerHTML = p.meta.map(function (m) {
      return '<div class="proj-modal-meta-row"><span class="proj-modal-meta-label">' + m.label + '</span><span class="proj-modal-meta-val">' + m.val + '</span></div>';
    }).join('');

    var imgElement = getModalImage();

    if (p.image) {
  
      modalVideo.style.display = 'none';
      imgElement.style.display = 'block';
      noVideo.classList.add('hidden');
      imgElement.src = p.image;
      imgElement.alt = p.title;
      
      modalVideo.pause();
      modalVideo.src = '';
    } 
    else if (p.video) {
      imgElement.style.display = 'none';
      modalVideo.style.display = 'block';
      noVideo.classList.add('hidden');
      modalVideo.src = p.video;
      
      modalVideo.setAttribute('autoplay', 'true');
      modalVideo.setAttribute('muted', 'true');
      modalVideo.setAttribute('playsinline', 'true');
      modalVideo.setAttribute('loop', 'true');
      
      modalVideo.play().catch(function (error) {
        console.log("Autoplay failed:", error);
      });
    } 

    else {
      modalVideo.style.display = 'none';
      imgElement.style.display = 'none';
      noVideo.classList.remove('hidden');
    }

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.src = '';
      modalVideo.removeAttribute('autoplay');
      modalVideo.removeAttribute('muted');
      modalVideo.removeAttribute('loop');
    }
    
    if (modalImage) {
      modalImage.src = '';
      modalImage.style.display = 'none';
    }
  }

  document.querySelectorAll('.proj-card').forEach(function (card) {
    card.addEventListener('click', function () {
      openModal(+this.dataset.proj);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

})();