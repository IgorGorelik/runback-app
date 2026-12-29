// Run: Back in Shape. Без скрипта каждая страница читается целиком.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rtl = root.dir === 'rtl', move = root.classList.contains('move');
  const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  root.classList.add('js');

  // Другой язык предлагаем строкой сверху, не навязываем
  const bar = $('.suggest'), langs = $$('#langs a');
  if (bar && !keep('site-lang')) {
    const have = Object.fromEntries(langs.map(a => [a.lang, a]));
    const pick = (navigator.languages || []).map(l => /^iw/.test(l) ? 'he' : /^pt/.test(l) ? 'pt-BR' : l.slice(0, 2)).find(l => have[l]);
    if (pick && pick !== root.lang) {
      const a = $('a', bar);
      a.href = have[pick].href; a.lang = pick; a.textContent = have[pick].dataset.say; a.onclick = () => keep('site-lang', pick);
      $('button', bar).onclick = () => { keep('site-lang', root.lang); bar.hidden = true; };
      bar.hidden = false;
    }
  }
  langs.forEach(a => a.addEventListener('click', () => { keep('site-lang', a.lang); if (location.hash) a.hash = location.hash; }));

  // App Store или APK: на телефоне и Mac — своя кнопка, на прочих компьютерах обе
  const mine = /android/i.test(navigator.userAgent) ? 'android' : /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'apple' : '';
  if (mine) $$('.get [data-for]').forEach(x => x.hidden = x.dataset.for !== mine);
  if (mine) $$('.free[data-apple]').forEach(x => x.textContent = x.dataset[mine]);
  if (mine === 'android') $$('[data-apk]').forEach(x => x.href = x.dataset.apk);

  // «Другие приложения» есть на каждой странице: меню закрывается, открытая глава остаётся
  $$('a[href="#apps"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); $('#menu').hidePopover?.();
    $('#apps').scrollIntoView({ behavior: move ? 'smooth' : 'instant' }); $('.rail').focus({ preventScroll: true });
  }));

  // Праздники языка и страны посетителя (FestiveKit). В обычный день ничего нет, и кнопки тоже
  const hero = $('.hero');
  if (hero && window.Festive) {
    const fest = Festive.start({ hero, caps: '.ledge', words: 'h1, .lead, .small', page: 'section > .wrap, .rail, footer > .wrap', holiday: new URLSearchParams(location.search).get('holiday') || undefined });
    if (fest.holiday) {
      const all = ['.top nav', '#menu'].map(s => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'fest'; b.setAttribute('role', 'switch'); b.textContent = fest.label; $(s).append(b); return b;
      });
      const show = () => all.forEach(b => b.setAttribute('aria-checked', fest.on));
      all.forEach(b => b.onclick = () => { fest.toggle(); show(); }); show();
    }
  }

  // Полоса в шапке: сколько страницы пройдено, как в тренировке
  const parts = $$('#page i'), mins = parts.map(i => +i.style.flexGrow), long = mins.reduce((a, b) => a + b, 0);
  const jobs = [() => {
    const h = root.scrollHeight - innerHeight, p = h > 0 ? scrollY / h * long : 0; let a = 0;
    parts.forEach((x, i) => { x.style.setProperty('--f', Math.min(1, Math.max(0, (p - a) / mins[i]))); a += mins[i]; });
  }];

  // Проба этапа
  if ($('#say')) {
    const W = JSON.parse($('#say').textContent.replaceAll('<|', '</')), rep = (n, r, w) => Array.from({ length: 2 * n - 1 }, (_, i) => i % 2 ? ['walk', w] : ['run', r]);
    const main = [[['brisk', 20]], rep(8, 1, 2), rep(6, 2, 2), rep(5, 3, 2), rep(4, 5, 2), rep(3, 7, 2), rep(2, 12, 2), [['run', 15], ['walk', 2], ['run', 10]], [['run', 20], ['walk', 2], ['run', 8]], [['run', 25]], [['run', 30]], [['run', 35]], [['run', 40]]];
    const S = main.map(m => [['warm', 5], ...m, ['cool', 5]]), mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const barEl = $('#bar'), pick = $('#pick'), play = $('#play'), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
    let st = 5, t = 300, on = false, last = 0;
    const total = () => S[st].reduce((a, s) => a + s[1] * 60, 0);
    const draw = () => {
      let a = 0, i = 0; while (i < S[st].length - 1 && t >= a + S[st][i][1] * 60) { a += S[st][i][1] * 60; i++; }
      const [k, m] = S[st][i], runs = S[st].filter(s => s[0] === 'run').length, n = S[st].slice(0, i + 1).filter(s => s[0] === 'run').length, x = S[st][i + 1];
      $('#clock').textContent = mm(Math.max(0, Math.ceil(a + m * 60 - t)));
      $('#kind').textContent = k === 'run' && runs > 1 ? fill(W.run_n, { n, m: runs }) : W[k]; $('#dot').className = k;
      $('#next').textContent = x ? fill(W.next, { what: root.lang === 'de' ? W[x[0]] : W[x[0]].toLocaleLowerCase(root.lang), time: mm(x[1] * 60) }) : W.last;
      const el = barEl.children[i], f = Math.min(1, (t - a) / (m * 60));
      $('#mark').style.left = el.offsetLeft + el.offsetWidth * (rtl ? 1 - f : f) - 2 + 'px';
    };
    const set = n => {
      st = n; t = 300; on = false; play.textContent = W.play;
      barEl.innerHTML = S[n].map(([k, m]) => `<i class="${k}" style="flex-grow:${m}"></i>`).join('') + '<span id="mark"></span>';
      const r = main[n].filter(s => s[0] === 'run').map(s => s[1]), min = n => fill(W.min, { n });
      $('#all').textContent = min(total() / 60); $('#sum').textContent = min(r.reduce((a, b) => a + b, 0)); $('#max').textContent = min(Math.max(0, ...r));
      [...pick.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); draw();
    };
    pick.innerHTML = S.map((_, i) => `<button type="button">${i}</button>`).join('');
    [...pick.children].forEach((b, i) => { b.setAttribute('aria-label', W.stage + ' ' + i); b.onclick = () => set(i); });
    const tick = n => {
      if (!on) return; t += (n - last) / 20000 * total(); last = n;
      if (t >= total()) { t = total(); on = false; play.textContent = W.again; }
      draw(); if (on) requestAnimationFrame(tick);
    };
    play.onclick = () => {
      if (on) { on = false; play.textContent = W.go_on; return; }
      if (t >= total() || t === 300) t = 0;
      on = true; play.textContent = W.pause; last = performance.now(); requestAnimationFrame(tick);
    };
    set(5); addEventListener('resize', draw);

    if (move) {
      const pulse = $('#pulse'), num = s => /^(en|he|ar)$/.test(root.lang) ? s : s.replace('.', ','), planes = $$('.plane');
      jobs.push(() => {
        planes[0].style.setProperty('--go', Math.min(1.4, scrollY / innerHeight));
        const r = pulse.getBoundingClientRect(), q = Math.min(1, Math.max(0, (-r.top / (r.height - innerHeight) - .15) / .6)), slow = q > .68;
        $('#bpm').textContent = Math.round(118 + 18 * q); $('#kmh').textContent = num(slow ? '7.7' : '8.0');
        $('#ptext').textContent = slow ? W.pulse_b : W.pulse_a; pulse.style.setProperty('--q', Math.min(1, Math.max(0, (q - .6) / .16)));
      });
    }

    // Тренер: записанный голос, музыка под ним стихает (на странице — рисунком)
    const hear = $('#hear'), talk = $('#talk'), wave = $('.wave');
    if (hear) {
      let run = 0, a = null;
      const stop = () => { run++; a?.pause(); talk.classList.remove('on'); wave.classList.remove('play'); wave.style.removeProperty('--loud'); };
      hear.onclick = async () => {
        if (talk.classList.contains('on')) return stop();
        const me = ++run; talk.classList.add('on'); wave.classList.add('play'); a = new Audio();
        for (const li of talk.children) {
          $$('li', talk).forEach(x => x.classList.toggle('now', x === li)); wave.style.setProperty('--loud', .25);
          for (const src of li.dataset.a.split(' ')) {
            a.src = src;
            const end = new Promise(r => { a.onended = r; a.onerror = r; });
            try { await a.play(); } catch { return me === run && stop(); }
            await end; if (me !== run) return;
          }
          wave.style.setProperty('--loud', 1); await new Promise(r => setTimeout(r, 900)); if (me !== run) return;
        }
        stop();
      };
    }
  }

  // Руководство: плитки, затем одна глава; поиск до пункта
  const chaps = $$('.chap');
  if (chaps.length) {
    const later = 'onbeforematch' in root, box = $('#find'), found = $('.found'), list = $('ol', found), none = $('.none'), toc = $$('aside a:not(.up)');
    const low = s => s.toLocaleLowerCase(root.lang); let at = -1;
    const clear = () => { root.classList.remove('seek'); found.hidden = true; box.value = ''; };
    const open = c => {
      root.classList.toggle('open', !!c);
      c?.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
      chaps.forEach(x => { x.classList.toggle('on', x === c); if (later) x === c ? x.removeAttribute('hidden') : x.setAttribute('hidden', 'until-found'); });
      toc.forEach(a => c && a.hash.slice(1) === c.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    const go = () => {
      const x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), c = x && x.closest('.chap');
      if (x && !c) { if (!root.classList.contains('open')) open(null); return x.scrollIntoView({ behavior: 'instant' }); }
      clear(); open(c || null);
      c && c !== x ? x.scrollIntoView({ behavior: 'instant', block: 'center' }) : c ? scrollTo({ top: $('.gd').offsetTop - 70, behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' });
    };
    const points = chaps.flatMap(c => $$('.pts section', c).map(s => ({ id: s.id, where: c.querySelector('h2').textContent, head: $('h3', s).textContent, body: $('p', s).textContent })));
    points.forEach(p => p.low = low(`${p.where} ${p.head} ${p.body}`));
    const lit = (s, words) => {
      const f = document.createDocumentFragment(), l = low(s); let i = 0;
      while (i < s.length) {
        let best = -1, len = 0;
        for (const w of words) { const k = l.indexOf(w, i); if (k >= 0 && (best < 0 || k < best)) { best = k; len = w.length; } }
        if (best < 0) break;
        const m = document.createElement('mark'); m.textContent = s.slice(best, best + len); f.append(s.slice(i, best), m); i = best + len;
      }
      f.append(s.slice(i)); return f;
    };
    box.addEventListener('input', () => {
      // Окончания открыты: «скорость» находит и «скорости»
      const words = low(box.value).split(/\s+/).filter(Boolean).map(w => w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w); at = -1;
      root.classList.toggle('seek', words.length > 0); found.hidden = !words.length;
      if (!words.length) return;
      const rate = p => words.every(w => low(p.head).includes(w)) ? 0 : words.some(w => low(p.head + p.where).includes(w)) ? 1 : 2;
      const hits = points.filter(p => words.every(w => p.low.includes(w))).sort((a, b) => rate(a) - rate(b)).slice(0, 30);
      list.replaceChildren(...hits.map(p => {
        const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small'), b = document.createElement('b'), t = document.createElement('p');
        a.href = '#' + p.id; s.textContent = p.where; b.append(lit(p.head, words)); t.append(lit(p.body, words)); a.append(s, b, t);
        a.onclick = () => { if (a.hash === location.hash) go(); }; li.append(a); return li;
      }));
      none.hidden = hits.length > 0;
    });
    box.addEventListener('keydown', e => {
      const as = $$('a', list); if (e.isComposing) return;
      if (e.key === 'Escape') return clear();
      if (e.key === 'Enter') return void as[Math.max(at, 0)]?.click();
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || !as.length) return;
      e.preventDefault(); as[at]?.classList.remove('at'); at = (at + d + as.length) % as.length; as[at].classList.add('at'); as[at].scrollIntoView({ block: 'nearest' });
    });
    chaps.forEach(c => c.addEventListener('beforematch', () => {
      const to = document.getElementById(location.hash.slice(1)); if (to && c.contains(to)) return;
      clear(); open(c); try { history.replaceState(null, '', '#' + c.id); } catch {}
    }));
    $('aside .up').onclick = e => { e.preventDefault(); location.hash ? location.hash = '' : go(); };
    go(); addEventListener('hashchange', go);
  }

  // Ролики: обложка, загрузка только по нажатию, играет один
  $$('.film').forEach(f => {
    const v = $('video', f), b = document.createElement('button');
    b.className = 'play'; b.type = 'button'; b.setAttribute('aria-label', $('b', f).textContent);
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.86l12-7.500a1 1 0 0 0 0-1.720l-12-7.500A1 1 0 0 0 7 4.500z"/></svg>';
    b.onclick = () => { b.remove(); v.controls = true; v.focus(); v.play(); };
    v.after(b);
  });
  document.addEventListener('play', e => $$('video').forEach(v => v !== e.target && v.pause()), true);

  if (move) {
    const seen = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.head > *, .cols > div > :is(h2, .lead), .talk li, .pair .dev, .three .dev, .both .dev, .steps li, .soon dl > div, .far .dev, .soon .dev, .km li, .films .film').forEach(x => {
      if (x.getBoundingClientRect().top < innerHeight) return;
      x.style.setProperty('--d', [...x.parentElement.children].indexOf(x) % 4); x.classList.add('rv'); seen.observe(x);
    });
    if (location.hash && !chaps.length) addEventListener('load', () => { try { $(location.hash)?.scrollIntoView({ behavior: 'instant' }); } catch {} });
  }
  let asked = 0; const run = () => { asked = 0; jobs.forEach(j => j()); }, ask = () => { asked ||= requestAnimationFrame(run); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); run();
}
