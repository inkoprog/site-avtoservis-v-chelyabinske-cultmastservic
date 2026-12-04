(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* появление секций */
  var revealItems = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* галерея */
  var thumbsBox = document.getElementById('spot-thumbs');
  var mainImg = document.getElementById('spot-img');
  var caption = document.getElementById('spot-caption');
  var counter = document.getElementById('spot-count');

  if (thumbsBox && mainImg && caption && counter) {
    var thumbs = Array.prototype.slice.call(thumbsBox.querySelectorAll('.thumb'));
    var current = 0;

    var applyOrientation = function (w, h) {
      mainImg.classList.toggle('is-portrait', Number(h) > Number(w));
    };

    var show = function (index, focusThumb) {
      if (!thumbs.length) return;
      current = (index + thumbs.length) % thumbs.length;
      var t = thumbs[current];

      thumbs.forEach(function (b, i) {
        var active = i === current;
        b.classList.toggle('is-active', active);
        if (active) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });

      mainImg.classList.add('is-fading');
      var next = new Image();
      var done = false;
      var swap = function () {
        if (done) return;
        done = true;
        mainImg.src = t.getAttribute('data-src');
        mainImg.alt = t.getAttribute('data-alt') || '';
        mainImg.width = Number(t.getAttribute('data-w')) || mainImg.width;
        mainImg.height = Number(t.getAttribute('data-h')) || mainImg.height;
        applyOrientation(t.getAttribute('data-w'), t.getAttribute('data-h'));
        caption.textContent = t.getAttribute('data-caption') || '';
        counter.textContent = (current + 1) + ' / ' + thumbs.length;
        mainImg.classList.remove('is-fading');
      };
      next.onload = swap;
      next.onerror = swap;
      next.src = t.getAttribute('data-src');

      if (focusThumb) t.focus({ preventScroll: true });
      if (typeof t.scrollIntoView === 'function') {
        t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };

    applyOrientation(
      thumbs[0] ? thumbs[0].getAttribute('data-w') : 0,
      thumbs[0] ? thumbs[0].getAttribute('data-h') : 0
    );

    thumbs.forEach(function (btn, i) {
      btn.addEventListener('click', function () { show(i, false); });
    });

    var prev = document.querySelector('.spot__nav--prev');
    var nxt = document.querySelector('.spot__nav--next');
    if (prev) prev.addEventListener('click', function () { show(current - 1, false); });
    if (nxt) nxt.addEventListener('click', function () { show(current + 1, false); });

    var spotlight = document.getElementById('spotlight');
    if (spotlight) {
      spotlight.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          show(current + 1, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          show(current - 1, true);
        }
      });
    }
  }

  /* форма заявки */
  var form = document.getElementById('lead-form');
  var status = document.getElementById('form-status');

  function setError(fieldId, errId, message) {
    var input = document.getElementById(fieldId);
    var err = document.getElementById(errId);
    if (!input || !err) return;
    err.textContent = message;
    input.parentElement.classList.toggle('has-error', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var car = form.elements.car.value.trim();
      var message = form.elements.message.value.trim();
      var digits = phone.replace(/\D/g, '');
      var valid = true;

      if (name.length < 2) {
        setError('f-name', 'e-name', 'Укажите, как к вам обращаться');
        valid = false;
      } else {
        setError('f-name', 'e-name', '');
      }

      if (digits.length < 10 || digits.length > 12) {
        setError('f-phone', 'e-phone', 'Введите номер телефона, например +7 900 000-00-00');
        valid = false;
      } else {
        setError('f-phone', 'e-phone', '');
      }

      if (!valid) {
        if (status) status.textContent = '';
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var lines = [
        'Заявка на расчёт стоимости',
        '',
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Автомобиль: ' + (car || 'не указан'),
        'Что нужно сделать: ' + (message || 'не указано')
      ];

      var subject = 'Заявка на расчёт стоимости ремонта';
      var href = 'mailto:batlatratata@gmail.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      if (status) {
        status.textContent = 'Открываем письмо в почтовой программе. Если оно не открылось, позвоните по номеру +7 908 076-34-26 или напишите в Telegram.';
      }
      window.location.href = href;
    });

    ['f-name', 'f-phone'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var errId = id === 'f-name' ? 'e-name' : 'e-phone';
        setError(id, errId, '');
      });
    });
  }
})();
