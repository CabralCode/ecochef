import { RECIPES } from "../data/recipes.js";
import { IMPROVE, LIKED } from "../data/survey.js";
import { state, save } from "../core/store.js";
import { $ } from "../core/utils.js";

const PROFILES = ["Dona/dono de casa", "Aposentado(a)", "Trabalha fora e cozinha para a família", "Estudante", "Pratica atividade física / fitness"];
const INCOME = ["Até R$ 2.000", "R$ 2.001 a R$ 4.000", "R$ 4.001 a R$ 7.000", "Acima de R$ 7.000"];
const WASTE = ["Quase todo dia", "Algumas vezes por semana", "Uma vez por semana", "Raramente"];
const DEVICE = ["Celular Android", "iPhone", "Computador"];
const SUBSCRIBE = ["Sim, o Silver (R$ 9,90)", "Sim, o Gold (R$ 14,90)", "Talvez", "Não, ficaria no Bronze (grátis)"];

const select = (name, label, options, required = true) => `<label class="field">${label}
    <select name="${name}" ${required ? "required" : ""}><option value="">Escolha</option>${options.map(o => `<option>${o}</option>`).join("")}</select>
  </label>`;

const scale = (name, label, from, to, low, high) => `<fieldset class="scale"><legend>${label}</legend>
    <div class="scale__options">${Array.from({ length: to - from + 1 }, (_, i) => from + i).map(n =>
      `<label><input type="radio" name="${name}" value="${n}" required><span>${n}</span></label>`).join("")}</div>
    <div class="scale__ends"><span>${low}</span><span>${high}</span></div>
  </fieldset>`;

export function renderSurvey() {
  if (state.surveySent) {
    return `<div class="survey-done">
      <b>Obrigado por responder!</b>
      <p>Sua opinião ajuda a deixar o EcoChef melhor.</p>
      <button class="btn btn--ghost" data-action="survey-again">Responder de novo</button>
    </div>`;
  }
  const recipes = RECIPES.map(r => r.name).sort((a, b) => a.localeCompare(b, "pt-BR"));
  return `<form id="survey-form" class="form survey" novalidate>
    <p class="survey__intro">Você testou o EcoChef? Conta pra gente o que achou. Leva uns 3 minutos.</p>
    <label class="field">Nome<input name="name" maxlength="40" required autocomplete="name"></label>
    <div class="survey__row">
      <label class="field">Idade<input name="age" type="number" min="10" max="110" inputmode="numeric" required></label>
      ${select("gender", "Gênero", ["Feminino", "Masculino", "Prefiro não dizer"])}
    </div>
    <label class="field">Cidade<input name="city" maxlength="40" required></label>
    ${select("profile", "Qual frase combina mais com você?", PROFILES)}
    ${select("income", "Renda da família por mês", INCOME, false)}
    ${select("waste", "Com que frequência você joga comida fora?", WASTE)}
    ${select("device", "Em qual aparelho você usou o app?", DEVICE)}
    <label class="field">Quantas receitas você fez pelo app?<input name="cooked" type="number" min="0" max="99" inputmode="numeric" required></label>
    ${select("favorite", "Receita favorita", recipes, false)}
    ${scale("ease", "O app foi fácil de usar?", 1, 5, "Difícil", "Muito fácil")}
    ${scale("game", "Gostou do jogo de pontos?", 1, 5, "Não gostei", "Adorei")}
    ${scale("satisfaction", "No geral, o que achou do EcoChef?", 1, 5, "Ruim", "Ótimo")}
    ${select("liked", "O que você mais gostou?", LIKED)}
    ${select("improve", "O que podemos melhorar?", IMPROVE)}
    ${select("subscribe", "Você assinaria um plano pago?", SUBSCRIBE)}
    ${scale("nps", "De 0 a 10, indicaria o EcoChef para um amigo?", 0, 10, "Nunca", "Com certeza")}
    <label class="field">Quer deixar um comentário?<textarea name="comment" maxlength="400" placeholder="Conta como foi, o que fez, o que faltou…"></textarea></label>
    <button class="btn" type="submit">Enviar respostas</button>
    <p class="form__error" id="survey-error" role="alert"></p>
  </form>`;
}

export function submitSurvey(form) {
  const data = Object.fromEntries(new FormData(form));
  const missing = [...form.querySelectorAll("[required]")].some(el =>
    el.type === "radio" ? !form.querySelector(`[name="${el.name}"]:checked`) : !el.value.trim());
  if (missing) {
    $("#survey-error").textContent = "Faltou responder alguma pergunta.";
    return false;
  }
  state.surveyAnswers = [...(state.surveyAnswers || []), { ...data, at: new Date().toISOString() }];
  state.surveySent = true;
  save();
  return true;
}
