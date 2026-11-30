import { RECIPES } from "../data/recipes.js";
import { findCollection } from "../data/categories.js";
import { state } from "../core/store.js";
import { escapeHtml } from "../core/utils.js";

const MIN_PLAN = 2; // Gold e Diamond
const photo = r => `assets/img/receitas/${r.slug}.webp`;
const rand = list => list[Math.floor(Math.random() * list.length)];

// mascote: carinha com chapéu de chef. mood: "smile", "happy", "think", "oops"
const MOUTHS = {
  smile: '<path d="M25 45q7 6.5 14 0" fill="none" stroke="#1E1D56" stroke-width="2.6" stroke-linecap="round"/>',
  happy: '<path d="M24 43.5q8 11 16 0z" fill="#E8484A" stroke="#1E1D56" stroke-width="2.2" stroke-linejoin="round"/><path d="M28.5 48q3.5 2 7 0" fill="none" stroke="#FF9C9C" stroke-width="2" stroke-linecap="round"/>',
  think: '<path d="M27 47h10" stroke="#1E1D56" stroke-width="2.6" stroke-linecap="round"/>',
  oops: '<ellipse cx="32" cy="47" rx="3.2" ry="3.8" fill="#1E1D56"/>',
};
export function chefFace(mood = "smile", cls = "") {
  return `<svg class="chef-face ${cls}" viewBox="0 -2 64 66" aria-hidden="true">
    <g class="chef-face__hat">
      <circle cx="20" cy="15" r="9.5" fill="#fff"/><circle cx="32" cy="10" r="11" fill="#fff"/><circle cx="44" cy="15" r="9.5" fill="#fff"/>
      <rect x="15" y="15" width="34" height="11" rx="3" fill="#fff"/>
      <path d="M15 22h34" stroke="#E6E2DA" stroke-width="2"/>
      <path d="M40 8q7-3 9 3-6 2-9-3z" fill="#2E9E5B"/>
    </g>
    <circle cx="32" cy="40" r="17" fill="#FFD3A8"/>
    <circle cx="15.5" cy="40" r="3" fill="#FFC290"/><circle cx="48.5" cy="40" r="3" fill="#FFC290"/>
    <g class="chef-face__eyes" fill="#1E1D56">
      ${mood === "happy" ? '<path d="M22.5 38q3-4 6 0M35.5 38q3-4 6 0" fill="none" stroke="#1E1D56" stroke-width="2.6" stroke-linecap="round"/>'
        : '<ellipse cx="25.5" cy="37" rx="2.7" ry="3.3"/><ellipse cx="38.5" cy="37" rx="2.7" ry="3.3"/><circle cx="26.4" cy="35.8" r="1" fill="#fff"/><circle cx="39.4" cy="35.8" r="1" fill="#fff"/>'}
    </g>
    ${mood === "think" ? '<path d="M35 31.5l7-2" stroke="#1E1D56" stroke-width="2" stroke-linecap="round"/>' : ""}
    <circle cx="20" cy="44" r="3.4" fill="#FF8C8C" opacity=".55"/><circle cx="44" cy="44" r="3.4" fill="#FF8C8C" opacity=".55"/>
    ${MOUTHS[mood] || MOUTHS.smile}
  </svg>`;
}

const plain = text => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const STOP = new Set("a o as os de da do das dos e em no na nos nas um uma uns umas com para pra pro por que eu tenho tem sobrou sobra sobraram quero queria fazer faco receita receitas algo alguma algum me minha meu casa hoje pouco muito mais como qual quais isso esse essa aqui ai la ta ja so tipo coisa coisas vou ver dica dicas rapido rapida rapidos rapidas leve leves fit dieta saudavel doce doces sobremesa sobremesas proteina treino academia crianca criancas filho filhos neto netos lanche facil pressa tempo minutos outra outras opcao opcoes".split(" "));
const stem = w => w.length > 4 ? w.replace(/(oes|aes|ais|eis|ns|s)$/, m => ({ oes: "ao", aes: "ao", ais: "al", eis: "el", ns: "m" }[m] || "")) : w;

const textOf = r => plain([r.name, r.category, ...r.ingredients.map(i => i[2]), r.tip].join(" "));
const INDEX = RECIPES.map(r => ({ r, name: plain(r.name), all: textOf(r) }));
const SWEETS = new Set(RECIPES.filter(r => findCollection("doces").match(r)).map(r => r.id));

