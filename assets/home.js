(() => {
  clearTimeout(window.__seguro); document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const crea = (t, p = {}) => Object.assign(document.createElement(t), p);

  // Días que faltan para el último grupo ECOEMS, en hora de Ciudad de México
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  const dias = Math.round((Date.parse('2027-01-31') - Date.parse(hoy)) / 864e5);
  if (dias > 0) { $('[data-dias]').textContent = dias === 1 ? '1 día' : `${dias} días`; $('[data-cuenta]').hidden = false; }

  // Una cifra entra de golpe con su valor real: nunca se ve un número intermedio
  const entra = e => { if (!calma) e.animate([{ transform: 'translateY(.22em) scale(.94)', opacity: .15 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' }); };

  // Hoja de respuestas: el plantel o la carrera que se elige rellena sus círculos
  const pinta = (caja, total) => { for (let i = 0; i < total; i++) { const b = crea('i'); b.style.setProperty('--n', i); caja.append(b); } return [...caja.children]; };
  const celular = matchMedia('(max-width: 639px)').matches;
  const hoja = $('[data-hoja]'), circulos = pinta($('[data-burbujas]'), 128), prepara = $('[data-prepara]');
  const num = $('[data-num]'), margen = $('[data-margen]'), llega = $('[data-llega]'), dato = $('.hoja-dato span', hoja), lectura = $('[data-lectura]');
  const tienda = 'https://www.cursosoypuma.com/tienda-soypuma/curso-intensivo-', LIC = 'Licenciatura UNAM';
  let actual = 0, eleccion;
  const muestra = ({ nombre, donde = '', n, total }, avisa) => {
    const desde = Math.min(actual, n), frase = `${donde}pidió ${n} de ${total} aciertos en 2026`;
    circulos.forEach((b, i) => { b.style.setProperty('--espera', `${Math.max(0, i - desde) * 9}ms`); b.classList.toggle('on', i < n); b.hidden = i >= total; });
    if (num.textContent !== `${n}`) { num.textContent = n; entra(num); } margen.textContent = total - n; llega.textContent = `\u00a0${n}`; actual = n;
    dato.replaceChildren(crea('b', { textContent: nombre }), ` ${frase}`); hoja.classList.toggle('de-120', total === 120);
    prepara.href = tienda + (total === 120 ? 'unam-nivel-superior-2027/' : 'ecoems-ultimo-grupo-2027/');
    if (avisa) lectura.textContent = `${nombre} ${frase}`;
  };
  const tabla = $('[data-tabla]'), sel = $('[data-selector]'), grupos = {};
  $$('tbody', tabla).forEach(t => (grupos[t.dataset.grupo] ??= []).push(...[...t.rows].map(r => [r.cells[0].textContent, +r.cells[1].textContent])));
  const areas = JSON.parse($('[data-carreras]').textContent), nombreArea = { 1: 'Físico-Matemáticas e Ingenierías', 2: 'Biológicas, Químicas y de la Salud', 3: 'Ciencias Sociales', 4: 'Humanidades y Artes' };
  const porCarrera = Object.assign({}, ...Object.values(areas));
  // Una pregunta: botones a la vista, o lista desplegable cuando son muchas o la pantalla es chica
  const botones = (titulo, clase, ops, puesta, alElegir) => {
    const f = crea('fieldset', { className: clase }); f.append(crea('legend', { textContent: titulo }));
    ops.forEach(o => { const l = crea('label'), i = crea('input', { type: 'radio', name: clase, value: o, checked: o === puesta }); i.addEventListener('change', () => alElegir(o)); l.append(i, crea('span', { textContent: o.replace(/^CCH (?=.)/, '') })); f.append(l); });
    return f;
  };
  const desplegable = (titulo, ops, puesta, alElegir) => {
    const l = crea('label', { className: 'campo' }), s = crea('select'); s.append(...ops.map(o => typeof o === 'string' ? crea('option', { textContent: o, value: o }) : o));
    s.value = puesta; s.addEventListener('change', () => alElegir(s.value)); l.append(crea('span', { textContent: titulo }), s); return l;
  };
  const mayor = l => l.reduce((a, b) => b[1] > a[1] ? b : a)[0];
  const paso1 = crea('div'), paso2 = crea('div', { className: 'paso' }), paso3 = crea('div', { className: 'paso' });
  const planteles = (lista, arma, avisa) => {
    const elige = (p, a) => muestra(eleccion = arma(p, lista.find(x => x[0] === p)[1]), a), ops = lista.map(x => x[0]), puesta = mayor(lista);
    paso3.replaceChildren(celular ? desplegable('Plantel', ops, puesta, p => elige(p, true)) : botones('Plantel', 'lista', ops, puesta, p => elige(p, true)));
    eleccion = arma(puesta, lista.find(x => x[0] === puesta)[1]); if (avisa) muestra(eleccion, true);
  };
  const carrera = (c, avisa) => planteles(porCarrera[c], (p, n) => ({ nombre: c, donde: `en ${/^(Fac|FES|ENES|Esc)/.test(p) ? 'la ' : /^(Cen|Pla)/.test(p) ? 'el ' : ''}${p} `, n, total: 120 }), avisa);
  const grupo = (g, avisa) => {
    if (g !== LIC) { paso2.replaceChildren(); planteles(grupos[g], (p, n) => ({ nombre: p, n, total: 128 }), avisa); return; }
    const ops = Object.entries(areas).map(([a, l]) => { const o = crea('optgroup', { label: `Área ${a}, ${nombreArea[a]}` }); o.append(...Object.keys(l).map(c => crea('option', { textContent: c, value: c }))); return o; });
    paso2.replaceChildren(desplegable('Carrera', ops, 'Médico Cirujano', c => carrera(c, true))); carrera('Médico Cirujano', avisa);
  };
  paso1.append(botones('Quiero entrar a', 'tipo', [...Object.keys(grupos), LIC], 'Prepas UNAM', g => grupo(g, true)));
  sel.append(paso1, paso2, paso3); grupo('Prepas UNAM'); sel.hidden = false; tabla.open = false;
  // La tabla se abre más abajo, a todo el ancho: la vista la acompaña
  tabla.addEventListener('toggle', () => { if (tabla.open) $('.tablas', tabla).scrollIntoView({ block: 'nearest' }); });

  // Historia: de 74 a 124
  const pasos = pinta($('[data-progreso]'), 128); pasos.forEach((b, i) => { if (i < 74) b.classList.add('base'); });

  // Al cerrarse lo de arriba, lo que se tocó se queda bajo el dedo
  const arriba = e => e.getBoundingClientRect().top;
  const vuelve = (e, y) => scrollBy({ top: arriba(e) - y, behavior: 'instant' });
  $$('.dudas summary').forEach(s => s.addEventListener('click', () => { const y = arriba(s); requestAnimationFrame(() => vuelve(s, y)); }));

  // Partes del campus: acordeón en celular (se cierra al tocarlo otra vez), pestañas en escritorio (siempre hay una abierta)
  const partes = $$('.parte'), ancha = matchMedia('(min-width: 1280px)');
  partes.forEach(p => $('button', p).addEventListener('click', e => { const b = e.currentTarget, y = arriba(b), cierra = !ancha.matches && p.classList.contains('abierta'); partes.forEach(q => { const si = q === p && !cierra; q.classList.toggle('abierta', si); $('button', q).setAttribute('aria-expanded', si); }); vuelve(b, y); }));

  ancha.addEventListener('change', () => { if (ancha.matches && !$('.parte.abierta')) $('button', partes[0]).click(); });

  // En celular la lista de profesores y las demás opiniones se abren con un botón, y las dudas empiezan cerradas
  if (celular) $('.dudas details[open]').open = false;
  const pliega = (caja, boton, n) => {
    caja.classList.add('corta'); boton.hidden = false;
    boton.addEventListener('click', () => { caja.classList.remove('corta'); boton.hidden = true; const q = caja.children[n]; q.tabIndex = -1; q.focus({ preventScroll: true }); });
  };
  pliega($('[data-profes]'), $('[data-mas-profes]'), 0); pliega($('[data-papeletas]'), $('[data-mas-papeletas]'), 0);

  // Mensaje de WhatsApp
  const form = $('[data-mensaje]'), texto = $('textarea', form), nombre = $('[data-nombre]', form), metas = $$('[data-meta]', form);
  let propio = false;
  $$('[data-solo-js]', form).forEach(x => x.hidden = false); metas.forEach((m, i) => m.name = 'meta');
  const redacta = () => { if (!propio) texto.value = `Hola${nombre.value.trim() ? ', soy ' + nombre.value.trim() : ''}. Quiero entrar a ${metas.find(m => m.checked).value} en 2027 y me interesa el curso SOYPUMA.`; };
  texto.addEventListener('input', () => propio = true); nombre.addEventListener('input', redacta); metas.forEach(m => m.addEventListener('change', redacta)); redacta();
  form.addEventListener('submit', e => { e.preventDefault(); location.href = `${form.action}?text=${encodeURIComponent(texto.value)}`; });

  // Entradas por sección, una sola vez
  const alVer = (el, fn, o = {}) => { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.disconnect(); fn(); } }), o); io.observe(el); };
  $$('[data-entra], main h2, .cursos > article, .parte, .boletas li, .papeletas figure, .fotos figure, .profes li, .pieza, .guia, .hoja, .historia-grande, .meta-cuerpo form, .idiomas > *').forEach(el => {
    const hermanos = [...el.parentElement.children].filter(x => x.tagName === el.tagName);
    el.classList.add('entra'); el.style.setProperty('--i', Math.min(hermanos.indexOf(el), 6));
    // El margen superior enorme hace que lo ya rebasado (salto a un ancla, scroll muy rápido) también cuente como visto
    alVer(el, () => el.classList.add('visto'), { rootMargin: '99999px 9999px -6% 9999px' });
  });
  alVer(hoja, () => muestra(eleccion), { threshold: .3 });
  alVer($('.historia-grande'), () => { $('.historia-grande').classList.add('sube'); entra($('[data-sube]')); }, { threshold: .35 });
  const video = $('[data-video]'), pausa = $('[data-pausa]');
  if (!calma && !celular) {
    let quieto = false; pausa.hidden = false;
    new IntersectionObserver(([x]) => x.isIntersecting && !quieto ? video.play().catch(() => {}) : video.pause(), { rootMargin: '200px' }).observe(video);
    pausa.addEventListener('click', () => { quieto = !quieto; quieto ? video.pause() : video.play(); pausa.textContent = quieto ? 'Reproducir video' : 'Pausar video'; });
  }

  // Luz: los círculos se encienden cerca del puntero. Botones: el color entra por donde llega el puntero
  if (!calma && matchMedia('(hover: hover)').matches) {
    const situa = (e, x, y) => ev => { const r = e.getBoundingClientRect(); e.style.setProperty(x, `${ev.clientX - r.left}px`); e.style.setProperty(y, `${ev.clientY - r.top}px`); };
    $$('[data-luz]').forEach(e => e.addEventListener('pointermove', situa(e, '--x', '--y'), { passive: true }));
    $$('.boton').forEach(e => { const f = situa(e, '--bx', '--by'); e.addEventListener('pointerenter', f); e.addEventListener('pointerleave', f); });
  }

  // Portada: una ola recorre la hoja al entrar y el puntero (o el dedo) va marcando círculos
  const portada = $('.hero'), lienzo = $('[data-lienzo]'), c = !calma && lienzo.getContext('2d');
  if (c) {
    const marcas = new Map(); let paso, ancho, alto, texto0, cuadro = 0;
    const mide = () => {
      const r = portada.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2), h = $('.hero-texto', portada).getBoundingClientRect(), t = $$('.linea > span', portada).map(e => e.getBoundingClientRect().right);
      ancho = r.width; alto = r.height; paso = ancho < 700 ? 18 : 22; lienzo.width = ancho * d; lienzo.height = alto * d; c.setTransform(d, 0, 0, d, 0, 0);
      texto0 = { x: Math.max(...t) - r.left + paso, y0: h.top - r.top - paso, y1: h.bottom - r.top + paso };
    };
    const dibuja = ahora => {
      c.clearRect(0, 0, ancho, alto);
      for (const [k, m] of marcas) {
        const e = (ahora - m.t) / m.dura; if (e >= 1) { marcas.delete(k); continue; } if (e < 0) continue;
        c.globalAlpha = m.fuerza * (e < .2 ? e / .2 : 1 - (e - .2) / .8); c.fillStyle = m.color;
        c.beginPath(); c.arc(m.x, m.y, paso * .37 * Math.min(1, .4 + e * 4), 0, 7); c.fill();
      }
      cuadro = marcas.size ? requestAnimationFrame(dibuja) : 0;
    };
    // Detrás del texto el círculo es azul, para que nunca estorbe la lectura
    const marca = (i, j, t, dura, fuerza) => {
      const x = (i + .5) * paso, y = (j + .5) * paso; if (x < 0 || y < 0 || x > ancho || y > alto) return;
      const lee = x < texto0.x && y > texto0.y0 && y < texto0.y1, k = i * 1e4 + j, ya = marcas.get(k);
      if (ya && ya.fuerza > fuerza && t - ya.t < ya.dura * .5) return;
      marcas.set(k, { x, y, t, dura, fuerza: lee ? fuerza * .6 : fuerza, color: lee ? '#1A4488' : '#F2B53F' });
      cuadro ||= requestAnimationFrame(dibuja);
    };
    const ola = (x, y, radio, veloz, fuerza) => {
      const t = performance.now();
      for (let i = Math.floor((x - radio) / paso); i <= (x + radio) / paso; i++) for (let j = Math.floor((y - radio) / paso); j <= (y + radio) / paso; j++) { const d = Math.hypot((i + .5) * paso - x, (j + .5) * paso - y); if (d < radio) marca(i, j, t + d * veloz, 620, fuerza * (1 - d / radio)); }
    };
    mide(); new ResizeObserver(mide).observe(portada);
    ola(ancho * (ancho < 700 ? .5 : .74), alto * (ancho < 700 ? .72 : .55), Math.max(ancho, alto) * .8, .95, .5);
    const lugar = e => { const r = portada.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    portada.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return; const [x, y] = lugar(e), i = Math.floor(x / paso), j = Math.floor(y / paso), t = performance.now();
      marca(i, j, t, 1100, .95); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => marca(i + a, j + b, t + 40, 800, .4));
    }, { passive: true });
    portada.addEventListener('pointerdown', e => { const [x, y] = lugar(e); ola(x, y, 190, 1.6, .9); }, { passive: true });
  }

  // Menú: se cierra al elegir un enlace
  const menu = $('#menu'), rotulo = $('[data-menu-texto]');
  // Con el menú abierto, lo que queda tapado no recibe foco
  menu.addEventListener('toggle', e => { const si = e.newState === 'open'; rotulo.textContent = si ? 'Cerrar' : 'Menú'; $('main').inert = $('body > footer').inert = si; });
  matchMedia('(min-width: 1080px)').addEventListener('change', () => { if (menu.matches(':popover-open')) menu.hidePopover(); });
  $('.cabecera').addEventListener('click', e => { if (e.target.closest('a') && menu.matches?.(':popover-open')) menu.hidePopover(); });
})();
