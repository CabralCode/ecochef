import { RECIPES } from "../data/recipes.js";
import { findCollection } from "../data/categories.js";
import { state } from "../core/store.js";
import { escapeHtml } from "../core/utils.js";

const MIN_PLAN = 2; // Gold e Diamond
const FACE = "assets/brand/marca-cor.png";
const photo = r => `assets/img/receitas/${r.slug}.webp`;

const plain = text => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const STOP = new Set("a o as os de da do das dos e em no na nos nas um uma uns umas com para pra pro por que eu tenho tem sobrou sobra sobraram quero queria fazer faco receita receitas algo alguma algum me minha meu casa hoje uns pouco muito mais como qual quais isso esse essa aqui ai la ta ja so tipo coisa coisas vou ver dica dicas rapido rapida rapidos rapidas leve leves fit dieta saudavel doce doces sobremesa sobremesas proteina treino academia crianca criancas filho filhos neto netos lanche facil pressa tempo minutos".split(" "));
const stem = w => w.length > 4 ? w.replace(/(oes|aes|ais|eis|ns|s)$/, m => ({ oes: "ao", aes: "ao", ais: "al", eis: "el", ns: "m" }[m] || "")) : w;

const textOf = r => plain([r.name, r.category, ...r.ingredients.map(i => i[2]), r.tip].join(" "));
const INDEX = RECIPES.map(r => ({ r, name: plain(r.name), all: textOf(r) }));
const SWEETS = new Set(RECIPES.filter(r => findCollection("doces").match(r)).map(r => r.id));

const TIPS = [
  [["banana"], "Banana com casca bem pintada é a mais doce: ótima para bolo e sorvete. A casca também vira bolo e carne louca."],
  [["pao"], "Pão duro não vai pro lixo: vira rabanada, croutons, pudim ou farinha de rosca. Guarde fatiado no congelador."],
  [["arroz"], "Arroz de um dia antes fica mais soltinho para fritar. Guarde em pote fechado na geladeira por até 3 dias."],
  [["feijao"], "Feijão que sobrou vira tutu, caldinho ou hambúrguer. Congela bem por até 3 meses."],
  [["tomate"], "Tomate muito maduro dá o melhor molho. Corte só a parte estragada e aproveite o resto."],
  [["abobora"], "Lave e seque as sementes da abóbora: torradas, viram petisco crocante."],
  [["cenoura", "rama"], "A rama da cenoura vira pesto e bolinho. Guarde enrolada em pano úmido na geladeira."],
  [["beterraba"], "As folhas da beterraba têm mais ferro que a raiz. Refogue como couve."],
  [["brocolis", "talo"], "O talo do brócolis é macio por dentro: descasque a parte fibrosa e use em arroz, creme ou salada."],
  [["maca"], "Casca de maçã vira chá e chips com canela. Maçã murcha vira compota."],
  [["laranja"], "A casca da laranja vai no bolo e vira doce cristalizado. Lave bem antes."],
  [["maracuja"], "A parte branca da casca do maracujá vira doce. Ferva 3 vezes para tirar o amargo."],
  [["melancia"], "A parte branca da casca da melancia vira doce em calda, parecido com o de chuchu."],
  [["batata"], "Casca de batata bem lavada vira chips na airfryer. Evite as partes verdes."],
  [["frango"], "A carcaça do frango assado rende um caldo caseiro. Congele em porções."],
  [["carne"], "Carne de panela que sobrou vira escondidinho ou croquete."],
  [["macarrao"], "Macarrão do dia anterior vira fritada em 20 minutos."],
  [["casca"], "Guarde cascas e talos limpos num pote no congelador durante a semana e faça um caldo de uma vez."],
  [["congelar", "guardar", "geladeira", "durar"], "Etiquete os potes com a data. Na geladeira, o que é mais velho vai pra frente."],
];

let open = false;
let messages = [];
let shown = new Set();