const FRIDGE = [
  ["banana", "🍌"], ["pão", "🍞"], ["arroz", "🍚"], ["feijão", "🫘"], ["tomate", "🍅"], ["batata", "🥔"],
  ["cenoura", "🥕"], ["abóbora", "🎃"], ["ovo", "🥚"], ["frango", "🍗"], ["maçã", "🍎"], ["brócolis", "🥦"],
  ["beterraba", "🟣"], ["laranja", "🍊"], ["leite", "🥛"], ["queijo", "🧀"],
];

const TIPS = [
  [["banana"], "Banana com casca bem pintada é a mais doce: ótima para bolo e sorvete. A casca também vira bolo e carne louca."],
  [["pao"], "Pão duro não vai pro lixo: vira rabanada, croutons, pudim ou farinha de rosca. Guarde fatiado no congelador."],
  [["arroz"], "Arroz de um dia antes fica mais soltinho para fritar. Guarde em pote fechado na geladeira por até 3 dias."],
  [["feijao"], "Feijão que sobrou vira tutu, caldinho ou hambúrguer. Congela bem por até 3 meses."],
  [["tomate"], "Tomate muito maduro dá o melhor molho. Corte só a parte estragada e aproveite o resto."],
  [["abobora"], "Lave e seque as sementes da abóbora: torradas, viram petisco crocante."],
  [["cenoura", "rama"], "A rama da cenoura vira pesto e bolinho. Guarde enrolada em pano úmido na geladeira."],
  [["beterraba"], "As folhas da beterraba podem ser refogadas como couve. Não jogue fora!"],
  [["brocolis", "talo"], "O talo do brócolis é macio por dentro: descasque a parte fibrosa e use em arroz, creme ou salada."],
  [["maca"], "Casca de maçã vira chá e chips com canela. Maçã murcha vira compota."],
  [["laranja"], "A casca da laranja vai no bolo e vira doce cristalizado. Lave bem antes."],
  [["maracuja"], "A parte branca da casca do maracujá vira doce. Ferva 3 vezes para tirar o amargo."],
  [["melancia"], "A parte branca da casca da melancia vira doce em calda, parecido com o de chuchu."],
  [["batata"], "Casca de batata bem lavada vira chips na airfryer. Evite as partes verdes."],
  [["frango"], "A carcaça do frango assado rende um caldo caseiro. Congele em porções."],
  [["carne"], "Carne de panela que sobrou vira escondidinho ou croquete."],
  [["macarrao"], "Macarrão do dia anterior vira fritada em 20 minutos."],
  [["ovo"], "Para saber se o ovo está bom, coloque num copo com água: se afundar, pode usar."],
  [["casca"], "Guarde cascas e talos limpos num pote no congelador durante a semana e faça um caldo de uma vez."],
  [["congelar", "guardar", "geladeira", "durar"], "Etiquete os potes com a data. Na geladeira, o que é mais velho vai pra frente."],
];
const DAILY = [
  "Antes de ir ao mercado, tire uma foto da geladeira. Assim você não compra o que já tem.",
  "Fruta muito madura? Pique e congele: vira vitamina e sorvete depois.",
  "Ervas murchando? Pique, coloque na forminha de gelo com azeite e congele.",
  "Guarde cascas e talos limpos num pote no congelador e faça um caldo no fim de semana.",
  "Na geladeira, o que é mais velho vai pra frente. Assim nada fica esquecido no fundo.",
  "Pão francês amanhecido volta a ficar crocante com 5 minutos no forno.",
];
const HINTS = ["Sobrou algo aí? Me pergunta!", "Tem banana passando do ponto?", "Bora cozinhar sem desperdício?", "Psiu! Eu acho receitas pra você."];

let open = false;
let messages = [];
let shown = new Set();
let lastQuery = "";
let fridge = new Set();
let busy = false;

