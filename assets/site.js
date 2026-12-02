/* HOLDEN — общие скрипты: меню, шапка, слайдер, плашки решений, фильтр объектов, просмотр фото, форма заявки */
(function () {
  const B = document.body, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // якорь в адресе (#form и т. п.) — докрутить после загрузки картинок и шрифтов
  const anchor = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (anchor) addEventListener('load', () => anchor.scrollIntoView({ behavior: 'instant' }));

  // меню на весь экран
  const menu = document.getElementById('menu'), burger = document.querySelector('.burger');
  function setMenu(open) {
    B.classList.toggle('mopen', open); burger.setAttribute('aria-expanded', open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.querySelector('a').focus()); }
    else { setTimeout(() => { if (!B.classList.contains('mopen')) menu.hidden = true; }, 300); }
  }
  burger.addEventListener('click', () => setMenu(!B.classList.contains('mopen')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && B.classList.contains('mopen')) { setMenu(false); burger.focus(); } });

  // шапка появляется, когда первый экран ушёл
  const top = document.querySelector('.hero,.phero');
  if (top) new IntersectionObserver(([en]) => B.classList.toggle('scr', !en.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(top);

  // слайдер главной
  if (window.SLIDES) {
    const S = window.SLIDES, slides = [...document.querySelectorAll('.slide')], k = document.getElementById('k'),
      cap = document.getElementById('cap'), num = document.getElementById('num'), bar = document.getElementById('bar');
    let i = 0, t;
    const pad = n => String(n).padStart(2, '0');
    function go(n) {
      slides[i].classList.remove('on'); i = (n + slides.length) % slides.length; slides[i].classList.add('on');
      cap.style.opacity = 0; setTimeout(() => { k.textContent = S[i][0]; cap.textContent = S[i][1]; cap.style.opacity = 1; }, 250);
      num.textContent = pad(i + 1) + ' / ' + pad(slides.length);
      bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run');
      clearTimeout(t); if (!reduce) t = setTimeout(() => go(i + 1), 7000);
    }
    document.getElementById('next').onclick = () => go(i + 1);
    document.getElementById('prev').onclick = () => go(i - 1);
    if (!reduce) t = setTimeout(() => go(1), 7000);
  }

  // плашки решений: раскрытие по наведению и фокусу; на телефоне первое касание раскрывает
  const acc = document.querySelector('.acc');
  if (acc) {
    const items = [...acc.children]; let touch = false;
    acc.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    const open = a => items.forEach(x => x.classList.toggle('on', x === a));
    items.forEach(a => {
      a.addEventListener('mouseenter', () => { if (!touch) open(a); });
      a.addEventListener('focus', () => open(a));
      a.addEventListener('click', e => { if (!a.classList.contains('on')) { e.preventDefault(); open(a); } });
    });
  }

  // фильтр объектов по отрасли (#meat и т. п. в адресе)
  const chips = [...document.querySelectorAll('.chip')];
  if (chips.length) {
    const cards = [...document.querySelectorAll('.ogrid .ocard')];
    function filt(f) {
      chips.forEach(c => c.classList.toggle('on', c.dataset.f === f));
      cards.forEach(c => { c.hidden = !(f === 'all' || c.dataset.ind.split(' ').includes(f)); });
    }
    chips.forEach(c => c.addEventListener('click', () => { filt(c.dataset.f); history.replaceState(null, '', c.dataset.f === 'all' ? location.pathname : '#' + c.dataset.f); }));
    const h = location.hash.slice(1);
    if (chips.some(c => c.dataset.f === h)) filt(h);
  }

  // просмотр фото объекта
  const lb = document.getElementById('lb');
  document.querySelectorAll('button.ophoto').forEach(b => b.addEventListener('click', () => {
    if (!lb || !lb.showModal) return;
    const ph = JSON.parse(b.dataset.ph), title = b.dataset.t, im = lb.querySelector('img'), fc = lb.querySelector('figcaption');
    let j = +(b.dataset.i || 0);
    const show = () => { im.src = 'assets/img/' + ph[j]; im.alt = title; fc.textContent = title + (ph.length > 1 ? ' · ' + (j + 1) + ' / ' + ph.length : ''); };
    lb.querySelector('.pv').hidden = lb.querySelector('.nx').hidden = ph.length < 2;
    lb.querySelector('.pv').onclick = () => { j = (j - 1 + ph.length) % ph.length; show(); };
    lb.querySelector('.nx').onclick = () => { j = (j + 1) % ph.length; show(); };
    lb.onkeydown = e => { if (e.key === 'ArrowLeft') lb.querySelector('.pv').click(); if (e.key === 'ArrowRight') lb.querySelector('.nx').click(); };
    show(); lb.showModal();
  }));
  if (lb) {
    lb.querySelector('.x').onclick = () => lb.close();
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  }

  // форма заявки: собирает письмо и открывает почтовую программу
  const form = document.getElementById('form');
  if (form) {
    const F = n => form.elements[n];
    const dir = new URLSearchParams(location.search).get('dir');
    if (dir && F('dir').querySelector(`option[value="${dir}"]`)) F('dir').value = dir;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const err = form.querySelector('.err');
      if (!F('name').value.trim() || !F('phone').value.trim()) { err.hidden = false; (F('name').value.trim() ? F('phone') : F('name')).focus(); return; }
      err.hidden = true;
      const d = F('dir').options[F('dir').selectedIndex].text;
      const body = ['Имя: ' + F('name').value, 'Компания: ' + F('company').value, 'Телефон: ' + F('phone').value,
        'E-mail: ' + F('email').value, 'Направление: ' + d, '', 'Задача:', F('task').value].join('\n');
      location.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent('Заявка с сайта: ' + d) + '&body=' + encodeURIComponent(body);
    });
  }
})();
