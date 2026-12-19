(() => {
  "use strict";

  const MANIFEST_URL = "notes/manifest.json";
  const SIDEBAR_KEY = "notes-viewer:sidebar";
  const MOBILE_QUERY = "(max-width: 1199px)";
  const WORDS_PER_MINUTE = 210;
  const BASE_URL = new URL("./", document.currentScript.src).href;

  const els = {
    app: document.getElementById("app"),
    sidebar: document.getElementById("sidebar"),
    search: document.getElementById("note-search"),
    searchClear: document.getElementById("search-clear"),
    nav: document.getElementById("notes-nav"),
    scrim: document.getElementById("scrim"),
    toggle: document.getElementById("sidebar-toggle"),
    topbarSlash: document.querySelector(".topbar-slash"),
    topbarCourse: document.getElementById("topbar-course"),
    topbarTitle: document.getElementById("topbar-title"),
    printButton: document.getElementById("print-button"),
    noteView: document.getElementById("note-view"),
    progress: document.getElementById("reading-progress"),
    status: document.getElementById("viewer-status")
  };

  const mobileMedia = window.matchMedia(MOBILE_QUERY);
  const state = {
    notes: [],
    notesById: new Map(),
    groups: [],
    activeId: null,
    renderedId: null,
    query: "",
    sidebarOpen: false,
    manifestRequest: 0,
    noteRequest: 0,
    markdownCache: new Map(),
    headingEls: [],
    scrollFrame: 0
  };

  const longDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  const shortDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function readSidebarPreference() {
    try {
      return window.localStorage.getItem(SIDEBAR_KEY);
    } catch (error) {
      return null;
    }
  }

  function writeSidebarPreference(open) {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, open ? "open" : "closed");
    } catch (error) {
      // The viewer still works when storage is unavailable.
    }
  }

  function isMobile() {
    return mobileMedia.matches;
  }

  function focusDrawerStart() {
    const target =
      els.nav.querySelector('.note-link[aria-current="page"]') ||
      els.nav.querySelector(".note-link") ||
      els.search;
    const focusTarget = () => {
      if (!isMobile() || !state.sidebarOpen || els.sidebar.contains(document.activeElement)) return;
      target.focus({ preventScroll: true });
    };
    window.requestAnimationFrame(() => {
      focusTarget();
      window.setTimeout(focusTarget, 60);
    });
  }

  function setSidebar(open, options = {}) {
    const { persist = true, focusStart = false, restoreFocus = false } = options;
    const mobile = isMobile();
    state.sidebarOpen = open;
    els.app.dataset.sidebar = open ? "open" : "closed";
    els.toggle.setAttribute("aria-expanded", String(open));
    els.toggle.setAttribute("aria-label", open ? "Hide notes sidebar" : "Show notes sidebar");
    els.toggle.title = open ? "Hide notes sidebar" : "Show notes sidebar";
    els.sidebar.inert = !open;
    els.scrim.hidden = !(mobile && open);
    document.body.classList.toggle("drawer-open", mobile && open);

    if (!mobile && persist) writeSidebarPreference(open);
    if (mobile && open && focusStart) focusDrawerStart();
    if (mobile && !open && restoreFocus) {
      window.requestAnimationFrame(() => els.toggle.focus({ preventScroll: true }));
    }
  }

  function initializeSidebar() {
    const desktopOpen = readSidebarPreference() !== "closed";
    setSidebar(isMobile() ? false : desktopOpen, { persist: false });

    mobileMedia.addEventListener("change", (event) => {
      if (event.matches) {
        setSidebar(false, { persist: false });
      } else {
        setSidebar(readSidebarPreference() !== "closed", { persist: false });
      }
    });
  }

  function closeDrawerAndRestoreFocus() {
    setSidebar(false, { persist: false, restoreFocus: true });
  }

  function trapDrawerFocus(event) {
    if (event.key !== "Tab" || !isMobile() || !state.sidebarOpen) return;
    const focusable = [
      els.toggle,
      ...els.sidebar.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), summary')
    ].filter((node) => !node.hidden && node.getClientRects().length > 0);
    if (!focusable.length) return;

    const current = focusable.indexOf(document.activeElement);
    event.preventDefault();
    if (current === -1) {
      focusable[0].focus();
      return;
    }
    const step = event.shiftKey ? -1 : 1;
    focusable[(current + step + focusable.length) % focusable.length].focus();
  }

  function isEditableTarget(target) {
    return Boolean(
      target &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
    );
  }

  function focusSearch() {
    if (!state.sidebarOpen) {
      setSidebar(true, { persist: !isMobile(), focusStart: isMobile() });
    }
    window.requestAnimationFrame(() => {
      els.search.focus({ preventScroll: true });
      els.search.select();
    });
  }

  function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatLongDate(value) {
    const date = parseDate(value);
    return date ? longDate.format(date) : "";
  }

  function formatShortDate(value) {
    const date = parseDate(value);
    return date ? shortDate.format(date) : "";
  }

  function resolveNoteUrl(file) {
    if (typeof file !== "string" || !file.trim()) return null;
    try {
      const base = new URL(BASE_URL);
      const url = new URL(file, base);
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
      url.search = "";
      url.hash = "";
      return url.href;
    } catch (error) {
      return null;
    }
  }

  function normalizeManifest(payload) {
    if (!payload || !Array.isArray(payload.notes)) return [];
    const notes = [];
    const seen = new Set();

    payload.notes.forEach((raw, index) => {
      if (!raw || typeof raw !== "object") return;
      const id = typeof raw.id === "string" ? raw.id.trim() : "";
      const title = typeof raw.title === "string" ? raw.title.trim() : "";
      const url = resolveNoteUrl(raw.file);
      if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id) || !title || !url || seen.has(id)) return;

      seen.add(id);
      const course =
        typeof raw.course === "string" && raw.course.trim() ? raw.course.trim() : "Other notes";
      const tags = Array.isArray(raw.tags)
        ? raw.tags.filter((tag) => typeof tag === "string" && tag.trim()).map((tag) => tag.trim())
        : [];
      notes.push({
        id,
        title,
        course,
        summary: typeof raw.summary === "string" ? raw.summary.trim() : "",
        date: parseDate(raw.date) ? raw.date : "",
        tags,
        url,
        order: index
      });
    });

    return notes;
  }

  function groupNotes(notes) {
    const groups = [];
    const byCourse = new Map();
    notes.forEach((note) => {
      let group = byCourse.get(note.course);
      if (!group) {
        group = { course: note.course, notes: [] };
        byCourse.set(note.course, group);
        groups.push(group);
      }
      group.notes.push(note);
    });
    return groups;
  }

  function normalizeSearch(value) {
    return value
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLocaleLowerCase("en")
      .trim();
  }

  function noteMatches(note, terms) {
    if (!terms.length) return true;
    const haystack = normalizeSearch(
      [note.title, note.course, note.summary, note.date, ...note.tags].join(" ")
    );
    return terms.every((term) => haystack.includes(term));
  }

  function createRetryButton(label, action) {
    const button = element("button", "", label);
    button.type = "button";
    button.addEventListener("click", action);
    return button;
  }

  function createNoteLink(note) {
    const link = element("a", "note-link");
    link.href = `?note=${encodeURIComponent(note.id)}`;
    link.dataset.noteId = note.id;
    if (note.id === state.activeId) link.setAttribute("aria-current", "page");

    link.append(element("span", "note-link-title", note.title));
    const date = formatShortDate(note.date);
    if (date) link.append(element("span", "note-link-date", date));
    return link;
  }

  function renderSidebar() {
    els.nav.replaceChildren();
    els.searchClear.hidden = !state.query;
    els.search.disabled = state.notes.length === 0;

    if (!state.notes.length) {
      const message = element("p", "sidebar-message", "No notes are listed yet.");
      els.nav.append(message);
      return;
    }

    const terms = normalizeSearch(state.query).split(/\s+/).filter(Boolean);
    const visibleIds = new Set(
      state.notes.filter((note) => noteMatches(note, terms)).map((note) => note.id)
    );
    const fragment = document.createDocumentFragment();

    state.groups.forEach((group) => {
      const visibleNotes = group.notes.filter((note) => visibleIds.has(note.id));
      if (!visibleNotes.length) return;

      const section = element("section", "course-group");
      const heading = element("h2", "course-heading");
      const dot = element("span", "course-dot");
      dot.setAttribute("aria-hidden", "true");
      heading.append(dot, document.createTextNode(group.course), element("span", "course-count", String(visibleNotes.length)));

      const list = element("ul", "notes-list");
      visibleNotes.forEach((note) => {
        const item = element("li");
        item.append(createNoteLink(note));
        list.append(item);
      });
      section.append(heading, list);
      fragment.append(section);
    });

    if (!visibleIds.size) {
      const message = element("div", "sidebar-message");
      message.append(element("p", "", `No notes match “${state.query.trim()}”.`));
      message.append(
        createRetryButton("Clear search", () => {
          clearSearch();
          els.search.focus();
        })
      );
      fragment.append(message);
    }

    els.nav.append(fragment);
  }

  function clearSearch() {
    state.query = "";
    els.search.value = "";
    renderSidebar();
  }

  function renderSidebarError(messageText = "The list of notes could not be loaded.") {
    els.nav.replaceChildren();
    els.search.disabled = true;
    els.searchClear.hidden = true;
    const message = element("div", "sidebar-message");
    message.append(element("p", "", messageText));
    message.append(createRetryButton("Try again", loadManifest));
    els.nav.append(message);
  }

  function updateActiveNavigation() {
    els.nav.querySelectorAll(".note-link").forEach((link) => {
      if (link.dataset.noteId === state.activeId) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function renderPageState({ title, message, retryLabel, retryAction, kind = "notice" }) {
    els.noteView.replaceChildren();
    els.noteView.classList.remove("is-loading");
    els.noteView.setAttribute("aria-busy", "false");
    const wrapper = element("div", "page-state");
    if (kind === "loading") {
      const mark = element("div", "loading-mark");
      mark.setAttribute("aria-hidden", "true");
      wrapper.append(mark);
      wrapper.append(element("p", "", message));
    } else {
      const mark = element("div", "page-state-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>';
      wrapper.append(mark, element("h1", "", title), element("p", "", message));
      if (retryLabel && retryAction) wrapper.append(createRetryButton(retryLabel, retryAction));
    }
    els.noteView.append(wrapper);
  }

  function setTopbar(note) {
    els.topbarCourse.textContent = note ? note.course : "";
    els.topbarTitle.textContent = note ? note.title : "Notebook";
    els.topbarSlash.hidden = !note;
  }

  function updateUrlForNote(id, mode) {
    if (mode !== "push" && mode !== "replace") return;
    const url = new URL(window.location.href);
    url.searchParams.set("note", id);
    url.hash = "";
    window.history[mode === "push" ? "pushState" : "replaceState"]({ note: id }, "", url);
  }

  function slugifyHeading(text) {
    const slug = text
      .normalize("NFKC")
      .toLocaleLowerCase("en")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
    return slug || "section";
  }

  function headingLabel(heading) {
    const clone = heading.cloneNode(true);
    clone.querySelectorAll(".katex-mathml").forEach((node) => node.remove());
    return clone.textContent.replace(/\s+/g, " ").trim() || "Section";
  }

  function buildToc(article) {
    const headings = Array.from(article.querySelectorAll("h2, h3"));
    state.headingEls = headings;
    const fragment = document.createDocumentFragment();
    const usedSlugs = new Map();

    headings.forEach((heading) => {
      const label = headingLabel(heading);
      const base = slugifyHeading(label);
      const count = usedSlugs.get(base) || 0;
      usedSlugs.set(base, count + 1);
      const slug = count ? `${base}-${count + 1}` : base;
      heading.id = slug;

      const item = element("li", heading.tagName === "H2" ? "toc-level-2" : "toc-level-3");
      const link = element("a", "", label);
      link.href = `#${slug}`;
      link.dataset.tocTarget = slug;
      item.append(link);
      fragment.append(item);
    });

    return { fragment, count: headings.length };
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    if (!copied) throw new Error("Clipboard is unavailable");
  }

  function enhanceContent(article) {
    article.querySelectorAll("pre > code").forEach((code) => {
      const pre = code.parentElement;
      if (!pre || !pre.parentElement) return;
      const wrapper = element("div", "code-block");
      const toolbar = element("div", "code-toolbar");
      const languageMatch = Array.from(code.classList).find((name) => name.startsWith("language-"));
      const language = languageMatch ? languageMatch.slice("language-".length) : "code";
      const copy = element("button", "code-copy", "Copy");
      copy.type = "button";
      copy.setAttribute("aria-label", `Copy ${language} code`);
      copy.addEventListener("click", async () => {
        try {
          await copyText(code.textContent || "");
          copy.textContent = "Copied";
          copy.setAttribute("aria-label", "Code copied");
        } catch (error) {
          copy.textContent = "Copy failed";
        }
        window.setTimeout(() => {
          if (!copy.isConnected) return;
          copy.textContent = "Copy";
          copy.setAttribute("aria-label", `Copy ${language} code`);
        }, 1600);
      });
      toolbar.append(element("span", "", language), copy);
      pre.replaceWith(wrapper);
      wrapper.append(toolbar, pre);
    });

    article.querySelectorAll("table").forEach((table) => {
      const wrapper = element("div", "table-scroll");
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "Table, scroll horizontally to see more");
      table.replaceWith(wrapper);
      wrapper.append(table);
    });

    article.querySelectorAll("input").forEach((input) => {
      const item = input.closest("li");
      if (!item || input.type !== "checkbox") {
        input.remove();
        return;
      }
      item.classList.add("task-list-item");
      input.disabled = true;
    });

    article.querySelectorAll("a[href]").forEach((link) => {
      try {
        const url = new URL(link.getAttribute("href"), window.location.href);
        if ((url.protocol === "http:" || url.protocol === "https:") && url.origin !== window.location.origin) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
      } catch (error) {
        // Leave unusual links untouched.
      }
    });

    article.querySelectorAll("img").forEach((image) => {
      image.loading = "lazy";
      image.decoding = "async";
    });
  }

  function estimateReadingTime(markdown) {
    const prose = markdown
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/\$\$[\s\S]*?\$\$/g, " ")
      .replace(/\$[^$\n]+\$/g, " ")
      .replace(/[#>*_`~|[\]()!-]/g, " ");
    const words = prose.trim().split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));
    return Math.max(1, Math.ceil(words.length / WORDS_PER_MINUTE));
  }

  function renderNote(note, markdown) {
    state.headingEls = [];
    state.renderedId = note.id;
    els.noteView.setAttribute("aria-busy", "false");
    els.noteView.classList.remove("is-loading");
    els.noteView.replaceChildren();

    const rawHtml = window.marked.parse(markdown, { gfm: true, breaks: false });
    const cleanHtml = window.DOMPurify.sanitize(rawHtml, {
      USE_PROFILES: { html: true, mathMl: true },
      FORBID_TAGS: ["style", "form", "textarea", "select", "iframe", "frame", "object", "embed", "video", "audio"],
      FORBID_ATTR: ["tabindex"],
      ADD_TAGS: ["input"],
      ALLOW_DATA_ATTR: false
    });

    const header = element("header", "note-header");
    const title = element("h1", "note-title", note.title);
    title.id = "note-title";
    title.tabIndex = -1;
    header.append(title);
    if (note.summary) header.append(element("p", "note-summary", note.summary));

    const meta = element("div", "note-meta");
    const dateText = formatLongDate(note.date);
    if (dateText) {
      const time = element("time", "", dateText);
      time.dateTime = note.date;
      meta.append(time, element("span", "note-meta-dot"));
    }
    meta.append(element("span", "", `${estimateReadingTime(markdown)} min read`));
    header.append(meta);

    const article = element("article", "prose");
    article.id = "note-content";
    article.innerHTML = cleanHtml;
    if (!article.textContent.trim()) {
      article.append(element("p", "", "This note is empty."));
    }

    const toc = buildToc(article);
    enhanceContent(article);

    let tocMobile = null;
    let tocRail = null;
    if (toc.count) {
      tocMobile = element("details", "toc-mobile");
      tocMobile.append(element("summary", "", "On this page"));
      const mobileList = element("ul", "toc-list");
      mobileList.append(toc.fragment.cloneNode(true));
      tocMobile.append(mobileList);

      tocRail = element("aside", "toc-rail");
      tocRail.setAttribute("aria-label", "On this page");
      tocRail.append(element("p", "toc-rail-label", "On this page"));
      const railList = element("ul", "toc-list");
      railList.append(toc.fragment.cloneNode(true));
      tocRail.append(railList);
    }

    const readingGrid = element("div", "reading-grid");
    readingGrid.append(article);
    if (tocRail) readingGrid.append(tocRail);

    const footer = element("footer", "note-footer");
    if (note.tags.length) {
      const tags = element("div", "note-tags");
      note.tags.forEach((tag) => tags.append(element("span", "note-tag", tag)));
      footer.append(tags);
    }

    const index = state.notes.findIndex((candidate) => candidate.id === note.id);
    const previous = index > 0 ? state.notes[index - 1] : null;
    const next = index >= 0 && index < state.notes.length - 1 ? state.notes[index + 1] : null;
    if (previous || next) {
      const pagination = element("nav", "note-pagination");
      pagination.setAttribute("aria-label", "More notes");
      if (previous) pagination.append(createPaginationLink(previous, "Previous note", false));
      if (next) pagination.append(createPaginationLink(next, "Next note", true));
      footer.append(pagination);
    }

    els.noteView.append(header);
    if (tocMobile) els.noteView.append(tocMobile);
    els.noteView.append(readingGrid, footer);

    setTopbar(note);
    els.printButton.disabled = false;
    document.title = `${note.title} — Lecture notes`;
    els.status.textContent = `${note.title} opened.`;
    updateActiveNavigation();
    updateReadingProgress();
    updateActiveHeading();
  }

  function createPaginationLink(note, kicker, isNext) {
    const link = element(
      "a",
      `pagination-link${isNext ? " pagination-next" : ""}`
    );
    link.href = `?note=${encodeURIComponent(note.id)}`;
    link.dataset.noteId = note.id;
    link.append(element("span", "pagination-kicker", kicker));
    link.append(element("span", "pagination-title", note.title));
    return link;
  }

  function showLoadingNote(note) {
    setTopbar(note);
    els.printButton.disabled = true;
    els.noteView.setAttribute("aria-busy", "true");
    if (state.renderedId === null) {
      renderPageState({
        kind: "loading",
        message: "Opening the note…"
      });
      els.noteView.setAttribute("aria-busy", "true");
    } else {
      els.noteView.classList.add("is-loading");
    }
  }

  function showNoteError(note) {
    state.renderedId = null;
    setTopbar(note);
    els.printButton.disabled = true;
    els.noteView.classList.remove("is-loading");
    renderPageState({
      title: "This note could not be opened.",
      message: "It may have moved, or the connection may have dropped. Your other notes are still in the sidebar.",
      retryLabel: "Try again",
      retryAction: () => selectNote(note.id, { historyMode: "none", focusHeading: true })
    });
    els.status.textContent = `${note.title} could not be opened.`;
  }

  function focusNoteTitle() {
    const title = document.getElementById("note-title");
    if (title) title.focus({ preventScroll: true });
  }

  function scrollToLocationHash() {
    if (!window.location.hash) return;
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch (error) {
      return;
    }
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ block: "start" });
  }

  function scrollToTopInstantly() {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }

  async function selectNote(id, options = {}) {
    const { historyMode = "push", focusHeading = false } = options;
    const note = state.notesById.get(id);
    if (!note) return;

    if (state.renderedId === id && state.activeId === id) {
      if (historyMode === "push") {
        if (window.location.hash) updateUrlForNote(id, "push");
        scrollToTopInstantly();
      }
      if (focusHeading) focusNoteTitle();
      return;
    }

    state.activeId = id;
    updateActiveNavigation();
    updateUrlForNote(id, historyMode);
    const request = ++state.noteRequest;
    showLoadingNote(note);

    let markdown = state.markdownCache.get(id);
    try {
      if (markdown === undefined) {
        const response = await fetch(note.url, { cache: "no-cache" });
        if (!response.ok) throw new Error(`Could not load note (${response.status})`);
        markdown = await response.text();
        if (request !== state.noteRequest) return;
        state.markdownCache.set(id, markdown);
      }
      if (request !== state.noteRequest) return;
      const hadHash = Boolean(window.location.hash);
      renderNote(note, markdown);
      if (hadHash) {
        window.requestAnimationFrame(scrollToLocationHash);
      } else {
        scrollToTopInstantly();
        window.requestAnimationFrame(updateReadingProgress);
      }
      if (focusHeading) {
        window.requestAnimationFrame(focusNoteTitle);
      }
    } catch (error) {
      if (request !== state.noteRequest) return;
      showNoteError(note);
    }
  }

  function updateReadingProgress() {
    const root = document.documentElement;
    const maxScroll = root.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    els.progress.style.transform = `scaleX(${progress})`;
  }

  function updateActiveHeading() {
    if (!state.headingEls.length) return;
    const topbarHeight =
      parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--topbar-height")) || 68;
    const threshold = topbarHeight + 32;
    let activeId = "";
    state.headingEls.forEach((heading) => {
      if (heading.getBoundingClientRect().top <= threshold) activeId = heading.id;
    });
    const root = document.documentElement;
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) {
      activeId = state.headingEls[state.headingEls.length - 1].id;
    }
    els.noteView.querySelectorAll("[data-toc-target]").forEach((link) => {
      const isActive = link.dataset.tocTarget === activeId;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleScrollUpdate() {
    if (state.scrollFrame) return;
    state.scrollFrame = window.requestAnimationFrame(() => {
      state.scrollFrame = 0;
      updateReadingProgress();
      updateActiveHeading();
    });
  }

  async function loadManifest() {
    const request = ++state.manifestRequest;
    ++state.noteRequest;
    state.notes = [];
    state.notesById.clear();
    state.groups = [];
    state.activeId = null;
    state.renderedId = null;
    state.headingEls = [];
    state.markdownCache.clear();
    state.query = "";
    els.search.value = "";
    els.search.disabled = true;
    els.searchClear.hidden = true;
    els.nav.replaceChildren(element("p", "sidebar-message", "Opening the notebook…"));
    setTopbar(null);
    els.printButton.disabled = true;
    renderPageState({ kind: "loading", message: "Opening the notebook…" });
    els.noteView.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(new URL(MANIFEST_URL, BASE_URL), { cache: "no-cache" });
      if (!response.ok) throw new Error(`Could not load notes (${response.status})`);
      const payload = await response.json();
      if (request !== state.manifestRequest) return;

      const notes = normalizeManifest(payload);
      state.notes = notes;
      notes.forEach((note) => state.notesById.set(note.id, note));
      state.groups = groupNotes(notes);

      if (!notes.length) {
        renderSidebar();
        renderPageState({
          title: "A quiet page, for now.",
          message: "There are no notes in the notebook yet. Add one to the notes folder to see it here."
        });
        document.title = "Lecture notes";
        setTopbar(null);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const requested = params.get("note");
      const initial = requested && state.notesById.has(requested) ? requested : notes[0].id;
      state.activeId = initial;
      renderSidebar();
      const historyMode = !params.has("note") || requested !== initial ? "replace" : "none";
      await selectNote(initial, { historyMode });
    } catch (error) {
      if (request !== state.manifestRequest) return;
      if (window.location.protocol === "file:") {
        renderSidebarError("Open this notebook through a web server.");
        renderPageState({
          title: "Open the notebook through a web server.",
          message: "Browsers cannot read the Markdown notes from a file:// address. From the repository root, run python3 -m http.server 8000, then open http://localhost:8000/notes-viewer/.",
          retryLabel: "Try again",
          retryAction: loadManifest
        });
      } else {
        renderSidebarError();
        renderPageState({
          title: "The notebook did not open.",
          message: "The notes list could not be loaded. Check your connection, then try once more.",
          retryLabel: "Try again",
          retryAction: loadManifest
        });
      }
      document.title = "Lecture notes";
      setTopbar(null);
    }
  }

  function bindEvents() {
    els.toggle.addEventListener("click", () => {
      const opening = !state.sidebarOpen;
      setSidebar(opening, {
        persist: !isMobile(),
        focusStart: opening && isMobile()
      });
    });

    els.scrim.addEventListener("click", closeDrawerAndRestoreFocus);

    els.search.addEventListener("input", () => {
      state.query = els.search.value;
      renderSidebar();
    });

    els.searchClear.addEventListener("click", () => {
      clearSearch();
      els.search.focus();
    });

    els.nav.addEventListener("click", (event) => {
      const link = event.target.closest(".note-link");
      if (!link || !els.nav.contains(link)) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (isMobile() && state.sidebarOpen) {
        setSidebar(false, { persist: false });
      }
      selectNote(link.dataset.noteId, { historyMode: "push", focusHeading: true });
    });

    els.noteView.addEventListener("click", (event) => {
      const link = event.target.closest(".pagination-link");
      if (!link) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectNote(link.dataset.noteId, { historyMode: "push", focusHeading: true });
    });

    els.printButton.addEventListener("click", () => window.print());

    window.addEventListener("popstate", () => {
      const requested = new URLSearchParams(window.location.search).get("note");
      if (!requested || !state.notesById.has(requested)) return;
      if (requested !== state.activeId) {
        selectNote(requested, { historyMode: "none" });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMobile() && state.sidebarOpen) {
        event.preventDefault();
        closeDrawerAndRestoreFocus();
        return;
      }
      if (
        event.key === "Escape" &&
        document.activeElement === els.search &&
        state.query
      ) {
        event.preventDefault();
        clearSearch();
        return;
      }
      if (
        !event.defaultPrevented &&
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        focusSearch();
        return;
      }
      if (
        !event.defaultPrevented &&
        event.key.toLocaleLowerCase("en") === "k" &&
        (event.ctrlKey || event.metaKey) &&
        !event.altKey
      ) {
        event.preventDefault();
        focusSearch();
        return;
      }
      trapDrawerFocus(event);
    });

    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);
    window.addEventListener("hashchange", () => {
      window.requestAnimationFrame(updateActiveHeading);
    });
  }

  if (typeof window.markedKatex === "function" && window.marked && window.katex) {
    window.marked.use(
      window.markedKatex({
        nonStandard: true,
        throwOnError: false,
        strict: "ignore",
        errorColor: "#8a4b3c"
      })
    );
    window.DOMPurify.addHook("uponSanitizeAttribute", (node, data) => {
      if (data.attrName === "style" && !node.closest(".katex")) data.keepAttr = false;
    });
  }

  initializeSidebar();
  bindEvents();
  loadManifest();
})();
