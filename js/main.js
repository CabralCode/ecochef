import { POINTS } from "./config.js";
import { RECIPES } from "./data/recipes.js";
import { WARDROBE, wardrobePart } from "./data/avatar.js";
import { LEVELS } from "./data/levels.js";
import { PLANS, planName, periodName, AFFILIATE_CODES } from "./data/plans.js";
import { state, ui, save, addPoints, recipesOpened, alreadyOpened, markOpened, planLimit, cookedToday } from "./core/store.js";
import { $, toast, todayKey, scrollToElement, plural } from "./core/utils.js";
import { watchMissingImages } from "./ui/media.js";
import { initCarousel, goToBanner, stepBanner } from "./ui/carousel.js";
import { showMessage, closeDialog } from "./ui/dialog.js";
import { registerServiceWorker, showInstallHint, dismissInstallHint } from "./ui/install.js";
import { renderHeader } from "./views/header.js";
import { renderFooter } from "./views/footer.js";
import { renderLogin, onHandleInput, submitAuth } from "./views/login.js";
import { renderHome, renderGrid } from "./views/home.js";
import { renderRecipe, findRecipe, resetVideo, stopVideo, toggleVideo, updateVideo } from "./views/recipe.js";
import { renderProfile, isUnlocked } from "./views/profile.js";
import { renderRanking } from "./views/ranking.js";
import { renderPlans } from "./views/plans.js";
import { submitSurvey } from "./views/survey.js";
import { updateChefinho } from "./ui/chefinho.js";
import { askPresentation, openFromLink, showReturnButton } from "./presentation/deck.js";

const VIEWS = {
  home: () => renderHome(false),
  favorites: () => renderHome(true),
  recipe: renderRecipe,
  profile: renderProfile,
  ranking: renderRanking,
  plans: renderPlans,
};

export function render() {
  const app = $("#app");
  if (!state.user || location.hash === "#pesquisa") {
    app.innerHTML = renderLogin();
    updateChefinho();
    return;
  }
  const keepScroll = $("#collections-track")?.scrollLeft || 0;
  app.innerHTML = `${renderHeader()}<main class="page" id="main">${VIEWS[ui.view]()}</main>${renderFooter()}`;
  renderGrid();
  if (ui.view === "recipe") updateVideo();
  const track = $("#collections-track");
  if (track) track.scrollLeft = keepScroll;
  updateChefinho();
}

function go(view, { top = true } = {}) {
  stopVideo();
  closeDialog();
  ui.view = view;
  render();
  if (top) scrollTo(0, 0);
}

function applyAffiliate() {
  const code = ($("#affiliate-input")?.value || "").trim().toUpperCase();
  if (!AFFILIATE_CODES[code]) return toast("Código não encontrado. Confira com quem te indicou.");
  state.affiliate = code;
  save(); render();
  toast(`Código de ${AFFILIATE_CODES[code]} aplicado!`);
}

function openRecipe(id) {
  const recipe = findRecipe(id);
  if (recipe.plan > state.plan) {
    return showMessage(`Exclusiva do plano ${planName(recipe.plan)}`,
      `Esta receita faz parte do plano ${planName(recipe.plan)} e hoje você está no ${planName(state.plan)}. Conheça os planos e libere receitas como esta.`, { upgrade: true });
  }
  if (!alreadyOpened(recipe.id)) {
    if (recipesOpened() >= planLimit()) {
      const period = periodName(PLANS[state.plan].period);
      return showMessage(period === "dia" ? "Você já abriu as receitas de hoje" : "Você já abriu a receita desta semana",
        `O plano ${planName(state.plan)} libera ${plural(planLimit(), "receita", "receitas")} por ${period}. Logo tem mais, ou você pode conhecer um plano com mais receitas.`, { upgrade: true });
    }
    markOpened(recipe.id);
    save();
  }
  resetVideo();
  ui.recipeId = recipe.id;
  ui.servings = recipe.servings;
  const mine = state.reviews[recipe.id];
  ui.review = { stars: mine?.stars || 0, text: mine?.text || "", photo: mine?.photo || "" };
  go("recipe");
}

