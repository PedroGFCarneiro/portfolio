/* =========================================================
   Portfólio Pedro Gabriel — JavaScript
   Conceitos usados: DOM, eventos, arrays/objetos, funções,
   localStorage, validação de formulário, IntersectionObserver
   ========================================================= */

"use strict";

/* ---------- Configurações fáceis de editar ---------- */
const EMAIL_CONTATO = "SEU_EMAIL@exemplo.com"; // troque pelo seu e-mail

/* ---------- Dados das áreas (edite aqui para mudar o site) ---------- */
const areas = [
  {
    id: "corpo",
    emoji: "🏋️",
    titulo: "Academia e calistenia",
    categoria: "Corpo",
    nivel: 70,
    descricao: "Amo treinar e sentir o corpo ativo. A satisfação de ver a evolução não tem preço.",
    licao: "Marco: zerar as máquinas da academia."
  },
  {
    id: "musica",
    emoji: "🎻",
    titulo: "Música",
    categoria: "Mente",
    nivel: 55,
    descricao: "Fiquei encantado com uma roda de pessoas tocando violino, violão, flauta e tambor. Não aguentei só olhar e me juntei.",
    licao: "Para mim, todo ser humano deveria saber tocar pelo menos um instrumento."
  },
  {
    id: "esportes",
    emoji: "⚽",
    titulo: "Esportes",
    categoria: "Corpo",
    nivel: 70,
    descricao: "Gosto de todos. Futebol dá coordenação, vôlei dá força de impulsão e raciocínio rápido, natação dá fôlego.",
    licao: "Marco: ouvir “joga muito!” e saber que já passei de novato."
  },
  {
    id: "espirito",
    emoji: "🌿",
    titulo: "Espiritualidade",
    categoria: "Espírito",
    nivel: 60,
    descricao: "Cresci numa família espírita e tive liberdade para conhecer outras visões. Hoje busco orientação e discernimento espiritual.",
    licao: "Mente aberta, mas com caráter e palavras inabaláveis."
  },
  {
    id: "psicologia",
    emoji: "🧠",
    titulo: "Psicologia e autoconhecimento",
    categoria: "Mente",
    nivel: 50,
    descricao: "Amor próprio, compromissos e relações influenciam muito a personalidade e o jeito de ver o mundo.",
    licao: "Se você é o melhor do lugar onde está, está no lugar errado."
  }
];

/* ---------- Atalhos ---------- */
const $ = (seletor, pai = document) => pai.querySelector(seletor);
const $$ = (seletor, pai = document) => [...pai.querySelectorAll(seletor)];

/* Lê/grava no localStorage sem quebrar se estiver bloqueado */
const guardar = {
  ler(chave, padrao) {
    try {
      const v = localStorage.getItem(chave);
      return v === null ? padrao : JSON.parse(v);
    } catch { return padrao; }
  },
  gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* ignora */ }
  }
};

/* =========================================================
   1. TEMA CLARO / ESCURO
   ========================================================= */
const temaBtn = $("#tema-btn");

function aplicarTema(tema) {
  document.documentElement.dataset.theme = tema;
  temaBtn.textContent = tema === "dark" ? "☀️" : "🌙";
  guardar.gravar("tema", tema);
}

