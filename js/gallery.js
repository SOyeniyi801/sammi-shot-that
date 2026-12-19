/* ==========================================================
   SAMMI SHOT THAT — Gallery
   Video previews play while on screen; one viewer for
   photos + videos (arrows, keys, swipe).
========================================================== */

(function () {
  const shots = Array.from(document.querySelectorAll(".masonry .shot"));
  const viewer = document.querySelector(".viewer");
  const stage = viewer.querySelector(".viewer-stage");
  const count = viewer.querySelector(".viewer-count");
  let current = 0;
  let lastFocus = null;

  /* ---------- Video previews ----------
     Phones run out of memory fast with a lot of videos on one page,
     and iOS reloads the page when that happens. So:
     - a video only loads when it's on screen
     - when it scrolls away, it's emptied out to free memory
     - at most 2 play at the same time */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const previews = shots
    .filter((s) => s.dataset.type === "video")
    .map((s) => s.querySelector("video"));

  // Park each video's file in data-src so nothing downloads up front
  previews.forEach((v) => {
    const src = v.getAttribute("src");
    if (src) {
      v.dataset.src = src;
      v.removeAttribute("src");
      v.load();
    }
  });

  const MAX_PLAYING = 2;
  const playing = new Set();

  function start(v) {
    if (playing.size >= MAX_PLAYING) return;
    if (!v.getAttribute("src")) v.src = v.dataset.src;
    v.play().then(() => playing.add(v)).catch(() => {});
  }

  function stop(v) {
    v.pause();
    playing.delete(v);
    v.removeAttribute("src"); // frees the memory; the poster shows again
    v.load();
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) start(entry.target);
          else if (entry.target.getAttribute("src")) stop(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    previews.forEach((v) => watcher.observe(v));
  }

  /* ---------- Viewer ---------- */

  function render() {
    const shot = shots[current];
    stage.innerHTML = "";

    if (shot.dataset.type === "video") {
      const video = document.createElement("video");
      video.src = shot.dataset.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("aria-label", shot.querySelector("video").getAttribute("aria-label") || "");
      stage.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = shot.dataset.src;
      img.alt = shot.querySelector("img").alt;
      stage.appendChild(img);
    }

    count.textContent = `${current + 1} / ${shots.length}`;
  }

  function open(index) {
    current = index;
    lastFocus = shots[index];
    viewer.hidden = false;
    document.body.classList.add("viewer-open");
    render();
    viewer.querySelector(".viewer-close").focus();
  }

  function close() {
    viewer.hidden = true;
    stage.innerHTML = "";
    document.body.classList.remove("viewer-open");
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    current = (current + dir + shots.length) % shots.length;
    render();
  }

  shots.forEach((shot, i) => shot.addEventListener("click", () => open(i)));
  viewer.querySelector(".viewer-close").addEventListener("click", close);
  viewer.querySelector(".viewer-prev").addEventListener("click", () => step(-1));
  viewer.querySelector(".viewer-next").addEventListener("click", () => step(1));

  viewer.addEventListener("click", (e) => {
    if (e.target === viewer || e.target === stage) close();
  });

  document.addEventListener("keydown", (e) => {
    if (viewer.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  let startX = null;
  viewer.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  viewer.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    startX = null;
  });
})();