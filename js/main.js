/* ==========================================================
   SAMMI SHOT THAT — Site scripts
   1. Testimonial slideshow (homepage)
   2. Mobile menu (every page)
========================================================== */

document.documentElement.classList.add("js");

/* 1. TESTIMONIAL SLIDESHOW ---------------------------------
   One quote at a time, arrows + dots, arrow keys when focused.
   Does nothing on pages without testimonials. */

(function () {
  const section = document.querySelector(".testimonials");
  if (!section) return;

  const slides = Array.from(section.querySelectorAll(".testimonial"));
  const dotsWrap = section.querySelector(".t-dots");
  const prev = section.querySelector(".t-prev");
  const next = section.querySelector(".t-next");
  if (slides.length < 2) {
    section.querySelector(".testimonial-controls")?.remove();
    return;
  }

  let current = 0;

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Testimonial ${i + 1} of ${slides.length}`);
    dot.addEventListener("click", () => show(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dots.forEach((dot, i) => dot.setAttribute("aria-current", i === current ? "true" : "false"));
  }

  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));

  section.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  show(0);
})();

/* 2. MOBILE MENU -------------------------------------------
   On iPad and phones the nav links fold into a "Menu" button
   that opens a full-screen menu, with a Home link + logo.
   Desktop is untouched. It reads the existing .main-nav, so
   the links only ever live in your HTML. */


(function () {
  var nav = document.querySelector(".main-nav");
  if (!nav) return;

  document.documentElement.classList.add("has-mobile-nav");

  // The button that sits where the nav links were
  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "nav-panel");
  toggle.textContent = "Menu";
  nav.parentNode.insertBefore(toggle, nav);

  // The full-screen menu: a copy of the same links
  var panel = document.createElement("div");
  panel.className = "nav-panel";
  panel.id = "nav-panel";
  panel.hidden = true;

  // Home link: reuses the logo's link so the path is right on every page
  // (index.html in the root, ../index.html inside events/)
  var logo = document.querySelector(".site-logo, .masthead");
  var homeHref = logo ? logo.getAttribute("href") : "/";

  var top = document.createElement("div");
  top.className = "nav-panel-top";

  var home = document.createElement("a");
  home.className = "nav-panel-logo";
  home.href = homeHref;
  home.innerHTML = "Sammi Shot <span>That</span>";

  var close = document.createElement("button");
  close.type = "button";
  close.className = "nav-close";
  close.textContent = "Close";

  top.appendChild(home);
  top.appendChild(close);

  var links = nav.cloneNode(true);
  links.className = "nav-panel-links";
  links.removeAttribute("aria-label");
  links.setAttribute("aria-label", "Main navigation");

  // "Home" as the first link in the list too
  var homeLink = document.createElement("a");
  homeLink.href = homeHref;
  homeLink.textContent = "Home";
  if (!document.querySelector(".site-logo")) homeLink.setAttribute("aria-current", "page");
  links.insertBefore(homeLink, links.firstChild);

  panel.appendChild(top);
  panel.appendChild(links);
  document.body.appendChild(panel);

  function open() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("nav-open");
    close.focus();
  }

  function shut() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("nav-open");
    toggle.focus();
  }

  toggle.addEventListener("click", open);
  close.addEventListener("click", shut);
  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) shut();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) shut();
  });

  // If the screen gets wide again (iPad rotated), close the menu
  window.matchMedia("(min-width: 901px)").addEventListener("change", function (mq) {
    if (mq.matches && !panel.hidden) shut();
  });
})();
