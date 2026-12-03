(() => {
  "use strict";

  function init() {
    const videos = Array.from(
      document.querySelectorAll("#tool-effect-filters .tp-effect-video"),
    );

    // Do not start media automatically. Native video controls are the only
    // playback entry point; pause the other samples when one is started.
    videos.forEach((video) => {
      video.addEventListener("play", () => {
        videos.forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
      });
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
