const translations = {
  fr: {
    navHome: "Accueil", navLibrary: "Ma bibliothèque", navLibraryShort: "Bibliothèque", navHelp: "Aide", contact: "Nous contacter",
    progressLabel: "Votre progression", progressText: "de la collection", progressCaption: "Commencez votre premier livre aujourd'hui.", memberSpace: "Espace membre", memberLabel: "Accès personnel",
    accessActive: "Accès actif", heroKicker: "Votre collection privée", heroTitle: "Apprenez l'allemand.<br><em>À votre rythme.</em>", heroDescription: "Trois guides complémentaires pour construire des bases solides, parler avec confiance et progresser chaque jour.", startLearning: "Commencer à apprendre", viewCollection: "Voir la collection", digitalBooks: "livres numériques", lifetimeAccess: "Accès illimité", recommendedStart: "Point de départ recommandé", recommendedBook: "L'allemand facile",
    journeyKicker: "Votre parcours", journeyTitle: "Un chemin simple, étape par étape", journeyDescription: "Suivez l'ordre recommandé ou explorez les sujets selon vos besoins.", step1Title: "Construire les bases", step1Text: "Prononciation, mots essentiels et premières phrases.", step2Title: "Parler au quotidien", step2Text: "Dialogues utiles pour les situations de la vie réelle.", step3Title: "Consolider vos acquis", step3Text: "Grammaire claire, vocabulaire et exercices pratiques.", notStarted: "À commencer", completed: "Terminé",
    libraryKicker: "Ma bibliothèque", libraryTitle: "Les trois livres de votre collection", libraryDescription: "Téléchargez vos guides, consultez leur contenu et gardez votre progression à jour.", collectionName: "Collection allemand", beginnerLevel: "Pour débutants", practicalConversations: "Conversations pratiques", exercisesLabel: "Avec exercices",
    book1Cover: "L'allemand<br><em>facile</em>", book2Cover: "Parlez allemand<br><em>au quotidien</em>", book3Cover: "Grammaire &<br><em>vocabulaire</em>",
    book1Type: "Guide essentiel", book2Type: "Guide pratique", book3Type: "Cahier d'exercices", markComplete: "Marquer comme lu", markIncomplete: "Marquer à relire",
    book1Title: "L'allemand facile pour débutants", book2Title: "Parlez allemand au quotidien", book3Title: "Grammaire allemande & vocabulaire",
    book1Description: "Les fondamentaux indispensables pour comprendre la langue et construire vos premières phrases avec assurance.", book2Description: "Des conversations utiles pour voyager, travailler, faire des achats et interagir naturellement au quotidien.", book3Description: "Des explications accessibles et des exercices ciblés pour consolider durablement vos connaissances.",
    pdfGuide: "Guide PDF", ownPace: "À votre rythme", viewDetails: "Voir les détails", readNow: "Lire maintenant", youWillLearn: "Dans ce guide, vous allez :", downloadPdf: "Télécharger le PDF", fileNote: "Fichier numérique • Accès permanent",
    supportKicker: "Besoin d'aide ?", supportTitle: "Nous sommes là pour vous accompagner.", supportText: "Un problème avec un téléchargement ou une question sur vos accès ? Consultez les réponses rapides ou contactez notre équipe.", faq: "Questions fréquentes", contactSupport: "Contacter le support", footerAccess: "Espace privé réservé aux membres",
    downloadPending: "Le bouton est prêt. Ajoutez le PDF dans assets/pdfs pour activer ce téléchargement.", progressDone: "Collection terminée — félicitations !", progressSome: "Continuez, vous progressez très bien.", progressNone: "Commencez votre premier livre aujourd'hui.",
    learn1: ["Maîtriser les salutations et les présentations", "Comprendre la prononciation allemande", "Former vos premières phrases simples", "Acquérir le vocabulaire essentiel"],
    learn2: ["Vous exprimer à l'aéroport et à l'hôtel", "Commander au restaurant et faire des achats", "Poser des questions avec naturel", "Gérer des échanges professionnels simples"],
    learn3: ["Comprendre les articles der, die et das", "Construire des phrases dans le bon ordre", "Renforcer votre vocabulaire par la pratique", "Vérifier vos acquis avec des exercices ciblés"]
  },
  pt: {
    navHome: "Início", navLibrary: "Minha biblioteca", navLibraryShort: "Biblioteca", navHelp: "Ajuda", contact: "Fale conosco",
    progressLabel: "Seu progresso", progressText: "da coleção", progressCaption: "Comece seu primeiro livro hoje.", memberSpace: "Área de membros", memberLabel: "Acesso pessoal",
    accessActive: "Acesso ativo", heroKicker: "Sua coleção privada", heroTitle: "Aprenda alemão.<br><em>No seu ritmo.</em>", heroDescription: "Três guias complementares para construir uma base sólida, falar com confiança e evoluir todos os dias.", startLearning: "Começar a aprender", viewCollection: "Ver a coleção", digitalBooks: "livros digitais", lifetimeAccess: "Acesso ilimitado", recommendedStart: "Comece por este volume", recommendedBook: "Alemão fácil para principiantes",
    journeyKicker: "Sua jornada", journeyTitle: "Um caminho simples, passo a passo", journeyDescription: "Siga a ordem recomendada ou explore os assuntos de acordo com suas necessidades.", step1Title: "Construir a base", step1Text: "Pronúncia, palavras essenciais e primeiras frases.", step2Title: "Falar no dia a dia", step2Text: "Diálogos úteis para situações reais.", step3Title: "Consolidar o aprendizado", step3Text: "Gramática clara, vocabulário e exercícios práticos.", notStarted: "Começar", completed: "Concluído",
    libraryKicker: "Minha biblioteca", libraryTitle: "Os três livros da sua coleção", libraryDescription: "Baixe seus guias, consulte o conteúdo e mantenha seu progresso atualizado.", collectionName: "Coleção de alemão", beginnerLevel: "Para iniciantes", practicalConversations: "Conversas práticas", exercisesLabel: "Com exercícios",
    book1Cover: "Alemão<br><em>fácil</em>", book2Cover: "Fale alemão<br><em>no dia a dia</em>", book3Cover: "Gramática &<br><em>vocabulário</em>",
    book1Type: "Guia essencial", book2Type: "Guia prático", book3Type: "Caderno de exercícios", markComplete: "Marcar como lido", markIncomplete: "Marcar para reler",
    book1Title: "Alemão fácil para principiantes", book2Title: "Fale alemão no dia a dia", book3Title: "Gramática e vocabulário de alemão na prática",
    book1Description: "Aprenda as bases passo a passo e construa suas primeiras frases com segurança.", book2Description: "Conversas práticas para viagens, trabalho e situações reais do cotidiano.", book3Description: "Artigos, casos, ordem das palavras e vocabulário explicados de forma simples.",
    pdfGuide: "Guia em PDF", ownPace: "No seu ritmo", viewDetails: "Ver detalhes", readNow: "Ler agora", youWillLearn: "Neste guia, você vai:", downloadPdf: "Baixar o PDF", fileNote: "Arquivo digital • Acesso permanente",
    supportKicker: "Precisa de ajuda?", supportTitle: "Estamos aqui para ajudar.", supportText: "Problemas com um download ou alguma dúvida sobre o acesso? Consulte as respostas rápidas ou fale com nossa equipe.", faq: "Dúvidas frequentes", contactSupport: "Falar com o suporte", footerAccess: "Área privada exclusiva para membros",
    downloadPending: "O botão está pronto. Adicione o PDF em assets/pdfs para ativar este download.", progressDone: "Coleção concluída — parabéns!", progressSome: "Continue, seu progresso está ótimo.", progressNone: "Comece seu primeiro livro hoje.",
    learn1: ["Dominar saudações e apresentações", "Entender a pronúncia do alemão", "Formar suas primeiras frases simples", "Aprender o vocabulário essencial"],
    learn2: ["Comunicar-se no aeroporto e no hotel", "Pedir em restaurantes e fazer compras", "Fazer perguntas com naturalidade", "Lidar com conversas profissionais simples"],
    learn3: ["Entender os artigos der, die e das", "Construir frases na ordem correta", "Ampliar seu vocabulário com prática", "Testar seu aprendizado com exercícios"]
  }
};

