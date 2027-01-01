/**
 * Early, bundle-independent interactivity for «الوثيقة».
 *
 * Why this exists (Ali, 2027-01-01, repeated): on first opening the
 * preview, interaction was dead until he tapped the package button.
 * Measured root cause: every control and the ink reveal waited for the
 * full React/TanStack bundle to download and hydrate — 7.75s at
 * 50KB/s throttling (gzip, local Pages simulation), longer on a slow
 * phone network. The package button is a plain anchor, so tapping it
 * navigated, assets came from cache, hydration finished, and only then
 * did anything respond.
 *
 * Fix: this small script is inlined into the preview page head. It
 * runs before the bundle, arms the ink exactly like the approved
 * prototype (~/workspace/qira-template-document/qira-document.html),
 * and makes the guest controls respond immediately. Choices made
 * before hydration are recorded as intent on the root element and
 * synced into React state on mount; after hydration React owns the
 * controls and this script's handlers stand down.
 *
 * Ink/signature/stamp parameters are ported literally from the
 * prototype: transition opacity 1.1s ease, filter 1.4s ease,
 * clip-path 1.9s cubic-bezier(.4,0,.2,1); hidden state opacity 0,
 * blur(5px), clip-path inset(-12% 0 -12% 100%); observer threshold 0,
 * rootMargin '0px 0px 12% 0px'; immediate reveal when top < 92% of
 * viewport height; 1100ms failsafe reveal when top < 125%; signatures
 * container threshold .4, 2.2s ease with i*.7s stagger; stamp zone
 * threshold .55, 450ms delay, press once, re-press on signing.
 *
 * Documented deviations from the prototype:
 * - Arming is scoped to the .qdoc root (data-armed) instead of
 *   html.js, because this is one component inside the site.
 * - Control fields (.qdoc-field) do NOT carry ink. The prototype put
 *   ink on fields; on the site that hid/clipped controls and caused
 *   the dead-companions bug. Writing look is unchanged for text.
 * - A MutationObserver watches for late-mounted ink (React mode
 *   switch / attending toggle); the prototype was static HTML.
 * - Pre-hydration control handling + intent sync (site-only need).
 */

