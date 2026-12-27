(() => {
  const panel = document.querySelector('.terminal');
  const computer = panel.querySelector('#computer');
  const face = panel.querySelector('.face');
  const pixel = panel.querySelector('.pixel');
  const hint = panel.querySelector('#instruction');
  const exit = panel.querySelector('.exit');
  const status = panel.querySelector('#score');
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');
  const idleMessage = () => touch.matches ? 'Toque para jogar' : 'Clique para jogar';
  computer.disabled = false;
  panel.querySelector('.hint').hidden = false;
  hint.textContent = idleMessage();
  let state = 'idle';

  // The navigation doubles as a set of keys on the terminal.
  function preview(icon) {
    const show = Boolean(icon) && state === 'idle';
    pixel.toggleAttribute('hidden', !show);
    face.toggleAttribute('hidden', show || state !== 'idle');
    if (show) {
      for (const path of pixel.children) path.toggleAttribute('hidden', path.id !== icon);
    }
  }
  document.querySelectorAll('[data-screen]').forEach(link => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') preview(link.dataset.screen);
    });
    link.addEventListener('focus', () => preview(link.dataset.screen));
    for (const type of ['pointerleave', 'blur', 'click']) {
      link.addEventListener(type, () => preview(null));
    }
  });

  // Let the phosphor face follow the pointer, within the bounds of the glass.
  function look(x, y) {
    face.style.setProperty('--x', x + '%');
    face.style.setProperty('--y', y + '%');
  }
  document.addEventListener('pointermove', event => {
    if (state !== 'idle' || motion.matches || event.pointerType === 'touch') return;
    const rect = computer.getBoundingClientRect();
    if (rect.bottom < 0) return;
    const dx = event.clientX - rect.left - rect.width * .47;
    const dy = event.clientY - rect.top - rect.height * .32;
    const distance = Math.max(220, Math.hypot(dx, dy));
    look(10 * dx / distance, 10 * dy / distance);
  });
  document.documentElement.addEventListener('pointerleave', () => look(0, 0));
  motion.addEventListener('change', () => look(0, 0));

  // Pule os bugs. All coordinates are in the terminal's 256 × 192 display.
  const floor = 146;
  const playerX = 46;
  const bug = [
    '1000001',
    '0111110',
    '1101011',
    '0111110',
    '1011101',
    '0100010'
  ];
  let points, height, velocity, obstacle, previous, frame;

  function text(message, y, size) {
    ctx.fillStyle = '#ff7750';
    ctx.textAlign = 'center';
    ctx.font = 'bold ' + size + 'px monospace';
    ctx.fillText(message, 128, y);
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    text(String(points).padStart(2, '0'), 42, 23);
    ctx.fillStyle = '#ff633d';
    ctx.fillRect(15, floor, 226, 3);
    const top = floor - Math.round(height) - 24;
    ctx.fillRect(playerX, top, 24, 24);
    ctx.clearRect(playerX + 6, top + 5, 3, 6);
    ctx.clearRect(playerX + 16, top + 5, 3, 6);
    ctx.clearRect(playerX + 6, top + 15, 13, 3);
    ctx.fillStyle = '#ffe4be';
    bug.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '1') ctx.fillRect(Math.round(obstacle) + x * 3, floor - 18 + y * 3, 3, 3);
      }
    });
  }
  function update(now) {
    if (state !== 'running') return;
    const dt = Math.min((now - previous) / 1000, .04);
    previous = now;
    velocity -= dt * 790;
    height = Math.max(0, height + velocity * dt);
    obstacle -= dt * Math.min(235, 119 + points * 9);
    draw();
    if (obstacle < playerX + 22 && obstacle + 19 > playerX && height < 16) {
      state = 'over';
      text('FIM DE JOGO', 83, 25);
      hint.textContent = 'Jogar de novo';
      computer.setAttribute('aria-label', 'Jogar de novo');
      status.textContent = 'Fim de jogo. Pontos: ' + points;
      return;
    }
    if (obstacle < -22) {
      points++;
      obstacle = 253;
    }
    frame = requestAnimationFrame(update);
  }
  function restart() {
    state = 'running';
    points = 0;
    height = velocity = 0;
    obstacle = 230;
    previous = performance.now();
    status.textContent = 'Pule os bugs. Use espaço, clique ou toque para pular.';
    hint.textContent = touch.matches ? 'Toque para pular' : 'Clique ou use espaço';
    computer.setAttribute('aria-label', 'Pular');
    frame = requestAnimationFrame(update);
  }
  function closeGame() {
    cancelAnimationFrame(frame);
    state = 'idle';
    status.textContent = '';
    panel.classList.remove('playing');
    computer.setAttribute('aria-label', 'Jogar Pule os bugs');
    hint.textContent = idleMessage();
    canvas.hidden = exit.hidden = true;
    preview(null);
    look(0, 0);
  }
  computer.addEventListener('click', () => {
    if (state === 'running') {
      if (!height) velocity = 323;
      return;
    }
    if (state === 'idle') {
      panel.classList.add('playing');
      pixel.setAttribute('hidden', '');
      face.setAttribute('hidden', '');
      canvas.hidden = exit.hidden = false;
    }
    restart();
  });
  exit.addEventListener('click', () => {
    closeGame();
    computer.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (state === 'idle') return;
    if (event.key === 'Escape') {
      if (document.activeElement === exit) computer.focus({ preventScroll: true });
      closeGame();
    } else if (event.code === 'Space' && (event.target === computer || event.target === document.body)) {
      event.preventDefault();
      if (!event.repeat) computer.click();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state !== 'idle') closeGame();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && state !== 'idle') closeGame();
  }).observe(panel);
})();
