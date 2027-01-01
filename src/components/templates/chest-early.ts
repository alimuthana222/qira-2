/**
 * Early, bundle-independent interactivity for «صندوق الجهاز».
 *
 * Same pattern as document-early.ts (Ali, 2027-01-01): interaction
 * must work on first open, before the React bundle hydrates, and on
 * client-side navigation. This script is inlined into the root shell
 * head, watches for .qchest mounting, and owns the drawer mechanic
 * (drag/tap, spring, ordered unlocking) ported from the approved
 * prototype (~/workspace/qira-template-chest/qira-chest.html).
 * Guest controls respond immediately; choices made before hydration
 * are recorded as intent on window and synced into React state on
 * mount, after which React owns the controls. The drawers stay with
 * this script (React never re-renders their fronts/trays).
 *
 * No-JS: trays render open with all content visible; closing them
 * starts only when this script runs (html.qchest-early).
 */

// Self-contained: no imports, no closure over module scope. Its source
// is inlined into the page head, and the same function is called from
// React for client-side navigation.
function chestEarly() {
  var w0 = window as any;
  if (w0.__qchestEarlyBooted) return;
  w0.__qchestEarlyBooted = true;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("qchest-early-style")) {
    var style = document.createElement("style");
    style.id = "qchest-early-style";
    style.textContent =
      "html.qchest-early .qchest-tray{height:0}" +
      "html.qchest-early .qchest-tray-in{opacity:0;transform:translateY(-14px)}";
    document.head.appendChild(style);
    document.documentElement.classList.add("qchest-early");
  }

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n: number) {
    return String(n).replace(/\d/g, function (d: string) { return AR[Number(d)] as string; });
  }
  var HINTS = [
    "اسحب الدرج الأول بإصبعك ↓",
    "والآن درج الموعد ↓",
    "بقي درج المكان ↓",
    "والدرج الأخير… مفتاحك ↓",
    "اكتمل الصندوق بحضورك",
  ];

  function init(root: any) {
    if (!root || root.dataset.qchestInit) return;
    root.dataset.qchestInit = "1";
    var w = window as any;
    var pkg = new URLSearchParams(window.location.search).get("package") === "starter" ? "starter" : "premium";
    var key = window.location.pathname.replace(/\/$/, "") + "?package=" + pkg;
    if (!w.__qchestIntent || w.__qchestIntentKey !== key) {
      w.__qchestIntent = {
        attending: true, companions: 0, typedName: "", sealed: false,
        touched: false, opened: 0,
      };
      w.__qchestIntentKey = key;
    }
    var intent = w.__qchestIntent;
    var hint = root.querySelector(".qchest-hint");
    var drawers = [].slice.call(root.querySelectorAll(".qchest-drawer"));

    drawers.forEach(function (d: any, i: number) {
      var tray = d.querySelector(".qchest-tray");
      var inner = d.querySelector(".qchest-tray-in");
      var front = d.querySelector(".qchest-front");
      var ring = d.querySelector(".qchest-ring");
      var full = 0, p = 0, target = 0, open = false, raf: any = null;
      function measure() {
        tray.style.height = "auto";
        full = tray.scrollHeight;
        tray.style.height = p >= 1 ? "auto" : p * full + "px";
      }
      function render() {
        tray.style.height = p >= 1 ? "auto" : p * full + "px";
        inner.style.opacity = String(Math.min(1, p * 1.6));
        inner.style.transform = "translateY(" + -14 * (1 - p) + "px)";
        front.style.transform = "scale(" + (1 + p * 0.015) + ")";
        if (ring) ring.style.transform = "rotateX(" + p * 38 + "deg)";
      }
      function spring() {
        cancelAnimationFrame(raf);
        if (reduced) { p = target; render(); return; }
        var step = function () {
          p += (target - p) * 0.14;
          if (Math.abs(target - p) < 0.002) { p = target; render(); return; }
          render();
          raf = requestAnimationFrame(step);
        };
        step();
      }
      function setOpen(v: boolean, instant?: boolean) {
        open = v;
        target = v ? 1 : 0;
        d.classList.toggle("qchest-open", v);
        front.setAttribute("aria-expanded", String(v));
        if (v) {
          measure();
          intent.opened = Math.max(intent.opened, i + 1);
          var next = drawers[i + 1];
          if (next) next.classList.remove("qchest-locked");
          if (hint) {
            hint.textContent = HINTS[Math.min(i + 1, 4)];
            hint.style.opacity = i === 3 ? "0" : "1";
          }
          if (!instant) {
            window.setTimeout(function () {
              front.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
            }, 350);
          }
        }
        if (instant) { p = target; render(); return; }
        spring();
      }
      d.__qchestSetOpen = setOpen;
      d.__qchestIsOpen = function () { return open; };
      if (i > 0) d.classList.add("qchest-locked");
      measure();
      render();
      // Restore drawers opened before a hydration subtree swap.
      if (i < intent.opened) setOpen(true, true);

      var startY = 0, startP = 0, dragging = false, moved = 0;
      front.addEventListener("pointerdown", function (e: any) {
        if (d.classList.contains("qchest-locked")) {
          front.classList.remove("qchest-shake");
          void front.offsetWidth;
          front.classList.add("qchest-shake");
          if (hint) { hint.textContent = "افتح الدرج الذي قبله أولًا"; hint.style.opacity = "1"; }
          return;
        }
        dragging = true; moved = 0; startY = e.clientY; startP = p;
        measure();
        try { front.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
        cancelAnimationFrame(raf);
      });
      front.addEventListener("pointermove", function (e: any) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        moved = Math.max(moved, Math.abs(dy));
        var range = Math.max(120, full * 0.75);
        p = Math.max(0, Math.min(1, startP + dy / range));
        render();
      });
      var endDrag = function () {
        if (!dragging) return;
        dragging = false;
        if (moved < 8) { setOpen(!open); return; }
        setOpen(p > 0.38);
      };
      front.addEventListener("pointerup", endDrag);
      front.addEventListener("pointercancel", endDrag);
      front.addEventListener("keydown", function (e: any) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (d.classList.contains("qchest-locked")) {
          front.classList.remove("qchest-shake");
          void front.offsetWidth;
          front.classList.add("qchest-shake");
          if (hint) { hint.textContent = "افتح الدرج الذي قبله أولًا"; hint.style.opacity = "1"; }
          return;
        }
        setOpen(!open);
      });
    });

    window.addEventListener("resize", function () {
      drawers.forEach(function (d: any) {
        if (d.__qchestIsOpen && d.__qchestIsOpen()) d.__qchestSetOpen(true, true);
      });
    });

    /* Countdown before hydration; React takes over after. */
    var EVENT_AT = new Date("2027-04-18T19:00:00+03:00").getTime();
    function hydrated() { return root.dataset.qchestHydrated === "1"; }
    function tick() {
      if (hydrated()) return;
      var s = Math.max(0, Math.floor((EVENT_AT - Date.now()) / 1000));
      var vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      root.querySelectorAll("[data-qchest-count]").forEach(function (el: any, i: number) {
        el.textContent = arNum(vals[i] as number);
      });
    }
    tick();
    window.setInterval(tick, 1000);

    /* Guest controls before hydration. */
    function sealMessage() {
      var name = intent.typedName.trim() || "أحمد حسن";
      return intent.attending
        ? "أُقفل الصندوق على فرحةٍ تحضرها يا " + name +
            (intent.companions ? "، ومعك " + arNum(intent.companions) + " من الأحبة" : "") + ". ننتظرك."
        : "وصل اعتذارك يا " + name + "، وسيبقى مكانك محفوظًا في الصندوق.";
    }
    root.addEventListener("click", function (e: any) {
      if (hydrated()) return;
      var t = e.target;
      var choice = t.closest("[data-qchest-choice]");
      if (choice) {
        intent.touched = true;
        intent.attending = choice.dataset.qchestChoice === "yes";
        root.querySelectorAll("[data-qchest-choice]").forEach(function (c: any) {
          var on = c === choice;
          c.classList.toggle("qchest-on", on);
          c.setAttribute("aria-pressed", String(on));
        });
        var comp = root.querySelector(".qchest-comp");
        if (comp) comp.hidden = !intent.attending;
        var sealBtn = root.querySelector("[data-qchest-seal]");
        if (sealBtn) sealBtn.textContent = intent.attending ? "أُقفل الصندوق على حضوري" : "أُقفل الصندوق على اعتذاري";
        return;
      }
      var step = t.closest("[data-qchest-step]");
      if (step && !step.disabled) {
        intent.touched = true;
        intent.companions = Math.max(0, Math.min(10, intent.companions + Number(step.dataset.qchestStep)));
        var n = root.querySelector(".qchest-comp-n");
        if (n) n.textContent = arNum(intent.companions);
        return;
      }
      if (t.closest("[data-qchest-seal]")) {
        intent.touched = true;
        intent.sealed = true;
        var trayIn = root.querySelector(".qchest-rsvp-tray");
        if (trayIn) trayIn.classList.add("qchest-sealed");
        var msg = root.querySelector(".qchest-sealmsg");
        if (msg) { msg.hidden = false; msg.textContent = sealMessage(); }
        if (navigator.vibrate) navigator.vibrate(18);
      }
    });
    root.addEventListener("input", function (e: any) {
      if (hydrated()) return;
      if (e.target.classList && e.target.classList.contains("qchest-name-input")) {
        intent.touched = true;
        intent.typedName = e.target.value;
        var sealBtn = root.querySelector("[data-qchest-seal]");
        if (sealBtn) sealBtn.disabled = !intent.typedName.trim();
      }
    });
  }

  function boot() {
    document.querySelectorAll(".qchest").forEach(init);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", boot);
  var docMo = new MutationObserver(function () {
    if (document.querySelector(".qchest:not([data-qchest-init])")) boot();
  });
  docMo.observe(document.documentElement, { childList: true, subtree: true });
  (window as any).__qchestEarlyInit = init;
}

export const CHEST_EARLY_SCRIPT = `(${chestEarly.toString()})();`;

export type ChestIntent = {
  attending: boolean;
  companions: number;
  typedName: string;
  sealed: boolean;
  touched: boolean;
  opened: number;
};

export function initChestEarly(root: HTMLElement) {
  const w = window as unknown as { __qchestEarlyInit?: (r: HTMLElement) => void };
  if (!w.__qchestEarlyInit) chestEarly();
  w.__qchestEarlyInit?.(root);
}

export function readChestIntent(): ChestIntent | null {
  const w = window as unknown as { __qchestIntent?: ChestIntent };
  return w.__qchestIntent ?? null;
}
