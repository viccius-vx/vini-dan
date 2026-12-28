pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js?v=7a849ad";

const library = {
  1: { title: "Alemão fácil para principiantes", file: "assets/pdfs/alemao-facil-para-iniciantes.pdf?v=7a849ad", chapters: [[2, "Como usar este livro"], [3, "Sons e ortografia"], [12, "Vocabulário essencial"], [22, "Primeiras frases"], [32, "Verbos fundamentais"], [42, "Comunicação básica"], [52, "Revisão e prática"]] },
  2: { title: "Fale alemão no dia a dia", file: "assets/pdfs/alemao-no-dia-a-dia.pdf?v=7a849ad", chapters: [[2, "Como usar este livro"], [3, "Frases de sobrevivência"], [7, "Chegadas e transporte"], [17, "Hotel e hospedagem"], [27, "Restaurantes e cafés"], [37, "Compras e serviços"], [47, "Trabalho e vida social"], [57, "Revisão prática"]] },
  3: { title: "Gramática e vocabulário de alemão na prática", file: "assets/pdfs/gramatica-e-vocabulario.pdf?v=7a849ad", chapters: [[2, "Plano de estudo"], [3, "Estrutura da frase"], [4, "Artigos e substantivos"], [15, "Ordem das palavras"], [25, "Casos do alemão"], [30, "Preposições"], [36, "Falando do passado"], [44, "Adjetivos e conectores"], [54, "Vocabulário e testes"]] }
};

const params = new URLSearchParams(location.search);
const requestedBook = Number(params.get("book"));
const bookId = library[requestedBook] ? requestedBook : 1;
const book = library[bookId];

let pdfDoc = null;
let pageNum = Math.max(1, Number(params.get("page")) || Number(localStorage.getItem(`reader-last-page-${bookId}`)) || 1);
let zoomMode = "width";
let pageObserver = null;
let resizeTimer;
let scrollFrame;
let toastTimer;
let buildSequence = 0;
let activeRenderTasks = new Map();
let lastStageWidth = 0;

const stage = document.getElementById("book-stage");
const workspace = document.getElementById("reader-workspace");
const pagesContainer = document.getElementById("pages-container");

document.title = `${book.title} - Leitor`;
document.getElementById("header-book-title").textContent = book.title;
for (const id of ["header-download", "panel-download"]) {
  const link = document.getElementById(id);
  link.href = book.file;
  link.download = book.file.split("/").pop();
}

function getStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}

function showToast(message) {
  const toast = document.getElementById("reader-toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function bookmarks() { return getStored(`reader-bookmarks-${bookId}`, []); }
function notes() { return getStored(`reader-notes-${bookId}`, {}); }

function calculateScale(viewport) {
  const horizontalPadding = innerWidth < 720 ? 28 : 100;
  const verticalPadding = innerWidth < 720 ? 24 : 44;
  const availableWidth = Math.max(270, stage.clientWidth - horizontalPadding);
  const availableHeight = Math.max(360, stage.clientHeight - verticalPadding);
  if (zoomMode === "fit") return Math.min(availableWidth / viewport.width, availableHeight / viewport.height);
  if (zoomMode === "width") return Math.min(availableWidth / viewport.width, innerWidth < 720 ? 1.2 : 1.55);
  return Number(zoomMode);
}

function cancelRenders() {
  for (const task of activeRenderTasks.values()) {
    try { task.cancel(); } catch {}
  }
  activeRenderTasks.clear();
}

async function renderPageShell(shell, sequence) {
  if (!pdfDoc || shell.dataset.rendered === "true" || shell.dataset.rendering === "true") return;
  shell.dataset.rendering = "true";
  const number = Number(shell.dataset.page);
  try {
    const page = await pdfDoc.getPage(number);
    if (sequence !== buildSequence || !shell.isConnected) return;
    const scale = Number(shell.dataset.scale);
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    const viewport = page.getViewport({ scale: scale * dpr });
    const canvas = shell.querySelector("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const task = page.render({ canvasContext: canvas.getContext("2d", { alpha: false }), viewport });
    activeRenderTasks.set(number, task);
    await task.promise;
    activeRenderTasks.delete(number);
    if (sequence !== buildSequence || !shell.isConnected) return;
    shell.dataset.rendered = "true";
    shell.classList.add("rendered");
  } catch (error) {
    if (error?.name !== "RenderingCancelledException") {
      shell.classList.add("page-error");
      console.error(error);
    }
  } finally {
    shell.dataset.rendering = "false";
  }
}

async function buildPages(restorePage = pageNum) {
  if (!pdfDoc) return;
  const sequence = ++buildSequence;
  pageObserver?.disconnect();
  cancelRenders();
  pagesContainer.replaceChildren();
  document.getElementById("stage-loading").style.display = "grid";

  const firstPage = await pdfDoc.getPage(1);
  if (sequence !== buildSequence) return;
  const baseViewport = firstPage.getViewport({ scale: 1 });
  const scale = calculateScale(baseViewport);
  const width = Math.floor(baseViewport.width * scale);
  const height = Math.floor(baseViewport.height * scale);
  pagesContainer.style.width = `${width}px`;

  const fragment = document.createDocumentFragment();
  for (let number = 1; number <= pdfDoc.numPages; number += 1) {
    const shell = document.createElement("section");
    shell.className = "page-shell";
    shell.dataset.page = String(number);
    shell.dataset.scale = String(scale);
    shell.style.height = `${height}px`;
    shell.setAttribute("aria-label", `Página ${number}`);
    shell.innerHTML = `<canvas></canvas><span class="page-loading">Carregando página ${number}…</span><span class="page-badge">${number}</span>`;
    fragment.append(shell);
  }
  pagesContainer.append(fragment);

  pageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) renderPageShell(entry.target, sequence); });
  }, { root: stage, rootMargin: "1200px 0px", threshold: 0.01 });
  document.querySelectorAll(".page-shell").forEach((shell) => pageObserver.observe(shell));
  document.getElementById("stage-loading").style.display = "none";
  lastStageWidth = stage.clientWidth;

  requestAnimationFrame(() => {
    scrollToPage(restorePage, false);
    updateUi();
  });
}