// Self-contained: no imports, no closure over module scope. Its source
// is inlined into the page head, and the same function is called from
// React for client-side navigation.
function documentEarly() {
  var w0 = window as any;
  if (w0.__qdocEarlyBooted) return;
  w0.__qdocEarlyBooted = true;
  // Google Fonts CSS ships media="print" so it cannot block this
  // script or first paint on a slow/blocked fonts host; swap it to
  // screen media the moment it actually arrives.
  document.querySelectorAll('link[rel="stylesheet"][media="print"]').forEach(function (l: any) {
    if (String(l.href).indexOf("fonts.googleapis.com") === -1) return;
    var swap = function () { l.media = "all"; };
    if (l.sheet) swap();
    else l.addEventListener("load", swap);
  });
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hide ink before first paint, like the prototype's html.js class in
  // <head>. Only when this script itself runs, so no-JS stays visible.
  if (!reduced && !document.getElementById("qdoc-early-style")) {
    var style = document.createElement("style");
    style.id = "qdoc-early-style";
    style.textContent =
      ".qdoc-ink{transition:opacity 1.1s ease,filter 1.4s ease,clip-path 1.9s cubic-bezier(.4,0,.2,1)}" +
      "html.qdoc-early .qdoc-ink:not(.qdoc-in){opacity:0;filter:blur(5px);clip-path:inset(-12% 0 -12% 100%)}" +
      "html.qdoc-early .qdoc-sig-path{stroke-dasharray:100;stroke-dashoffset:100}" +
      "html.qdoc-early .qdoc-stamp:not(.qdoc-pressed){transform:translate(-50%,-50%) rotate(-7deg) scale(2.6);opacity:0}";
    document.head.appendChild(style);
    document.documentElement.classList.add("qdoc-early");
  }

  function init(root: any) {
    if (!root || root.dataset.qdocInit) return;
    root.dataset.qdocInit = "1";
    // Intent lives on window, not the root: React hydration may
    // discard and replace the mutated subtree, which would lose a
    // root-bound intent and reset the guest's choices. Keyed by the
    // package search param so switching package starts clean.
    var w = window as any;
    var pkg = new URLSearchParams(window.location.search).get("package") === "starter" ? "starter" : "premium";
    var key = window.location.pathname.replace(/\/$/, "") + "?package=" + pkg;
    if (!w.__qdocIntent || w.__qdocIntentKey !== key) {
      w.__qdocIntent = { attending: true, companions: 0, typedName: "", sealed: false, hasSignature: false, touched: false };
      w.__qdocIntentKey = key;
    }
    var intent = w.__qdocIntent;
    (root as any).__qdocIntent = intent;

    var stamp = root.querySelector(".qdoc-stamp");
    var stamped = false;
    function pressStamp() {
      if (stamped || !stamp) return;
      stamped = true;
      stamp.classList.add("qdoc-pressed");
      if (navigator.vibrate) navigator.vibrate(18);
    }
    (root as any).__qdocPressStamp = function () { stamped = false; pressStamp(); };

    function revealInk(el: any) { el.classList.add("qdoc-in"); }
    function drawSigs(container: any) {
      if (container.dataset.qdocDrawn) return;
      container.dataset.qdocDrawn = "1";
      container.querySelectorAll(".qdoc-sig-path").forEach(function (p: any, i: number) {
        p.style.transition = "stroke-dashoffset " + (reduced ? 0 : 2.2) + "s ease " + i * 0.7 + "s";
        p.style.strokeDashoffset = "0";
      });
    }

    if (reduced || !("IntersectionObserver" in window)) {
      root.querySelectorAll(".qdoc-ink").forEach(revealInk);
      root.querySelectorAll(".qdoc-signatures").forEach(drawSigs);
      pressStamp();
    } else {
      root.dataset.armed = "true";
      // Prototype ink observer, literally.
      var io = new IntersectionObserver(function (es: any) {
        es.forEach(function (e: any) {
          if (e.isIntersecting) { revealInk(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0, rootMargin: "0px 0px 12% 0px" });
      var observeInk = function () {
        root.querySelectorAll(".qdoc-ink:not(.qdoc-in)").forEach(function (el: any) {
          if (el.dataset.qdocObs) return;
          el.dataset.qdocObs = "1";
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.92) revealInk(el);
          else io.observe(el);
        });
      };
      observeInk();
      window.setTimeout(function () {
        root.querySelectorAll(".qdoc-ink:not(.qdoc-in)").forEach(function (el: any) {
          if (el.getBoundingClientRect().top < window.innerHeight * 1.25) revealInk(el);
        });
      }, 1100);
      // Structural failsafes (Ali, other browser, 2027-01-01): ink must
      // never stay hidden because an observer missed. Scroll/resize
      // re-checks anything near the viewport, and a late timeout
      // reveals whatever is on screen regardless of observer state.
      var scrollCheck = function () {
        root.querySelectorAll(".qdoc-ink:not(.qdoc-in)").forEach(function (el: any) {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.92) revealInk(el);
        });
        var sb = root.querySelector(".qdoc-signatures");
        if (sb && sb.getBoundingClientRect().top < window.innerHeight * 0.85) drawSigs(sb);
        var sz = root.querySelector(".qdoc-stamp-zone");
        if (sz && sz.getBoundingClientRect().top < window.innerHeight * 0.85) pressStamp();
      };
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () { ticking = false; scrollCheck(); });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      window.setTimeout(scrollCheck, 4000);

      // Prototype signatures, literally.
      root.querySelectorAll(".qdoc-sig-path").forEach(function (p: any) {
        var L = p.getTotalLength();
        p.style.strokeDasharray = String(L);
        p.style.strokeDashoffset = String(L);
      });
      var sigIO = new IntersectionObserver(function (es: any) {
        es.forEach(function (e: any) {
          if (e.isIntersecting) { drawSigs(e.target); sigIO.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      var sigBox = root.querySelector(".qdoc-signatures");
      if (sigBox) sigIO.observe(sigBox);

      // Prototype stamp, literally.
      var stampIO = new IntersectionObserver(function (es: any) {
        es.forEach(function (e: any) {
          if (e.isIntersecting) {
            window.setTimeout(pressStamp, 450);
            stampIO.unobserve(e.target);
          }
        });
      }, { threshold: 0.55 });
      var stampZone = root.querySelector(".qdoc-stamp-zone");
      if (stampZone) stampIO.observe(stampZone);

      // React late-mounts ink (mode/attending); prototype was static.
      var mo = new MutationObserver(observeInk);
      mo.observe(root, { childList: true, subtree: true });
    }

    /* Guest controls before hydration. After React mounts it sets
       data-qdoc-hydrated and these handlers stand down. */
    var AR = "٠١٢٣٤٥٦٧٨٩";
    function arNum(n: number) { return String(n).replace(/\d/g, function (d: string) { return AR[Number(d)] as string; }); }
    function hydrated() { return root.dataset.qdocHydrated === "1"; }

    root.addEventListener("click", function (e: any) {
      if (hydrated()) return;
      var t = e.target;
      var choice = t.closest("[data-qdoc-choice]");
      if (choice) {
        intent.touched = true;
        intent.attending = choice.dataset.qdocChoice === "yes";
        root.querySelectorAll("[data-qdoc-choice]").forEach(function (c: any) {
          var on = c === choice;
          c.classList.toggle("qdoc-on", on);
          c.setAttribute("aria-pressed", String(on));
        });
        var comp = root.querySelector(".qdoc-companions");
        if (comp) {
          comp.hidden = !intent.attending;
          comp.setAttribute("aria-hidden", String(!intent.attending));
          comp.querySelectorAll("button").forEach(function (b: any) { b.disabled = !intent.attending; });
        }
        return;
      }
      var step = t.closest("[data-qdoc-step]");
      if (step && !step.disabled) {
        intent.touched = true;
        intent.companions = Math.max(0, Math.min(10, intent.companions + Number(step.dataset.qdocStep)));
        var n = root.querySelector(".qdoc-comp-n");
        if (n) n.textContent = arNum(intent.companions);
        return;
      }
      if (t.closest("[data-qdoc-clear]")) {
        intent.touched = true;
        intent.hasSignature = false;
        intent.sealed = false;
        var canvas = root.querySelector(".qdoc-sigpad");
        if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (t.closest("[data-qdoc-seal]")) {
        intent.touched = true;
        intent.sealed = true;
        stamped = false;
        pressStamp();
      }
    });

    root.addEventListener("input", function (e: any) {
      if (hydrated()) return;
      if (e.target.classList && e.target.classList.contains("qdoc-guest-name-input")) {
        intent.touched = true;
        intent.typedName = e.target.value;
        var sealBtn = root.querySelector("[data-qdoc-seal]");
        if (sealBtn) sealBtn.disabled = !intent.typedName.trim();
      }
    });

    var drawing = false;
    function canvasPoint(canvas: any, e: any) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    }
    root.addEventListener("pointerdown", function (e: any) {
      if (hydrated() || !e.target.classList || !e.target.classList.contains("qdoc-sigpad")) return;
      var canvas = e.target;
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      var ctx = canvas.getContext("2d");
      var p = canvasPoint(canvas, e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
    root.addEventListener("pointermove", function (e: any) {
      if (hydrated() || !drawing || !e.target.classList || !e.target.classList.contains("qdoc-sigpad")) return;
      var canvas = e.target;
      var ctx = canvas.getContext("2d");
      var p = canvasPoint(canvas, e);
      ctx.strokeStyle = "#33202b";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      intent.touched = true;
      intent.hasSignature = true;
      var hint = root.querySelector(".qdoc-sigpad-hint");
      if (hint) hint.style.display = "none";
    });
    ["pointerup", "pointercancel"].forEach(function (type: string) {
      root.addEventListener(type, function () { drawing = false; });
    });
  }

  function boot() {
    document.querySelectorAll(".qdoc").forEach(init);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", boot);
  // The script now ships in the root shell head (before stylesheets, so
  // a slow font CSS can never block it) on every page. Watch for the
  // template mounting later — client-side navigation from the homepage
  // never executes a preview-page head script, which is exactly how
  // Ali reached a dead preview from another browser.
  var docMo = new MutationObserver(function () {
    if (document.querySelector(".qdoc:not([data-qdoc-init])")) boot();
  });
  docMo.observe(document.documentElement, { childList: true, subtree: true });
  // Exposed for React client-side navigation mounts.
  (window as any).__qdocEarlyInit = init;
}

export const DOCUMENT_EARLY_SCRIPT = `(${documentEarly.toString()})();`;

export type DocumentIntent = {
  attending: boolean;
  companions: number;
  typedName: string;
  sealed: boolean;
  hasSignature: boolean;
  touched: boolean;
};

export function initDocumentEarly(root: HTMLElement) {
  const w = window as unknown as { __qdocEarlyInit?: (r: HTMLElement) => void };
  if (!w.__qdocEarlyInit) documentEarly(); // client-side navigation
  w.__qdocEarlyInit?.(root);
}

export function readDocumentIntent(root: HTMLElement): DocumentIntent | null {
  const w = window as unknown as { __qdocIntent?: DocumentIntent };
  return w.__qdocIntent ?? (root as unknown as { __qdocIntent?: DocumentIntent }).__qdocIntent ?? null;
}
