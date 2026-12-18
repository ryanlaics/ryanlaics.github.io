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

  const appearance = document.querySelector('#appearance');
  function themeLabel() {
    const dark = document.documentElement.dataset.theme === 'dark';
    appearance.textContent = dark ? '☀' : '☾';
    appearance.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    appearance.setAttribute('aria-label',appearance.title);
  }
  themeLabel();
  appearance.hidden = false;
  appearance.onclick = () => {
    const dark = document.documentElement.classList.toggle('night');
    const mode = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    try {localStorage.setItem('appearance',mode)} catch {}
    themeLabel();
  };

  const guide=document.querySelector('#guide details');
  document.querySelectorAll('a[href="#guide"]').forEach(a=>a.addEventListener('click',()=>{guide.open=true}));
  function filterPublications(button) {
    const filter = button.dataset.filter;
    for (const card of publicationCards) {
      card.hidden = !matchesPublicationFilter(card, filter);
    }
    for (const choice of filterButtons) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    const count = button.querySelector(".filter-count").textContent;
    publicationCount.textContent = filter === "all" ? count + " records" : count + " of " + publicationCards.length + " records";
    publicationStatus.textContent = publicationCount.textContent + " shown.";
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
    card.querySelector('.summary-toggle[aria-expanded="false"]')?.click();
  }

  // Preserve the reader's filter and place when following a cross-category link.
  function jumpToRecord(target) {
    if (location.hash !== "#" + target.id) {
      const filter = publicationFilters.querySelector('[aria-pressed="true"]').id;
      history.replaceState({...history.state, filter}, "");
      history.pushState(null, "", "#" + target.id);
    }
    if (publicationCards.includes(target)) revealPaper(target);
    if (target.matches('.journey-plot button')) {
      target.click();
      document.getElementById('organizations').scrollIntoView({block:'start', behavior:'instant'});
      target.focus({preventScroll:true});
      return;
    }
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  window.addEventListener("popstate", event => {
    const saved = document.getElementById(event.state?.filter);
    if (filterButtons.includes(saved)) filterPublications(saved);
  });

  document.addEventListener("click", event => {
    const link = event.target.closest('.read-next a, .guide-links a[href^="#paper-"], .guide-links a[href^="#grant-"]');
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
    headerToggleBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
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

  document.querySelectorAll("#navmenu a, #header a[href='#hero']").forEach((link) => {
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
  document.addEventListener("scroll", toggleScrollTop);

  /* ------------------------------------------------------------------ *
   * Scroll reveal (no library: one observer, one class)
   * ------------------------------------------------------------------ */

  const revealElements = [...document.querySelectorAll("[data-aos]")];
  if (revealElements.length) {
    revealElements.forEach((element) => {
      const delay = element.dataset.aosDelay;
      if (delay) element.style.transitionDelay = `${delay}ms`;
      element.removeAttribute("data-aos-delay");
    });
    const revealAll = () => revealElements.forEach((element) => element.classList.add("aos-in"));
    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      revealAll();
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("aos-in");
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px" }
      );
      revealElements.forEach((element) => revealObserver.observe(element));
      reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) revealAll();
      });
    }
  }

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

  const navmenulinks = document.querySelectorAll(".navmenu a");
  function navmenuScrollspy() {
    // The portrait and the guide share the first navigation entry.
    let activeLink = navmenulinks[0];
    const position = window.scrollY + 120;
    navmenulinks.forEach((link) => {
      const section = link.hash && document.getElementById(link.hash.slice(1));
      if (section && section.offsetTop <= position) activeLink = link;
    });
    // A short section near the footer may never reach the top of the viewport.
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      const requestedLink = [...navmenulinks].find((link) => link.hash === location.hash);
      const requestedSection = requestedLink && document.getElementById(requestedLink.hash.slice(1));
      activeLink = navmenulinks[navmenulinks.length - 1];
      if (requestedSection) {
        const top = requestedSection.getBoundingClientRect().top;
        const anchorOffset = parseFloat(getComputedStyle(requestedSection).scrollMarginTop);
        if (top >= anchorOffset - 2 && top < window.innerHeight) activeLink = requestedLink;
      }
    }
    navmenulinks.forEach((link) => {
      const isActive = link === activeLink;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("load", navmenuScrollspy);
  window.addEventListener("hashchange", navmenuScrollspy);
  window.addEventListener("resize", navmenuScrollspy);
  document.addEventListener("scroll", navmenuScrollspy);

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
        if (copyStatus) copyStatus.textContent = "Email address copied.";
      } catch {
        clearTimeout(copyResetTimer);
        if (copyStatus) copyStatus.textContent = "Please copy the address above and replace [at] with @, removing the spaces.";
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
      indexRecord(document.getElementById(link.hash.slice(1)), "Sections",
        link.querySelector(".nav-label").textContent.trim(), link.querySelector(".nav-index").textContent.trim());
    }
    for (const card of publicationCards) {
      const title = card.querySelector(".pub-title a").cloneNode(true);
      title.querySelector(".visually-hidden")?.remove();
      indexRecord(card, "Publications", title.textContent.trim(),
        card.querySelector(".pub-venue").textContent.trim(), card.querySelector(".pub-authors").textContent.trim());
    }
    for (const card of document.querySelectorAll("#projects .pub-card[id]")) {
      indexRecord(card, "Honors & Funding", card.querySelector(".pub-title").textContent.trim(),
        card.querySelector(".pub-year-num").textContent.trim());
    }

    // The journey builds its linked records after the advisor tooltips are ready.
    document.addEventListener("DOMContentLoaded", () => {
      const panels = document.querySelectorAll(".travel-record");
      document.querySelectorAll(".journey-plot button").forEach((stop, i) => {
        const panel = panels[i];
        const school = panel.querySelector(".career-detail > a").textContent;
        const city = panel.querySelector(".travel-place h3").textContent;
        const date = panel.querySelector(".career-period").textContent;
        const people = [...panel.querySelectorAll(".career-detail p a")].map(a => a.textContent).join(", ");
        indexRecord(stop, "Experience", school, city + " · " + date, people);
      });
    });

    function span(className, text) {
      const node = document.createElement("span");
      node.className = className;
      node.textContent = text;
      return node;
    }

    const demos = [...document.querySelectorAll(".lab [data-view]")].map(tab => {
      const target = document.getElementById(tab.dataset.view);
      const title = "> run " + tab.textContent.trim();
      const meta = target.querySelector("h2").textContent;
      return {type: "Research demos", title, meta, target, tab, search: normalize(title + " " + meta)};
    });

    const ask=document.querySelector('#ask-query');
    ask.onclick=()=>{
      const query=quickSearch.value.trim();
      quickNav.close();
      guide.open=true;
      const field=document.querySelector('#guide-input');
      field.value=query;
      if(query) field.form.requestSubmit();
      guide.scrollIntoView({block:'start'});
      field.focus({preventScroll:true});
    };
    function renderResults() {
      const raw = quickSearch.value.trim(), query = normalize(raw);
      const words = query.split(" ");
      const launch = raw.startsWith(">");
      const matches = launch ? demos.filter(r => words.every(word => r.search.includes(word))) :
        records.filter(r => raw ? query && words.every(word => r.search.includes(word)) : r.type === "Sections");
      const score = r => r.name === query || (r.type === "Publications" && r.acronym === query) ? 4 : r.name.startsWith(query) ? 3 :
        r.name.includes(query) ? 2 : normalize(r.meta).includes(query) ? 1 : 0;
      if (raw && !launch) matches.sort((a, b) => score(b) - score(a));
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
          if (type === "Sections") button.append(span("quick-result-index", r.meta));
          else if (r.tab) {
            label.classList.add("run-command");
            label.append(span("quick-result-meta", r.meta));
          } else {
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
            if (r.tab) {
              r.tab.click();
              r.tab.focus({preventScroll: true});
              r.tab.closest(".lab").scrollIntoView({block: "center"});
            } else jumpToRecord(r.target);
          });
        }
      }
      quickResults.scrollTop = 0;
      quickNav.querySelector(".quick-count").textContent = !raw ? "Try SIGMOD, NSFC or > for research demos" :
        matches.length ? matches.length + (matches.length === 1 ? " match" : " matches") : "";
      const empty = quickNav.querySelector(".quick-nav-empty");
      empty.hidden = matches.length > 0;
      empty.textContent = launch ? "No demo found. Type > to list all demos." : "No matches. Try a shorter name, a venue or a year.";
    }

    const opener = document.getElementById("quick-open");
    opener.hidden = false;
    if (/Mac|iPhone|iPad/.test(navigator.platform)) opener.querySelector("span").textContent = "⌘K";
    opener.addEventListener("click", () => openQuickNav());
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
        (buttons[0] || ask).click();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.isComposing || event.defaultPrevented) return;
      if (event.key === "/" && !event.altKey && !event.ctrlKey && !event.metaKey &&
          !document.querySelector("dialog[open]") && !event.target.isContentEditable &&
          !event.target.closest("input, textarea, select, [role=textbox]")) {
        event.preventDefault();
        openQuickNav();
      }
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
  function field(value) {
    const slots = Array.from(value.matchAll(/\[(?:your full|full|your) name\]/ig),
      m => ({start: m.index, length: m[0].length, placeholder: m[0]}));
    return {value, slots};
  }
  for (const link of document.querySelectorAll(".enquiry-actions a")) {
    const url = new URL(link.href);
    const message = url.searchParams.get("body").replace(/\r\n/g, "\n")
      .replace(/\[This template[^\]]+\]\n+/, "");
    const title = link.title.split(" (")[0];
    drafts.set(link.href, {
      recipient: url.pathname, title, name: "", student: link.id !== "collaboration-enquiry",
      subject: field(url.searchParams.get("subject")), body: field(message)
    });
    link.title = title + " (preview and edit draft)";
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
    get("help").textContent = "[This template is optional. Edit freely and replace any text in brackets" +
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
    const text = "Subject: " + subject.value + "\n\n" + body.value;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Draft copied";
    } catch {
      manual.hidden = false;
      manual.value = text;
      manual.focus();
      manual.select();
      status.textContent = "Copy the selected text.";
    }
  });
})();