function search(query) {
  const q = plain(query);
  const words = q.split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem);
  let list = INDEX.map(({ r, name, all }) => {
    let score = 0;
    words.forEach(w => {
      const re = new RegExp(`\\b${w}`);
      if (re.test(name)) score += 5;
      else if (re.test(all)) score += 2;
    });
    return { r, score };
  });

  const quick = /rapid|pressa|pouco tempo|minuto|ligeir/.test(q);
  const fit = /\bfit|leve|dieta|emagrec|calori|saudav/.test(q);
  const protein = /protein|treino|academia|musculo/.test(q);
  const sweet = /doce|sobremesa|bolo|sorvete|cafe da tarde|lanche/.test(q);
  const kids = /crianca|filho|neto/.test(q);
  const filters = quick || fit || protein || sweet || kids;

  if (words.length && list.some(x => x.score > 0)) list = list.filter(x => x.score > 0);
  else if (!filters) return { list: [] };
  if (quick) list = list.filter(x => x.r.minutes <= 20);
  if (sweet || kids) list = list.filter(x => SWEETS.has(x.r.id));
  if (kids) list = list.filter(x => x.r.difficulty === "Fácil");
  if (fit) list = list.filter(x => x.r.fit || x.r.nutrition.kcal < 160);
  list.sort((a, b) => b.score - a.score ||
    (protein ? b.r.nutrition.protein - a.r.nutrition.protein : fit ? a.r.nutrition.kcal - b.r.nutrition.kcal : a.r.minutes - b.r.minutes));
  return { list: list.map(x => x.r), quick, fit, protein, sweet };
}

function tipFor(query) {
  const q = plain(query);
  const hit = TIPS.find(([keys]) => keys.some(k => new RegExp(`\\b${k}`).test(q)));
  return hit ? hit[1] : "";
}

const FOLLOW = ["Mais rápida", "Mais leve", "Mostrar outras", "Surpreenda-me"];

function reply(query, { fromFridge = false } = {}) {
  const q = plain(query).trim();
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa|eai)\b/.test(q) && q.length < 20) {
    return { mood: "happy", text: rand(["Oi! Me conta o que tem sobrando aí que eu acho uma receita.", "Olá! Bora salvar umas sobras hoje? O que tem na cozinha?"]), chips: ["Montar minha geladeira", "Surpreenda-me", "Dica do dia"] };
  }
  if (/obrigad|valeu|brigad|gostei|amei|\btop\b/.test(q)) return { mood: "happy", text: rand(["Imagina! Bom apetite e nada de desperdício.", "Oba! Depois me conta como ficou. Registre o preparo pra ganhar pontos!"]), chips: ["Surpreenda-me", "Dica do dia"] };
  if (/quem e voce|seu nome|o que voce faz/.test(q)) return { mood: "happy", text: "Eu sou o Chefinho! Procuro receitas com o que você tem em casa e dou dicas para não jogar comida fora.", chips: ["Montar minha geladeira", "Dica do dia"] };

  const found = search(query);
  const fresh = found.list.filter(r => !shown.has(r.id));
  const pick = (fresh.length ? fresh : found.list).slice(0, 3);
  pick.forEach(r => shown.add(r.id));
  const tip = tipFor(query);

  if (!pick.length) {
    return {
      mood: tip ? "smile" : "oops",
      text: tip || "Hmm, não achei uma receita com isso. Tenta um ingrediente, tipo banana, pão, arroz ou casca de batata. Ou monte sua geladeira!",
      chips: ["Montar minha geladeira", "Tenho banana madura", "Surpreenda-me"],
    };
  }
  const why = fromFridge ? `Com o que você tem, dá pra fazer ${pick.length === 1 ? "esta" : "estas"}:` :
    found.quick ? "Separei umas bem rápidas:" : found.fit ? "Separei opções leves:" : found.protein ? "Essas têm mais proteína:" :
    found.sweet ? "Bora de doce:" : rand(["Olha o que dá pra fazer:", "Achei estas pra você:", "Que tal uma destas?"]);
  const chips = FOLLOW.filter(c => c !== "Mostrar outras" || found.list.length > pick.length);
  return { mood: "happy", text: why, recipes: pick, tip, chips };
}

function surprise() {
  const pool = RECIPES.filter(r => !shown.has(r.id));
  const r = rand(pool.length ? pool : RECIPES);
  shown.add(r.id);
  return { mood: "happy", text: rand(["Tcharam! Que tal esta?", "Sorteei uma pra você:", "Minha sugestão de hoje:"]), recipes: [r], tip: tipFor(r.name), chips: ["Surpreenda-me", "Dica do dia"] };
}

