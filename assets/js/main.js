/**
 * Personal and DIG@FZU group homepage behaviour.
 * Page-specific, dependency-free. Section order mirrors the document.
 */

(function () {
  "use strict";

  const header = document.querySelector("#header");
  const headerToggleBtn = document.querySelector(".header-toggle");
  const headerToggleIcon = headerToggleBtn ? headerToggleBtn.querySelector("i") : null;
  const mainContent = document.querySelector("#main-content");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopNavigation = window.matchMedia("(min-width: 1000px)");
  const isZh = document.documentElement.lang.toLowerCase().startsWith("zh");

  const publicationFilters = document.querySelector(".publication-filters");
  const publicationCards = [...document.querySelectorAll("#publication-list .pub-card")];
  const filterButtons = [...publicationFilters.querySelectorAll("button")];
  const publicationStatus = document.getElementById("publication-status");
  const publicationCount = document.querySelector("#publications .record-count");

  function matchesPublicationFilter(card, filter) {
    return filter === "all" || card.dataset.filters.split(" ").includes(filter);
  }

  const profiles = document.querySelector("#contact .profile-links").cloneNode(true);
  profiles.className = "sidebar-profiles";
  profiles.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  document.querySelector("#header .profile-meta").append(profiles);

  const guideDetails = document.querySelector("#guide details");
  let guideLoaded = false;
  function loadGuide() {
    if (guideLoaded || !guideDetails?.dataset.guideSrc) return;
    guideLoaded = true;
    const script = document.createElement("script");
    script.src = guideDetails.dataset.guideSrc;
    document.body.append(script);
  }
  if (guideDetails) {
    const guideSummary = guideDetails.querySelector("summary");
    guideSummary?.addEventListener("pointerdown", loadGuide, { once: true });
    guideSummary?.addEventListener("keydown", loadGuide, { once: true });
    guideDetails.addEventListener("toggle", () => {
      if (guideDetails.open) loadGuide();
    });
    if (guideDetails.open) loadGuide();
  }
  function revealGuide() {
    if (location.hash === "#guide" && guideDetails) {
      guideDetails.open = true;
      loadGuide();
    }
  }
  revealGuide();
  window.addEventListener("hashchange", revealGuide);

  const yearHeadings = [];
  let previousYear;
  for (const card of publicationCards) {
    const year = card.querySelector("time").dateTime;
    if (year === previousYear) continue;
    const heading = document.createElement("div");
    heading.className = "publication-year";
    heading.setAttribute("aria-hidden", "true");
    heading.textContent = previousYear = year;
    card.before(heading);
    yearHeadings.push(heading);
  }

  function filterPublications(button) {
    const years = new Set();
    const filter = button.dataset.filter;
    for (const card of publicationCards) {
      card.hidden = !matchesPublicationFilter(card, filter);
      if (!card.hidden) years.add(card.querySelector("time").dateTime);
    }
    for (const heading of yearHeadings) heading.hidden = years.size < 2 || !years.has(heading.textContent);
    for (const choice of filterButtons) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    const count = button.querySelector(".filter-count").textContent;
    publicationCount.textContent = isZh
      ? (filter === "all" ? count + " 项记录" : count + " / " + publicationCards.length + " 项记录")
      : (filter === "all" ? count + " records" : count + " of " + publicationCards.length + " records");
    publicationStatus.textContent = isZh
      ? "当前显示 " + publicationCount.textContent + "。"
      : publicationCount.textContent + " shown.";
  }

  const renamedPublicationFilters = {
    "#publications-health": "#publications-interdisciplinary",
    "#publications-energy": "#publications-interdisciplinary",
    "#publications-image": "#publications-generative",
  };

  function followPublicationHash() {
    const replacement = renamedPublicationFilters[location.hash];
    if (replacement) {
      location.replace(replacement);
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    if (filterButtons.includes(target)) {
      filterPublications(target);
    } else if (publicationCards.includes(target)) {
      revealPaper(target);
    }
  }

  function revealPaper(card) {
    if (card.hidden) filterPublications(document.getElementById("publications-all"));
  }

  // Preserve the reader's filter and place when following a cross-category link.
  function jumpToRecord(target) {
    if (location.hash !== "#" + target.id) {
      const filter = publicationFilters.querySelector('[aria-pressed="true"]').id;
      history.replaceState({...history.state, filter}, "");
      history.pushState(null, "", "#" + target.id);
    }
    if (publicationCards.includes(target)) revealPaper(target);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  window.addEventListener("popstate", event => {
    const saved = document.getElementById(event.state?.filter);
    if (filterButtons.includes(saved)) filterPublications(saved);
  });

  document.addEventListener("click", event => {
    const link = event.target.closest('.guide-links a[href^="#paper-"], .guide-links a[href^="#grant-"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      event.preventDefault();
      jumpToRecord(target);
    }
  });

  for (const button of filterButtons) {
    const count = publicationCards.filter(card => matchesPublicationFilter(card, button.dataset.filter)).length;
    button.querySelector(".filter-count").textContent = count;
    button.addEventListener("click", () => {
      filterPublications(button);
      history.replaceState(history.state, "", "#" + button.id);
    });
  }
  publicationFilters.hidden = false;
  filterPublications(document.getElementById("publications-selected"));
  followPublicationHash();
  window.addEventListener("hashchange", followPublicationHash);

  /* ------------------------------------------------------------------ *
   * Sidebar / mobile drawer
   * ------------------------------------------------------------------ */

  const sidebarContent = [...(header?.children || [])].filter((element) => element !== headerToggleBtn);
  const isMobileDrawer = () => !desktopNavigation.matches;

  function setHeaderOpen(isOpen) {
    if (!header || !headerToggleBtn) return;
    const open = Boolean(isOpen) && isMobileDrawer();
    header.classList.toggle("header-show", open);
    document.body.classList.toggle("nav-open", open);
    if (headerToggleIcon) {
      headerToggleIcon.classList.toggle("bi-list", !open);
      headerToggleIcon.classList.toggle("bi-x", open);
    }
    headerToggleBtn.setAttribute("aria-expanded", String(open));
    headerToggleBtn.setAttribute("aria-label", open ? (isZh ? "关闭导航" : "Close navigation") : (isZh ? "打开导航" : "Open navigation"));
    sidebarContent.forEach((element) => {
      element.inert = isMobileDrawer() && !open;
    });
    if (mainContent) mainContent.inert = open;
    if (open) {
      const firstLink = header.querySelector("#navmenu a");
      if (firstLink) firstLink.focus({ preventScroll: true });
    }
  }

  if (header && headerToggleBtn) {
    function headerToggle() {
      setHeaderOpen(!header.classList.contains("header-show"));
    }

    headerToggleBtn.addEventListener("click", headerToggle);

    // Clicking the scrim (the ::after overlay sits on <body>) closes the drawer.
    document.addEventListener("click", (event) => {
      if (!header.classList.contains("header-show")) return;
      if (header.contains(event.target) || headerToggleBtn.contains(event.target)) return;
      setHeaderOpen(false);
      headerToggleBtn.focus();
    });

    setHeaderOpen(false);

    desktopNavigation.addEventListener("change", () => {
      const sidebarHadFocus = sidebarContent.some((element) => element.contains(document.activeElement));
      setHeaderOpen(false);
      if (!desktopNavigation.matches && sidebarHadFocus) headerToggleBtn.focus();
    });
  }

  /* ------------------------------------------------------------------ *
   * Same-page navigation
   * ------------------------------------------------------------------ */

  document.querySelectorAll("#navmenu a").forEach((link) => {
    link.addEventListener("click", () => {
      if (header && header.classList.contains("header-show")) {
        setHeaderOpen(false);
      }
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
      }
    });
  });

  /* ------------------------------------------------------------------ *
   * Back to top
   * ------------------------------------------------------------------ */

  const scrollTop = document.querySelector(".scroll-top");

  function toggleScrollTop() {
    if (scrollTop) scrollTop.classList.toggle("active", window.scrollY > 100);
  }

  if (scrollTop) {
    scrollTop.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  }

  window.addEventListener("load", toggleScrollTop);

  /* ------------------------------------------------------------------ *
   * Scroll position for hash links and the workbench path
   * ------------------------------------------------------------------ */

  window.addEventListener("load", () => {
    const initialHash = location.hash;
    let section;
    try {
      section = document.getElementById(decodeURIComponent(initialHash.slice(1)));
    } catch {
      return;
    }
    if (!section) return;
    setTimeout(() => {
      if (location.hash !== initialHash) return;
      section.scrollIntoView({
        block: "start",
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }, 100);
  });

  const navmenulinks = [...document.querySelectorAll(".navmenu a")];
  const workbenchPaths = [...document.querySelectorAll(".workbench-path")];
  const navEntries = navmenulinks.map((link) => {
    const id = link.hash.slice(1);
    const section = document.getElementById(id);
    const label = section?.querySelector(".section-label");
    return {
      link,
      id,
      section,
      path: `~/dig/${label?.textContent.trim() || link.querySelector(".nav-label").textContent.toLowerCase()}`,
    };
  });

  function navmenuScrollspy() {
    // The portrait and the guide share the first navigation entry.
    let activeEntry = navEntries[0];
    const position = window.scrollY + 120;
    for (const entry of navEntries) {
      if (entry.section && entry.section.offsetTop <= position) activeEntry = entry;
    }
    // A short section near the footer may never reach the top of the viewport.
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      const requested = navEntries.find((entry) => entry.link.hash === location.hash);
      activeEntry = navEntries[navEntries.length - 1];
      if (requested?.section) {
        const top = requested.section.getBoundingClientRect().top;
        const anchorOffset = parseFloat(getComputedStyle(requested.section).scrollMarginTop);
        if (top >= anchorOffset - 2 && top < window.innerHeight) activeEntry = requested;
      }
    }
    if (activeEntry) {
      for (const element of workbenchPaths) {
        if (element.textContent !== activeEntry.path) element.textContent = activeEntry.path;
        element.title = activeEntry.path;
      }
    }
    for (const entry of navEntries) {
      const isActive = entry === activeEntry;
      entry.link.classList.toggle("active", isActive);
      if (isActive) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    }
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      toggleScrollTop();
      navmenuScrollspy();
    });
  }

  window.addEventListener("load", navmenuScrollspy);
  window.addEventListener("hashchange", navmenuScrollspy);
  window.addEventListener("resize", navmenuScrollspy);
  window.addEventListener("scroll", onScroll, { passive: true });

  document.addEventListener("keydown", (event) => {
    const quickNav = document.querySelector("#quick-nav");
    if (quickNav?.open || !header.classList.contains("header-show")) return;
    if (event.key === "Escape") {
      setHeaderOpen(false);
      headerToggleBtn?.focus();
    } else if (event.key === "Tab") {
      const lastLink = header.querySelector("#navmenu li:last-child a");
      if (event.shiftKey && document.activeElement === headerToggleBtn) {
        event.preventDefault();
        lastLink.focus();
      } else if (!event.shiftKey && document.activeElement === lastLink) {
        event.preventDefault();
        headerToggleBtn.focus();
      }
    }
  });

  /* ------------------------------------------------------------------ *
   * Copy email
   * ------------------------------------------------------------------ */

  const copyStatus = document.querySelector("#email-copy-status");
  let copyResetTimer;
  document.querySelectorAll("[data-copy-email]").forEach((button) => {
    button.addEventListener("click", async () => {
      const email = button.dataset.copyEmail;
      button.disabled = true;
      document.querySelectorAll(".email-copy.copied").forEach((other) => other.classList.remove("copied"));
      try {
        await navigator.clipboard.writeText(email);
        button.classList.add("copied");
        if (copyStatus) copyStatus.textContent = isZh ? "邮箱地址已复制。" : "Email address copied.";
      } catch {
        clearTimeout(copyResetTimer);
        if (copyStatus) copyStatus.textContent = isZh
          ? "请复制上方地址并将 [at] 替换为 @（去掉空格）。"
          : "Please copy the address above and replace [at] with @, removing the spaces.";
      } finally {
        button.disabled = false;
      }
      if (button.classList.contains("copied")) {
        clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          document.querySelectorAll(".email-copy").forEach((other) => other.classList.remove("copied"));
          if (copyStatus) copyStatus.textContent = "";
        }, 3000);
      }
    });
  });

  /* ------------------------------------------------------------------ *
   * Quick navigation dialog
   * ------------------------------------------------------------------ */

  const quickNav = document.querySelector("#quick-nav");
  const quickSearch = document.querySelector("#quick-nav-search");
  const quickResults = document.querySelector("#quick-nav-results");

  if (quickNav && quickSearch && quickResults) {
    const normalize = value => value.normalize("NFKD").toLowerCase()
      .replace(/\p{M}/gu, "").replace(/[⋆★*]/g, " star ")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const records = [];
    function indexRecord(target, type, title, meta, authors = "") {
      if (!target) return;
      const keywords = target.dataset.searchTerms || "";
      const acronym = normalize(target.querySelector(".paper-token")?.textContent || "");
      const chineseName = authors.includes("Zhichen Lai") ? "赖志宸" : "";
      records.push({target, type, title, meta, authors, acronym, name: normalize(title),
        search: normalize([title, meta, authors, chineseName, keywords, target.id].join(" "))});
    }
    for (const link of navmenulinks) {
      indexRecord(document.getElementById(link.hash.slice(1)), isZh ? "栏目" : "Sections",
        link.querySelector(".nav-label").textContent.trim(), link.querySelector(".nav-index").textContent.trim());
    }
    for (const card of publicationCards) {
      const title = card.querySelector(".pub-title a").cloneNode(true);
      title.querySelector(".visually-hidden")?.remove();
      indexRecord(card, isZh ? "论文成果" : "Publications", title.textContent.trim(),
        card.querySelector(".pub-venue").textContent.trim(), card.querySelector(".pub-authors").textContent.trim());
    }
    for (const card of document.querySelectorAll("#projects .pub-card[id]")) {
      indexRecord(card, isZh ? "荣誉与资助" : "Honors & Funding", card.querySelector(".pub-title").textContent.trim(),
        card.querySelector("time").textContent.trim());
    }

    function span(className, text) {
      const node = document.createElement("span");
      node.className = className;
      node.textContent = text;
      return node;
    }

    function renderResults() {
      const raw = quickSearch.value.trim(), query = normalize(raw);
      const words = query.split(" ");
      const sectionType = isZh ? "栏目" : "Sections";
      const pubType = isZh ? "论文成果" : "Publications";
      const matches = records.filter(r => raw ? query && words.every(word => r.search.includes(word)) : r.type === sectionType);
      const score = r => r.name === query || (r.type === pubType && r.acronym === query) ? 4 : r.name.startsWith(query) ? 3 :
        r.name.includes(query) ? 2 : normalize(r.meta).includes(query) ? 1 : 0;
      if (raw) matches.sort((a, b) => score(b) - score(a));
      quickResults.replaceChildren();
      for (const type of new Set(matches.map(r => r.type))) {
        const group = matches.filter(r => r.type === type);
        const heading = document.createElement("li");
        heading.className = "quick-group";
        heading.textContent = type + " · " + group.length;
        quickResults.append(heading);
        for (const r of group) {
          const row = document.createElement("li");
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.target = "#" + r.target.id;
          const label = span("quick-result-label", r.title);
          if (type === sectionType) button.append(span("quick-result-index", r.meta));
          else {
            const author = r.authors.split(",").find(a => words.some(w => w.length > 1 &&
              normalize(a).split(" ").some(part => part.startsWith(w))));
            label.append(span("quick-result-meta", r.meta + (author ? " · " + author.trim() : "")));
          }
          const arrow = span("quick-result-arrow", "↵");
          arrow.setAttribute("aria-hidden", "true");
          button.append(label, arrow);
          row.append(button);
          quickResults.append(row);
          button.addEventListener("click", () => {
            quickNav.close();
            if (header.classList.contains("header-show")) setHeaderOpen(false);
            jumpToRecord(r.target);
          });
        }
      }
      quickResults.scrollTop = 0;
      quickNav.querySelector(".quick-count").textContent = !raw
        ? (isZh ? "试试 LightCTS、SIGMOD 或 国自然" : "Try LightCTS, SIGMOD or NSFC")
        : matches.length
          ? (isZh ? matches.length + " 条匹配" : matches.length + (matches.length === 1 ? " match" : " matches"))
          : "";
      quickNav.querySelector(".quick-nav-empty").hidden = matches.length > 0;
    }

    const opener = document.getElementById("quick-open");
    opener.hidden = false;
    if (/Mac|iPhone|iPad/.test(navigator.platform)) opener.querySelector("span").textContent = "⌘K";
    opener.addEventListener("click", openQuickNav);

    function openQuickNav() {
      if (quickNav.open) return;
      quickSearch.value = "";
      renderResults();
      quickNav.showModal();
      quickSearch.focus();
    }

    document.querySelector(".quick-nav-close")?.addEventListener("click", () => quickNav.close());
    quickSearch.addEventListener("input", renderResults);
    quickNav.addEventListener("click", (event) => {
      if (event.target !== quickNav) return;
      const box = quickNav.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      ) {
        quickNav.close();
      }
    });
    quickNav.addEventListener("keydown", (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        quickNav.close();
        return;
      }
      const buttons = [...quickResults.querySelectorAll("li:not([hidden]) button")];
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!buttons.length) return;
        const current = buttons.indexOf(document.activeElement);
        const next =
          current < 0
            ? event.key === "ArrowDown"
              ? 0
              : buttons.length - 1
            : (current + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus();
      } else if (event.key === "Enter" && event.target === quickSearch) {
        event.preventDefault();
        buttons[0]?.click();
      }
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !event.altKey) {
        event.preventDefault();
        if (quickNav.open) quickNav.close();
        else if (!document.querySelector("dialog[open]")) openQuickNav();
      }
    });
  }

})();

