import { ANSWERS, PROFILES, SUBSCRIBE, IMPROVE, LIKED } from "../data/survey.js";
import { PLANS, AFFILIATE } from "../data/plans.js";
import { APP_VERSION } from "../config.js";

const PASSWORD = "ecochef";
const W = 1600;
const H = 900;
const photo = slug => `assets/img/receitas/${slug}.webp`;
const screen = name => `assets/img/apresentacao/tela-${name}.webp`;
const LOGO = "assets/brand/logo-horizontal-cor.png";
const MARK = "assets/brand/marca-cor.png";

// contas do negócio (mesmas do plano de negócios)
const FIXED = 640;
const VARIABLE = 0.11;
const MIX = [[9.9, 0.5], [14.9, 0.35], [29.9, 0.15]];
const TICKET = MIX.reduce((sum, [price, share]) => sum + price * share, 0);
const MARGIN = TICKET * (1 - VARIABLE);
const BREAK_EVEN = Math.ceil(FIXED / MARGIN);

let root = null;
let current = 0;
let notesOn = false;
let filters = { profile: "all", gender: "all", age: "all", device: "all" };
let subscribers = 100;

const money = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: Math.abs(v) >= 1000 ? 0 : 2 });
const decimal = v => v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// formas bauhaus que se repetem nos slides
const shape = {
  circle: (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
  half: (x, y, r, c, dir = "up") => {
    const d = { up: `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`, down: `M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}Z`,
      left: `M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z`, right: `M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z` }[dir];
    return `<path d="${d}" fill="${c}"/>`;
  },
  quarter: (x, y, r, c, corner = "tl") => {
    const d = { tl: `M${x} ${y}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`, tr: `M${x} ${y}V${y + r}A${r} ${r} 0 0 1 ${x - r} ${y}Z`,
      bl: `M${x} ${y}V${y - r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`, br: `M${x} ${y}H${x - r}A${r} ${r} 0 0 1 ${x} ${y - r}Z` }[corner];
    return `<path d="${d}" fill="${c}"/>`;
  },
  leaf: (x, y, w, h, c) => `<path d="M${x} ${y}Q${x + w / 2} ${y - h} ${x + w} ${y}Q${x + w / 2} ${y + h} ${x} ${y}Z" fill="${c}"/>`,
  star: (x, y, r, c) => `<path d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}"/>`,
  dots: (x0, y0, cols, rows, gap, r, c) => {
    let out = "";
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out += `<circle cx="${x0 + i * gap}" cy="${y0 + j * gap}" r="${r}" fill="${c}"/>`;
    return out;
  },
};
const art = content => `<svg class="dk-art" viewBox="0 0 ${W} ${H}" aria-hidden="true">${content}</svg>`;
const C = { navy: "#1E1D56", coral: "#FA4846", leaf: "#33A67B", green: "#1F7F5C", orange: "#EE7433", wine: "#A32237", cream: "#FBF6EE", white: "#FFFFFF" };

const who = name => `<span class="dk-who">${name}</span>`;
const phone = (src, alt, cls = "") => `<div class="dk-phone ${cls}"><img src="${src}" alt="${alt}"></div>`;
const plate = (slug, size, cls = "") => `<div class="dk-plate ${cls}" style="--size:${size}px"><img src="${photo(slug)}" alt=""></div>`;

// ---------- pesquisa ----------
function filtered() {
  return ANSWERS.filter(a =>
    (filters.profile === "all" || a.profile === Number(filters.profile)) &&
    (filters.gender === "all" || a.gender === Number(filters.gender)) &&
    (filters.device === "all" || a.device === Number(filters.device)) &&
    (filters.age === "all" || (filters.age === "young" ? a.age < 30 : filters.age === "adult" ? a.age >= 30 && a.age < 60 : a.age >= 60)));
}

function topOf(list, key, names) {
  const count = {};
  list.forEach(a => { count[a[key]] = (count[a[key]] || 0) + 1; });
  const [index, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0] || [];
  return index === undefined ? "—" : `${names[index]} (${n})`;
}

function surveyResults() {
  const list = filtered();
  const n = list.length;
  if (!n) return `<div class="dk-empty">Ninguém com esse perfil respondeu. Tente outro filtro.</div>`;
  const avg = key => list.reduce((s, a) => s + a[key], 0) / n;
  const nps = Math.round(((list.filter(a => a.nps >= 9).length - list.filter(a => a.nps <= 6).length) / n) * 100);
  const subs = [0, 1, 2, 3].map(i => list.filter(a => a.subscribe === i).length);
  const meter = (label, value) => `<div class="dk-meter"><span>${label}</span>
      <div class="dk-meter__track"><i style="width:${(value / 5) * 100}%"></i></div><b>${decimal(value)}</b></div>`;
  return `<div class="dk-survey__kpis">
      <div class="dk-kpi dk-kpi--navy"><b>${n}</b><span>${n === 1 ? "pessoa" : "pessoas"}</span></div>
      <div class="dk-kpi dk-kpi--green"><b>${nps > 0 ? "+" : ""}${nps}</b><span>NPS (indicação)</span></div>
      <div class="dk-kpi dk-kpi--orange"><b>${list.reduce((s, a) => s + a.cooked, 0)}</b><span>receitas feitas</span></div>
    </div>
    <div class="dk-meters">
      ${meter("Facilidade de uso", avg("ease"))}
      ${meter("Satisfação geral", avg("satisfaction"))}
      ${meter("Jogo de pontos", avg("game"))}
    </div>
    <div class="dk-subscribe">
      <span class="dk-label">Assinaria um plano pago?</span>
      <div class="dk-stack">${subs.map((s, i) => s ? `<i class="dk-stack--${i}" style="width:${(s / n) * 100}%">${pct(s, n)}%</i>` : "").join("")}</div>
      <div class="dk-legend">${SUBSCRIBE.map((label, i) => `<span><i class="dk-stack--${i}"></i>${label}: ${subs[i]}</span>`).join("")}</div>
    </div>
    <div class="dk-facts">
      <p><span>Mais gostou</span><b>${topOf(list, "liked", LIKED)}</b></p>
      <p><span>Mais pediu</span><b>${topOf(list, "improve", IMPROVE)}</b></p>
    </div>`;
}

function chips(name, options) {
  return `<div class="dk-chips"><span class="dk-label">${name.label}</span>${options.map(([value, label]) =>
    `<button class="dk-chip ${String(filters[name.key]) === String(value) ? "is-on" : ""}" data-deck="filter" data-key="${name.key}" data-value="${value}">${label}</button>`).join("")}</div>`;
}

function surveyFilters() {
  return chips({ key: "profile", label: "Perfil" }, [["all", "Todos"], ...PROFILES.map((p, i) => [i, p])]) +
    chips({ key: "age", label: "Idade" }, [["all", "Todas"], ["young", "Até 29"], ["adult", "30 a 59"], ["senior", "60 ou mais"]]) +
    chips({ key: "gender", label: "Gênero" }, [["all", "Todos"], [0, "Mulheres"], [1, "Homens"]]) +
    chips({ key: "device", label: "Aparelho" }, [["all", "Todos"], [0, "Android"], [1, "iPhone"]]);
}

// ---------- simulador ----------
function simulator() {
  const revenue = subscribers * TICKET;
  const variable = revenue * VARIABLE;
  const profit = revenue - variable - FIXED;
  const max = 300 * TICKET;
  const bar = (label, value, cls) => `<div class="dk-sim__bar"><span>${label}</span><div><i class="${cls}" style="width:${Math.max(0, (value / max) * 100)}%"></i></div><b>${money(value)}</b></div>`;
  return `<div class="dk-sim__head">
      <div><span class="dk-label">Assinantes pagantes</span><b class="dk-sim__count">${subscribers}</b></div>
      <div class="dk-sim__profit ${profit >= 0 ? "is-up" : "is-down"}"><span class="dk-label">${profit >= 0 ? "Lucro por mês" : "Prejuízo por mês"}</span><b>${money(Math.abs(profit))}</b></div>
    </div>
    <input class="dk-range" type="range" min="0" max="300" step="5" value="${subscribers}" data-deck="subscribers" aria-label="Assinantes pagantes"
      style="--fill:${(subscribers / 300) * 100}%; --even:${(BREAK_EVEN / 300) * 100}%">
    <div class="dk-sim__scale"><span>0</span><span class="dk-sim__even" style="left:${(BREAK_EVEN / 300) * 100}%">empate: ${BREAK_EVEN}</span><span>300</span></div>
    ${bar("Faturamento", revenue, "is-revenue")}
    ${bar("Custos fixos", FIXED, "is-fixed")}
    ${bar("Taxas e impostos (11%)", variable, "is-variable")}`;
}

// ---------- slides ----------
const SLIDES = [
  {
    who: "Vitor",
    theme: "navy",
    notes: "Boa tarde! Nós somos o Vitor, a Lara e a Fabiula, e vamos apresentar o EcoChef, um app de receitas que aproveitam cascas, talos, sementes e sobras. Vocês já jogaram fora uma casca de banana hoje? Então vamos mostrar o que ela poderia ter virado.",
    html: () => `${art(shape.quarter(0, 0, 300, C.leaf) + shape.dots(70, 70, 2, 2, 60, 12, C.white) + shape.half(1600, 450, 380, C.coral, "left") +
      shape.circle(1180, 120, 46, C.orange) + shape.quarter(0, 900, 260, C.coral, "bl") + shape.leaf(300, 840, 140, 70, C.orange) + shape.leaf(460, 840, 140, 70, C.leaf) +
      shape.star(1500, 820, 46, C.white) + shape.star(760, 90, 26, C.orange))}
      ${plate("bolo-de-casca-de-banana", 470, "dk-cover__plate")}
      <div class="dk-cover">
        <div class="dk-logo-card"><img src="${LOGO}" alt="EcoChef"></div>
        <h1>Sabor que não<br>vai pro lixo.</h1>
        <p class="dk-lead">Cascas, talos e sobras viram receitas<br>que dão gosto de servir.</p>
        <div class="dk-team"><span><b>Vitor Cabral</b></span><span><b>Lara</b></span><span><b>Fabiula</b></span></div>
      </div>`,
  },
  {
    who: "Lara",
    theme: "coral",
    notes: "Segundo a ONU, cada brasileiro joga fora cerca de 94 kg de comida por ano em casa. Muito disso são cascas, talos e sobras que poderiam virar refeição. Uma pesquisa da Embrapa calculou que uma família de três pessoas pode perder mais de mil reais por ano assim. E na nossa pesquisa, mais da metade das pessoas disse que joga comida fora pelo menos algumas vezes por semana.",
    html: () => `${art(shape.half(1600, 0, 420, C.wine, "down") + shape.circle(1420, 760, 120, C.orange) + shape.dots(1000, 60, 4, 1, 44, 9, C.white) + shape.star(1260, 520, 40, C.navy))}
      <div class="dk-pad">
        <span class="dk-eyebrow">O problema</span>
        <h2>Você joga comida fora<br>sem nem perceber</h2>
        <div class="dk-big">94<small> kg</small></div>
        <p class="dk-caption">é o que cada brasileiro joga no lixo de casa por ano.</p>
        <div class="dk-mini-stats">
          <div><b>R$ 1 mil</b><span>saem do bolso de uma família de 3 pessoas por ano</span></div>
          <div><b>55%</b><span>dos nossos usuários jogam comida fora toda semana</span></div>
        </div>
        <p class="dk-source">Fontes: ONU/PNUMA, Índice de Desperdício de Alimentos 2024; Embrapa; pesquisa EcoChef, nov/2026</p>
      </div>
      <div class="dk-trash">${["chips-de-casca-de-batata", "pesto-de-rama-de-cenoura", "farofa-de-talos-e-cascas"].map((s, i) => plate(s, 200 - i * 20, `dk-float dk-float--${i}`)).join("")}</div>`,
  },
  {
    who: "Vitor",
    theme: "cream",
    notes: "O EcoChef reúne 57 receitas organizadas pelo tipo de sobra que a pessoa tem em casa. Cada receita tem o valor nutricional. Para a pessoa voltar sempre, criamos um jogo: cada receita feita vale pontos, com níveis, troféus, ranking e avatar. E o app funciona no celular sem loja: é só abrir o link e instalar.",
    html: () => `${art(shape.circle(1180, 450, 330, C.leaf) + shape.quarter(1600, 900, 300, C.orange, "br") + shape.dots(1420, 80, 3, 3, 46, 9, C.navy) + shape.star(860, 780, 34, C.coral))}
      <div class="dk-pad dk-split">
        <div>
          <span class="dk-eyebrow">A solução</span>
          <h2>Tudo que ia pro lixo<br>vira receita</h2>
          <div class="dk-features">
            <div><b>57</b><span>receitas com cascas, talos, sementes e a comida de ontem</span></div>
            <div><b>+10</b><span>pontos a cada receita feita. Suba de nível e dispute o ranking</span></div>
            <div><b>kcal</b><span>veja o quanto cada prato nutre e o lixo que você evitou</span></div>
            <div><b>1 toque</b><span>para instalar no celular, sem loja de apps</span></div>
          </div>
        </div>
      </div>
      ${phone(screen("inicio"), "Tela inicial do EcoChef", "dk-phone--a")}${phone(screen("receita"), "Receita de bolo de casca de banana", "dk-phone--b")}`,
  },
  {
    who: "Vitor",
    theme: "navy",
    notes: "Agora vamos ver o app funcionando. Clique em Abrir o app, entre como visitante ou com uma conta, abra a categoria Cascas e o bolo de casca de banana, mostre o valor nutricional, registre o preparo e mostre os pontos, o ranking e a tela de planos com o código de afiliado CHEFZE. Depois volte para a apresentação pelo botão i da tela de entrada.",
    html: () => `${art(shape.half(0, 900, 360, C.leaf, "up") + shape.circle(1500, 120, 160, C.coral) + shape.leaf(1200, 820, 180, 90, C.orange) + shape.dots(110, 820, 3, 1, 50, 10, C.white))}
      <div class="dk-pad dk-demo">
        <span class="dk-eyebrow">Demonstração ao vivo</span>
        <h2>Bora cozinhar<br>com o EcoChef?</h2>
        <ol class="dk-steps">
          <li><span>Abrir a categoria <b>Cascas</b></span></li>
          <li><span>Ver o <b>bolo de casca de banana</b> e o valor nutricional</span></li>
          <li><span>Registrar o preparo e ganhar <b>pontos</b></span></li>
          <li><span>Ver o <b>ranking</b>, o avatar e os <b>planos</b></span></li>
        </ol>
        <button class="dk-cta" data-deck="open-app">Abrir o app agora →</button>
      </div>
      ${phone(screen("ranking"), "Ranking do EcoChef", "dk-phone--demo")}`,
  },
  {
    who: "Fabiula",
    theme: "green",
    notes: "Nossa missão é ensinar as pessoas a aproveitar o alimento inteiro. Queremos ser o app de referência no Brasil contra o desperdício. E nossos valores são: nada se perde, tudo simples de fazer, bom para o bolso e para a saúde, respeito ao planeta e cozinhar junto.",
    html: () => `${art(shape.quarter(1600, 0, 280, C.orange, "tr") + shape.half(0, 900, 240, C.navy, "up") + shape.star(1480, 800, 50, C.cream) + shape.dots(40, 60, 2, 3, 46, 9, C.cream))}
      <div class="dk-pad">
        <span class="dk-eyebrow">Quem somos</span>
        <h2>No que a gente acredita</h2>
        <div class="dk-cards3">
          <div class="dk-card"><span class="dk-card__tag">Missão</span><p>Ensinar todo mundo a aproveitar o alimento inteiro: comer bem, gastar menos e jogar menos fora.</p></div>
          <div class="dk-card"><span class="dk-card__tag">Visão</span><p>Ser o app nº 1 do Brasil contra o desperdício de comida.</p></div>
          <div class="dk-card"><span class="dk-card__tag">Valores</span><ul><li>Nada se perde</li><li>Simples de fazer</li><li>Bom para o bolso e a saúde</li><li>Respeito ao planeta</li><li>Cozinhar junto</li></ul></div>
        </div>
      </div>`,
  },
  {
    who: "Lara e Fabiula",
    theme: "cream",
    notes: "LARA: 38 pessoas usaram o app e responderam a pesquisa, de 16 a 74 anos. Vou filtrar ao vivo: clique em Aposentados, depois em Estudantes, e compare. FABIULA: no geral, a facilidade de uso teve 4,2 de 5 e a satisfação 4,1. O jogo de pontos teve a nota mais baixa, 3,6, porque algumas pessoas querem só as receitas. 29% assinariam e 39% talvez.",
    html: () => `${art(shape.quarter(0, 0, 180, C.coral) + shape.dots(1480, 40, 3, 2, 40, 8, C.navy))}
      <div class="dk-pad dk-survey">
        <div class="dk-survey__side">
          <span class="dk-eyebrow">38 pessoas testaram</span>
          <h2 class="dk-h2--sm">Escolha um público<br>e veja o que acharam</h2>
          ${surveyFilters()}
          <p class="dk-source">Pesquisa EcoChef com usuários, nov/2026. Notas de 1 a 5.</p>
        </div>
        <div class="dk-survey__panel" id="dk-survey">${surveyResults()}</div>
      </div>`,
  },
  {
    who: "Lara",
    theme: "navy",
    notes: "O que as pessoas mais gostaram foram as avaliações com foto, o valor nutricional, o ranking e as receitas fáceis. O pedido mais comum foi entrar com a conta do Google, depois mais receitas, um filtro pelo que a pessoa tem em casa e vídeos. Esses pedidos viraram a lista da próxima versão.",
    html: () => {
      const count = (key, names) => names.map((name, i) => [name, ANSWERS.filter(a => a[key] === i).length]).sort((a, b) => b[1] - a[1]).filter(([name]) => name !== "Nada, está ótimo").slice(0, 4);
      const list = (rows, cls) => rows.map(([name, n]) => `<div class="dk-rank ${cls}"><span>${name}</span><i style="width:${n * 11}%"></i><b>${n}</b></div>`).join("");
      return `${art(shape.half(800, 900, 220, C.coral, "up") + shape.circle(1540, 80, 90, C.orange) + shape.star(90, 820, 40, C.leaf))}
      <div class="dk-pad">
        <span class="dk-eyebrow">O que aprendemos</span>
        <h2>Eles amaram. E pediram mais.</h2>
        <div class="dk-two">
          <div><h3 class="dk-h3 dk-h3--green">Mais gostaram</h3>${list(count("liked", LIKED), "is-green")}</div>
          <div><h3 class="dk-h3 dk-h3--coral">Pediram para melhorar</h3>${list(count("improve", IMPROVE), "is-coral")}</div>
        </div>
      </div>`;
    },
  },
  {
    who: "Fabiula",
    theme: "cream",
    notes: "O Bronze é grátis, mas libera só uma receita por semana: serve para a pessoa conhecer o app. Quem cozinha de verdade assina o Silver, a R$ 9,90, o Gold, a R$ 14,90, ou o Diamond, a R$ 29,90. Quem chega por um influenciador ou nutricionista parceiro usa um código de afiliado e ganha 15% de desconto por 3 meses, e o parceiro recebe 20% de comissão.",
    html: () => `${art(shape.quarter(1600, 900, 240, C.leaf, "br") + shape.dots(60, 790, 4, 2, 44, 9, C.coral))}
      <div class="dk-pad">
        <span class="dk-eyebrow">Planos</span>
        <h2>Comece grátis. Cozinhe sem limites.</h2>
        <div class="dk-plans">${PLANS.map((plan, i) => `<div class="dk-plan dk-plan--${i}">
            <span class="dk-plan__name">${plan.name}</span>
            <b class="dk-plan__price">${plan.price ? money(plan.price) : "Grátis"}</b>
            <span class="dk-plan__per">${plan.price ? "por mês" : "para sempre"}</span>
            <p>${plan.headline}</p>
          </div>`).join("")}</div>
        <div class="dk-affiliate"><b>CHEFZE</b><span>Código de afiliado: <b>${Math.round(AFFILIATE.discount * 100)}% de desconto</b> por ${AFFILIATE.months} meses para o cliente e <b>${Math.round(AFFILIATE.commission * 100)}% de comissão</b> para o parceiro.</span></div>
      </div>`,
  },
  {
    who: "Fabiula",
    theme: "navy",
    notes: `Arraste a barra para mostrar. Em média cada assinante paga ${money(TICKET)} e, tirando taxa e impostos, sobram ${money(MARGIN)}. Os custos fixos são de R$ 640 por mês, então precisamos de ${BREAK_EVEN} assinantes para empatar. Com 100, sobram cerca de R$ 660 de lucro por mês. Com 200, mais de R$ 1.900.`,
    html: () => `${art(shape.half(1600, 900, 300, C.leaf, "up") + shape.circle(80, 80, 60, C.orange) + shape.star(1520, 90, 36, C.coral))}
      <div class="dk-pad dk-sim-wrap">
        <div>
          <span class="dk-eyebrow">Como o negócio se paga</span>
          <h2>Com ${BREAK_EVEN} assinantes,<br>o app se paga</h2>
          <div class="dk-assume">
            <p><span>Cada assinante paga, em média</span><b>${money(TICKET)}</b></p>
            <p><span>Sobra para nós, depois de taxas e impostos</span><b>${money(MARGIN)}</b></p>
            <p><span>Custo para manter o app no ar e divulgar</span><b>${money(FIXED)}/mês</b></p>
          </div>
          <p class="dk-source">Estimativa da equipe: 50% Silver, 35% Gold e 15% Diamond.</p>
        </div>
        <div class="dk-sim" id="dk-sim">${simulator()}</div>
      </div>`,
  },
  {
    who: "Lara",
    theme: "coral",
    notes: "Para divulgar, vamos usar Instagram, TikTok e Facebook com vídeos curtos de receitas e anúncios pagos com orçamento pequeno. Influenciadores pequenos de culinária vão indicar o app com um código de afiliado. E o Indique um amigo dá pontos para quem trouxer novas pessoas. Tudo leva para a página do app, onde a pessoa instala na hora.",
    html: () => `${art(shape.quarter(0, 0, 260, C.wine) + shape.circle(1500, 820, 150, C.orange) + shape.dots(1440, 60, 3, 2, 44, 9, C.white))}
      <div class="dk-pad">
        <span class="dk-eyebrow">Divulgação</span>
        <h2>Vamos aparecer onde<br>as pessoas já estão</h2>
        <div class="dk-posts">
          <div class="dk-post"><img src="${photo("carne-louca-de-casca-de-banana")}" alt=""><b>Instagram e TikTok</b><span>Vídeos curtos: “isso aqui era casca de banana”</span></div>
          <div class="dk-post"><img src="${photo("sorvete-de-banana-congelada")}" alt=""><b>Influenciadores</b><span>Culinária e vida saudável, com código de afiliado</span></div>
          <div class="dk-post"><img src="${photo("rabanada-de-pao-amanhecido")}" alt=""><b>Indique um amigo</b><span>Pontos e itens do avatar para quem indica</span></div>
        </div>
      </div>`,
  },
  {
    who: "Vitor",
    theme: "cream",
    notes: "Os próximos passos são: criar a versão 2, com banco de dados, login com Google e pagamento; fazer um piloto de três meses com usuários reais; adicionar o que a pesquisa pediu; e fechar parcerias com nutricionistas, feiras e mercados.",
    html: () => `${art(shape.half(1600, 0, 260, C.coral, "down") + shape.quarter(0, 900, 200, C.leaf, "bl") + shape.star(1480, 800, 40, C.orange))}
      <div class="dk-pad">
        <span class="dk-eyebrow">Próximos passos</span>
        <h2>O que vem por aí em 2027</h2>
        <div class="dk-timeline">
          ${[["Jan", "Conversas com o público e teste do protótipo", C.coral], ["Fev–Mar", "Versão 2: banco de dados, login com Google e pagamento", C.orange],
             ["Abr", "Piloto de 3 meses com usuários reais", C.leaf], ["Mai", "Correções, mais receitas, filtro por ingrediente e vídeos", C.green],
             ["Jun", "Lançamento e parcerias com nutricionistas e mercados", C.navy]].map(([when, what, color], i) =>
            `<div class="dk-milestone" style="--c:${color}; --i:${i}"><span class="dk-milestone__dot"></span><b>${when}<small>2027</small></b><p>${what}</p></div>`).join("")}
        </div>
        <div class="dk-plates-row">${["sementes-de-abobora-torradas", "tutu-de-feijao", "pudim-de-pao-amanhecido", "escondidinho-de-carne-de-panela", "doce-de-casca-de-maracuja"].map(s => plate(s, 150)).join("")}<p>57 receitas hoje.<br><b>Muitas mais em 2027.</b></p></div>
      </div>`,
  },
  {
    who: "Todos",
    theme: "navy",
    notes: "Agradecer. Perguntas sobre o app vão para o Vitor, sobre a pesquisa e o mercado para a Lara, e sobre preço, custos e lucro para a Fabiula.",
    html: () => `${art(shape.quarter(0, 0, 340, C.coral) + shape.half(1600, 900, 420, C.leaf, "up") + shape.circle(1420, 150, 70, C.orange) +
      shape.leaf(160, 800, 150, 70, C.orange) + shape.leaf(330, 800, 150, 70, C.leaf) + shape.star(1200, 760, 36, C.white) + shape.dots(1460, 360, 2, 3, 44, 9, C.white))}
      <div class="dk-end">
        <img class="dk-end__mark" src="${MARK}" alt="">
        <h1>Nada se perde,<br>tudo vira receita.</h1>
        <p class="dk-lead">Obrigado! Perguntas?</p>
        <p class="dk-team-line">Vitor Cabral · Lara · Fabiula · Etec · EcoChef v${APP_VERSION}</p>
      </div>`,
  },
];

// ---------- montagem ----------
function slideHtml(i) {
  const s = SLIDES[i];
  return `<section class="dk-slide dk-slide--${s.theme}" aria-label="Slide ${i + 1} de ${SLIDES.length}">${s.html()}${who(s.who)}</section>`;
}

function render() {
  root.querySelector(".dk-stage").innerHTML = slideHtml(current);
  root.querySelector(".dk-count").textContent = `${current + 1} / ${SLIDES.length}`;
  root.querySelector(".dk-progress i").style.width = `${((current + 1) / SLIDES.length) * 100}%`;
  const notes = root.querySelector(".dk-notes");
  notes.hidden = !notesOn;
  notes.innerHTML = `<b>${SLIDES[current].who}</b> ${SLIDES[current].notes}`;
}

function fit() {
  if (!root) return;
  const bar = root.classList.contains("dk--immersive") || document.fullscreenElement ? 0 : 64;
  const scale = Math.min(innerWidth / W, (innerHeight - bar) / H);
  root.querySelector(".dk-stage").style.transform = `translate(-50%, -50%) scale(${scale})`;
  root.querySelector(".dk-stage").style.top = `${(innerHeight - bar) / 2}px`;
}

function goTo(i) {
  current = Math.max(0, Math.min(SLIDES.length - 1, i));
  render();
}

function close() {
  if (location.hash === "#apresentacao") history.replaceState(null, "", location.pathname + location.search);
  root?.remove();
  root = null;
  document.body.classList.remove("dk-open");
  removeEventListener("keydown", onKey);
  removeEventListener("resize", fit);
  document.removeEventListener("fullscreenchange", onFullscreenChange);
  if (document.fullscreenElement) document.exitFullscreen?.();
}

function onKey(e) {
  if (!root || e.target.matches?.("input[type=password]")) return;
  if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); goTo(current + 1); }
  else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
  else if (e.key === "Escape" && !document.fullscreenElement) close();
  else if (e.key.toLowerCase() === "n") { notesOn = !notesOn; render(); }
  else if (e.key.toLowerCase() === "f") toggleFullscreen();
}

