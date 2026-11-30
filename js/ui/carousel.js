import { BANNERS } from "../data/banners.js";
import { BANNER_INTERVAL } from "../config.js";
import { LEVELS, levelIndex, nextLevel } from "../data/levels.js";
import { POINTS } from "../config.js";
import { state } from "../core/store.js";
import { $, prefersReducedMotion } from "../core/utils.js";
import { bannerMedia } from "./media.js";
import { RECIPES } from "../data/recipes.js";

let current = 0;
let lastManualChange = 0;
let hovering = false;
let drag = null; // { x, moved }

const CHRISTMAS_ART = `<svg class="banner__art" viewBox="0 0 400 260" aria-hidden="true"><g fill="#fff"><circle class="anim-twinkle" cx="60" cy="40" r="3"/><circle class="anim-twinkle anim-delay" cx="110" cy="96" r="2.5"/><circle class="anim-twinkle" cx="340" cy="120" r="3"/><circle class="anim-twinkle anim-delay" cx="372" cy="44" r="2"/><circle class="anim-twinkle anim-delay-2" cx="300" cy="226" r="2.5"/></g><g class="anim-float"><path d="M200 46L262 130H138z" fill="#33A67B"/><path d="M200 86L282 184H118z" fill="#1F7F5C"/><path d="M200 130L300 236H100z" fill="#33A67B"/><rect x="188" y="236" width="24" height="18" fill="#EE7433"/><circle cx="176" cy="122" r="8" fill="#FA4846"/><circle cx="226" cy="150" r="8" fill="#fff"/><circle cx="160" cy="196" r="8" fill="#EE7433"/><circle cx="238" cy="206" r="8" fill="#FA4846"/><circle cx="204" cy="176" r="6" fill="#fff"/></g><path class="anim-twinkle" d="M200 18l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="#F6C945"/><rect x="290" y="206" width="48" height="40" rx="4" fill="#FA4846"/><rect x="290" y="196" width="48" height="12" rx="3" fill="#EE7433"/><rect x="309" y="196" width="10" height="50" fill="#F6C945"/><path d="M314 196q-14-16-20-4 6 8 20 4zM314 196q14-16 20-4-6 8-20 4z" fill="#F6C945"/></svg>`;

const POINTS_ART = `<svg class="banner__art" viewBox="0 0 400 260" aria-hidden="true"><g class="anim-float"><path d="M150 40h100v70a50 50 0 0 1-100 0z" fill="url(#plan-2)"/><path d="M150 56h-40q0 50 46 56M250 56h40q0 50-46 56" fill="none" stroke="#D4A017" stroke-width="10"/><rect x="190" y="150" width="20" height="40" fill="#B8860B"/><rect x="150" y="190" width="100" height="22" rx="8" fill="#D4A017"/></g><g class="anim-rise"><circle cx="90" cy="180" r="26" fill="#EE7433"/><text x="90" y="187" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">+10</text></g><g class="anim-rise anim-delay"><circle cx="320" cy="170" r="24" fill="#FA4846"/><text x="320" y="177" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">+5</text></g><g class="anim-rise anim-delay-2"><circle cx="300" cy="70" r="24" fill="#33A67B"/><text x="300" y="77" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">+10</text></g></svg>`;

function pointsContent() {
  const next = nextLevel(state.points);
  const base = LEVELS[levelIndex(state.points)].min;
  const progress = next ? Math.min(100, ((state.points - base) / (next.min - base)) * 100) : 100;
  return `<div class="banner__chips"><span>+${POINTS.cook} pontos a cada preparo</span><span>+${POINTS.review} por avaliação</span></div>
    <p>${next ? `Você tem ${state.points} pontos. Faltam ${next.min - state.points} para o nível ${next.name}.` : "Você chegou ao nível máximo. Que horta!"}</p>
    <div class="progress progress--on-dark"><i style="width:${progress}%"></i></div>`;
}

