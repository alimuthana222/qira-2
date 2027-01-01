import { useState } from "react";
import { PlusLine } from "@/components/brand/icons";

/*
 * Honest trust: how ordering, payment and privacy actually work.
 * No invented testimonials or numbers — those arrive with real couples.
 */

const STEPS = [
  ["اختارا التصميم والباقة", "«الوثيقة» و«صندوق الجهاز» و«دفتر الحكاية» قوالبنا الجاهزة ومتاحة مع كل الباقات، وبقية التصاميم معاينات قيد التطوير تُطلق تباعًا وستكون متاحة مع كل الباقات أيضًا."],
  ["ادفعا بسوبر كي أو زين كاش", "ترفعان وصل التحويل، ويبقى الوصل خاصًا لا يراه غيركما وفريق قِرى."],
  ["يُفعَّل الطلب بعد الاعتماد", "نراجع الوصل، وحين يُعتمد يصبح طلبكما فعالًا وتبدآن التخصيص."],
  ["أرسلا الرابط لضيوفكما", "تصل الدعوة ضيوفكما برابط واحد، أو بروابط خاصة لكل ضيف في باقتي مميزة وملكية."],
];

const ASSURANCES = [
  ["بيانات ضيوفكما خاصة", "أسماء الضيوف وأجوبتهم لا تظهر إلا لكما، وروابطهم الفردية في مميزة وملكية لا تُخمَّن."],
  ["التعديل بيدكما حتى القفل", "عدّلا الأسماء والموعد والمكان حتى ساعة قبل بدء المناسبة."],
  ["صلاحية واضحة من البداية", "الدعوة تعمل حتى ٧٢ ساعة بعد بدء المناسبة، وقابلة للتمديد مرة واحدة."],
];

const FAQ = [
  [
    "شلون أدفع؟",
    "عبر سوبر كي أو زين كاش. بعد التحويل ترفعان صورة الوصل داخل طلبكما، ونراجعه ونفعّل الطلب بعد اعتماده. لا يُطلب أي دفع قبل إنشاء الطلب.",
  ],
  [
    "شوكت تصير دعوتي جاهزة للإرسال؟",
    "بعد اعتماد وصل الدفع وتفعيل الطلب. تخصّصان الأسماء والموعد والمكان، ثم ترسلان الرابط لضيوفكما متى شئتما.",
  ],
  [
    "إذا تغيّر موعد الزفاف أو القاعة؟",
    "تكدرون تعدّلون التفاصيل حتى ساعة واحدة قبل بدء المناسبة، والرابط نفسه يبقى بيد الضيوف محدّثًا. بعد القفل لا تُفتح التعديلات.",
  ],
  [
    "شكد تبقى الدعوة شغالة؟",
    "حتى ٧٢ ساعة بعد وقت بدء المناسبة. وإذا احتجتما وقتًا أطول، التمديد مرة واحدة يضيف ٧ أيام مقابل ٥٬٠٠٠ دينار، ويُطلب قبل انتهاء الصلاحية.",
  ],
  [
    "شنو الفرق بين الباقات؟",
    "كل القوالب متاحة مع كل الباقات. الأساسية رابط واحد مشترك مع خريطة وتأكيد حضور يكتب فيه الضيف اسمه وعدد مرافقيه. المميزة ٣٠٠ دعوة بروابط خاصة واسم كل ضيف مكتوب في دعوته وإدارة للضيوف ورمز دخول. الملكية ٥٠٠ دعوة مع فتح متحرك ومجموعات وتحليلات وتصدير. وتكدرون تضيفون ١٠٠ دعوة بـ٥٬٠٠٠ دينار للمميزة والملكية.",
  ],
  [
    "بيانات ضيوفي آمنة؟",
    "نعم. في باقتي مميزة وملكية لكل ضيف رابط خاص به، وأجوبة تأكيد الحضور تظهر لكما فقط في كل الباقات. وصل الدفع يُحفظ بشكل خاص ولا يُنشر.",
  ],
  [
    "إذا احتجت تصميم خاص بينا؟",
    "التصميم المخصص إضافة واحدة لكل طلب بـ١٥٬٠٠٠ دينار، يُبنى على هويتكما بدل اختيار قالب جاهز.",
  ],
];

export function TrustSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="border-t border-border bg-paper/60">
      <div className="container-qira py-20 sm:py-28">
        <p className="eyebrow-qira">قبل ما تطلبان</p>
        <h2 className="mt-5 font-display text-5xl font-bold leading-tight text-forest sm:text-6xl">
          كل شي واضح،
          <br />
          من أول خطوة
        </h2>

        <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], index) => (
            <li key={title} className="border-t-2 border-gold/50 pt-6">
              <p className="font-display text-4xl font-bold text-gold" aria-hidden="true">
                {["١", "٢", "٣", "٤"][index]}
              </p>
              <h3 className="mt-4 font-display text-2xl font-bold text-forest">{title}</h3>
              <p className="mt-3 text-base leading-8 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {ASSURANCES.map(([title, text]) => (
            <article key={title} className="rounded-3xl border border-border bg-ivory p-7">
              <h3 className="font-display text-2xl font-bold text-forest">{title}</h3>
              <p className="mt-3 text-base leading-8 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow-qira">أسئلة تتكرر</p>
            <h3 className="mt-4 font-display text-4xl font-bold leading-snug text-forest">
              جوابها عندنا
              <br />
              قبل ما تسألان
            </h3>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {FAQ.map(([question, answer], index) => {
              const open = openFaq === index;
              return (
                <div key={question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : index)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-6 py-5 text-start"
                  >
                    <span className="font-display text-xl font-bold text-forest sm:text-2xl">
                      {question}
                    </span>
                    <PlusLine
                      className={`h-6 w-6 text-gold transition-transform duration-300 motion-reduce:transition-none ${
                        open ? "rotate-45" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="max-w-2xl pb-6 text-base leading-9 text-muted-foreground">
                      {answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