// no iPhone o navegador não deixa entrar em tela cheia: aí escondemos a barra
function toggleFullscreen() {
  if (document.fullscreenElement) return document.exitFullscreen?.();
  if (root.requestFullscreen) return root.requestFullscreen().catch(() => toggleImmersive());
  toggleImmersive();
}

function toggleImmersive() {
  root.classList.toggle("dk--immersive");
  fit();
}

function onFullscreenChange() {
  if (!root) return;
  root.classList.toggle("dk--full", !!document.fullscreenElement);
  root.querySelector('[data-deck="full"]').textContent = document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia";
  fit();
}

function onClick(e) {
  const el = e.target.closest("[data-deck]");
  if (!el) return;
  const act = el.dataset.deck;
  if (act === "next") goTo(current + 1);
  if (act === "prev") goTo(current - 1);
  if (act === "close") close();
  if (act === "notes") { notesOn = !notesOn; render(); }
  if (act === "full") toggleFullscreen();
  if (act === "exit-immersive") toggleImmersive();
  if (act === "filter") {
    filters[el.dataset.key] = el.dataset.value;
    root.querySelectorAll(`[data-key="${el.dataset.key}"]`).forEach(b => b.classList.toggle("is-on", b === el));
    root.querySelector("#dk-survey").innerHTML = surveyResults();
  }
  if (act === "open-app") {
    close();
    document.querySelector('[data-action="guest"]')?.click();
  }
}