const books = {
  1: { title: "book1Title", type: "book1Type", description: "book1Description", learn: "learn1", file: "assets/pdfs/alemao-facil-para-iniciantes.pdf?v=7a849ad", reader: "reader.html?book=1" },
  2: { title: "book2Title", type: "book2Type", description: "book2Description", learn: "learn2", file: "assets/pdfs/alemao-no-dia-a-dia.pdf?v=7a849ad", reader: "reader.html?book=2" },
  3: { title: "book3Title", type: "book3Type", description: "book3Description", learn: "learn3", file: "assets/pdfs/gramatica-e-vocabulario.pdf?v=7a849ad", reader: "reader.html?book=3" }
};

let language = "pt";
let progress = JSON.parse(localStorage.getItem("members-progress") || "[]");
let activeBook = 1;
let toastTimer;

const modal = document.getElementById("book-modal");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");

function t(key) { return translations[language][key] ?? key; }

function setLanguage(lang) {
  language = lang;
  localStorage.setItem("members-language", lang);
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = t(element.dataset.i18n);
    if (typeof value === "string") element.innerHTML = value;
  });
  document.title = lang === "fr" ? "German for Beginners — Espace membre" : "Alemão para iniciantes — Área de membros";
  updateProgress();
  if (modal.classList.contains("open")) fillModal(activeBook);
}

