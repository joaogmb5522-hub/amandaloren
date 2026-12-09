/* Amanda Loren · Neuropsicóloga · v4 "Capa"
   Agentes 3 (Programador), 11 (Diretor Criativo) e 18 (Loader) */
(() => {
  'use strict';

  const raiz = document.documentElement;
  const corpo = document.body;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = matchMedia('(pointer: coarse)').matches;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const temGsap = !!(gsap && ST);
  const anima = temGsap && !reduz && !/[?&]semanim/.test(location.search); // ?semanim simula quem desliga animações (teste)
  if (temGsap) gsap.registerPlugin(ST);
  if (anima) raiz.classList.add('anima');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Separa textos em palavras ---------- */
  const separa = (el, modo) => {
    const anda = (no) => {
      Array.from(no.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            if (modo === 'acende') {
              const s = document.createElement('span'); s.className = 'pa'; s.textContent = t; frag.appendChild(s);
            } else {
              const p = document.createElement('span'); p.className = 'p';
              const pi = document.createElement('span'); pi.className = 'pi'; pi.textContent = t;
              p.appendChild(pi); frag.appendChild(p);
            }
          });
          no.replaceChild(frag, n);
        } else if (n.nodeType === 1) anda(n);
      });
    };
    anda(el);
  };
  if (anima) {
    $$('[data-palavras]').forEach((h) => separa(h, 'sobe'));
    $$('[data-acende]').forEach((h) => separa(h, 'acende'));
    // capa: um invólucro interno para a entrada e o externo para o scroll (não brigam entre si)
    $$('.nome-a, .nome-b, .capa-linha').forEach((el) => { el.innerHTML = `<span>${el.innerHTML}</span>`; });
  }

  /* ---------- Rolagem suave ---------- */
  let lenis = null;
  if (window.Lenis && !reduz) {
    lenis = new window.Lenis({ lerp: 0.09 });
    if (temGsap) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }
  const irPara = (alvo) => {
    if (!alvo) return;
    const y = alvo.id === 'inicio' ? 0 : alvo.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: reduz ? 'auto' : 'smooth' });
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    setTimeout(() => alvo.focus({ preventScroll: true }), lenis ? 900 : 0);
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const alvo = document.getElementById(a.getAttribute('href').slice(1));
    if (!alvo) return;
    e.preventDefault(); irPara(alvo);
  }));

  /* ---------- Linha de progresso e logo ---------- */
  const barra = $('.progresso span');
  const marca = $('.marca');
  let ultimoY = scrollY;
  const aoRolar = () => {
    const max = raiz.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
    const y = scrollY;
    if (Math.abs(y - ultimoY) > 6) { marca.classList.toggle('escondida', y > innerHeight * 0.3 && y > ultimoY); ultimoY = y; }
  };
  addEventListener('scroll', aoRolar, { passive: true });

  /* ---------- Caminho: pais ou psicólogas ---------- */
  const mensagens = {
    pais: 'Olá, vim através do seu site e gostaria de mais informações sobre a consultoria para pais!',
    psicologas: 'Olá, vim através do seu site e gostaria de mais informações sobre a supervisão!',
  };
  let escolheu = false;
  const escolher = (c, { rolar = false, explicito = false } = {}) => {
    if (explicito) escolheu = true;
    corpo.dataset.caminho = c;
    $$('[data-painel]').forEach((p) => { p.hidden = p.dataset.painel !== c; });
    $$('[data-aba]').forEach((b) => { const on = b.dataset.escolhe === c; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $$('.caminho').forEach((b) => b.setAttribute('aria-pressed', String(escolheu && b.dataset.escolhe === c)));
    if (escolheu) $$('[data-whats]').forEach((a) => { a.href = `https://wa.me/5538992364645?text=${encodeURIComponent(mensagens[c])}`; });
    if (temGsap) requestAnimationFrame(() => ST.refresh());
    if (rolar) setTimeout(() => irPara($(c === 'pais' ? '#consultoria' : '#supervisao')), reduz ? 0 : 350);
  };
  $$('.caminho').forEach((b) => b.addEventListener('click', () => escolher(b.dataset.escolhe, { rolar: true, explicito: true })));
  $$('[data-aba]').forEach((b) => {
    b.addEventListener('click', () => escolher(b.dataset.escolhe, { explicito: true }));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const irmas = $$('[data-aba]', b.parentElement);
      const prox = irmas[(irmas.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1) + irmas.length) % irmas.length];
      prox.focus(); prox.click(); e.preventDefault();
    });
  });
  escolher('pais');

  /* ---------- Borboletas ---------- */
  const Enxame = (() => {
    const camada = $('.enxame');
    const total = toque ? 4 : 6;
    const bs = [];
    let vivo = false;
    const asas = '<path d="M2 -2 C6 -20 24 -26 26 -14 C28 -4 16 2 3 1 Z"/><path d="M3 2 C16 4 22 14 14 20 C8 24 3 14 2 4 Z"/>';
    const desenho = `<svg viewBox="-30 -30 60 60"><g class="asa d">${asas}</g><g class="asa e"><g transform="scale(-1 1)">${asas}</g></g><ellipse cx="0" cy="1" rx="1.8" ry="9"/></svg>`;
    let antes = 0;
    let pousos = []; let nQuadro = 0;
    const quadro = (agora) => {
      requestAnimationFrame(quadro);
      // escondidas (foto da capa crescendo): não gasta nada, a transição fica com o quadro todo
      if (camada.classList.contains('escondido')) { antes = agora; nQuadro = 0; return; }
      const dt = clamp((agora - antes) / 16.67, 0.2, 3); antes = agora;
      const t = agora / 1000;
      // medir a página custa caro: os pontos de pouso são lidos a cada 6 quadros
      if (nQuadro++ % 6 === 0) {
        pousos = $$('[data-pouso]').filter((p) => !p.closest('[hidden]') && !p.classList.contains('sem-pouso'))
          .map((p) => p.getBoundingClientRect()).filter((r) => r.bottom > 60 && r.top < innerHeight - 60 && r.width > 0);
      }
      bs.forEach((b) => {
        let tx; let ty; let pousada = false;
        if (pousos.length) {
          const r = pousos[b.i % pousos.length];
          const voa = innerWidth >= 760 && Math.sin(t * 0.3 + b.fase) > 0.72;
          // linhas largas e baixas (etapas no celular): pousa na ponta direita, longe do texto
          if (r.width > 300 && r.height < 130) tx = r.right - r.width * (0.04 + b.ax * 0.18);
          else tx = r.left + r.width * (0.18 + b.ax * 0.64);
          ty = r.top + 2;
          if (voa) { tx += Math.cos(t * 1.3 + b.fase) * 44; ty += Math.sin(t * 1.7 + b.fase) * 26 - 34; } else pousada = true;
        } else {
          tx = innerWidth * (0.2 + 0.6 * ((b.i * 0.37 + 0.1) % 1)) + Math.sin(t * 0.4 + b.fase) * 100;
          ty = innerHeight * (0.2 + 0.5 * ((b.i * 0.61 + 0.2) % 1)) + Math.cos(t * 0.5 + b.fase) * 70;
        }
        tx = clamp(tx, 20, innerWidth - 20); ty = clamp(ty, 20, innerHeight - 20);
        const dx = tx - b.x; const dy = ty - b.y; const dist = Math.hypot(dx, dy);
        const k = pousada && dist < 40 ? 0.08 : 0.014;
        b.vx = (b.vx + dx * k * dt) * Math.pow(0.88, dt);
        b.vy = (b.vy + dy * k * dt) * Math.pow(0.88, dt);
        if (!pousada) { b.vx += Math.sin(t * 5 + b.fase) * 0.12 * dt; b.vy += Math.cos(t * 4 + b.fase) * 0.12 * dt; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        const vel = Math.hypot(b.vx, b.vy); const parada = pousada && dist < 6;
        const alvoAng = parada ? -12 + 24 * b.ay : (vel > 0.4 ? Math.atan2(b.vy, b.vx) * 180 / Math.PI + 90 : b.ang);
        b.ang += ((((alvoAng - b.ang + 540) % 360) - 180)) * 0.12 * dt;
        b.faseAsa += dt * (parada ? 0.05 : 0.32 + Math.min(vel, 12) * 0.02);
        const abre = parada ? 0.78 + 0.22 * Math.cos(b.faseAsa) : 0.18 + 0.82 * Math.abs(Math.cos(b.faseAsa));
        b.d.setAttribute('transform', `scale(${abre.toFixed(3)} 1)`);
        b.e.setAttribute('transform', `scale(${abre.toFixed(3)} 1)`);
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.ang.toFixed(1)}deg)`;
      });
    };
    return {
      nascer() {
        if (vivo || reduz) return;
        vivo = true;
        for (let i = 0; i < total; i++) {
          const el = document.createElement('div');
          el.className = 'bf'; el.innerHTML = desenho; camada.appendChild(el);
          const esquerda = i % 2 === 0;
          bs.push({ el, i, d: $('.asa.d', el), e: $('.asa.e', el), x: esquerda ? -30 : innerWidth + 30, y: innerHeight * (0.3 + Math.random() * 0.5), vx: esquerda ? 6 : -6, vy: -2, ang: esquerda ? 90 : -90, faseAsa: Math.random() * 6, fase: Math.random() * 6.28, ax: Math.random(), ay: Math.random() });
          if (temGsap) gsap.to(el, { opacity: 1, duration: 0.6, delay: i * 0.1 }); else el.style.opacity = 1;
        }
        antes = performance.now();
        requestAnimationFrame(quadro);
      },
    };
  })();

  /* ---------- Botões magnéticos (só com mouse) ---------- */
  if (anima && !toque) {
    $$('.botao, .whats').forEach((b) => {
      const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      const my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.22); my((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- Capa ---------- */
  const foto = $('.capa-foto');
  const camadaBf = $('.enxame');
  // mesma conta do CSS (--fw e --fh)
  const geometria = () => {
    const vw = innerWidth; const vh = innerHeight;
    const fw = vw <= 700 ? Math.min(vw * 0.72, vh * 0.48 * 3 / 4.3) : Math.min(clamp(vw * 0.32, 270, 480), vh * 0.48);
    const fh = fw * 4.3 / 3;
    return { fw, fh, left: (vw - fw) / 2, top: vw <= 700 ? vh / 2 - fh / 2 + vh * 0.01 : vh / 2 - fh / 2 + vh * 0.01 };
  };
  const nomeCapa = $('.capa-nome');
  const ajustaNome = () => {
    nomeCapa.style.fontSize = '';
    if (innerWidth <= 700) return;
    const { fw } = geometria();
    const vao = clamp(innerWidth * 0.03, 18, 56);
    const margem = clamp(innerWidth * 0.06, 20, 96) * 0.6;
    const livre = (innerWidth - fw) / 2 - vao - margem;
    const maior = Math.max($('.nome-a').scrollWidth, $('.nome-b').scrollWidth);
    if (maior > livre) nomeCapa.style.fontSize = `${parseFloat(getComputedStyle(nomeCapa).fontSize) * (livre / maior)}px`;
  };
  ajustaNome();
  addEventListener('resize', ajustaNome);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustaNome);
  const preparaCapa = () => {
    if (!anima) return;
    gsap.set('.nome-a > span', { xPercent: -25, opacity: 0 });
    gsap.set('.nome-b > span', { xPercent: 25, opacity: 0 });
    // arco e Amanda entram juntos, como uma peça só
    gsap.set(['.capa-foto-entra', '.capa-recorte-entra', '.capa-sombra-arco'], { y: 60, opacity: 0 });
    gsap.set('.capa-linha > span', { y: 24, opacity: 0 });
    gsap.set('.capa-disco', { scale: 0.6, opacity: 0 });
  };
  const entraCapa = async () => {
    if (!anima) { Enxame.nascer(); return; }
    // espera a foto recortada estar pronta para pintar: nada de arco vazio antes dela
    const rec = $('.capa-recorte');
    try { if (rec.decode) await rec.decode(); } catch (e) { /* segue mesmo assim */ }
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .to(['.capa-foto-entra', '.capa-recorte-entra', '.capa-sombra-arco'], { y: 0, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
      .to('.nome-a > span', { xPercent: 0, opacity: 1, duration: 1.6 }, 0.6)
      .to('.nome-b > span', { xPercent: 0, opacity: 1, duration: 1.6 }, 0.7)
      .to('.capa-linha > span', { y: 0, opacity: 1, duration: 1.2 }, 1.1)
      .to('.capa-disco', { scale: 1, opacity: 1, duration: 2.4, ease: 'power2.out' }, 0.3)
      .add(() => Enxame.nascer(), 1.3);
    // movimento suave com o mouse: cada camada anda numa velocidade (profundidade), sem texto novo
    if (!toque) {
      const camadas = [['.capa-disco', -26], ['.nome-a > span', -10], ['.nome-b > span', 10]]
        .map(([sel, f]) => [gsap.quickTo(sel, 'x', { duration: 1.2, ease: 'power3.out' }), gsap.quickTo(sel, 'y', { duration: 1.2, ease: 'power3.out' }), f]);
      $('.capa').addEventListener('pointermove', (e) => {
        const nx = e.clientX / innerWidth - 0.5; const ny = e.clientY / innerHeight - 0.5;
        camadas.forEach(([qx, qy, f]) => { qx(nx * f * 2); qy(ny * f); });
      });
    }
  };
  // posição de partida (arco) em termos de escala e recorte de uma camada do tamanho da tela
  const quadro = () => {
    const palco = $('.capa-palco');
    const pw = palco.clientWidth; const ph = palco.clientHeight;
    const g = geometria();
    const k = g.fh / ph; const k2 = k * 1.14;
    // em tela estreita (celular em pé) a camada fica um pouco mais larga que a tela, para cobrir o arco inteiro
    const lw = Math.max(pw, g.fw / k);
    palco.style.setProperty('--lw', `${lw}px`);
    const x = g.left + g.fw / 2 - pw / 2;
    const ix = Math.max(0, (lw - g.fw / k) / 2); const ix2 = Math.max(0, (lw - g.fw / k2) / 2);
    const rt = (g.fw / 2) / k; const rb = 28 / k; const rb2 = 28 / k2;
    // celular em pé: a foto não estica até a altura da tela (ficaria ampliada demais e borrada).
    // ela cresce até a largura da tela, encostada embaixo; acima, o mesmo rosé do fundo da foto completa a tela
    const fim = innerWidth <= 700 ? Math.min(1, pw / lw) : 1;
    return {
      k, k2, x, fim,
      yFimFoto: (ph - ph * fim) / 2,
      yFoto: g.top + g.fh / 2 - ph / 2,
      yRec: g.top + g.fh - ph,
      clipFoto: `inset(0px ${ix}px 0px ${ix}px round ${rt}px ${rt}px ${rb}px ${rb}px)`,
      clipRec: `inset(0px ${ix2}px 0px ${ix2}px round 0px 0px ${rb2}px ${rb2}px)`,
    };
  };
  const cenaCapa = () => {
    // borboletas fora de cena enquanto a foto grande ocupa a tela (não pousam nem voam sobre o rosto)
    ST.create({ trigger: '.capa', start: () => `top+=${($('.capa').offsetHeight - innerHeight) * 0.12} top`, end: 'bottom 35%', invalidateOnRefresh: true,
      toggleClass: { targets: camadaBf, className: 'escondido' } });
    gsap.timeline({
      scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
        // com a foto crescendo, as borboletas saem de cena para não passar sobre o rosto dela
        onUpdate: (s) => { foto.classList.toggle('sem-pouso', s.progress > 0.12); } },
    })
      // só escala + recorte (placa de vídeo): a foto, do tamanho da tela, começa reduzida ao arco e cresce
      .fromTo(foto,
        { scale: () => quadro().k, x: () => quadro().x, y: () => quadro().yFoto, clipPath: () => quadro().clipFoto },
        { scale: () => quadro().fim, x: 0, y: () => quadro().yFimFoto, clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 1 }, 0)
      // a Amanda recortada (14% maior, presa na base do arco) cresce junto e termina exatamente sobre a foto inteira
      .fromTo('.capa-recorte',
        { scale: () => quadro().k2, x: () => quadro().x, y: () => quadro().yRec, clipPath: () => quadro().clipRec, opacity: 1 },
        { scale: () => quadro().fim, x: 0, y: 0, clipPath: 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.capa-fundo', { opacity: 0 }, { opacity: () => (quadro().fim < 1 ? 1 : 0), duration: 0.3, ease: 'none' }, 0.15)
      .to('.capa-sombra-arco', { opacity: 0, duration: 0.15, ease: 'none' }, 0)
      .to('.nome-a', { xPercent: -45, opacity: 0, ease: 'power2.in', duration: 0.7 }, 0)
      .to('.nome-b', { xPercent: 45, opacity: 0, ease: 'power2.in', duration: 0.7 }, 0)
      .to('.capa-linha', { opacity: 0, y: 30, duration: 0.35 }, 0)
      // quando os dois já estão alinhados, o fundo da foto aparece devagar atrás dela; depois o recorte sai sem salto
      .fromTo('.capa-foto img', { opacity: 0.01 },{ opacity: 1, duration: 0.3, ease: 'none' }, 0.5)
      .to('.capa-recorte', { opacity: 0, duration: 0.15, ease: 'none' }, 0.82)
      .to('.capa-disco', { opacity: 0, duration: 0.3 }, 0)
      .fromTo('.capa-sombra', { opacity: 0.01 }, { opacity: 1, duration: 0.45 }, 0.85)
      .fromTo('.capa-sobre', { opacity: 0.01, y: 50 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.95)
      .to({}, { duration: 0.45 });
  };

  /* ---------- Demais seções ---------- */
  const montaCenas = () => {
    if (!anima) return;
    cenaCapa();

    // frase que acende palavra por palavra enquanto se lê
    gsap.fromTo('.frase .pa', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.frase', start: 'top 70%', end: 'bottom 70%', scrub: true } });

    $$('[data-palavras]').forEach((h) => {
      gsap.from($$('.pi', h), { yPercent: 115, rotate: 4, duration: 1.2, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
    });
    gsap.from('.caminho', { y: 40, opacity: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.caminhos', start: 'top 85%' } });

    // fotos em arco: sobem de dentro da moldura
    $$('.foto').forEach((f) => {
      gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0% round 300px 300px 28px 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 300px 300px 28px 28px)', ease: 'none',
        scrollTrigger: { trigger: f, start: 'top 92%', end: 'top 35%', scrub: true } });
      gsap.fromTo($('img', f), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.servico-texto, .contato-texto').forEach((bloco) => {
      gsap.from($$('.servico-nome, .lista li, .botao, .insta', bloco), { y: 26, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: bloco, start: 'top 72%' } });
    });

    gsap.fromTo('.etapas-linha span', { '--l': 0 }, { '--l': 1, ease: 'none', scrollTrigger: { trigger: '.etapas-area', start: 'top 75%', end: 'bottom 55%', scrub: true } });
    $$('.etapas').forEach((ol) => {
      gsap.from($$('li', ol), { opacity: 0, y: 40, stagger: 0.25, ease: 'power2.out', scrollTrigger: { trigger: '.etapas-area', start: 'top 75%', end: 'bottom 55%', scrub: true } });
    });
    gsap.from('.faq details', { y: 30, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.duvidas .cabeca', start: 'top 70%' } });
  };

  /* ---------- Loader 0 a 100% ligado ao carregamento real (Agente 18) ---------- */
  /* Abertura com borboletas. Duas versões:
     1 · as borboletas pousam nos pontos da logo e depois somem dentro dela, deixando a logo nítida;
     2 · cada borboleta traz um pedaço de verdade da logo, solta no lugar e vai embora (padrão).
     A porcentagem segue o carregamento real e só chega a 100% com a logo pronta. */
  const loader = $('.loader');
  const valor = $('.loader-valor');
  const tela = $('.loader-tela');
  const logoLoader = $('.loader-logo');
  const MODO = new URLSearchParams(location.search).get('abertura') === '1' ? 1 : 2; // padrão: 2 (pedaços); ?abertura=1 mostra a versão de pontos
  const celular = matchMedia('(max-width: 700px)').matches;
  const imagens = ['assets/img/logo-amanda-loren-260.webp'].concat(celular
    ? ['assets/img/amanda-celular.webp', 'assets/img/amanda-celular-recorte.webp']
    : ['assets/img/amanda-larga-1920.webp', 'assets/img/amanda-larga-recorte.webp']);
  let prontos = 0;
  const totalItens = imagens.length + 2; // + fontes + logo do loader
  const conta = () => { prontos++; };
  imagens.forEach((src) => { const im = new Image(); im.onload = conta; im.onerror = conta; im.src = src; });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(conta, conta);
  preparaCapa();

  let jaViu = false;
  try { jaViu = sessionStorage.getItem('al-visto') === '1'; } catch (e) { /* sem armazenamento */ }
  const DURACAO = reduz ? 1200 : (jaViu ? 4000 : 6500); // tempo mínimo (mais lento de propósito)
  const FADE = 1100; // borboletas → logo nítida
  const inicio = performance.now();
  const limite = inicio + 13000; // nunca prende a pessoa
  const ctx = tela.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const cor = '#B29086';
  let itens = [];
  let pronto = false;
  let logoNitida = null; // a logo desenhada na resolução da tela (versão 2 recorta os pedaços dela)
  let caixa = null;

  const embaralha = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const origem = () => {
    const lado = Math.floor(Math.random() * 4);
    return [lado === 0 ? -50 : lado === 1 ? innerWidth + 50 : Math.random() * innerWidth,
      lado === 2 ? -50 : lado === 3 ? innerHeight + 50 : Math.random() * innerHeight];
  };

  const monta = () => {
    caixa = logoLoader.getBoundingClientRect();
    tela.width = innerWidth * dpr; tela.height = innerHeight * dpr;
    const w = Math.max(1, Math.round(caixa.width)); const h = Math.max(1, Math.round(caixa.height));
    let dados;
    try {
      logoNitida = document.createElement('canvas');
      logoNitida.width = Math.round(w * dpr); logoNitida.height = Math.round(h * dpr);
      logoNitida.getContext('2d').drawImage(logoLoader, 0, 0, logoNitida.width, logoNitida.height);
      const off = document.createElement('canvas'); off.width = w; off.height = h;
      const octx = off.getContext('2d', { willReadFrequently: true });
      octx.drawImage(logoLoader, 0, 0, w, h);
      dados = octx.getImageData(0, 0, w, h).data;
    } catch (e) { itens = []; pronto = true; return; } // ex.: aberto direto do arquivo, sem servidor
    const tinta = (x, y) => dados[(y * w + x) * 4 + 3];
    const escala = clamp(caixa.width / 560, 0.5, 1);
    const janela = DURACAO * 0.6;

    if (MODO === 1) {
      const passoGrade = w > 420 ? 4 : 3;
      let pts = [];
      for (let y = 0; y < h; y += passoGrade) for (let x = 0; x < w; x += passoGrade) if (tinta(x, y) > 140) pts.push([x, y]);
      pts = embaralha(pts).slice(0, toque ? 380 : 650);
      pts.sort((a, b) => (a[0] + Math.random() * 90) - (b[0] + Math.random() * 90)); // o nome se forma da esquerda para a direita
      itens = pts.map(([x, y], i) => {
        const [sx, sy] = origem(); const tx = caixa.left + x; const ty = caixa.top + y;
        return { sx, sy, tx, ty, cx: (sx + tx) / 2 + (Math.random() - 0.5) * innerWidth * 0.5, cy: (sy + ty) / 2 + (Math.random() - 0.5) * innerHeight * 0.5,
          t0: (i / pts.length) * janela, dur: 1300 + Math.random() * 900, fase: Math.random() * 6.28, tam: (3 + Math.random() * 2.4) * escala };
      });
    } else {
      // pedaços quadrados da logo que têm tinta; cada um vem pendurado numa borboleta
      const lado = Math.max(28, Math.round(w / (toque ? 5 : 7))); // pedaços grandes = poucas borboletas
      const pecas = [];
      for (let y = 0; y < h; y += lado) {
        for (let x = 0; x < w; x += lado) {
          let soma = 0;
          for (let yy = y; yy < Math.min(h, y + lado); yy += 2) for (let xx = x; xx < Math.min(w, x + lado); xx += 2) soma += tinta(xx, yy) > 40 ? 1 : 0;
          if (soma > 2) pecas.push({ x, y, cw: Math.min(lado, w - x), ch: Math.min(lado, h - y) });
        }
      }
      pecas.sort((a, b) => (a.x + Math.random() * lado * 2) - (b.x + Math.random() * lado * 2));
      itens = pecas.map((p, i) => {
        const [sx, sy] = origem(); const tx = caixa.left + p.x; const ty = caixa.top + p.y;
        return { ...p, sx, sy, tx, ty, cx: (sx + tx) / 2 + (Math.random() - 0.5) * innerWidth * 0.4, cy: Math.min(sy, ty) - innerHeight * (0.1 + Math.random() * 0.25),
          t0: (i / pecas.length) * janela, dur: 1800 + Math.random() * 900, fase: Math.random() * 6.28, tam: clamp(lado * (toque ? 0.24 : 0.3), 11, 26) * (0.9 + Math.random() * 0.2),
          saida: Math.random() < 0.5 ? -1 : 1 };
      });
    }
    pronto = true;
  };
  if (logoLoader.complete && logoLoader.naturalWidth) { conta(); monta(); }
  else {
    logoLoader.addEventListener('load', () => { conta(); monta(); }, { once: true });
    logoLoader.addEventListener('error', () => { conta(); pronto = true; }, { once: true });
  }

  const borboleta = (x, y, s, abre, ang, alfa) => {
    if (alfa <= 0.01 || s <= 0.2) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alfa; ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.ellipse(-s * 0.55 * abre, -s * 0.35, s * 0.6 * abre, s * 0.75, -0.5, 0, 6.283);
    ctx.ellipse(s * 0.55 * abre, -s * 0.35, s * 0.6 * abre, s * 0.75, 0.5, 0, 6.283);
    ctx.ellipse(-s * 0.4 * abre, s * 0.45, s * 0.42 * abre, s * 0.5, 0.6, 0, 6.283);
    ctx.ellipse(s * 0.4 * abre, s * 0.45, s * 0.42 * abre, s * 0.5, -0.6, 0, 6.283);
    ctx.fill();
    ctx.fillRect(-s * 0.06, -s * 0.6, s * 0.12, s * 1.2);
    ctx.restore();
  };
  const curva = (b, e) => {
    const u = 1 - e;
    return [u * u * b.sx + 2 * u * e * b.cx + e * e * b.tx, u * u * b.sy + 2 * u * e * b.cy + e * e * b.ty,
      Math.atan2(2 * u * (b.cy - b.sy) + 2 * e * (b.ty - b.cy), 2 * u * (b.cx - b.sx) + 2 * e * (b.tx - b.cx)) + Math.PI / 2];
  };
  const pedaco = (p, x, y, giro) => {
    ctx.save();
    ctx.translate(x + p.cw / 2, y + p.ch / 2); ctx.rotate(giro);
    ctx.drawImage(logoNitida, p.x * dpr, p.y * dpr, p.cw * dpr, p.ch * dpr, -p.cw / 2, -p.ch / 2, p.cw, p.ch);
    ctx.restore();
  };

  let mostrado = 0; let terminou = false; let antesQ = performance.now(); let tFim = 0;
  const passo = () => {
    const agora = performance.now();
    const t = agora - inicio;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    let chegaram = 0;
    const fade = tFim ? clamp((agora - tFim) / FADE, 0, 1) : 0;
    const anima3 = pronto && itens.length && !reduz;
    if (anima3 && MODO === 1) {
      itens.forEach((b) => {
        const k = clamp((t - b.t0) / b.dur, 0, 1);
        if (k <= 0) return;
        if (k >= 1) chegaram++;
        const e = 1 - Math.pow(1 - k, 3);
        const [x, y, ang] = curva(b, e);
        const bate = k < 1 ? 0.25 + 0.75 * Math.abs(Math.cos(agora / 70 + b.fase)) : 0.85 + 0.15 * Math.cos(agora / 600 + b.fase);
        // no fim, cada borboleta encolhe e some dentro da própria letra
        const s = b.tam * (k < 1 ? 1.6 - 0.6 * e : 1) * (1 - fade);
        borboleta(x, y, s, bate, k < 1 ? ang : 0, Math.min(1, k * 4) * (1 - fade));
      });
    } else if (anima3 && MODO === 2) {
      // primeiro os pedaços já entregues (ficam por baixo), depois as borboletas no ar
      itens.forEach((p) => { if (t - p.t0 >= p.dur) { chegaram++; pedaco(p, p.tx, p.ty, 0); } });
      itens.forEach((p) => {
        const k = (t - p.t0) / p.dur;
        if (k <= 0) return;
        const bate = 0.25 + 0.75 * Math.abs(Math.cos(agora / 75 + p.fase));
        if (k < 1) {
          const e = 1 - Math.pow(1 - k, 3);
          const [x, y] = curva(p, e);
          const balanco = Math.sin(agora / 260 + p.fase) * 0.22 * (1 - e);
          pedaco(p, x, y, balanco); // o pedaço vem pendurado
          borboleta(x + p.cw / 2, y - p.tam * 0.55, p.tam, bate, balanco * 0.6, Math.min(1, k * 5));
        } else {
          // entregou: solta o pedaço e vai embora para cima, sumindo
          const k2 = clamp((t - p.t0 - p.dur) / 1100, 0, 1);
          if (k2 >= 1) return;
          const e2 = k2 * k2;
          borboleta(p.tx + p.cw / 2 + p.saida * e2 * 120, p.ty - p.tam * 0.55 - e2 * 220, p.tam * (1 - 0.3 * e2), bate, p.saida * 0.5 * e2, 1 - k2);
        }
      });
    }
    const total = itens.length;
    const tudoChegou = !anima3 || chegaram >= total;
    const saidaOk = MODO === 1 || !anima3 || itens.every((p) => t - p.t0 - p.dur >= 1100);
    if (!tFim && tudoChegou && saidaOk && t >= DURACAO * 0.85) tFim = agora;

    // logo de verdade só aparece no fim, de uma vez, sem misturar com as borboletas
    logoLoader.style.opacity = String(anima3 ? fade : clamp(t / DURACAO, 0, 1));
    tela.style.opacity = String(1 - (MODO === 1 ? 0 : fade));

    const fracFormacao = anima3 ? (total ? chegaram / total : 1) * 0.95 + fade * 0.05 : clamp(t / DURACAO, 0, 1);
    const alvo = agora > limite ? 100 : Math.min(prontos / totalItens, clamp(t / DURACAO, 0, 1), fracFormacao) * 100;
    const dtq = Math.min((agora - antesQ) / 16.67, 8); antesQ = agora;
    mostrado += (alvo - mostrado) * (1 - Math.pow(0.88, dtq));
    if (alvo - mostrado < 0.5) mostrado = alvo;
    valor.textContent = Math.floor(mostrado);

    if (mostrado >= 99.5 && (fade >= 1 || !anima3 || agora > limite) && !terminou) {
      terminou = true; valor.textContent = '100'; setTimeout(abre, 900); return;
    }
    requestAnimationFrame(passo);
  };
  addEventListener('resize', () => { if (!terminou && pronto && itens.length) { tFim = 0; monta(); } });
  const abre = () => {
    loader.classList.add('saiu');
    try { sessionStorage.setItem('al-visto', '1'); } catch (e) { /* sem armazenamento */ }
    if (lenis) lenis.start();
    montaCenas();
    if (temGsap) ST.refresh();
    entraCapa();
    aoRolar();
  };
  requestAnimationFrame(passo);
})();