function onInput(e) {
  if (e.target.dataset.deck !== "subscribers") return;
  subscribers = Number(e.target.value);
  const box = root.querySelector("#dk-sim");
  box.innerHTML = simulator();
  const range = box.querySelector(".dk-range");
  range.focus();
}

// deslizar no celular
let touchX = null;
function onTouchStart(e) { touchX = e.target.closest(".dk-range, .dk-chip") ? null : e.touches[0].clientX; }
function onTouchEnd(e) {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  touchX = null;
}

function open() {
  if (root) return;
  root = document.createElement("div");
  root.className = "dk";
  root.innerHTML = `<div class="dk-stage"></div>
    <div class="dk-notes" hidden></div>
    <div class="dk-bar">
      <img class="dk-bar__logo" src="${LOGO}" alt="EcoChef">
      <div class="dk-progress"><i></i></div>
      <span class="dk-count"></span>
      <button data-deck="prev" aria-label="Slide anterior">←</button>
      <button data-deck="next" aria-label="Próximo slide">→</button>
      <button data-deck="notes" aria-label="Mostrar notas (N)">Notas</button>
      <button data-deck="full" aria-label="Tela cheia (F)">Tela cheia</button>
      <button data-deck="close" aria-label="Fechar apresentação">✕</button>
    </div>
    <button class="dk-float-btn dk-float-btn--imm" data-deck="exit-immersive" aria-label="Mostrar controles">☰</button>
    <button class="dk-float-btn dk-float-btn--full" data-deck="full" aria-label="Sair da tela cheia">⤡</button>`;
  document.body.append(root);
  document.body.classList.add("dk-open");
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchend", onTouchEnd);
  addEventListener("keydown", onKey);
  addEventListener("resize", fit);
  document.addEventListener("fullscreenchange", onFullscreenChange);
  render();
  fit();
  // abre direto em tela cheia (o clique em "Abrir" permite)
  root.requestFullscreen?.().catch(() => {});
}

