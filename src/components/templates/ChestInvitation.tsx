import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";
import { CHEST_KEY, CHEST_LETTERS, CHEST_SILK, CHEST_WOOD } from "./chest-images";
import { initChestEarly, readChestIntent } from "./chest-early";

/**
 * «صندوق الجهاز» — QIRA's second signature template (approved by Ali
 * 2027-01-01, after rejecting «العطر» as text+images with no idea).
 * The mechanic is the idea: the invitation is a bridal trousseau chest
 * the guest opens drawer by drawer with their own hand — letters
 * (story), date, place, and finally the guest's own key drawer with
 * RSVP + companions. Drawers unlock in order; partial drag springs
 * back; a locked drawer shakes with a gentle hint.
 *
 * Available with every package, two modes like «الوثيقة»:
 * - "private" (Premium/Royal): guest name pre-written, never typed.
 * - "shared" (Starter): guest writes their name in the key drawer.
 *
 * Wording ships pre-written by QIRA (DEFAULT_WORDING below, sample
 * data now); the customer dashboard will let the customer optionally
 * edit it per template — e.g. venue is a house or a hall (Ali,
 * 2027-01-01). RSVP is not saved until the backend exists.
 * Imagery: Pexels License, see chest-images.ts.
 */

const GUEST_NAME = "أحمد حسن";
const EVENT_AT = new Date("2027-04-18T19:00:00+03:00").getTime();
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arNum = (n: number) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

/** Pre-written default wording; customer-editable later via dashboard. */
const DEFAULT_WORDING = {
  couple: ["ليان", "عمر"] as const,
  intro: "جهّزت ليان صندوق جهازها، وخبّأت فيه حكايتهما… ولك فيه درجٌ أخير.",
  storyTitle: "رسائل لم تُرسل",
  story:
    "في هذا الدرج رسائل كتبها عمر ولم يرسلها، وقرأتها ليان كلها يوم قالت: نعم. منذ ذلك اليوم، صارت الرسائل حكايةً تُروى ولا تُطوى.",
  dateTitle: "يومٌ خُبّئ في الدرج",
  dateText: "الأحد ١٨ نيسان ٢٠٢٧ — السابعة مساءً",
  placeTitle: "عنوان البيت الجديد",
  venueName: "قصر الأصالة",
  venueKind: "قاعة",
  venueCity: "بغداد",
  placeText: "حيث تُفتح الأبواب على مصراعيها، ويُستقبل الأحبة كما يُستقبل أهل الدار.",
  mapUrl: "https://maps.google.com/?q=Baghdad",
  keyTitle: "ومفتاح الدرج الأخير لك",
};

