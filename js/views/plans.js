import { PLANS, AFFILIATE, AFFILIATE_CODES } from "../data/plans.js";
import { state } from "../core/store.js";
import { escapeHtml } from "../core/utils.js";

const money = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const percent = v => `${Math.round(v * 100)}%`;

function price(plan) {
  if (!plan.price) return `<div class="plan__price"><b>Grátis</b></div>`;
  if (!state.affiliate) return `<div class="plan__price"><b>${money(plan.price)}</b><span>/mês</span></div>`;
  const off = plan.price * (1 - AFFILIATE.discount);
  return `<div class="plan__price"><s>${money(plan.price)}</s><b>${money(off)}</b><span>/mês</span>
    <small>nos ${AFFILIATE.months} primeiros meses, depois ${money(plan.price)}</small></div>`;
}

function affiliateBox() {
  if (state.affiliate) {
    return `<div class="affiliate affiliate--on">
      <div><b>Código ${escapeHtml(state.affiliate)} aplicado</b>
      <p class="meta">Indicação de ${escapeHtml(AFFILIATE_CODES[state.affiliate])}: ${percent(AFFILIATE.discount)} de desconto nos planos pagos por ${AFFILIATE.months} meses.</p></div>
      <button class="btn btn--ghost" data-action="affiliate-remove">Remover</button>
    </div>`;
  }
  return `<form class="affiliate" id="affiliate-form">
    <div><b>Tem um código de afiliado?</b>
    <p class="meta">Quem chegou por indicação de um parceiro ganha ${percent(AFFILIATE.discount)} de desconto por ${AFFILIATE.months} meses.</p></div>
    <div class="affiliate__field">
      <input id="affiliate-input" placeholder="Ex.: CHEFZE" aria-label="Código de afiliado" autocomplete="off">
      <button class="btn" type="submit">Aplicar</button>
    </div>
  </form>`;
}

function businessModel() {
  return `<section class="panel panel--spaced business">
    <h3>Como o EcoChef se sustenta</h3>
    <div class="business__grid">
      <div><b>Assinaturas</b><p>O Bronze é grátis para conhecer o app. Quem cozinha com frequência assina o Silver, o Gold ou o Diamond.</p></div>
      <div><b>Afiliados</b><p>Influenciadores e nutricionistas parceiros têm um código. Quem usa ganha ${percent(AFFILIATE.discount)} de desconto, e o parceiro recebe ${percent(AFFILIATE.commission)} das mensalidades que trouxe.</p></div>
      <div><b>Parcerias</b><p>Feiras, hortifrútis e mercados podem patrocinar receitas e oferecer cupons para os usuários.</p></div>
    </div>
  </section>`;
}

export function renderPlans() {
  return `<div class="page-intro"><div>
      <h1 class="page-title">Escolha seu plano</h1>
      <p class="page-lead">Quanto mais você cozinha, mais receitas libera. No protótipo, teste cada plano à vontade: nada é cobrado.</p>
    </div></div>
  ${affiliateBox()}
  <div class="plans">${PLANS.map((plan, i) => `<div class="plan ${state.plan === i ? "is-current" : ""}">
      <h3><span class="plan-tag plan-tag--${i} plan-tag--large">${plan.name}</span></h3>
      ${price(plan)}
      <div class="plan__headline">${plan.headline}</div>
      <ul>${plan.perks.map(p => `<li>${p}</li>`).join("")}</ul>
      <button class="btn plan-tag--${i}" data-action="choose-plan" data-value="${i}" ${state.plan === i ? "disabled" : ""}>${state.plan === i ? "Plano atual" : `Testar ${plan.name}`}</button>
    </div>`).join("")}</div>
  ${businessModel()}`;
}