function search(query) {
  const q = plain(query);
  const words = q.split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
  let list = INDEX.map(({ r, name, all }) => {
    let score = 0;
    words.forEach(w => {
      if (name.includes(w)) score += 5;
      else if (all.includes(w)) score += 2;
    });
    return { r, score };
  });

  const quick = /rapid|pressa|pouco tempo|minuto|ligeir/.test(q);
  const fit = /\bfit|leve|dieta|emagrec|calori|saudav/.test(q);
  const protein = /protein|treino|academia|musculo/.test(q);
  const sweet = /doce|sobremesa|bolo|sorvete|cafe da tarde|lanche/.test(q);
  const kids = /crianca|filho|neto|crianc/.test(q);
  const filters = quick || fit || protein || sweet || kids;

  if (words.length && list.some(x => x.score > 0)) list = list.filter(x => x.score > 0);
  else if (!filters) return { words, list: [] };
  if (quick) list = list.filter(x => x.r.minutes <= 20);
  if (sweet || kids) list = list.filter(x => SWEETS.has(x.r.id));
  if (kids) list = list.filter(x => x.r.difficulty === "Fácil");
  if (fit) list = list.filter(x => x.r.fit || x.r.nutrition.kcal < 160);
  list.sort((a, b) => b.score - a.score ||
    (protein ? b.r.nutrition.protein - a.r.nutrition.protein : fit ? a.r.nutrition.kcal - b.r.nutrition.kcal : a.r.minutes - b.r.minutes));
  return { words, list: list.map(x => x.r), quick, fit, protein, sweet };
}

function tipFor(query) {
  const q = plain(query);
  const hit = TIPS.find(([keys]) => keys.some(k => q.includes(k)));
  return hit ? hit[1] : "";
}

function reply(query) {
  const q = plain(query).trim();
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/.test(q) && q.length < 20) {
    return { text: "Oi! Me conta o que tem sobrando aí: uma casca, um pão duro, o arroz de ontem… Eu acho uma receita." };
  }
  if (/obrigad|valeu|brigad/.test(q)) return { text: "Imagina! Bom apetite e nada de desperdício." };

  const found = search(query);
  const fresh = found.list.filter(r => !shown.has(r.id));
  const pick = (fresh.length ? fresh : found.list).slice(0, 3);
  pick.forEach(r => shown.add(r.id));
  const tip = tipFor(query);

  if (!pick.length) {
    return {
      text: tip || "Não achei uma receita com isso. Tenta falar um ingrediente, como banana, pão, arroz, feijão ou casca de batata.",
      chips: ["Tenho banana madura", "Sobrou arroz", "Algo rápido"],
    };
  }
  const why = found.quick ? "Separei umas bem rápidas" : found.fit ? "Separei opções leves" : found.protein ? "Essas têm mais proteína" :
    found.sweet ? "Bora de doce" : "Olha o que dá pra fazer";
  return { text: `${why}:`, recipes: pick, tip, chips: found.list.length > pick.length ? ["Mostrar outras"] : [] };
}

let lastQuery = "";

function ask(text) {
  const query = text === "Mostrar outras" ? lastQuery : text;
  if (text !== "Mostrar outras") { lastQuery = text; shown = new Set(); }
  messages.push({ from: "me", text });
  messages.push({ from: "chef", ...reply(query) });
  paint();
}

function recipeCard(r) {
  return `<button class="chef-card" data-chef="recipe" data-value="${r.id}">
    <img src="${photo(r)}" alt="" loading="lazy">
    <span><b>${escapeHtml(r.name)}</b><small>${r.minutes} min · ${r.nutrition.kcal} kcal · ${r.difficulty}</small></span>
  </button>`;
}

