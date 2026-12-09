/* LEGObot: «Бесплатный урок на почту» в карточках товаров + галочка согласия в форме «Ёлки» на /free (09.12.2026, v1).
   Воронка: заявка → письмо с уроком → через сутки письмо с подарком к заказу (скрипт выдачи, файл «Воронка.gs»).
   1) Карточка товара (страница товара и всплывающая карточка): под блоком «Доступ сразу после оплаты» —
      блок «Сначала проверьте на своём классе» с кнопкой. Кнопка открывает окно с формой.
   2) Почта уходит через форму подписки служебной страницы /lead-form (те же сервисы приёма данных, что на /free:
      вебхук скрипта выдачи, Tilda CRM, Telegram) — страница грузится в невидимом iframe того же сайта.
      Скрытые поля (объявлены в форме на /lead-form, иначе Тильда их не передаёт): gift=ld-mi | ld-scratch | ld-kompl,
      nabor (для комплектов), rassylka=yes|no.
   3) /free, форма «Ёлки»: галочка «Прислать подарок к первому заказу…» → скрытое поле rassylka в форме подписки.
   Включение: атрибут data-lbfl="1" у тега script в head. Без него — только для проверки: ?lbfl=1 к адресу.
   Откат: удалить строку со скриптом из head и опубликовать все страницы. */