function slide(banner, i) {
  const active = i === current;
  const button = banner.type === "points"
    ? `<button class="btn btn--orange" data-action="go" data-value="ranking">${banner.cta}</button>`
    : `<button class="btn btn--orange" data-action="open-recipe" data-value="${banner.recipe}">${banner.cta}</button>`;
  const body = banner.type === "points" ? pointsContent() : `<p>${banner.text}</p>`;
  const recipe = RECIPES.find(r => r.id === banner.recipe);
  const visual = banner.type === "recipe"
    ? `<div class="banner__visual">${bannerMedia(banner)}${recipe ? `<div class="banner__facts"><span>${recipe.minutes} min</span><span>${recipe.nutrition.kcal} kcal</span><span>${recipe.difficulty}</span></div>` : ""}</div>`
    : banner.type === "christmas" ? CHRISTMAS_ART : POINTS_ART;
  return `<div class="banner banner--${banner.theme} banner--${banner.type === "recipe" ? "photo" : "art"} ${active ? "is-active" : ""}"
      data-index="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${BANNERS.length}: ${banner.title}" ${active ? "" : "inert"}>
    <div class="banner__text">
      <span class="banner__eyebrow">${banner.eyebrow}</span>
      <h2 class="banner__title">${banner.title}</h2>
      ${body}
      ${button}
    </div>
    ${visual}
  </div>`;
}

export function renderCarousel() {
  return `<section class="carousel" id="carousel" aria-roledescription="carousel" aria-label="Destaques">
    ${BANNERS.map(slide).join("")}
    <button class="carousel__arrow carousel__arrow--prev" data-action="banner-step" data-value="-1" aria-label="Banner anterior">‹</button>
    <button class="carousel__arrow carousel__arrow--next" data-action="banner-step" data-value="1" aria-label="Próximo banner">›</button>
    <div class="carousel__dots">${BANNERS.map((b, i) => `<button class="carousel__dot ${i === current ? "is-active" : ""}" data-action="banner-go" data-value="${i}" aria-label="Banner ${i + 1}: ${b.title}"><i></i></button>`).join("")}</div>
  </section>`;
}

export function goToBanner(index, manual = false) {
  current = (index + BANNERS.length) % BANNERS.length;
  if (manual) lastManualChange = Date.now();
  const root = $("#carousel");
  if (!root) return;
  root.querySelectorAll(".banner").forEach(el => {
    const on = Number(el.dataset.index) === current;
    el.classList.toggle("is-active", on);
    el.toggleAttribute("inert", !on);
  });
  root.querySelectorAll(".carousel__dot").forEach((el, i) => el.classList.toggle("is-active", i === current));
}

export const stepBanner = delta => goToBanner(current + delta, true);

export function initCarousel() {
  document.addEventListener("mouseover", e => { hovering = !!e.target.closest("#carousel"); });

  document.addEventListener("pointerdown", e => {
    if (!e.target.closest("#carousel") || e.target.closest(".carousel__arrow, .carousel__dot")) return;
    drag = { x: e.clientX, moved: false };
  });
  document.addEventListener("pointermove", e => {
    if (drag && Math.abs(e.clientX - drag.x) > 8) drag.moved = true;
  });
  document.addEventListener("pointerup", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 40) stepBanner(dx < 0 ? 1 : -1);
    setTimeout(() => { drag = null; }, 0);
  });
  document.addEventListener("pointercancel", () => { drag = null; });
  // arrastar não pode disparar o clique do botão
  document.addEventListener("click", e => {
    if (drag?.moved && e.target.closest("#carousel")) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  if (prefersReducedMotion()) return;
  setInterval(() => {
    if (hovering || document.hidden || !$("#carousel")) return;
    if (Date.now() - lastManualChange < BANNER_INTERVAL) return;
    goToBanner(current + 1);
  }, BANNER_INTERVAL);
}