function useCountdown() {
  const [vals, setVals] = useState([0, 0, 0, 0]);
  useEffect(() => {
    const tick = () => {
      const s = Math.max(0, Math.floor((EVENT_AT - Date.now()) / 1000));
      setVals([
        Math.floor(s / 86400),
        Math.floor((s % 86400) / 3600),
        Math.floor((s % 3600) / 60),
        s % 60,
      ]);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return vals;
}

const DRAWERS = [
  { plate: "درج الرسائل", sub: "الحكاية", label: "افتح درج الرسائل" },
  { plate: "درج الموعد", sub: "الزمان", label: "افتح درج الموعد" },
  { plate: "درج المكان", sub: "العنوان", label: "افتح درج المكان" },
  { plate: "درج مفتاحك", sub: "حضورك", label: "افتح درج مفتاحك" },
] as const;

export function ChestInvitation({
  className,
  mode = "private",
}: {
  className?: string;
  mode?: "private" | "shared";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const countdown = useCountdown();
  const [attending, setAttending] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [sealed, setSealed] = useState(false);
  const [typedName, setTypedName] = useState("");
  const guestName = mode === "private" ? GUEST_NAME : typedName.trim();
  const displayName = guestName || "ضيفنا الكريم";
  const w = DEFAULT_WORDING;

  // Drawer mechanic + pre-hydration controls live in chest-early.ts,
  // inlined into the root shell head so interaction works on first
  // open. Here we ensure it ran and sync pre-hydration choices.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    initChestEarly(root);
    const intent = readChestIntent();
    if (intent?.touched) {
      setAttending(intent.attending);
      setCompanions(intent.companions);
      setTypedName(intent.typedName);
      setSealed(intent.sealed);
    }
    root.dataset["qchestHydrated"] = "1";
  }, []);

  const sealMessage = attending
    ? `أُقفل الصندوق على فرحةٍ تحضرها يا ${displayName}${companions > 0 ? `، ومعك ${arNum(companions)} من الأحبة` : ""}. ننتظرك.`
    : `وصل اعتذارك يا ${displayName}، وسيبقى مكانك محفوظًا في الصندوق.`;

  const trayStyle = {
    backgroundImage: `linear-gradient(180deg, rgba(42,27,34,.88), rgba(42,27,34,.78)), url(${CHEST_SILK})`,
  };
  const frontStyle = (pos: string) => ({
    backgroundImage: `linear-gradient(180deg, rgba(243,234,230,.10), rgba(0,0,0,.08) 30%, rgba(0,0,0,.42)), url(${CHEST_WOOD})`,
    backgroundPosition: pos,
  });
  const frontPositions = ["center", "20% 30%", "80% 65%", "45% 90%"];

  const drawerShell = (i: number, children: React.ReactNode) => (
    <section key={i} className="qchest-drawer" data-i={i}>
      <div className="qchest-tray" style={trayStyle}>
        <div className={cn("qchest-tray-in", i === 3 && "qchest-rsvp-tray", i === 3 && sealed && "qchest-sealed")}>
          {children}
        </div>
      </div>
      <div
        className="qchest-front"
        role="button"
        tabIndex={0}
        aria-expanded={false}
        aria-label={DRAWERS[i]!.label}
        style={frontStyle(frontPositions[i]!)}
      >
        <span className="qchest-plate">
          {DRAWERS[i]!.plate}
          <small>{DRAWERS[i]!.sub}</small>
        </span>
        <div className="qchest-pull" aria-hidden="true">
          <div className="qchest-ring" />
        </div>
      </div>
    </section>
  );

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
      }}
      className={cn("qchest", className)}
    >
      <div className="qchest-wrap">
        <header className="qchest-head">
          <div className="qchest-logo">
            <BrandMark inverse linked={false} className="h-16" />
          </div>
          {mode === "private" ? (
            <p className="qchest-to">
              إلى ضيفنا الكريم
              <br />
              <b>السيد {GUEST_NAME} المحترم</b>
            </p>
          ) : (
            <p className="qchest-to">
              إلى ضيوفنا الكرام
              <br />
              <b>أهلًا بكم في صندوقنا</b>
            </p>
          )}
          <h3 className="qchest-names">
            {w.couple[0]} و{w.couple[1]}
          </h3>
          <p className="qchest-sub">{w.intro}</p>
          <p className="qchest-hint">
            اسحب الدرج الأول بإصبعك <span className="qchest-arr" aria-hidden="true">↓</span>
          </p>
        </header>

        <div
          className="qchest-box"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,.25)), url(${CHEST_WOOD})`,
          }}
        >
          <div className="qchest-lid" aria-hidden="true">
            <div className="qchest-rule" />
            <span>صندوق الجهاز</span>
            <div className="qchest-rule" />
          </div>

          {drawerShell(
            0,
            <>
              <img className="qchest-photo" src={CHEST_LETTERS} alt="رسائل قديمة محفوظة" />
              <h4>{w.storyTitle}</h4>
              <p>{w.story}</p>
            </>,
          )}

          {drawerShell(
            1,
            <>
              <h4>{w.dateTitle}</h4>
              <p className="qchest-date-big">{w.dateText}</p>
              <div className="qchest-count" aria-label="العد التنازلي للموعد">
                {countdown.map((v, i) => (
                  <div key={i}>
                    <b data-qchest-count="">{arNum(v)}</b>
                    <span>{["يوم", "ساعة", "دقيقة", "ثانية"][i]}</span>
                  </div>
                ))}
              </div>
            </>,
          )}

          {drawerShell(
            2,
            <>
              <h4>{w.placeTitle}</h4>
              <p>
                {w.venueName} — {w.venueCity}
                <br />
                {w.placeText}
              </p>
              <a className="qchest-maplink" href={w.mapUrl} target="_blank" rel="noopener noreferrer">
                هذا طريق المكان على الخريطة
              </a>
            </>,
          )}

          {drawerShell(
            3,
            <>
              <img className="qchest-keyphoto" src={CHEST_KEY} alt="مفتاح الصندوق" />
              <h4>{w.keyTitle}</h4>
              <p>
                {mode === "private"
                  ? `يا ${GUEST_NAME}، لا يُقفل الصندوق إلا على فرحةٍ حضرتَها بنفسك.`
                  : "لا يُقفل الصندوق إلا على فرحةٍ حضرتَها بنفسك. اكتب اسمك وعدد مرافقيك، ثم أقفله على حضورك."}
              </p>
              {mode === "shared" && (
                <div className="qchest-name-field">
                  <label htmlFor="qchest-guest-name">اسمك الكريم</label>
                  <input
                    id="qchest-guest-name"
                    className="qchest-name-input"
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="اكتب اسمك هنا"
                    autoComplete="name"
                  />
                </div>
              )}
              <div className="qchest-choice" role="group" aria-label="تأكيد الحضور">
                <button
                  type="button"
                  data-qchest-choice="yes"
                  aria-pressed={attending}
                  className={cn(attending && "qchest-on")}
                  onClick={() => setAttending(true)}
                >
                  أحضر وأفرح
                </button>
                <button
                  type="button"
                  data-qchest-choice="no"
                  aria-pressed={!attending}
                  className={cn(!attending && "qchest-on")}
                  onClick={() => setAttending(false)}
                >
                  أعتذر بأسف
                </button>
              </div>
              {/* Always rendered, hidden only: remounting controls broke
                  them on real devices (الوثيقة lesson). */}
              <div className="qchest-comp" hidden={!attending} aria-hidden={!attending}>
                <button
                  type="button"
                  data-qchest-step="-1"
                  aria-label="إنقاص المرافقين"
                  disabled={!attending}
                  onClick={() => setCompanions((n) => Math.max(0, n - 1))}
                >
                  −
                </button>
                <div>
                  <b className="qchest-comp-n">{arNum(companions)}</b>
                  <br />
                  <span>من الأحبة معك</span>
                </div>
                <button
                  type="button"
                  data-qchest-step="1"
                  aria-label="زيادة المرافقين"
                  disabled={!attending}
                  onClick={() => setCompanions((n) => Math.min(10, n + 1))}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                data-qchest-seal=""
                className="qchest-sealbtn"
                disabled={mode === "shared" && !guestName}
                onClick={() => {
                  setSealed(true);
                  if (navigator.vibrate) navigator.vibrate(18);
                }}
              >
                {attending ? "أُقفل الصندوق على حضوري" : "أُقفل الصندوق على اعتذاري"}
              </button>
              {mode === "shared" && !guestName && (
                <p className="qchest-note">اكتب اسمك أولًا لتُقفل الصندوق</p>
              )}
              <p className="qchest-sealmsg" role="status" hidden={!sealed}>
                {sealed ? sealMessage : ""}
              </p>
              {sealed && <p className="qchest-note">نموذج تجريبي — لا يُحفظ شيء هنا بعد.</p>}
            </>,
          )}
        </div>

        <footer className="qchest-foot">
          نموذج تجريبي · الصور: Pexels License
          <br />
          قِرى — دعوة تليق بحكايتكما
        </footer>
      </div>
    </div>
  );
}