(function () {
  if (window.__lbFreeLesson) return;
  window.__lbFreeLesson = 1;

  var me = document.currentScript || document.querySelector('script[src*="free-lesson.js"]');
  var ON = !!(me && me.getAttribute('data-lbfl') === '1');
  try {
    if (/[?&]lbfl=1/.test(location.search)) sessionStorage.setItem('lbfl', '1');
    if (/[?&]lbfl=0/.test(location.search)) sessionStorage.removeItem('lbfl');
    if (sessionStorage.getItem('lbfl') === '1') ON = true;
  } catch (e) {}
  if (!ON) return;

  var YM = 89718571;
  var FORM_PAGE = '/lead-form';
  var INFO = '.t-catalog__prod-popup__info, .t-store__prod-popup__info';
  var BTNW = '.t-catalog__prod-popup__btn-wrapper, .t-store__prod-popup__btn-wrapper';
  function goal(n) { try { if (window.ym) ym(YM, 'reachGoal', n); } catch (e) {} }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Что дарим: по направлению или по набору (для комплектов) */
  var LESSON = {
    mi: { kick: 'Бесплатно · Мастерская изобретателя', title: 'Урок 1 «Вентилятор» — целиком на почту',
          card: 'Урок «Вентилятор»: методика на 45 минут, презентация, тетрадь и инструкция. Пришлём на почту за минуту.',
          items: ['Методика на 45 минут', 'Презентация', 'Тетрадь изобретателя', 'Инструкция по сборке'] },
    wedo: { kick: 'Бесплатно · LEGO WeDo 2.0', title: 'Урок «Катапульта» — целиком на почту',
          card: 'Урок «Катапульта» на 45 минут: инструкция на 15 шагов, презентация и рабочий лист. Пришлём на почту за минуту.',
          items: ['План урока на 45 минут', 'Инструкция на 15 шагов', 'Презентация', 'Рабочий лист'] },
    spike: { kick: 'Бесплатно · LEGO SPIKE Prime', title: 'Занятие «Бампер автомобиля» — на почту',
          card: 'Занятие «Бампер автомобиля»: инструкция, теория для показа на уроке и готовая программа. Пришлём на почту за минуту.',
          items: ['Инструкция по сборке', 'Теория для показа', 'Готовая программа'] },
    essential: { kick: 'Бесплатно · LEGO SPIKE Essential', title: 'Занятие из курса SPIKE Essential — на почту',
          card: 'Готовое занятие из курса: инструкция, программа и материалы. Пришлём на почту за минуту.',
          items: ['Инструкция по сборке', 'Программа', 'Материалы для занятия'] },
    ev3: { kick: 'Бесплатно · LEGO EV3', title: 'Технологические карты занятий EV3 — на почту',
          card: 'Карты трёх занятий и тематическое планирование на 72 занятия. Пришлём на почту за минуту.',
          items: ['Карты трёх занятий', 'Планирование на 72 занятия'] },
    l9686: { kick: 'Бесплатно · LEGO 9686', title: 'Занятие 1 «Катапульта. Рычаг» — на почту',
          card: 'Занятие 1 курса «Как это работает»: методичка, презентация и протокол опыта. Пришлём на почту за минуту.',
          items: ['Методичка педагога', 'Презентация', 'Протокол опыта'] }
  };

  /* uid товара → [направление для скрипта выдачи, набор, какой урок показываем] */
  var P = {
    '266841183272': ['mi', '', 'mi'], '431656117803': ['mi', '', 'mi'], '362117697543': ['mi', '', 'mi'],
    '601060446802': ['scratch', '', 'wedo'], '244090376802': ['scratch', '', 'wedo'], '723977087322': ['scratch', '', 'wedo'],
    '322365895312': ['kompl', 'wedo', 'wedo'], '366516670482': ['kompl', 'wedo', 'wedo'], '974013406853': ['kompl', 'wedo', 'wedo'],
    '804679844403': ['kompl', 'wedo', 'wedo'], '919806588492': ['kompl', 'wedo', 'wedo'], '720656549802': ['kompl', 'wedo', 'wedo'],
    '249910245182': ['kompl', 'spike', 'spike'], '787802033283': ['kompl', 'spike', 'spike'],
    '876933129942': ['kompl', 'ev3', 'ev3'], '225464781112': ['kompl', 'ev3', 'ev3'], '753772706283': ['kompl', 'ev3', 'ev3'],
    '793861959912': ['kompl', '9686', 'l9686'],
    '124171474153': ['kompl', 'essential', 'essential']
  };

  var CSS =
    '.lb-flead{box-sizing:border-box;display:flex;align-items:center;gap:16px;margin:14px 0 0;padding:16px 18px;background:#eef7e9;border:1px solid #cfe6c3;border-radius:16px;font-family:Nunito,Arial,sans-serif;text-align:left}' +
    '.lb-flead *{box-sizing:border-box}' +
    '.lb-flead__ic{flex:none;width:52px;height:52px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center}' +
    '.lb-flead__ic svg{width:28px;height:28px}' +
    '.lb-flead__t{flex:1;min-width:0}' +
    '.lb-flead__k{font-size:12px;line-height:1.3;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#2e7a1c}' +
    '.lb-flead__h{margin:3px 0 0;font-size:17px;line-height:1.3;font-weight:800;color:#1f2421}' +
    '.lb-flead__p{margin:3px 0 0;font-size:14px;line-height:1.4;color:#3d443f}' +
    '.lb-flead__b{flex:none;display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 20px;border:2px solid #2e7a1c;border-radius:999px;background:#fff;color:#2e7a1c;font:800 15px Nunito,Arial,sans-serif;cursor:pointer;white-space:nowrap;transition:background .2s}' +
    '.lb-flead__b:hover{background:#f3f8ef}' +
    '.lb-flead__b:focus-visible{outline:3px solid #4bae2e;outline-offset:3px}' +
    '.lb-flead~.lb-xs .lb-xs__free{display:none!important}' +
    '@media (max-width:640px){.lb-flead{flex-wrap:wrap;padding:14px 16px}.lb-flead__ic{display:none}.lb-flead__b{width:100%}}' +
    '.lbfl{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(20,28,22,.55);font-family:Nunito,Arial,sans-serif;opacity:0;transition:opacity .2s}' +
    '.lbfl[hidden]{display:none}.lbfl.is-open{opacity:1}' +
    '.lbfl *,.lbfl *:before,.lbfl *:after{box-sizing:border-box}' +
    '.lbfl__box{position:relative;width:100%;max-width:540px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;border-radius:22px;padding:30px 32px 24px;box-shadow:0 30px 80px rgba(31,36,33,.3);transform:translateY(12px);transition:transform .25s}' +
    '.lbfl.is-open .lbfl__box{transform:none}' +
    '.lbfl__x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#6b7280;font-size:26px;line-height:44px;cursor:pointer}' +
    '.lbfl__x:hover{background:#f2f5ef}' +
    '.lbfl__k{font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#2e7a1c;padding-right:40px}' +
    '.lbfl__h{margin:8px 0 0;font-size:26px;line-height:1.2;font-weight:900;color:#1f2421;padding-right:20px}' +
    '.lbfl__p{margin:10px 0 0;font-size:15px;line-height:1.45;color:#3d443f}' +
    '.lbfl__li{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin:14px 0 0;padding:0;list-style:none;font-size:14px;font-weight:700;color:#3d443f}' +
    '.lbfl__li li:before{content:"✓ ";color:#3e9a25;font-weight:800}' +
    '.lbfl__l{display:block;margin:18px 0 6px;font-size:13px;font-weight:700;color:#3d443f}' +
    '.lbfl__in{display:block;width:100%;height:52px;padding:0 16px;border:1.5px solid #cbd3ce;border-radius:12px;background:#fff;font:600 16px Nunito,Arial,sans-serif;color:#1f2421;outline:none}' +
    '.lbfl__in:focus{border-color:#4bae2e;box-shadow:0 0 0 4px rgba(75,174,46,.15)}' +
    '.lbfl__in.is-err{border-color:#d93a3a}' +
    '.lbfl__c{display:flex;gap:12px;align-items:flex-start;margin:12px 0 0;padding:12px 14px;background:#fff6e5;border-radius:12px;font-size:14px;line-height:1.4;color:#3d443f;cursor:pointer}' +
    '.lbfl__c input{flex:none;width:20px;height:20px;margin:1px 0 0;accent-color:#2e7a1c}' +
    '.lbfl__c b{color:#1f2421}' +
    '.lbfl__e{min-height:18px;margin:6px 2px 0;font-size:13.5px;color:#c62f2f}' +
    '.lbfl__go{display:block;width:100%;height:56px;margin:8px 0 0;border:0;border-radius:999px;background:#3a9122;color:#fff;font:800 17px Nunito,Arial,sans-serif;cursor:pointer;transition:background .2s}' +
    '.lbfl__go:hover{background:#2e7a1c}.lbfl__go[disabled]{opacity:.65;cursor:default}' +
    '.lbfl__s{margin:10px 0 0;font-size:12px;line-height:1.4;color:#6b7280;text-align:center}.lbfl__s a{color:#6b7280}' +
    '.lbfl__ok{text-align:center;padding:16px 0 6px}' +
    '.lbfl__okic{width:72px;height:72px;margin:0 auto 14px;border-radius:50%;background:#eef7e9;display:flex;align-items:center;justify-content:center}' +
    '.lbfl__gift{margin:14px auto 0;max-width:420px;padding:12px 14px;background:#fff6e5;border-radius:12px;font-size:14px;line-height:1.4;color:#3d443f}' +
    '.lbfl__back{margin:18px auto 0;display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 24px;border:2px solid #2e7a1c;border-radius:999px;background:#fff;color:#2e7a1c;font:800 15px Nunito,Arial,sans-serif;cursor:pointer}' +
    '.lbfl__cap{display:none;margin:14px 0 0;font-size:14px;color:#3d443f}' +
    '.lbfl.is-cap .lbfl__cap{display:block}' +
    '.lbfl__go:focus-visible,.lbfl__x:focus-visible,.lbfl__back:focus-visible{outline:3px solid #4bae2e;outline-offset:3px}' +
    '@media (max-width:560px){.lbfl{align-items:flex-end;padding:0}.lbfl__box{max-width:none;border-radius:22px 22px 0 0;padding:24px 18px calc(18px + env(safe-area-inset-bottom));transform:translateY(40px)}.lbfl__h{font-size:22px}.lbfl__li{grid-template-columns:1fr}}' +
    '.lbg__rs{display:flex;gap:10px;align-items:flex-start;margin:10px 0 0;padding:8px 12px;background:#fff6e5;border-radius:10px;font-size:13px;line-height:1.4;color:#3d443f;cursor:pointer;text-align:left}' +
    '.lbg__rs input{flex:none;width:18px;height:18px;margin:1px 0 0;accent-color:#2e7a1c}.lbg__rs b{color:#1f2421}';

  function css() {
    if (document.getElementById('lbfl-css')) return;
    var s = document.createElement('style');
    s.id = 'lbfl-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#2E7A1C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var CHECK = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2E7A1C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';

  /* ---------- блок в карточке ---------- */
  function uidOf(info) { var p = info.closest('[data-product-uid]'); return p ? p.getAttribute('data-product-uid') : ''; }

  function cards() {
    if (!document.documentElement.classList.contains('lb-v2')) return;
    var infos = document.querySelectorAll(INFO);
    for (var i = 0; i < infos.length; i++) {
      var info = infos[i], uid = uidOf(info), cfg = P[uid], el = info.querySelector('.lb-flead');
      if (!cfg) { if (el) el.parentNode.removeChild(el); continue; }
      if (el && el.getAttribute('data-uid') === uid) continue;
      if (el) el.parentNode.removeChild(el);
      var anchor = info.querySelector('.lb-ptrust') || info.querySelector('.lb-orgnote-wrap') || info.querySelector(BTNW);
      if (!anchor) continue;
      var L = LESSON[cfg[2]];
      el = document.createElement('div');
      el.className = 'lb-flead';
      el.setAttribute('data-uid', uid);
      el.innerHTML = '<div class="lb-flead__ic">' + ICON + '</div>' +
        '<div class="lb-flead__t"><div class="lb-flead__k">Бесплатно · урок целиком</div>' +
        '<div class="lb-flead__h">Сначала проверьте на своём классе</div>' +
        '<div class="lb-flead__p">' + esc(L.card) + '</div></div>' +
        '<button type="button" class="lb-flead__b">Получить урок</button>';
      anchor.parentNode.insertBefore(el, anchor.nextSibling);
      el.querySelector('button').addEventListener('click', (function (u) {
        return function () { open(u); };
      })(uid));
    }
  }

  /* ---------- окно ---------- */
  var root, cur, frame, frameReady = false, busy = false, lastFocus;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'lbfl';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'lbfl-h');
    root.innerHTML = '<div class="lbfl__box"><button type="button" class="lbfl__x" aria-label="Закрыть">×</button><div class="lbfl__body"></div></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    root.querySelector('.lbfl__x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.hidden) close(); });
  }

  function form() {
    var L = LESSON[cur[2]];
    var b = root.querySelector('.lbfl__body');
    b.innerHTML =
      '<div class="lbfl__k">' + esc(L.kick) + '</div>' +
      '<h2 class="lbfl__h" id="lbfl-h">' + esc(L.title) + '</h2>' +
      '<p class="lbfl__p">Те же файлы, что получают покупатели. Можно провести уже на этой неделе.</p>' +
      '<ul class="lbfl__li">' + L.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<form novalidate><label class="lbfl__l" for="lbfl-mail">Почта, на которую прислать урок</label>' +
      '<input class="lbfl__in" id="lbfl-mail" type="email" autocomplete="email" placeholder="name@school.ru" required>' +
      '<label class="lbfl__c"><input type="checkbox" id="lbfl-rs"><span><b>Прислать подарок к первому заказу</b> и новые бесплатные уроки. Отписаться — в один клик.</span></label>' +
      '<div class="lbfl__e" aria-live="polite"></div>' +
      '<button type="submit" class="lbfl__go">Получить урок</button>' +
      '<div class="lbfl__cap">Подтвердите в открывшемся окне, что вы не робот, — заявка уйдёт сама.</div>' +
      '<p class="lbfl__s">Нажимая кнопку, вы соглашаетесь с <a href="/privacy" target="_blank" rel="noopener">политикой обработки персональных данных</a>.</p></form>';
    var f = b.querySelector('form'), inp = b.querySelector('.lbfl__in');
    try { var saved = localStorage.getItem('lbfl_mail'); if (saved) inp.value = saved; } catch (e) {}
    inp.addEventListener('input', function () { inp.classList.remove('is-err'); b.querySelector('.lbfl__e').textContent = ''; });
    f.addEventListener('submit', function (e) { e.preventDefault(); send(); });
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  function ok(email, rs) {
    var b = root.querySelector('.lbfl__body');
    b.innerHTML = '<div class="lbfl__ok"><div class="lbfl__okic">' + CHECK + '</div>' +
      '<h2 class="lbfl__h" id="lbfl-h" style="padding:0">Урок уже летит к вам</h2>' +
      '<p class="lbfl__p">Письмо придёт на <b>' + esc(email) + '</b> в течение пары минут. Не видно во «Входящих» — загляните в «Промоакции» или «Спам».</p>' +
      (rs ? '<div class="lbfl__gift">Завтра пришлём подарок к первому заказу.</div>' : '') +
      '<button type="button" class="lbfl__back">Вернуться к товару</button></div>';
    b.querySelector('.lbfl__back').addEventListener('click', close);
  }

  function open(uid) {
    css(); build();
    cur = P[uid];
    if (!cur) return;
    lastFocus = document.activeElement;
    form();
    loadFrame();
    root.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { root.classList.add('is-open'); });
    goal('free_lesson_open');
  }

  function close() {
    if (!root || busy) return;
    root.classList.remove('is-open', 'is-cap');
    hideFrame();
    document.documentElement.style.overflow = '';
    setTimeout(function () { root.hidden = true; }, 200);
    try { if (lastFocus) lastFocus.focus(); } catch (e) {}
  }

  /* ---------- невидимая форма Тильды на /lead-form ---------- */
  var HIDDEN = 'position:fixed;left:-10000px;top:0;width:360px;height:640px;border:0;opacity:0;pointer-events:none';
  function loadFrame(reset) {
    if (frame && !reset) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('tabindex', '-1');
      frame.title = 'Отправка заявки';
      frame.style.cssText = HIDDEN;
      frame.addEventListener('load', function () { frameReady = true; });
      document.body.appendChild(frame);
    }
    frameReady = false;
    frame.src = FORM_PAGE + '?t=' + Date.now();
  }
  function showFrame() {
    if (!frame) return;
    frame.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 24px));height:min(480px,calc(100vh - 40px));' +
      'border:0;border-radius:16px;background:#fff;box-shadow:0 30px 80px rgba(31,36,33,.35);opacity:1;z-index:2147483647';
    root.classList.add('is-cap');
  }
  function hideFrame() {
    if (!frame) return;
    frame.style.cssText = HIDDEN;
  }

  function send() {
    if (busy) return;
    var b = root.querySelector('.lbfl__body'), inp = b.querySelector('.lbfl__in'), btn = b.querySelector('.lbfl__go'),
        err = b.querySelector('.lbfl__e'), rs = b.querySelector('#lbfl-rs').checked;
    var v = (inp.value || '').trim();
    function fail(t) { busy = false; err.textContent = t; btn.disabled = false; btn.textContent = 'Получить урок'; root.classList.remove('is-cap'); hideFrame(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { inp.classList.add('is-err'); fail('Проверьте адрес почты.'); try { inp.focus(); } catch (e) {} return; }
    busy = true; btn.disabled = true; btn.textContent = 'Отправляем…'; err.textContent = '';
    try { localStorage.setItem('lbfl_mail', v); } catch (e) {}
    var waited = 0;
    (function whenReady() {
      var d = null;
      try { d = frameReady && frame.contentDocument; } catch (e) { d = null; }
      var tf = d && (d.querySelector('input[name="Email"]') || {}).form;
      if (!tf) {
        if ((waited += 250) > 15000) { fail('Не получилось отправить. Напишите нам в чат — пришлём урок вручную.'); loadFrame(true); return; }
        return setTimeout(whenReady, 250);
      }
      var ti = tf.querySelector('input[name="Email"]'), tb = tf.querySelector('[type="submit"]');
      ti.value = v;
      ti.dispatchEvent(new Event('input', { bubbles: true }));
      var add = { gift: 'ld-' + cur[0], nabor: cur[1], rassylka: rs ? 'yes' : 'no' };
      Object.keys(add).forEach(function (k) {
        var h = tf.querySelector('input[name="' + k + '"]');
        if (!h) { h = d.createElement('input'); h.type = 'hidden'; h.name = k; tf.appendChild(h); }
        h.value = add[k];
      });
      var rec = tf.closest('.r'), n = 0;
      tb.click();
      var iv = setInterval(function () {
        var cap = [].some.call(d.querySelectorAll('iframe[src*="captc"]'), function (x) { return x.offsetParent !== null; });
        if (cap) { n = 0; btn.textContent = 'Подтвердите, что вы не робот…'; showFrame(); } else { n++; }
        var sb = rec && rec.querySelector('.js-successbox');
        var done = tf.classList.contains('js-send-form-success') || (sb && sb.offsetParent !== null && getComputedStyle(sb).display !== 'none') ||
                   d.querySelector('.t-form-success-popup.t-form-success-popup_show, .t-form-success-popup[style*="block"]');
        if (done) {
          clearInterval(iv); busy = false; hideFrame(); root.classList.remove('is-cap');
          goal('free_lesson_submit'); if (rs) goal('free_lesson_consent');
          ok(v, rs); loadFrame(true); return;
        }
        var te = tf.querySelector('.js-errorbox-all, .t-form__errorbox-wrapper');
        if (te && te.offsetParent !== null && (te.innerText || '').trim()) { clearInterval(iv); fail('Проверьте адрес почты.'); loadFrame(true); return; }
        if (n > 80) { clearInterval(iv); fail('Сервер не ответил. Попробуйте ещё раз через минуту.'); loadFrame(true); }
      }, 250);
    })();
  }

  /* ---------- /free: галочка согласия в форме «Ёлки» ---------- */
  function elka() {
    if (!/^\/free\/?$/.test(location.pathname)) return;
    var f = document.querySelector('.lbg .lbg__f');
    if (!f || f.getAttribute('data-lbrs')) return;
    f.setAttribute('data-lbrs', '1');
    var lab = document.createElement('label');
    lab.className = 'lbg__rs';
    lab.innerHTML = '<input type="checkbox"><span><b>Прислать подарок к первому заказу</b> и новые бесплатные уроки. Отписаться — в один клик.</span>';
    f.parentNode.insertBefore(lab, f.nextSibling);
    /* до обработчика «Ёлки»: кладём rassylka в форму подписки, через которую уходит заявка */
    f.addEventListener('submit', function () {
      var tf = document.getElementById('form3897400801');
      if (!tf) return;
      /* поле rassylka объявлено в форме (скрытое поле Тильды); если его нет — добавляем своё и убираем после отправки */
      var h = tf.querySelector('input[name="rassylka"]'), own = false;
      if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.name = 'rassylka'; tf.appendChild(h); own = true; }
      h.value = lab.querySelector('input').checked ? 'yes' : 'no';
      setTimeout(function () { try { if (own) { h.parentNode && h.parentNode.removeChild(h); } else { h.value = ''; } } catch (e) {} }, 25000);
    }, true);
  }

  function run() {
    try { css(); } catch (e) {}
    try { cards(); } catch (e) {}
    try { elka(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  var t;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 250); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
