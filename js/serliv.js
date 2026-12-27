(() => {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.toggle');
  const small = matchMedia('(max-width: 58rem)');
  function setOpen(open) {
    toggle.setAttribute('aria-expanded', open);
  }
  function syncMenu() {
    toggle.hidden = !small.matches;
    setOpen(false);
  }
  syncMenu();
  small.addEventListener('change', syncMenu);
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    setOpen(opening);
    if (opening) menu.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && event.target !== toggle) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  const dialog = document.querySelector('#checkout');
  const dismiss = document.querySelector('#dismiss');
  const preference = 'naoMostrarModalNovamente';
  try {
    dismiss.checked = localStorage.getItem(preference) === 'true';
  } catch { /* Storage may be disabled. */ }
  dismiss.addEventListener('change', () => {
    try {
      localStorage.setItem(preference, String(dismiss.checked));
    } catch { /* Keep the preference for this page only. */ }
  });
  document.querySelectorAll('.buy').forEach(link => {
    link.addEventListener('click', event => {
      if (!dialog.showModal || dismiss.checked || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const course = link.parentElement.querySelector('.syllabus');
      const signup = new URL('https://www.udemy.com/join/signup-popup/?locale=pt_BR&response_type=html');
      signup.searchParams.set('next', course.href);
      dialog.querySelector('#signup').href = signup;
      dialog.querySelector('#coupon').textContent = new URL(link.href).searchParams.get('discountCode');
      dialog.querySelector('#purchase').href = link.href;
      dialog.showModal();
    });
  });

  const slides = document.querySelectorAll('.quotes figure');
  const controls = document.querySelector('.pages');
  let active = 0;
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== active; });
    controls.querySelector('span').textContent = (active + 1) + ' / ' + slides.length;
  }
  controls.hidden = false;
  controls.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => show(active + Number(button.dataset.step)));
  });
  show(0);
})();