function ask(text) {
  if (busy) return;
  let query = text;
  let answer;
  if (text === "Surpreenda-me") answer = () => surprise();
  else if (text === "Dica do dia") answer = () => ({ mood: "smile", text: "Dica do dia:", tip: rand(DAILY), chips: ["Outra dica", "Surpreenda-me"] });
  else if (text === "Outra dica") answer = () => ({ mood: "smile", text: rand(["Lá vai mais uma:", "Anota essa:"]), tip: rand(DAILY), chips: ["Outra dica", "Montar minha geladeira"] });
  else if (text === "Montar minha geladeira") answer = () => ({ mood: "smile", text: "Toque no que você tem em casa e eu junto tudo numa receita:", fridge: true });
  else if (text === "Mostrar outras") query = lastQuery;
  else if (text === "Mais rápida") query = `${lastQuery} rápido`;
  else if (text === "Mais leve") query = `${lastQuery} leve`;
  else { lastQuery = text; shown = new Set(); }
  messages.forEach(m => { m.chips = []; m.fridge = false; });
  messages.push({ from: "me", text });
  think(answer || (() => reply(query)));
}

// "digitando…" antes de responder
function think(answer) {
  busy = true;
  messages.push({ from: "chef", typing: true });
  paint();
  setTimeout(() => {
    messages.pop();
    messages.push({ from: "chef", ...answer() });
    busy = false;
    paint();
  }, 650 + Math.random() * 400);
}

function searchFridge() {
  if (!fridge.size || busy) return;
  const items = [...fridge];
  messages.forEach(m => { m.chips = []; m.fridge = false; });
  messages.push({ from: "me", text: `Tenho ${items.join(", ").replace(/, ([^,]*)$/, " e $1")}` });
  lastQuery = items.join(" ");
  shown = new Set();
  fridge = new Set();
  think(() => reply(lastQuery, { fromFridge: true }));
}

function recipeCard(r) {
  return `<button class="chef-card" data-chef="recipe" data-value="${r.id}">
    <img src="${photo(r)}" alt="" loading="lazy">
    <span><b>${escapeHtml(r.name)}</b><small>${r.minutes} min · ${r.nutrition.kcal} kcal · ${r.difficulty}</small></span>
    <i aria-hidden="true">›</i>
  </button>`;
}

function fridgeHtml() {
  return `<div class="chef-fridge">
    ${FRIDGE.map(([name, emoji]) => `<button class="${fridge.has(name) ? "is-on" : ""}" data-chef="fridge" data-value="${name}" aria-pressed="${fridge.has(name)}"><span>${emoji}</span>${name}</button>`).join("")}
    <button class="chef-fridge__go" data-chef="fridge-go" ${fridge.size ? "" : "disabled"}>${fridge.size ? `Buscar com ${fridge.size} ${fridge.size === 1 ? "item" : "itens"}` : "Escolha os ingredientes"}</button>
  </div>`;
}