function messageHtml(m) {
  if (m.from === "me") return `<div class="chef-msg chef-msg--me">${escapeHtml(m.text)}</div>`;
  return `<div class="chef-msg chef-msg--chef">
    <img class="chef-msg__face" src="${FACE}" alt="">
    <div class="chef-msg__body">
      <p>${escapeHtml(m.text)}</p>
      ${(m.recipes || []).map(recipeCard).join("")}
      ${m.tip ? `<p class="chef-tip"><b>Dica do Chefinho:</b> ${escapeHtml(m.tip)}</p>` : ""}
      ${m.chips?.length ? `<div class="chef-chips">${m.chips.map(c => `<button data-chef="ask" data-value="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}</div>` : ""}
    </div>
  </div>`;
}

function locked() {
  return `<div class="chef-locked">
    <img src="${FACE}" alt="" width="72" height="76">
    <b>O Chefinho é dos planos Gold e Diamond</b>
    <p>Ele procura receitas pelo que você tem em casa e dá dicas para não desperdiçar nada.</p>
    <button class="btn" data-chef="plans">Conhecer os planos</button>
  </div>`;
}

function paint() {
  const panel = document.querySelector(".chef-panel");
  if (!panel) return;
  if (state.plan < MIN_PLAN) {
    panel.querySelector(".chef-body").innerHTML = locked();
    panel.querySelector(".chef-form").hidden = true;
    return;
  }
  panel.querySelector(".chef-form").hidden = false;
  const body = panel.querySelector(".chef-body");
  body.innerHTML = messages.map(messageHtml).join("");
  body.scrollTop = body.scrollHeight;
}

function toggle(force) {
  open = force ?? !open;
  const panel = document.querySelector(".chef-panel");
  panel.hidden = !open;
  document.querySelector(".chef-fab").setAttribute("aria-expanded", open);
  document.body.classList.toggle("chef-open", open);
  if (open) {
    if (!messages.length) messages.push({
      from: "chef",
      text: `Oi${state.user?.name && !state.user.guest ? `, ${state.user.name.split(" ")[0]}` : ""}! Eu sou o Chefinho. Me diz o que tem na sua cozinha que eu acho uma receita.`,
      chips: ["Tenho banana madura", "Sobrou arroz", "Pão amanhecido", "Algo rápido", "Receita leve"],
    });
    paint();
    if (state.plan >= MIN_PLAN) panel.querySelector("input").focus();
  }
}

function mount() {
  const fab = document.createElement("button");
  fab.className = "chef-fab";
  fab.setAttribute("aria-label", "Abrir o Chefinho, assistente de receitas");
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = `<img src="${FACE}" alt=""><span>Chefinho</span>`;
  const panel = document.createElement("section");
  panel.className = "chef-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Chefinho, assistente de receitas");
  panel.innerHTML = `<header class="chef-head">
      <img src="${FACE}" alt=""><div><b>Chefinho</b><small>Seu assistente de receitas</small></div>
      <button data-chef="close" aria-label="Fechar">✕</button>
    </header>
    <div class="chef-body" aria-live="polite"></div>
    <form class="chef-form">
      <input placeholder="Ex.: tenho casca de banana" aria-label="Pergunte ao Chefinho" autocomplete="off" maxlength="120">
      <button aria-label="Enviar">➜</button>
    </form>`;
  document.body.append(fab, panel);

  fab.addEventListener("click", () => toggle());
  panel.addEventListener("click", e => {
    const el = e.target.closest("[data-chef]");
    if (!el) return;
    const act = el.dataset.chef;
    if (act === "close") toggle(false);
    if (act === "ask") ask(el.dataset.value);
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
    if (!text) return;
    input.value = "";
    ask(text);
  });
}

// aparece só depois de entrar no app
export function updateChefinho() {
  if (!document.querySelector(".chef-fab")) mount();
  const visible = !!state.user && location.hash !== "#pesquisa";
  document.querySelector(".chef-fab").hidden = !visible;
  if (!visible && open) toggle(false);
  if (open) paint();
}