function pageShell(number) { return pagesContainer.querySelector(`[data-page="${number}"]`); }

function scrollToPage(number, smooth = true) {
  const next = Math.max(1, Math.min(pdfDoc?.numPages || 60, Number(number) || 1));
  const shell = pageShell(next);
  if (!shell) return;
  pageNum = next;
  stage.scrollTo({ top: Math.max(0, shell.offsetTop - 18), behavior: smooth ? "smooth" : "auto" });
  updateUi();
}

function detectCurrentPage() {
  if (!pdfDoc) return;
  const readingLine = stage.scrollTop + Math.min(170, stage.clientHeight * 0.28);
  let current = pageNum;
  let smallestDistance = Infinity;
  for (const shell of pagesContainer.children) {
    const top = shell.offsetTop;
    const bottom = top + shell.offsetHeight;
    if (top <= readingLine && bottom >= readingLine) {
      current = Number(shell.dataset.page);
      break;
    }
    const distance = Math.min(Math.abs(top - readingLine), Math.abs(bottom - readingLine));
    if (distance < smallestDistance) {
      smallestDistance = distance;
      current = Number(shell.dataset.page);
    }
  }
  if (current !== pageNum) {
    pageNum = current;
    updateUi();
  }
}

function updateUi() {
  const total = pdfDoc?.numPages || 60;
  const percent = Math.round((pageNum / total) * 100);
  document.getElementById("page-number").value = pageNum;
  document.getElementById("page-count").textContent = total;
  document.getElementById("page-prev").disabled = pageNum <= 1;
  document.getElementById("page-next").disabled = pageNum >= total;
  document.getElementById("progress-label").textContent = `Página ${pageNum} de ${total}`;
  document.getElementById("progress-percent").textContent = `${percent}%`;
  document.getElementById("progress-bar").style.width = `${percent}%`;
  localStorage.setItem(`reader-last-page-${bookId}`, String(pageNum));
  localStorage.setItem("reader-last-book", String(bookId));
  localStorage.setItem("members-last-opened", String(bookId));
  localStorage.setItem("members-last-page", String(pageNum));
  history.replaceState(null, "", `reader.html?book=${bookId}&page=${pageNum}`);
  updateBookmarkButton();
  updateChapterState();
  loadPageNote();
}

function updateBookmarkButton() {
  const marked = bookmarks().includes(pageNum);
  const button = document.getElementById("reader-mark");
  button.classList.toggle("marked", marked);
  button.setAttribute("aria-label", marked ? "Remover marcador" : "Adicionar marcador");
  renderMarks();
}

function toggleBookmark() {
  const list = bookmarks();
  const next = list.includes(pageNum) ? list.filter((page) => page !== pageNum) : [...list, pageNum].sort((a, b) => a - b);
  localStorage.setItem(`reader-bookmarks-${bookId}`, JSON.stringify(next));
  updateBookmarkButton();
  showToast(next.includes(pageNum) ? "Página adicionada aos favoritos" : "Favorito removido");
}

function renderChapters() {
  document.getElementById("chapter-list").innerHTML = book.chapters.map(([page, title], index) => `<button class="chapter-button" data-page="${page}"><span class="chapter-number">${String(index + 1).padStart(2, "0")}</span><strong>${title}</strong><small>P. ${page}</small></button>`).join("");
  document.querySelectorAll(".chapter-button").forEach((button) => button.addEventListener("click", () => {
    scrollToPage(button.dataset.page);
    togglePanel(false);
  }));
}