(() => {
  const link = document.getElementById("name-audio");
  if (!link) return;
  const voice = new Audio();
  voice.preload = "none";
  voice.src = link.href;
  voice.onplaying = () => link.classList.add("speaking");
  voice.onpause = () => link.classList.remove("speaking");
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    voice.currentTime = 0;
    voice.play().catch(error => {
      if (error.name !== "AbortError") location.assign(link.href);
    });
  });
})();

// Keep the mailto links as the source of the templates and the no-JS fallback.
(() => {
  const get = id => document.getElementById("draft-" + id);
  const dialog = get("editor");
  if (!dialog?.showModal) return;
  const name = get("name"), subject = get("subject"), body = get("body");
  const status = get("status"), manual = get("manual");
  const drafts = new Map();
  let current;
  const isZh = document.documentElement.lang.toLowerCase().startsWith("zh");
  function field(value) {
    const slots = Array.from(value.matchAll(/\[(?:your full|full|your) name\]|\[(?:你的姓名|姓名)\]/ig),
      m => ({start: m.index, length: m[0].length, placeholder: m[0]}));
    return {value, slots};
  }
  for (const link of document.querySelectorAll(".enquiry-actions a")) {
    const url = new URL(link.href);
    const message = url.searchParams.get("body").replace(/\r\n/g, "\n")
      .replace(/\[(?:This template|此模板)[^\]]+\]\n+/, "");
    const title = link.title.split(/\s*[\(（]/)[0];
    drafts.set(link.href, {
      recipient: url.pathname, title, name: "", student: link.id !== "collaboration-enquiry",
      subject: field(url.searchParams.get("subject")), body: field(message)
    });
    link.title = title + (isZh ? "（预览并编辑草稿）" : " (preview and edit draft)");
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
  }
  function refresh() {
    status.textContent = "";
    manual.hidden = true;
    get("open").href = "mailto:" + current.recipient + "?subject=" +
      encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(body.value.replace(/\n/g, "\r\n"));
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || dialog.contains(link) || !drafts.has(link.href) || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    current = drafts.get(link.href);
    get("title").textContent = current.title;
    get("help").textContent = isZh
      ? "[此模板仅供参考，可按自己的语言自由修改并替换方括号中的内容" + (current.student ? "，请在邮件客户端中附上个人简历。]" : "。]")
      : "[This template is optional. Edit freely and replace any text in brackets" +
        (current.student ? ". Attach your CV in your mail app.]" : ".]");
    name.value = current.name;
    subject.value = current.subject.value;
    body.value = current.body.value;
    refresh();
    dialog.showModal();
    dialog.scrollTop = dialog.querySelector(".draft-fields").scrollTop = body.scrollTop = 0;
  });
  // Track only the original name slots. Directly editing one stops its autofill.
  for (const [key, input] of [["subject", subject], ["body", body]]) {
    input.addEventListener("input", () => {
      const state = current[key], old = state.value, next = input.value;
      let left = 0, right = 0;
      const bound = Math.min(old.length, next.length);
      while (left < bound && old[left] === next[left]) left++;
      while (right < bound - left && old[old.length-1-right] === next[next.length-1-right]) right++;
      state.slots = state.slots.filter(slot => {
        if (slot.start + slot.length <= left) return true;
        if (slot.start < old.length - right) return false;
        slot.start += next.length - old.length;
        return true;
      });
      state.value = next;
      refresh();
    });
    name.addEventListener("input", () => {
      current.name = name.value;
      const state = current[key];
      let shift = 0;
      for (const slot of state.slots) {
        const value = name.value.trim() || slot.placeholder;
        slot.start += shift;
        state.value = state.value.slice(0, slot.start) + value + state.value.slice(slot.start + slot.length);
        shift += value.length - slot.length;
        slot.length = value.length;
      }
      input.value = state.value;
    });
  }
  name.addEventListener("input", refresh);
  get("close").addEventListener("click", () => dialog.close());
  get("copy").addEventListener("click", async () => {
    const text = (isZh ? "主题：" : "Subject: ") + subject.value + "\n\n" + body.value;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = isZh ? "草稿已复制" : "Draft copied";
    } catch {
      manual.hidden = false;
      manual.value = text;
      manual.focus();
      manual.select();
      status.textContent = isZh ? "请复制已选中的文本。" : "Copy the selected text.";
    }
  });
})();

