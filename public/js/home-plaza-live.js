/**
 * Home "today's works": the newest public Work Plaza works, from the same
 * public API the plaza page uses (/api/community, credentials omitted).
 * Nothing is fabricated: if the API has no works or cannot be reached, the
 * strip stays hidden and the section keeps its sample capture and link.
 * Titles and channel names are inserted as text only, and thumbnails are
 * accepted only from YouTube's image hosts (the hosts the CSP allows).
 */
(function () {
  "use strict";
  var root = document.querySelector("[data-plaza-live]");
  var list = document.querySelector("[data-plaza-live-list]");
  if (!root || !list || !window.fetch) return;

  function thumbUrl(work) {
    try {
      var url = new URL(work.thumbnailUrl);
      if (
        url.protocol === "https:" &&
        (url.hostname === "i.ytimg.com" || url.hostname === "img.youtube.com")
      ) {
        return url.href;
      }
    } catch (_) {
      // Not a URL: no thumbnail.
    }
    return "";
  }

  function card(work) {
    var li = document.createElement("li");
    li.className = "nr-plaza-live-card";
    var a = document.createElement("a");
    a.href = "/community/";
    var img = document.createElement("img");
    img.src = thumbUrl(work);
    img.alt = "";
    img.width = 480;
    img.height = 270;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener(
      "error",
      function () {
        li.remove();
        if (!list.children.length) root.hidden = true;
      },
      { once: true },
    );
    var title = document.createElement("span");
    title.className = "nr-plaza-live-title";
    title.textContent = work.title;
    var author = document.createElement("span");
    author.className = "nr-plaza-live-author";
    author.textContent = work.channelName || "NIARIM";
    a.append(img, title, author);
    li.append(a);
    return li;
  }

  function load() {
    var sides = ["landscape", "portrait"];
    Promise.all(
      sides.map(function (side) {
        return fetch("/api/community?view=latest&side=" + side, {
          headers: { accept: "application/json" },
          credentials: "omit",
          cache: "no-store",
        })
          .then(function (res) {
            if (!res.ok) {
              if (res.body) res.body.cancel().catch(function () {});
              return [];
            }
            return res.json().then(function (body) {
              return Array.isArray(body.works) ? body.works : [];
            });
          })
          .catch(function () {
            return [];
          });
      }),
    ).then(function (groups) {
      var seen = new Set();
      var works = [];
      groups.flat().forEach(function (work) {
        if (
          !work ||
          work.isUnavailable === true ||
          work.isNiarimPublished === false ||
          typeof work.title !== "string" ||
          !work.title ||
          !thumbUrl(work) ||
          seen.has(work.workId)
        ) {
          return;
        }
        seen.add(work.workId);
        works.push(work);
      });
      works.slice(0, 6).forEach(function (work) {
        list.append(card(work));
      });
      if (list.children.length) root.hidden = false;
    });
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(root.parentElement || root);
  } else {
    load();
  }
})();