function updateProgress() {
  const count = progress.length;
  const percent = Math.round((count / 3) * 100);
  document.getElementById("sidebar-progress-value").textContent = `${percent}%`;
  document.getElementById("sidebar-progress-bar").style.width = `${percent}%`;
  document.getElementById("sidebar-progress-caption").textContent = count === 3 ? t("progressDone") : count ? t("progressSome") : t("progressNone");

  document.querySelectorAll("[data-progress]").forEach((button) => {
    const id = Number(button.dataset.progress);
    const complete = progress.includes(id);
    button.classList.toggle("complete", complete);
    button.textContent = complete ? t("markIncomplete") : t("markComplete");
  });

  document.querySelectorAll("[data-step-state]").forEach((state) => {
    const complete = progress.includes(Number(state.dataset.stepState));
    state.classList.toggle("complete", complete);
    state.textContent = complete ? t("completed") : t("notStarted");
  });
}

function toggleProgress(id) {
  progress = progress.includes(id) ? progress.filter((item) => item !== id) : [...progress, id].sort();
  localStorage.setItem("members-progress", JSON.stringify(progress));
  updateProgress();
  if (modal.classList.contains("open")) fillModal(id);
}

function fillModal(id) {
  activeBook = id;
  const book = books[id];
  document.getElementById("modal-number").textContent = String(id).padStart(2, "0");
  document.getElementById("modal-type").textContent = t(book.type);
  document.getElementById("modal-title").textContent = t(book.title);
  document.getElementById("modal-description").textContent = t(book.description);
  document.getElementById("modal-list").innerHTML = t(book.learn).map((item) => `<li>${item}</li>`).join("");
  document.getElementById("modal-complete").querySelector("span").textContent = progress.includes(id) ? t("markIncomplete") : t("markComplete");
  const download = document.getElementById("modal-download");
  download.href = book.file;
  download.setAttribute("download", book.file.split("/").pop());
  document.getElementById("modal-read").href = book.reader;
}

function openModal(id) {
  fillModal(id);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
}

document.querySelectorAll("[data-book-open]").forEach((button) => button.addEventListener("click", () => openModal(Number(button.dataset.bookOpen))));
document.querySelectorAll("[data-progress]").forEach((button) => button.addEventListener("click", () => toggleProgress(Number(button.dataset.progress))));
document.getElementById("modal-complete").addEventListener("click", () => toggleProgress(activeBook));
modal.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && modal.classList.contains("open")) closeModal(); });

document.querySelectorAll("[data-scroll]").forEach((button) => button.addEventListener("click", () => document.getElementById(button.dataset.scroll).scrollIntoView()));
document.getElementById("menu-button").addEventListener("click", () => { sidebar.classList.add("open"); overlay.classList.add("open"); });
overlay.addEventListener("click", () => { sidebar.classList.remove("open"); overlay.classList.remove("open"); });
document.querySelectorAll(".side-nav a").forEach((link) => link.addEventListener("click", () => { sidebar.classList.remove("open"); overlay.classList.remove("open"); }));

const navigationLinks = [...document.querySelectorAll(".side-nav a, .mobile-nav a")];
let navigationFrame;
let navigationLockUntil = 0;

