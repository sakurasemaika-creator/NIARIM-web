(() => {
  "use strict";
  const palette = [
    [35, 41, 67],
    [85, 80, 108],
    [154, 100, 129],
    [212, 139, 143],
    [242, 191, 157],
    [250, 227, 176],
  ];
  function renderPalettePreview() {
    const canvas = document.querySelector("[data-pixel-palette-preview]");
    const fallback = document.querySelector("[data-pixel-palette-fallback]");
    if (!canvas || !fallback || !fallback.complete || !fallback.naturalWidth)
      return;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.imageSmoothingEnabled = true;
    context.drawImage(fallback, 0, 0, canvas.width, canvas.height);
    const frame = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = frame.data;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue;
      let closest = palette[0],
        distance = Infinity;
      for (const color of palette) {
        const dr = pixels[i] - color[0],
          dg = pixels[i + 1] - color[1],
          db = pixels[i + 2] - color[2];
        const score = dr * dr + dg * dg + db * db;
        if (score < distance) {
          distance = score;
          closest = color;
        }
      }
      pixels[i] = closest[0];
      pixels[i + 1] = closest[1];
      pixels[i + 2] = closest[2];
    }
    context.putImageData(frame, 0, 0);
    canvas.hidden = false;
    fallback.hidden = true;
  }
  function init() {
    const fallback = document.querySelector("[data-pixel-palette-fallback]");
    if (fallback) {
      if (fallback.complete) renderPalettePreview();
      else
        fallback.addEventListener("load", renderPalettePreview, { once: true });
    }
    document.querySelectorAll("[data-effect-demo]").forEach((demo) => {
      const button = demo.parentElement?.parentElement?.querySelector(
        "[data-effect-toggle]",
      );
      if (!button) return;
      const play = button.querySelector("[data-effect-play-label]");
      const stop = button.querySelector("[data-effect-stop-label]");
      button.addEventListener("click", () => {
        const playing = !demo.classList.contains("is-playing");
        demo.classList.toggle("is-playing", playing);
        button.setAttribute("aria-pressed", String(playing));
        if (play) play.hidden = playing;
        if (stop) stop.hidden = !playing;
        button.setAttribute(
          "aria-label",
          playing ? stop?.textContent || "Stop" : play?.textContent || "Play",
        );
      });
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return;
      document
        .querySelectorAll("[data-effect-demo].is-playing")
        .forEach((demo) => {
          demo.classList.remove("is-playing");
          const button = demo.parentElement?.parentElement?.querySelector(
            "[data-effect-toggle]",
          );
          if (!button) return;
          button.setAttribute("aria-pressed", "false");
          button.removeAttribute("aria-label");
          const play = button.querySelector("[data-effect-play-label]");
          const stop = button.querySelector("[data-effect-stop-label]");
          if (play) play.hidden = false;
          if (stop) stop.hidden = true;
        });
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