function updateChapterState() {
  let current = book.chapters[0][0];
  for (const [page] of book.chapters) if (page <= pageNum) current = page;
  document.querySelectorAll(".chapter-button").forEach((button) => button.classList.toggle("active", Number(button.dataset.page) === current));
}

function renderMarks() {
  const list = bookmarks();
  const root = document.getElementById("marks-list");
  root.innerHTML = list.length ? list.map((page) => `<div class="mark-item"><button data-go="${page}">Página ${page}</button><button data-remove="${page}">Remover</button></div>`).join("") : '<div class="mark-empty">Nenhuma página favorita ainda.<br>Use o botão “Favorito” enquanto lê.</div>';
  root.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => {
    scrollToPage(button.dataset.go);
    togglePanel(false);
  }));
  root.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    localStorage.setItem(`reader-bookmarks-${bookId}`, JSON.stringify(bookmarks().filter((page) => page !== Number(button.dataset.remove))));
    updateBookmarkButton();
  }));
}

function loadPageNote() { document.getElementById("page-note").value = notes()[pageNum] || ""; }

function savePageNote() {
  const all = notes();
  const value = document.getElementById("page-note").value.trim();
  if (value) all[pageNum] = value;
  else delete all[pageNum];
  localStorage.setItem(`reader-notes-${bookId}`, JSON.stringify(all));
}

function setTab(name) {
  for (const tab of ["chapters", "notes", "marks"]) {
    document.getElementById(`${tab}-tab`).classList.toggle("active", tab === name);
    document.getElementById(`${tab}-tab`).setAttribute("aria-selected", String(tab === name));
    document.getElementById(`${tab}-view`).classList.toggle("active", tab === name);
  }
}

function togglePanel(force) {
  const closing = typeof force === "boolean" ? !force : !workspace.classList.contains("panel-closed");
  workspace.classList.toggle("panel-closed", closing);
  document.getElementById("panel-toggle").classList.toggle("active", !closing);
  document.getElementById("panel-toggle").setAttribute("aria-expanded", String(!closing));
}

function updateComplete() {
  const progress = getStored("members-progress", []);
  const done = progress.includes(bookId);
  document.getElementById("reader-complete").classList.toggle("done", done);
  document.getElementById("complete-label").textContent = done ? "Leitura concluída" : "Marcar como concluído";
}

function toggleComplete() {
  const progress = getStored("members-progress", []);
  const next = progress.includes(bookId) ? progress.filter((id) => id !== bookId) : [...progress, bookId].sort();
  localStorage.setItem("members-progress", JSON.stringify(next));
  updateComplete();
  showToast(next.includes(bookId) ? "Livro marcado como concluído" : "Livro marcado para continuar");
}

function bind(id, event, handler) { document.getElementById(id).addEventListener(event, handler); }

bind("page-prev", "click", () => scrollToPage(pageNum - 1));
bind("page-next", "click", () => scrollToPage(pageNum + 1));
bind("page-number", "change", (event) => scrollToPage(event.target.value));
bind("reader-zoom", "change", (event) => { zoomMode = event.target.value; buildPages(pageNum); });
bind("reader-mark", "click", toggleBookmark);
bind("panel-toggle", "click", () => togglePanel());
bind("panel-close", "click", () => togglePanel(false));
bind("chapters-tab", "click", () => setTab("chapters"));
bind("notes-tab", "click", () => setTab("notes"));
bind("marks-tab", "click", () => setTab("marks"));
bind("page-note", "input", savePageNote);
bind("reader-complete", "click", toggleComplete);
bind("fullscreen-button", "click", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());

stage.addEventListener("scroll", () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(detectCurrentPage);
}, { passive: true });

document.addEventListener("keydown", (event) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  if (event.key === "ArrowRight") scrollToPage(pageNum + 1);
  if (event.key === "ArrowLeft") scrollToPage(pageNum - 1);
});

addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Math.abs(stage.clientWidth - lastStageWidth) > 40) buildPages(pageNum);
  }, 220);
});

renderChapters();
renderMarks();
updateComplete();
pdfjsLib.getDocument(book.file).promise.then((documentRef) => {
  pdfDoc = documentRef;
  pageNum = Math.min(pageNum, pdfDoc.numPages);
  buildPages(pageNum);
}).catch((error) => {
  document.getElementById("stage-loading").innerHTML = `<p>Não foi possível abrir este livro.</p><a href="${book.file}" target="_blank">Abrir PDF</a>`;
  console.error(error);
});