// Keep profile links independent of the institution labels, including on touchscreens.
(() => {
  const isZh = document.documentElement.lang.toLowerCase().startsWith("zh");
  const institutions = isZh ? {
    SCU: "四川大学", AAU: "奥尔堡大学", fzu: "福州大学",
    "hdu-logo": "杭州电子科技大学", "zju-logo": "浙江大学",
    "tjut-logo": "天津理工大学", "dtu-logo": "丹麦科技大学",
    UNSW: "新南威尔士大学"
  } : {
    SCU: "Sichuan University", AAU: "Aalborg University", fzu: "Fuzhou University",
    "hdu-logo": "Hangzhou Dianzi University", "zju-logo": "Zhejiang University",
    "tjut-logo": "Tianjin University of Technology", "dtu-logo": "Technical University of Denmark",
    UNSW: "University of New South Wales"
  };
  const tip = document.createElement("span");
  tip.className = "institution-tip";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);
  let active, pinned, timer;
  function hide() {
    clearTimeout(timer);
    tip.hidden = true;
    active?.setAttribute("aria-expanded", "false");
    active = pinned = null;
  }
  function leave() {
    if (!pinned) timer = setTimeout(hide, 180);
  }
  tip.onpointerenter = () => clearTimeout(timer);
  tip.onpointerleave = leave;
  for (const link of document.querySelectorAll(":is(#about, #organizations) .advisor-with-logo")) {
    const img = link.querySelector("img");
    const label = img && institutions[new URL(img.src).pathname.split("/").pop().split(".")[0]];
    if (!label) continue;
    const pair = document.createElement("span");
    pair.className = "advisor-with-logo";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "institution-button";
    button.setAttribute("aria-label", link.textContent.trim() + ", " + label);
    button.setAttribute("aria-expanded", "false");
    link.before(pair);
    button.append(img);
    pair.append(link, button);
    function show() {
      if (active !== button) hide();
      clearTimeout(timer);
      active = button;
      button.setAttribute("aria-expanded", "true");
      tip.textContent = label;
      tip.hidden = false;
      const rect = button.getBoundingClientRect(), w = tip.offsetWidth;
      tip.style.left = Math.max(8, Math.min(rect.left + (rect.width-w)/2, document.documentElement.clientWidth-w-8)) + "px";
      const above = rect.top - tip.offsetHeight - 4;
      tip.style.top = (above >= 60 ? above : rect.bottom + 4) + "px";
    }
    button.onpointerenter = e => { if (e.pointerType === "mouse") show(); };
    button.onpointerleave = e => { if (e.pointerType === "mouse" && active === button) leave(); };
    button.onfocus = show;
    button.onblur = () => { if (active === button) hide(); };
    button.onclick = () => {
      if (pinned === button) hide();
      else { show(); pinned = button; }
    };
  }
  document.addEventListener("pointerdown", e => {
    if (active && !active.contains(e.target) && e.target !== tip) hide();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, {passive: true});
  window.addEventListener("resize", hide);
})();
