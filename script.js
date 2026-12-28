'use strict';

// ============ ЗАМЕНИ на реальный URL сервиса форм ============
const FORM_ENDPOINT = 'https://formspree.io/f/XXXXXXXX';

// ============ БУРГЕР-МЕНЮ ============
(function initBurger() {
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.mobile-menu');
  if (!burger || !menu) return;

  function toggleMenu(open) {
    burger.classList.toggle('burger--open', open);
    menu.classList.toggle('mobile-menu--open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', function () {
    const isOpen = menu.classList.contains('mobile-menu--open');
    toggleMenu(!isOpen);
  });

  // Закрытие по клику на ссылку
  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      toggleMenu(false);
    });
  });

  // Закрытие по Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') toggleMenu(false);
  });
})();

// ============ ФИЛЬТР КАТАЛОГА ============
(function initFilter() {
  const form = document.getElementById('catalogFilter');
  const grid = document.getElementById('catalogGrid');
  const empty = document.getElementById('catalogEmpty');
  if (!form || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.card'));
  const typeSelect = document.getElementById('filterType');
  const priceSelect = document.getElementById('filterPrice');

  function applyFilter() {
    const type = typeSelect.value;
    const maxPrice = priceSelect.value === 'all' ? Infinity : Number(priceSelect.value);
    let visibleCount = 0;

    cards.forEach(function (card) {
      const cardType = card.dataset.type;
      const cardPrice = Number(card.dataset.price);
      const matchesType = type === 'all' || cardType === type;
      const matchesPrice = cardPrice <= maxPrice;
      const show = matchesType && matchesPrice;

      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (empty) empty.hidden = visibleCount > 0;
  }

  typeSelect.addEventListener('change', applyFilter);
  priceSelect.addEventListener('change', applyFilter);

  form.addEventListener('reset', function () {
    // Даём браузеру сбросить значения, затем применяем фильтр
    window.setTimeout(applyFilter, 0);
  });

  // Применяем сразу при загрузке
  applyFilter();
})();

// ============ СЛАЙДЕР ОТЗЫВОВ ============
(function initSlider() {
  const slider = document.getElementById('reviewsSlider');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.slide'));
  const dotsContainer = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  if (!slides.length) return;

  let current = 0;
  let timerId = null;

  // Создаём точки
  const dots = slides.map(function (_, index) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider__dot';
    dot.setAttribute('aria-label', 'Отзыв ' + (index + 1));
    dot.addEventListener('click', function () {
      goTo(index);
      restartAuto();
    });
    if (dotsContainer) dotsContainer.appendChild(dot);
    return dot;
  });

  function render() {
    slides.forEach(function (slide, index) {
      slide.classList.toggle('slide--active', index === current);
    });
    dots.forEach(function (dot, index) {
      dot.classList.toggle('slider__dot--active', index === current);
    });
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    render();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    timerId = window.setInterval(next, 6000);
  }

  function stopAuto() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function restartAuto() {
    stopAuto();
    startAuto();
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      next();
      restartAuto();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      prev();
      restartAuto();
    });
  }

  render();
  startAuto();
})();

// ============ ФОРМА ЗАЯВКИ ============
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const errorEl = document.getElementById('formError');
  const successEl = document.getElementById('formSuccess');

  function clearMessages() {
    if (errorEl) errorEl.textContent = '';
    if (successEl) successEl.textContent = '';
  }

  function showError(message) {
    if (errorEl) errorEl.textContent = message;
  }

  function showSuccess(message) {
    if (successEl) successEl.textContent = message;
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? 'Отправляем...' : 'Отправить заявку';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearMessages();

    if (!form.checkValidity()) {
      form.reportValidity();
      showError('Пожалуйста, заполните все обязательные поля.');
      return;
    }

    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      message: formData.get('message'),
      agree: formData.get('agree') === 'on',
    };

    setLoading(true);

    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Ошибка отправки: ' + response.status);
        }
        return response.json().catch(function () {
          return {};
        });
      })
      .then(function () {
        form.reset();
        showSuccess('Заявка отправлена! Мы свяжемся с вами в ближайшее время.');
      })
      .catch(function () {
        showError('Не удалось отправить заявку. Попробуйте ещё раз.');
      })
      .finally(function () {
        setLoading(false);
      });
  });
})();