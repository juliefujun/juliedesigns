// One PDF page at a time, with buttons, keyboard navigation, and touch swipes.
(() => {
  document.querySelectorAll("[data-zine-carousel]").forEach((carousel) => {
    const slides = [...carousel.querySelectorAll("[data-zine-slide]")];
    if (!slides.length) return;

    const previous = carousel.querySelector("[data-zine-previous]");
    const next = carousel.querySelector("[data-zine-next]");
    const counter = carousel.querySelector("[data-zine-counter]");
    const frame = carousel.querySelector("[data-zine-frame]");
    let current = 0;
    let gesture = null;

    const showPage = (index) => {
      current = Math.max(0, Math.min(slides.length - 1, index));
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      counter.textContent = `Page ${current + 1} of ${slides.length}`;
      // Start loading the next page before the visitor flips to it.
      slides[current].querySelector("img").loading = "eager";
      if (slides[current + 1]) {
        slides[current + 1].querySelector("img").loading = "eager";
      }
    };

    previous.addEventListener("click", () => showPage(current - 1));
    next.addEventListener("click", () => showPage(current + 1));
    carousel.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const destinations = {
        ArrowLeft: current - 1,
        ArrowRight: current + 1,
        Home: 0,
        End: slides.length - 1,
      };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      showPage(destinations[event.key]);
    });

    frame.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.pointerType === "mouse") return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    frame.addEventListener("pointerup", (event) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        showPage(current + (dx < 0 ? 1 : -1));
      }
    });
    frame.addEventListener("pointercancel", () => { gesture = null; });

    carousel.querySelector("[data-zine-controls]").hidden = false;
    showPage(0);
  });
})();