// link direto: .../#apresentacao abre sem senha
export function openFromLink() {
  if (location.hash !== "#apresentacao") return;
  current = 0;
  open();
}

// pede a senha antes de abrir
export function askPresentation() {
  const box = document.createElement("div");
  box.className = "dk-lock";
  box.innerHTML = `<form class="dk-lock__card">
      <img src="${MARK}" alt="" width="64" height="67">
      <h2>Apresentação do projeto</h2>
      <p>Digite a senha para abrir.</p>
      <input type="password" aria-label="Senha" autocomplete="off" required>
      <p class="dk-lock__error" role="alert"></p>
      <div class="dk-lock__actions"><button type="button" class="btn btn--ghost" data-lock="cancel">Cancelar</button><button class="btn" type="submit">Abrir</button></div>
    </form>`;
  document.body.append(box);
  const input = box.querySelector("input");
  input.focus();
  box.addEventListener("click", e => {
    if (e.target === box || e.target.dataset.lock === "cancel") box.remove();
  });
  box.querySelector("form").addEventListener("submit", e => {
    e.preventDefault();
    if (input.value.trim().toLowerCase() === PASSWORD) { box.remove(); current = 0; open(); }
    else {
      box.querySelector(".dk-lock__error").textContent = "Senha incorreta.";
      input.select();
    }
  });
}
