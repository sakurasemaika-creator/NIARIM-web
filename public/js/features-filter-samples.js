(() => {
  "use strict";

  function init() {
    const videos = Array.from(
      document.querySelectorAll("#tool-effect-filters .tp-effect-video"),
    );

    // The 11 posters (~660KB before re-encoding, ~120KB after) sit far below
    // the fold, but the browser fetches a <video poster> eagerly at parse
    // time. Hold the URL in data-poster and set it only when the sample
    // nears the viewport, so the first paint does not pay for them. The
    // video keeps its dark background, duration badge and caption until
    // then, and stays playable on tap. Without IntersectionObserver the
    // posters are set at once.
    if ("IntersectionObserver" in window) {
      const posterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const video = entry.target;
            posterObserver.unobserve(video);
            if (video.dataset.poster) video.poster = video.dataset.poster;
          });
        },
        { rootMargin: "600px 0px" },
      );
      videos.forEach((video) => {
        if (video.dataset.poster) posterObserver.observe(video);
      });
    } else {
      videos.forEach((video) => {
        if (video.dataset.poster) video.poster = video.dataset.poster;
      });
    }

    // Do not start media automatically. Native video controls are the only
    // playback entry point; pause the other samples when one is started.
    videos.forEach((video) => {
      // The centre PLAY overlay (home.css, phones) hides while playing.
      const figure = video.closest("figure");
      video.addEventListener("play", () => {
        if (figure) figure.classList.add("is-playing");
        videos.forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
      });
      ["pause", "ended"].forEach((name) =>
        video.addEventListener(name, () => {
          if (figure) figure.classList.remove("is-playing");
        }),
      );
    });

    // Stop playback when the visitor changes tab or leaves the page.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return;
      videos.forEach((video) => video.pause());
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