// cada botão chama uma ação pelo data-action
const ACTIONS = {
  "auth-mode": v => {
    ui.authMode = v;
    if (v === "survey") history.replaceState(null, "", "#pesquisa");
    else if (location.hash === "#pesquisa") history.replaceState(null, "", location.pathname + location.search);
    render();
  },
  "survey-again": () => { state.surveySent = false; save(); render(); },
  presentation: () => askPresentation(),
  guest: () => { state.user = { name: "Visitante", guest: true }; save(); render(); scrollTo(0, 0); showInstallHint(); },
  logout: () => { state.user = null; save(); ui.view = "home"; render(); scrollTo(0, 0); },

  home: () => { ui.collection = "todas"; ui.query = ""; go("home"); },
  go: v => go(v),
  "open-recipe": v => openRecipe(v),
  "show-collection": v => {
    ui.collection = v; ui.query = "";
    go("home", { top: false });
    scrollToElement($("#results-head"));
  },
  "profile-section": v => { go("profile", { top: false }); scrollToElement($(`#${v}`)); },

  "toggle-collection": v => { ui.collection = ui.collection === v ? "todas" : v; render(); },
  "clear-filters": () => { ui.collection = "todas"; ui.query = ""; render(); },
  "collections-scroll": v => {
    const track = $("#collections-track");
    track?.scrollBy({ left: Number(v) * Math.max(200, track.clientWidth * 0.8), behavior: "smooth" });
  },
  "banner-step": v => stepBanner(Number(v)),
  "banner-go": v => goToBanner(Number(v), true),

  "toggle-favorite": v => {
    const id = Number(v);
    const i = state.favorites.indexOf(id);
    if (i < 0) state.favorites.push(id); else state.favorites.splice(i, 1);
    save();
    if (ui.view === "recipe") render(); else renderGrid();
  },
  servings: v => { ui.servings = Math.max(1, ui.servings + Number(v)); render(); },
  cook: () => {
    const recipe = findRecipe(ui.recipeId);
    if (cookedToday(recipe.id)) return toast("Este preparo já está registrado hoje. Fez de novo amanhã? Registre e some mais pontos.");
    state.cookLog.push(`${recipe.id}|${todayKey()}`);
    addPoints(POINTS.cook);
    state.savedGrams += Math.round(recipe.wasteGrams * ui.servings / recipe.servings);
    save(); render();
    toast(`+${POINTS.cook} pontos! Mais comida no prato e menos no lixo.`);
  },
  "photo-pick": () => $("#photo-input").click(),
  "photo-remove": () => { delete state.photos[ui.recipeId]; save(); render(); },
  "video-toggle": () => toggleVideo(),
  "video-restart": () => { resetVideo(); toggleVideo(); },
  "review-stars": v => { keepReviewText(); ui.review.stars = Number(v); render(); },
  "review-photo-pick": () => { keepReviewText(); $("#review-photo-input").click(); },
  "review-photo-remove": () => { keepReviewText(); ui.review.photo = ""; render(); },
  "review-photo-view": (v, el) => showPhoto(el.querySelector("img").src),
  "review-send": () => {
    const text = $("#review-text").value.trim();
    if (!ui.review.stars) return toast("Escolha de 1 a 5 estrelas.");
    if (!text) return toast("Escreva um comentário curto antes de publicar.");
    const before = state.reviews[ui.recipeId];
    const earned = ui.review.photo ? POINTS.photoReview : POINTS.review;
    // quem adiciona a foto depois ganha só a diferença
    const already = before ? (before.earned ?? POINTS.review) : 0;
    const gain = Math.max(0, earned - already);
    state.reviews[ui.recipeId] = { stars: ui.review.stars, text, photo: ui.review.photo, earned: Math.max(earned, already) };
    ui.review.text = text;
    if (gain) addPoints(gain);
    save(); render();
    if (!before) toast(ui.review.photo ? `Avaliação com foto publicada! +${gain} pontos` : `Avaliação publicada. Obrigado por ajudar a comunidade! +${gain} pontos`);
    else toast(gain ? `Foto adicionada à avaliação! +${gain} pontos` : "Avaliação atualizada.");
  },

  "wardrobe-tab": v => { ui.wardrobeTab = v; render(); },
  wear: (v, el) => {
    const part = el.dataset.part, index = Number(v);
    if (!isUnlocked(part, index)) {
      const level = LEVELS[wardrobePart(part).items[index].lock];
      return toast(`Nível ${level.name} necessário para desbloquear. Faltam ${level.min - state.points} pontos.`);
    }
    state.avatar[part] = index; save(); render();
  },
  "avatar-random": () => {
    WARDROBE.forEach(part => {
      const free = part.items.map((_, i) => i).filter(i => isUnlocked(part.key, i));
      state.avatar[part.key] = free[Math.floor(Math.random() * free.length)];
    });
    save(); render();
    toast("Visual novo! Gostou? Sorteie de novo se quiser.");
  },

  "choose-plan": v => { state.plan = Number(v); save(); render(); toast(`Plano ${PLANS[state.plan].name} ativado. Bom proveito!`); },
  "affiliate-remove": () => { state.affiliate = ""; save(); render(); },
  "dialog-plans": () => go("plans"),
  "dialog-close": () => closeDialog(),
  "install-dismiss": () => dismissInstallHint(),
};

