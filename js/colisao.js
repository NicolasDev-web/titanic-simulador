// Animação da colisão. O destino do passageiro vem da previsão do modelo.
(() => {
  const $ = (s) => document.querySelector(s);
  const cena = $(".cena"), rota = $(".navegacao"), navio = $(".navio"), gelo = $(".iceberg");
  const botao = $("#zarpar"), alerta = $("#alerta"), desfecho = $("#desfecho"), efeitos = $("#efeitos"), som = $("#som");
  const IMPACTO = 3500, QUEBRA = 2800;
  let timers = [], animacoes = [], audio = null, comSom = true;

  const depois = (ms, fn) => timers.push(setTimeout(fn, ms));
  function animar(el, quadros, opcoes) {
    const a = el.animate(quadros, { fill: "forwards", ...opcoes });
    animacoes.push(a);
    return a;
  }

  // ---------- Sons gerados no navegador (sem arquivos) ----------
  function tom(freq, duracao, tipo = "sawtooth", volume = 0.12) {
    if (!comSom || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + duracao);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + duracao);
  }
  function estrondo(duracao = 1.6) {
    if (!comSom || !audio) return;
    const buffer = audio.createBuffer(1, audio.sampleRate * duracao, audio.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length) ** 2;
    const fonte = audio.createBufferSource(), filtro = audio.createBiquadFilter(), g = audio.createGain();
    fonte.buffer = buffer; filtro.type = "lowpass"; filtro.frequency.value = 700; g.gain.value = 0.6;
    fonte.connect(filtro).connect(g).connect(audio.destination); fonte.start();
  }

  // ---------- Efeitos ----------
  function particula(classe, x, y, dx, dy, duracao, atraso = 0) {
    const p = document.createElement("i");
    p.className = classe;
    p.style.left = x + "px"; p.style.top = y + "px";
    efeitos.appendChild(p);
    animar(p, [
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * 0.6}px, ${dy}px) rotate(200deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${Math.abs(dy) * 0.8}px) rotate(420deg)`, opacity: 0 },
    ], { duration: duracao, delay: atraso, easing: "ease-out" });
  }

  function mostrarAlerta(texto) {
    alerta.textContent = texto;
    alerta.classList.add("visivel");
  }

  function impacto(x, y) {
    mostrarAlerta("💥 COLISÃO! 💥");
    estrondo();
    animar($("#clarao"), [{ opacity: 0.95 }, { opacity: 0 }], { duration: 600 });
    const tremor = Array.from({ length: 14 }, (_, i) => {
      const f = 1 - i / 14;
      return { transform: `translate(${(i % 2 ? 14 : -14) * f}px, ${(i % 3 ? -8 : 8) * f}px)` };
    });
    animar(cena, [...tremor, { transform: "none" }], { duration: 900 });
    animar(gelo, [0, 5, -4, 3, -1, 0].map((g) => ({ transform: `rotate(${g}deg)` })), { duration: 1100 });
    for (let i = 0; i < 38; i++) {
      particula("caco", x, y + Math.random() * 40 - 20, Math.random() * 300 - 210, -40 - Math.random() * 170, 900 + Math.random() * 900);
    }
  }

  function naufragio(xFinal, largura) {
    mostrarAlerta("🆘 CQD · SOS · O NAVIO ESTÁ AFUNDANDO!");
    navio.classList.add("afundando");
    const pos = (dx, dy) => `translate(${xFinal + dx}px, ${dy}px)`;
    // A proa começa a inundar até o casco não aguentar
    animar(rota, [{ transform: pos(0, 0) }, { transform: pos(-25, 6), offset: 0.3 }, { transform: pos(-30, 18) }],
      { duration: QUEBRA, easing: "ease-in" });
    animar(navio, [{ transform: "rotate(0deg)" }, { transform: "rotate(-4deg)", offset: 0.2 }, { transform: "rotate(15deg)" }],
      { duration: QUEBRA, easing: "ease-in" });
    depois(QUEBRA, () => partir(xFinal - 30 + largura * 0.52, largura));
    const base = cena.clientHeight - 70;
    for (let i = 0; i < 45; i++) {
      particula("bolha", xFinal + Math.random() * largura, base, Math.random() * 50 - 25, -20 - Math.random() * 60, 800 + Math.random() * 700, 900 + Math.random() * 4800);
    }
  }

  function partir(x, largura) {
    mostrarAlerta("💔 O NAVIO PARTIU AO MEIO!");
    estrondo(2.2); tom(55, 1.8, "square", 0.15);
    animar($("#clarao"), [{ opacity: 0.5 }, { opacity: 0 }], { duration: 400 });
    animar(cena, [0, 10, -9, 7, -5, 3, 0].map((d) => ({ transform: `translate(${d}px, ${-d / 2}px)` })), { duration: 700 });

    const [popa, proa] = ["popa", "proa"].map((nome) => {
      const metade = navio.cloneNode(true);
      metade.setAttribute("class", "navio manobrando afundando metade " + nome);
      rota.appendChild(metade);
      return metade;
    });
    navio.style.visibility = "hidden";

    // Proa mergulha primeiro
    animar(proa, [
      { transform: "translate(0, 0) rotate(15deg)" },
      { transform: "translate(8%, 6%) rotate(28deg)", offset: 0.25 },
      { transform: "translate(12%, 40%) rotate(48deg)", offset: 0.6 },
      { transform: "translate(14%, 190%) rotate(70deg)" },
    ], { duration: 4200, easing: "ease-in" });
    // Popa cai de volta, empina quase na vertical e afunda
    animar(popa, [
      { transform: "translate(0, 0) rotate(15deg)" },
      { transform: "translate(-6%, -4%) rotate(-5deg)", offset: 0.14 },
      { transform: "translate(-6%, 0) rotate(2deg)", offset: 0.27 },
      { transform: "translate(-5%, -2%) rotate(48deg)", offset: 0.5 },
      { transform: "translate(-4%, 4%) rotate(80deg)", offset: 0.7 },
      { transform: "translate(-4%, 190%) rotate(86deg)" },
    ], { duration: 6200, easing: "ease-in-out" });

    for (let i = 0; i < 30; i++) {
      particula("destroco", x, cena.clientHeight - 105, Math.random() * 260 - 130, -30 - Math.random() * 150, 900 + Math.random() * 1000);
    }
  }

  function botes(x) {
    [0, 1, 2].forEach((i) => {
      const b = document.createElement("div");
      b.className = "bote";
      b.textContent = "🚣";
      b.style.left = x + "px";
      b.style.bottom = 42 - i * 13 + "px";
      efeitos.appendChild(b);
      animar(b, [{ transform: "translateX(0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translateX(${-70 - i * 75}px)`, opacity: 1 }],
        { duration: 4200, delay: i * 350, easing: "ease-out", fill: "both" });
    });
  }

  function sinalizador(x) {
    const topo = 150;
    particula("foguete", x, cena.clientHeight - 130, 20, -(cena.clientHeight - 130 - topo), 1500);
    depois(700, () => {
      tom(900, 0.4, "square", 0.05);
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2, raio = 60 + (i % 2) * 35;
        particula("faisca", x + 15, topo, Math.cos(ang) * raio, Math.sin(ang) * raio - 20, 1300);
      }
    });
  }

  function fim() {
    alerta.classList.remove("visivel");
    const p = Number($("#medidor").dataset.p);
    const salvo = p > 0.5;
    $("#destino-titulo").textContent = salvo ? "🛟 Você sobreviveu!" : "🧊 Você não sobreviveu";
    $("#destino-texto").textContent = salvo
      ? "Seu passageiro alcançou um bote salva-vidas."
      : "Seu passageiro se perdeu nas águas geladas do Atlântico.";
    $("#destino-chance").textContent = `Chance prevista pelo modelo: ${$("#prob").textContent}`;
    desfecho.hidden = false;
    botao.disabled = false;
  }

  function reiniciar() {
    timers.forEach(clearTimeout); animacoes.forEach((a) => a.cancel());
    timers = []; animacoes = [];
    efeitos.replaceChildren();
    alerta.classList.remove("visivel");
    desfecho.hidden = true;
    rota.querySelectorAll(".metade").forEach((m) => m.remove());
    navio.style.visibility = "";
    rota.classList.remove("manobra");
    navio.classList.remove("afundando", "manobrando");
    botao.disabled = false;
  }

  function zarpar() {
    if ($("#medidor").dataset.p === undefined) { $("#form").reportValidity(); return; }
    reiniciar();
    botao.disabled = true;
    cena.scrollIntoView({ behavior: "smooth", block: "start" });
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) { audio = audio || new Ctx(); audio.resume(); }

    rota.classList.add("manobra");
    navio.classList.add("manobrando");
    const largura = rota.offsetWidth;
    // A proa encosta na encosta esquerda do iceberg
    const caixa = gelo.getBoundingClientRect(); // SVG não tem offsetLeft
    const xFinal = caixa.left - cena.getBoundingClientRect().left + caixa.width * 0.27 - largura * 0.97;
    animar(rota, [{ transform: `translateX(${-largura}px)` }, { transform: `translateX(${xFinal}px)` }],
      { duration: IMPACTO, easing: "cubic-bezier(.3,.1,.7,.8)" });
    tom(98, 1.6); tom(123, 1.6);

    depois(1700, () => mostrarAlerta("⚠️ ICEBERG À FRENTE! ⚠️"));
    [1700, 2000, 2300].forEach((t) => depois(t, () => tom(1320, 0.25, "triangle", 0.15)));
    depois(IMPACTO, () => impacto(xFinal + largura * 0.97, cena.clientHeight - 110));
    depois(IMPACTO + 1300, () => naufragio(xFinal, largura));
    depois(IMPACTO + 2200, () => botes(xFinal + largura * 0.2));
    depois(IMPACTO + 2600, () => sinalizador(xFinal + largura * 0.25));
    depois(IMPACTO + 4600, () => sinalizador(xFinal + largura * 0.45));
    depois(IMPACTO + 1300 + QUEBRA + 6400, fim);
  }

  botao.addEventListener("click", zarpar);
  $("#de-novo").addEventListener("click", zarpar);
  $("#fechar").addEventListener("click", reiniciar);
  som.addEventListener("click", () => {
    comSom = !comSom;
    if (audio) comSom ? audio.resume() : audio.suspend();
    som.textContent = comSom ? "🔊 Som ligado" : "🔇 Som desligado";
  });
  // Só reinicia se a largura mudar (mudança só de altura não afeta a rota)
  let larguraTela = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === larguraTela) return;
    larguraTela = window.innerWidth;
    reiniciar();
  });
})();