const temaInicial = guardar.ler("tema", window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
aplicarTema(temaInicial);

temaBtn.addEventListener("click", () => {
  aplicarTema(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

/* =========================================================
   2. MENU MOBILE
   ========================================================= */
const menu = $("#menu");
const menuBtn = $("#menu-btn");

menuBtn.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  menuBtn.setAttribute("aria-expanded", aberto);
  menuBtn.textContent = aberto ? "✕" : "☰";
});

// fecha o menu ao clicar em um link
$$("#menu a").forEach(link => link.addEventListener("click", () => {
  menu.classList.remove("aberto");
  menuBtn.setAttribute("aria-expanded", false);
  menuBtn.textContent = "☰";
}));

/* =========================================================
   3. CARDS DAS ÁREAS + FILTRO
   ========================================================= */
const filtrosEl = $("#filtros");
const gridEl = $("#areas-grid");
let filtroAtual = "Todas";

function criarCard(area) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <span class="emoji" aria-hidden="true">${area.emoji}</span>
    <span class="tag">${area.categoria}</span>
    <h3>${area.titulo}</h3>
    <p>${area.descricao}</p>
    <p class="licao">${area.licao}</p>
  `;
  return card;
}

function renderAreas() {
  gridEl.innerHTML = "";
  areas
    .filter(a => filtroAtual === "Todas" || a.categoria === filtroAtual)
    .forEach(a => gridEl.appendChild(criarCard(a)));
}

function renderFiltros() {
  const categorias = ["Todas", ...new Set(areas.map(a => a.categoria))];
  categorias.forEach(cat => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (cat === filtroAtual ? " ativo" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      filtroAtual = cat;
      $$(".chip", filtrosEl).forEach(c => c.classList.toggle("ativo", c === btn));
      renderAreas();
    });
    filtrosEl.appendChild(btn);
  });
}

renderFiltros();
renderAreas();

/* =========================================================
   4. BARRAS DE PROGRESSO (animam quando aparecem na tela)
   ========================================================= */
const barrasEl = $("#barras");

function textoNivel(n) {
  if (n < 40) return "Iniciante";
  if (n < 60) return "Intermediário";
  if (n < 80) return "Passou da metade";
  return "Avançado";
}

areas.forEach(area => {
  const barra = document.createElement("button");
  barra.type = "button";
  barra.className = "barra";
  barra.innerHTML = `
    <div class="barra-topo"><span>${area.emoji} ${area.titulo}</span><em>${textoNivel(area.nivel)} · ${area.nivel}%</em></div>
    <div class="track"><div class="fill" data-alvo="${area.nivel}"></div></div>
    <p class="detalhe">${area.licao}</p>
  `;
  barra.addEventListener("click", () => barra.classList.toggle("aberta"));
  barrasEl.appendChild(barra);
});

/* =========================================================
   5. ANIMAÇÃO AO ROLAR (IntersectionObserver)
   ========================================================= */
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach(entrada => {
    if (!entrada.isIntersecting) return;
    entrada.target.classList.add("visivel");
    observador.unobserve(entrada.target);
  });
}, { threshold: 0.15 });

$$(".reveal").forEach(el => observador.observe(el));

const observadorBarras = new IntersectionObserver((entradas) => {
  entradas.forEach(entrada => {
    if (!entrada.isIntersecting) return;
    $$(".fill[data-alvo]", entrada.target).forEach(f => { f.style.width = f.dataset.alvo + "%"; });
    observadorBarras.unobserve(entrada.target);
  });
}, { threshold: 0.2 });

observadorBarras.observe(barrasEl);

/* =========================================================
   6. LINK ATIVO NO MENU CONFORME A SEÇÃO
   ========================================================= */
const secoes = $$("main section[id]");
const links = $$("#menu a");

const observadorMenu = new IntersectionObserver((entradas) => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) {
      links.forEach(l => l.classList.toggle("ativo", l.getAttribute("href") === "#" + entrada.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });

secoes.forEach(s => observadorMenu.observe(s));

/* =========================================================
   7. CHECKLIST DE METAS (salva no localStorage)
   ========================================================= */
const metasPadrao = [
  { id: 1, texto: "Aprender uma música completa em um instrumento", feita: false },
  { id: 2, texto: "Fazer a barra com técnica perfeita", feita: false },
  { id: 3, texto: "Aprender a nadar bem (fôlego e técnica)", feita: false },
  { id: 4, texto: "Estudar um tema novo de psicologia por mês", feita: true },
  { id: 5, texto: "Ler sobre outras tradições espirituais com fontes confiáveis", feita: false }
];

let metas = guardar.ler("metas", metasPadrao);

const listaEl = $("#metas-lista");
const metaForm = $("#meta-form");
const metaInput = $("#meta-input");
const metaBarra = $("#meta-barra");
const metaTexto = $("#meta-texto");

function salvarMetas() { guardar.gravar("metas", metas); }

function renderMetas() {
  listaEl.innerHTML = "";
  metas.forEach(meta => {
    const li = document.createElement("li");
    li.className = meta.feita ? "feita" : "";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.id = "meta-" + meta.id;
    check.checked = meta.feita;
    check.addEventListener("change", () => {
      meta.feita = check.checked;
      salvarMetas();
      renderMetas();
    });

    const label = document.createElement("label");
    label.htmlFor = check.id;
    label.textContent = meta.texto; // textContent evita injeção de HTML

    const del = document.createElement("button");
    del.type = "button";
    del.className = "del";
    del.setAttribute("aria-label", "Remover meta: " + meta.texto);
    del.textContent = "×";
    del.addEventListener("click", () => {
      metas = metas.filter(m => m.id !== meta.id);
      salvarMetas();
      renderMetas();
    });

    li.append(check, label, del);
    listaEl.appendChild(li);
  });

  const feitas = metas.filter(m => m.feita).length;
  const pct = metas.length ? Math.round((feitas / metas.length) * 100) : 0;
  metaBarra.style.width = pct + "%";
  metaTexto.textContent = `${feitas} de ${metas.length} concluídas (${pct}%)`;
}

metaForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = metaInput.value.trim();
  if (!texto) return;
  metas.push({ id: Date.now(), texto, feita: false });
  metaInput.value = "";
  salvarMetas();
  renderMetas();
});

renderMetas();

/* =========================================================
   8. CONTADOR DE DIAS DE TREINO
   ========================================================= */
const dataInput = $("#data-inicio");
const contadorResultado = $("#contador-resultado");
const contadorHero = $("#contador-dias");

function calcularDias(dataISO) {
  const inicio = new Date(dataISO + "T00:00:00");
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((hoje - inicio) / 86400000);
}

function atualizarContador() {
  const valor = dataInput.value;
  if (!valor) {
    contadorResultado.textContent = "Defina uma data";
    contadorHero.textContent = "0";
    return;
  }
  const dias = calcularDias(valor);
  if (dias < 0) {
    contadorResultado.textContent = "Essa data ainda não chegou 😉";
    contadorHero.textContent = "0";
    return;
  }
  const anos = Math.floor(dias / 365);
  const extra = anos > 0 ? ` (≈ ${anos} ${anos === 1 ? "ano" : "anos"})` : "";
  contadorResultado.textContent = `${dias} ${dias === 1 ? "dia" : "dias"}${extra}`;
  contadorHero.textContent = dias;
  guardar.gravar("inicioTreino", valor);
}

dataInput.max = new Date().toISOString().split("T")[0];
dataInput.value = guardar.ler("inicioTreino", "");
dataInput.addEventListener("change", atualizarContador);
atualizarContador();

/* =========================================================
   9. QUIZ: QUAL ÁREA COMBINA COM VOCÊ?
   ========================================================= */
const perguntasQuiz = [
  {
    texto: "O que você mais quer sentir hoje?",
    opcoes: [
      { texto: "Energia e corpo ativo", pontos: "corpo" },
      { texto: "Harmonia e beleza", pontos: "musica" },
      { texto: "Paz e clareza", pontos: "espirito" },
      { texto: "Diversão em grupo", pontos: "esportes" }
    ]
  },
  {
    texto: "Como você gosta de aprender?",
    opcoes: [
      { texto: "Repetindo até o corpo entender", pontos: "corpo" },
      { texto: "Ouvindo e imitando quem sabe", pontos: "musica" },
      { texto: "Lendo e refletindo", pontos: "psicologia" },
      { texto: "Jogando e errando rápido", pontos: "esportes" }
    ]
  },
  {
    texto: "Qual cenário te atrai mais?",
    opcoes: [
      { texto: "Uma academia vazia e uma boa playlist", pontos: "corpo" },
      { texto: "Uma roda de instrumentos ao pôr do sol", pontos: "musica" },
      { texto: "Uma cachoeira em silêncio", pontos: "espirito" },
      { texto: "Uma conversa profunda de madrugada", pontos: "psicologia" }
    ]
  }
];

const quizEl = $("#quiz");
let quizPasso = 0;
let quizPontos = {};

function renderQuiz() {
  quizEl.innerHTML = "";

  if (quizPasso >= perguntasQuiz.length) {
    const vencedoraId = Object.entries(quizPontos).sort((a, b) => b[1] - a[1])[0][0];
    const area = areas.find(a => a.id === vencedoraId);
    quizEl.innerHTML = `
      <div class="resultado">
        <p class="passo">Seu resultado</p>
        <h4>${area.emoji} ${area.titulo}</h4>
        <p>${area.descricao}</p>
        <button class="btn btn-ghost refazer" type="button">Refazer</button>
      </div>`;
    $(".refazer", quizEl).addEventListener("click", () => {
      quizPasso = 0; quizPontos = {}; renderQuiz();
    });
    return;
  }

  const p = perguntasQuiz[quizPasso];
  quizEl.innerHTML = `
    <p class="passo">Pergunta ${quizPasso + 1} de ${perguntasQuiz.length}</p>
    <p class="pergunta">${p.texto}</p>
    <div class="opcoes"></div>`;
  const opcoesEl = $(".opcoes", quizEl);

  p.opcoes.forEach(op => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opcao";
    b.textContent = op.texto;
    b.addEventListener("click", () => {
      quizPontos[op.pontos] = (quizPontos[op.pontos] || 0) + 1;
      quizPasso++;
      renderQuiz();
    });
    opcoesEl.appendChild(b);
  });
}

renderQuiz();

/* =========================================================
   10. FORMULÁRIO DE CONTATO (validação + abre o e-mail)
   ========================================================= */
const form = $("#contato-form");
const statusEl = $("#form-status");

const regras = {
  nome: (v) => v.trim().length >= 2 ? "" : "Digite seu nome (mínimo 2 letras).",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Digite um e-mail válido.",
  msg: (v) => v.trim().length >= 10 ? "" : "A mensagem precisa ter pelo menos 10 caracteres."
};

function validarCampo(nome) {
  const campo = form.elements[nome];
  const erro = regras[nome](campo.value);
  $("#erro-" + nome).textContent = erro;
  campo.closest(".field").classList.toggle("invalido", Boolean(erro));
  return !erro;
}

Object.keys(regras).forEach(nome => {
  form.elements[nome].addEventListener("blur", () => validarCampo(nome));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const tudoOk = Object.keys(regras).map(validarCampo).every(Boolean);
  if (!tudoOk) {
    statusEl.textContent = "Confira os campos destacados.";
    return;
  }
  const assunto = encodeURIComponent("Contato pelo portfólio — " + form.nome.value.trim());
  const corpo = encodeURIComponent(`${form.msg.value.trim()}\n\n— ${form.nome.value.trim()} (${form.email.value.trim()})`);
  window.location.href = `mailto:${EMAIL_CONTATO}?subject=${assunto}&body=${corpo}`;
  statusEl.textContent = "Abrindo seu aplicativo de e-mail… obrigado pela mensagem!";
  form.reset();
});

/* =========================================================
   11. ANO NO RODAPÉ
   ========================================================= */
$("#ano").textContent = new Date().getFullYear();