const keepReviewText = () => { ui.review.text = $("#review-text")?.value ?? ui.review.text; };

// reduz a foto antes de salvar pra não estourar o localStorage
function resizeImage(file, max, done) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const k = Math.min(1, max / Math.max(img.width, img.height));
      canvas.width = img.width * k;
      canvas.height = img.height * k;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => toast("Não conseguimos abrir essa imagem. Tente uma foto em JPG ou PNG.");
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function showPhoto(src) {
  const dialog = $("#dialog");
  dialog.innerHTML = `<div class="dialog__body"><img class="dialog__photo" src="${src}" alt="Foto do preparo"><div class="row"><button class="btn btn--ghost" data-action="dialog-close">Fechar</button></div></div>`;
  if (!dialog.open) dialog.showModal();
}

function bindEvents() {
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    // fecha os menus do header até o mouse sair dele
    if (el.closest(".site-header")) {
      ui.suppressMenus = true;
      document.activeElement?.blur();
    }
    ACTIONS[el.dataset.action]?.(el.dataset.value, el);
  });

  document.addEventListener("mouseover", e => {
    if (ui.suppressMenus && !e.target.closest(".site-header")) {
      ui.suppressMenus = false;
      $(".site-header")?.classList.remove("menus-off");
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "search-input") { ui.query = e.target.value; renderGrid(); }
    if (e.target.id === "auth-handle") onHandleInput(e.target);
  });

  document.addEventListener("submit", e => {
    e.preventDefault();
    if (e.target.id === "search-form") scrollToElement($("#results-head"));
    if (e.target.id === "affiliate-form") applyAffiliate();
    if (e.target.id === "survey-form" && submitSurvey(e.target)) { render(); scrollTo(0, 0); }
    if (e.target.id === "auth-form" && submitAuth(e.target)) { ui.view = "home"; render(); scrollTo(0, 0); showInstallHint(); }
  });

  document.addEventListener("change", e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (e.target.id === "photo-input") {
      resizeImage(file, 900, data => {
        state.photos[ui.recipeId] = data;
        save(); render();
        toast("Foto adicionada. Ela fica salva só neste navegador.");
      });
    }
    if (e.target.id === "review-photo-input") {
      keepReviewText();
      resizeImage(file, 720, data => {
        ui.review.photo = data;
        render();
        toast(`Foto pronta! Publique a avaliação para ganhar +${POINTS.photoReview} pontos.`);
      });
    }
  });

  const dialog = $("#dialog");
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
}

// o safari do iphone ignora user-scalable=no, então bloqueia o gesto de pinça aqui
["gesturestart", "gesturechange", "gestureend"].forEach(type => document.addEventListener(type, e => e.preventDefault(), { passive: false }));

watchMissingImages();
initCarousel();
bindEvents();
render();
registerServiceWorker();
if (state.user) showInstallHint();
if (location.hash === "#pesquisa") { ui.authMode = "survey"; render(); }
showReturnButton();
openFromLink();
addEventListener("hashchange", () => {
  if (location.hash === "#pesquisa") { ui.authMode = "survey"; render(); }
  openFromLink();
});

window.EcoChef = { state, ui, RECIPES, render };
