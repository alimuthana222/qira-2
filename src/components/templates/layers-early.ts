/**
 * Early, bundle-independent interactivity for «دفتر الحكاية».
 *
 * Same pattern as document-early.ts / chest-early.ts (Ali,
 * 2027-01-01): interaction must work on first open, before the React
 * bundle hydrates, and on client-side navigation. Inlined into the
 * root shell head, watches for .qlay mounting, owns the layer-flip
 * mechanic ported from the approved prototype
 * (~/workspace/qira-template-layers/qira-layers.html): guest drags
 * each cotton layer by hand around the right spine, partial drag
 * springs back, nav buttons as alternative. Guest controls respond
 * immediately; pre-hydration choices are intent on window, synced
 * into React on mount, after which React owns the controls. Sheets
 * stay with this script (React never sets their transform).
 *
 * No-JS: sheets stack with the cover on top; the essential details
 * are also in a <noscript> block in the component.
 */

// Self-contained: no imports, no closure over module scope.
function layersEarly() {
  var w0 = window as any;
  if (w0.__qlayEarlyBooted) return;
  w0.__qlayEarlyBooted = true;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n: number) {
    return String(n).replace(/\d/g, function (d: string) { return AR[Number(d)] as string; });
  }

  function init(root: any) {
    if (!root || root.dataset.qlayInit) return;
    root.dataset.qlayInit = "1";
    var w = window as any;
    var pkg = new URLSearchParams(window.location.search).get("package") === "starter" ? "starter" : "premium";
    var key = window.location.pathname.replace(/\/$/, "") + "?package=" + pkg;
    if (!w.__qlayIntent || w.__qlayIntentKey !== key) {
      w.__qlayIntent = {
        attending: true, companions: 0, typedName: "", sealed: false,
        touched: false, cur: 0,
      };
      w.__qlayIntentKey = key;
    }
    var intent = w.__qlayIntent;
    var sheets = [].slice.call(root.querySelectorAll(".qlay-sheet"));
    var N = sheets.length;
    var cur = Math.min(intent.cur || 0, N - 1);
    var prevBtn = root.querySelector("[data-qlay-nav='-1']");
    var nextBtn = root.querySelector("[data-qlay-nav='1']");

    function setA(s: any, a: number, anim: boolean) {
      s.style.transition = anim && !reduced
        ? "transform 1.15s cubic-bezier(.25,.7,.25,1)" : "none";
      s.style.transform = "rotateY(" + a + "deg)";
      s.dataset.a = String(a);
      var shade = s.querySelector(".qlay-shade");
      if (shade) shade.style.opacity = String(Math.sin(Math.min(Math.abs(a), 180) * Math.PI / 180) * 0.85);
      s.style.zIndex = a > 90 ? String(cur + 1) : String(N - sheets.indexOf(s));
      // A fully flipped sheet sits to the right of the book; hide it
      // once the flip lands so no adjacent-page edge peeks (Ali
      // screenshot). Show again immediately when flipping back.
      if (s.__qlayHideT) { clearTimeout(s.__qlayHideT); s.__qlayHideT = null; }
      if (a >= 180) {
        if (anim && !reduced) {
          s.__qlayHideT = setTimeout(function () { s.style.visibility = "hidden"; }, 1160);
        } else {
          s.style.visibility = "hidden";
        }
      } else {
        s.style.visibility = "visible";
      }
    }
    function syncNav() {
      if (prevBtn) prevBtn.disabled = cur === 0;
      if (nextBtn) nextBtn.disabled = cur === N - 1;
      intent.cur = cur;
    }
    function go(d: number) {
      var t = cur + d;
      if (t < 0 || t >= N) return;
      if (d > 0) { setA(sheets[cur], 180, true); cur = t; }
      else { cur = t; setA(sheets[cur], 0, true); }
      syncNav();
    }
    // Restore position reached before a hydration subtree swap.
    sheets.forEach(function (s: any, i: number) {
      setA(s, i < cur ? 180 : 0, false);
    });
    syncNav();

    root.querySelectorAll("[data-qlay-nav]").forEach(function (b: any) {
      b.addEventListener("click", function () { go(Number(b.dataset.qlayNav)); });
    });

    var drag: any = null;
    sheets.forEach(function (s: any, i: number) {
      s.addEventListener("pointerdown", function (e: any) {
        if (e.target.closest("button,a,input")) return;
        if (i === cur && cur < N - 1) drag = { s: s, i: i, x: e.clientX, a: 0, dir: 1, curA: 0 };
        else if (i === cur - 1) drag = { s: s, i: i, x: e.clientX, a: 180, dir: -1, curA: 180 };
        if (drag) { try { s.setPointerCapture(e.pointerId); } catch (err) { /* noop */ } }
      });
      s.addEventListener("pointermove", function (e: any) {
        if (!drag || drag.s !== s) return;
        var dx = e.clientX - drag.x;
        var width = s.offsetWidth || 1;
        var a = drag.dir > 0
          ? Math.max(0, Math.min(180, (dx / width) * 180))
          : Math.max(0, Math.min(180, 180 + (dx / width) * 180));
        setA(s, a, false);
        drag.curA = a;
      });
      var end = function () {
        if (!drag || drag.s !== s) return;
        var a = drag.curA;
        if (drag.dir > 0) {
          if (a > 55) { setA(s, 180, true); cur++; } else setA(s, 0, true);
        } else {
          if (a < 125) { setA(s, 0, true); cur--; } else setA(s, 180, true);
        }
        syncNav();
        drag = null;
      };
      s.addEventListener("pointerup", end);
      s.addEventListener("pointercancel", end);
    });

    /* Countdown before hydration; React takes over after. */
    var EVENT_AT = new Date("2027-04-18T19:00:00+03:00").getTime();
    function hydrated() { return root.dataset.qlayHydrated === "1"; }
    function tick() {
      if (hydrated()) return;
      var ms = Math.max(0, EVENT_AT - Date.now());
      var d = Math.floor(ms / 864e5);
      var h = Math.floor(ms / 36e5) % 24;
      root.querySelectorAll("[data-qlay-count]").forEach(function (el: any) {
        el.textContent = "يبقى " + arNum(d) + " يومًا و" + arNum(h) + " ساعة";
      });
    }
    tick();
    window.setInterval(tick, 60000);

    /* Guest controls before hydration. */
    function sealMessage() {
      var name = intent.typedName.trim() || "أحمد حسن";
      return intent.attending
        ? "خُتمت الصفحة الأخيرة بحضورك يا " + name +
            (intent.companions ? "، ومعك " + arNum(intent.companions) + " من الأحبة" : "")
        : "وصلنا اعتذارك يا " + name + "، وستبقى صفحتك في الدفتر";
    }
    root.addEventListener("click", function (e: any) {
      if (hydrated()) return;
      var t = e.target;
      var choice = t.closest("[data-qlay-choice]");
      if (choice) {
        intent.touched = true;
        intent.attending = choice.dataset.qlayChoice === "yes";
        root.querySelectorAll("[data-qlay-choice]").forEach(function (c: any) {
          var on = c === choice;
          c.classList.toggle("qlay-on", on);
          c.setAttribute("aria-pressed", String(on));
        });
        var comp = root.querySelector(".qlay-comp");
        if (comp) comp.style.visibility = intent.attending ? "visible" : "hidden";
        var sealBtn = root.querySelector("[data-qlay-seal]");
        if (sealBtn) sealBtn.textContent = intent.attending ? "أختم حضوري" : "أختم اعتذاري";
        return;
      }
      var step = t.closest("[data-qlay-step]");
      if (step && !step.disabled) {
        intent.touched = true;
        intent.companions = Math.max(0, Math.min(9, intent.companions + Number(step.dataset.qlayStep)));
        var n = root.querySelector(".qlay-comp-n");
        if (n) n.textContent = arNum(intent.companions);
        return;
      }
      var seal = t.closest("[data-qlay-seal]");
      if (seal && !seal.disabled) {
        intent.touched = true;
        intent.sealed = true;
        var msg = root.querySelector(".qlay-sealmsg");
        if (msg) { msg.hidden = false; msg.textContent = sealMessage(); }
        if (navigator.vibrate) navigator.vibrate(18);
      }
    });
    root.addEventListener("input", function (e: any) {
      if (hydrated()) return;
      if (e.target.classList && e.target.classList.contains("qlay-name-input")) {
        intent.touched = true;
        intent.typedName = e.target.value;
        var sealBtn = root.querySelector("[data-qlay-seal]");
        if (sealBtn) sealBtn.disabled = !intent.typedName.trim();
        var note = root.querySelector(".qlay-name-note");
        if (note) note.hidden = !!intent.typedName.trim();
      }
    });
  }

  function boot() {
    document.querySelectorAll(".qlay").forEach(init);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("load", boot);
  var docMo = new MutationObserver(function () {
    if (document.querySelector(".qlay:not([data-qlay-init])")) boot();
  });
  docMo.observe(document.documentElement, { childList: true, subtree: true });
  (window as any).__qlayEarlyInit = init;
}

export const LAYERS_EARLY_SCRIPT = `(${layersEarly.toString()})();`;

export type LayersIntent = {
  attending: boolean;
  companions: number;
  typedName: string;
  sealed: boolean;
  touched: boolean;
  cur: number;
};

export function initLayersEarly(root: HTMLElement) {
  const w = window as unknown as { __qlayEarlyInit?: (r: HTMLElement) => void };
  if (!w.__qlayEarlyInit) layersEarly();
  w.__qlayEarlyInit?.(root);
}

export function readLayersIntent(): LayersIntent | null {
  const w = window as unknown as { __qlayIntent?: LayersIntent };
  return w.__qlayIntent ?? null;
}