function setActiveSection(id) {
  navigationLinks.forEach((link) => {
    const active = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function sectionTop(id) {
  const section = document.getElementById(id);
  return section.getBoundingClientRect().top + window.scrollY;
}

function syncActiveSection() {
  if (performance.now() < navigationLockUntil) return;
  const atPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12;
  const readingPosition = window.scrollY + Math.min(280, window.innerHeight * 0.38);
  const activeId = atPageEnd || readingPosition >= sectionTop("support")
    ? "support"
    : readingPosition >= sectionTop("library")
      ? "library"
      : "top";
  setActiveSection(activeId);
}

navigationLinks.forEach((link) => link.addEventListener("click", (event) => {
  const id = link.getAttribute("href").slice(1);
  event.preventDefault();
  setActiveSection(id);
  navigationLockUntil = performance.now() + 700;
  document.getElementById(id).scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
  setTimeout(syncActiveSection, 720);
}));

window.addEventListener("scroll", () => {
  cancelAnimationFrame(navigationFrame);
  navigationFrame = requestAnimationFrame(syncActiveSection);
}, { passive: true });
window.addEventListener("resize", syncActiveSection);
requestAnimationFrame(syncActiveSection);

setLanguage("pt");

const resumeCard = document.getElementById("resume-card");
const searchModal = document.getElementById("search-modal");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
const searchSummary = document.getElementById("search-summary");
let searchIndex = null;
let searchTimer;

function updateResume() {
  const bookId = Number(localStorage.getItem("reader-last-book") || localStorage.getItem("members-last-opened"));
  if (!books[bookId]) {
    resumeCard.hidden = true;
    return;
  }

  const page = Math.max(1, Math.min(60, Number(localStorage.getItem(`reader-last-page-${bookId}`) || localStorage.getItem("members-last-page")) || 1));
  resumeCard.hidden = false;
  document.getElementById("resume-title").textContent = t(books[bookId].title);
  document.getElementById("resume-description").textContent = `Você parou na página ${page}. Continue quando quiser.`;
  document.getElementById("resume-page-label").textContent = `Página ${page} de 60`;
  document.getElementById("resume-progress-bar").style.width = `${Math.round((page / 60) * 100)}%`;
  document.getElementById("resume-button").href = `${books[bookId].reader}&page=${page}`;
}

function normalizeText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function makeSnippet(text, query) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "Abra esta página para consultar o conteúdo completo.";
  const index = normalizeText(clean).indexOf(normalizeText(query));
  const start = Math.max(0, index > -1 ? index - 75 : 0);
  const end = Math.min(clean.length, start + 210);
  return `${start ? "…" : ""}${clean.slice(start, end)}${end < clean.length ? "…" : ""}`;
}

function renderSearch(query) {
  const term = normalizeText(query).trim();
  searchResults.replaceChildren();
  if (term.length < 2) {
    searchSummary.textContent = "Pesquise nas 180 páginas dos seus três livros.";
    return;
  }
  if (!searchIndex) {
    searchSummary.textContent = "Preparando a busca…";
    return;
  }

  const matches = searchIndex.filter((entry) => normalizeText(`${entry.title} ${entry.text}`).includes(term));
  searchSummary.textContent = matches.length
    ? `${matches.length} resultado${matches.length === 1 ? "" : "s"} encontrado${matches.length === 1 ? "" : "s"}. Mostrando os mais relevantes.`
    : "Nenhum resultado encontrado. Tente outra palavra ou expressão.";

  matches.slice(0, 30).forEach((entry) => {
    const link = document.createElement("a");
    link.className = "search-result";
    link.href = `reader.html?book=${entry.bookId}&page=${entry.page}`;
    const meta = document.createElement("span");
    meta.className = "result-meta";
    meta.textContent = `${entry.bookTitle} · Página ${entry.page}`;
    const title = document.createElement("strong");
    title.textContent = entry.title || `Página ${entry.page}`;
    const excerpt = document.createElement("p");
    excerpt.textContent = makeSnippet(entry.text, query);
    const arrow = document.createElement("span");
    arrow.className = "result-arrow";
    arrow.textContent = "→";
    link.append(meta, title, excerpt, arrow);
    searchResults.append(link);
  });
}

async function loadSearchIndex() {
  if (searchIndex) return;
  try {
    const response = await fetch("assets/search-index.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    searchIndex = await response.json();
    renderSearch(searchInput.value);
  } catch (error) {
    searchSummary.textContent = "A busca não pôde ser carregada. Atualize a página e tente novamente.";
    console.error(error);
  }
}

function openSearch() {
  searchModal.classList.add("open");
  searchModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  loadSearchIndex();
  setTimeout(() => searchInput.focus(), 40);
}

function closeSearch() {
  searchModal.classList.remove("open");
  searchModal.setAttribute("aria-hidden", "true");
  if (!modal.classList.contains("open")) document.body.style.overflow = "";
}

document.getElementById("library-search").addEventListener("click", openSearch);
document.getElementById("search-close").addEventListener("click", closeSearch);
searchModal.addEventListener("click", (event) => { if (event.target === searchModal) closeSearch(); });
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => renderSearch(searchInput.value), 140);
});
document.addEventListener("keydown", (event) => {
  const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "");
  if (event.key === "/" && !typing && !searchModal.classList.contains("open")) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape" && searchModal.classList.contains("open")) closeSearch();
});
window.addEventListener("pageshow", updateResume);
updateResume();