function messageHtml(m, i, all) {
  if (m.from === "me") return `<div class="chef-msg chef-msg--me">${escapeHtml(m.text)}</div>`;
  if (m.typing) return `<div class="chef-msg chef-msg--chef">${chefFace("think", "chef-msg__face")}<div class="chef-typing" aria-label="Chefinho está pensando"><i></i><i></i><i></i></div></div>`;
  return `<div class="chef-msg chef-msg--chef ${i === all.length - 1 ? "is-new" : ""}">
    ${chefFace(m.mood, "chef-msg__face")}
    <div class="chef-msg__body">
      <p>${escapeHtml(m.text)}</p>
      ${(m.recipes || []).map(recipeCard).join("")}
      ${m.tip ? `<p class="chef-tip"><b>Dica do Chefinho:</b> ${escapeHtml(m.tip)}</p>` : ""}
      ${m.fridge ? fridgeHtml() : ""}
      ${m.chips?.length ? `<div class="chef-chips">${m.chips.map(c => `<button data-chef="ask" data-value="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}</div>` : ""}
    </div>
  </div>`;
}

function locked() {
  return `<div class="chef-locked">
    ${chefFace("smile", "chef-locked__face")}
    <b>O Chefinho é dos planos Gold e Diamond</b>
    <p>Ele procura receitas pelo que você tem em casa, monta sua geladeira e dá dicas para não desperdiçar nada.</p>
    <button class="btn" data-chef="plans">Conhecer os planos</button>
  </div>`;
}

function paint() {
  const panel = document.querySelector(".chef-panel");
  if (!panel) return;
  const form = panel.querySelector(".chef-form");
  const body = panel.querySelector(".chef-body");
  const reset = panel.querySelector(".chef-head__reset");
  if (state.plan < MIN_PLAN) {
    body.innerHTML = locked();
    form.hidden = true;
    reset.hidden = true;
    return;
  }
  form.hidden = false;
  reset.hidden = messages.length < 2;
  body.innerHTML = messages.map(messageHtml).join("");
  body.scrollTop = body.scrollHeight;
}

function greet() {
  const name = state.user?.name && !state.user.guest ? `, ${state.user.name.split(" ")[0]}` : "";
  messages = [{
    from: "chef", mood: "happy",
    text: `Oi${name}! Eu sou o Chefinho. Me diz o que tem na sua cozinha, ou monte sua geladeira, que eu acho uma receita.`,
    chips: ["Montar minha geladeira", "Tenho banana madura", "Sobrou arroz", "Algo rápido", "Surpreenda-me", "Dica do dia"],
  }];
  shown = new Set();
  fridge = new Set();
}

function toggle(force) {
  open = force ?? !open;
  const panel = document.querySelector(".chef-panel");
  panel.hidden = !open;
  document.querySelector(".chef-fab").setAttribute("aria-expanded", open);
  document.body.classList.toggle("chef-open", open);
  hideHint();
  if (open) {
    if (!messages.length) greet();
    paint();
    if (state.plan >= MIN_PLAN && matchMedia("(min-width: 701px)").matches) panel.querySelector("input").focus();
  }
}

function hideHint() {
  document.querySelector(".chef-hint")?.classList.remove("is-on");
}

function showHint() {
  try {
    if (sessionStorage.getItem("ecochef.chef-hint")) return;
    sessionStorage.setItem("ecochef.chef-hint", "1");
  } catch {}
  setTimeout(() => {
    const hint = document.querySelector(".chef-hint");
    if (open || document.querySelector(".chef-fab").hidden) return;
    hint.querySelector("span").textContent = rand(HINTS);
    hint.classList.add("is-on");
    setTimeout(hideHint, 6000);
  }, 1800);
}

function mount() {
  const fab = document.createElement("button");
  fab.className = "chef-fab";
  fab.setAttribute("aria-label", "Abrir o Chefinho, assistente de receitas");
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = chefFace("smile", "chef-fab__face");
  const hint = document.createElement("div");
  hint.className = "chef-hint";
  hint.innerHTML = `<span></span><button aria-label="Fechar aviso">✕</button>`;
  const panel = document.createElement("section");
  panel.className = "chef-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Chefinho, assistente de receitas");
  panel.innerHTML = `<header class="chef-head">
      ${chefFace("happy", "chef-head__face")}<div><b>Chefinho</b><small><i></i> Online para te ajudar</small></div>
      <button class="chef-head__reset" data-chef="reset" aria-label="Começar de novo" title="Começar de novo" hidden>↺</button>
      <button data-chef="close" aria-label="Fechar">✕</button>
    </header>
    <div class="chef-body" aria-live="polite"></div>
    <form class="chef-form">
      <input placeholder="Ex.: tenho casca de banana" aria-label="Pergunte ao Chefinho" autocomplete="off" maxlength="120">
      <button aria-label="Enviar">➜</button>
    </form>`;
  document.body.append(hint, fab, panel);

  fab.addEventListener("click", () => toggle());
  hint.addEventListener("click", e => { if (e.target.closest("button")) hideHint(); else toggle(true); });
  panel.addEventListener("click", e => {
    const el = e.target.closest("[data-chef]");
    if (!el) return;
    const act = el.dataset.chef;
    if (act === "close") toggle(false);
    if (act === "reset") { greet(); paint(); }
    if (act === "ask") ask(el.dataset.value);
    if (act === "fridge") {
      const name = el.dataset.value;
      fridge.has(name) ? fridge.delete(name) : fridge.add(name);
      el.closest(".chef-fridge").outerHTML = fridgeHtml();
    }
    if (act === "fridge-go") searchFridge();
    if (act === "recipe" || act === "plans") {
      toggle(false);
      // usa as ações do app (abrir receita respeita o limite do plano)
      const go = document.createElement("button");
      go.dataset.action = act === "recipe" ? "open-recipe" : "go";
      go.dataset.value = act === "recipe" ? el.dataset.value : "plans";
      go.hidden = true;
      document.body.append(go);
      go.click();
      go.remove();
    }
  });
  panel.querySelector("form").addEventListener("submit", e => {
    e.preventDefault();
    const input = panel.querySelector("input");
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = "";
    ask(text);
  });
}

// aparece só depois de entrar no app
export function updateChefinho() {
  if (!document.querySelector(".chef-fab")) mount();
  const visible = !!state.user && location.hash !== "#pesquisa";
  document.querySelector(".chef-fab").hidden = !visible;
  if (!visible) { hideHint(); if (open) toggle(false); }
  else showHint();
  if (open) paint();
}
