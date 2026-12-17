import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/components/brand/BrandMark";

export function PublicFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest-deep text-ivory">
      <div className="shanashil-light opacity-40" aria-hidden="true" />
      <div className="container-qira relative grid gap-12 py-16 md:grid-cols-[1.4fr_1fr] md:py-20">
        <div>
          <BrandMark inverse />
          <p className="mt-7 max-w-md font-display text-3xl font-bold leading-snug text-gold-light">
            دعوة تصل كما تُرسل،
            <br />
            وتُفتح كما تُستقبل.
          </p>
          <p className="mt-5 max-w-md text-base leading-8 text-ivory/75">
            دعوات زفاف رقمية بروح الضيافة العراقية، من أول معاينة حتى لحظة وصولها إلى ضيوفكما.
          </p>
        </div>
        <nav aria-label="روابط قِرى" className="flex flex-col items-start gap-4 md:pt-3">
          <Link
            to="/templates"
            className="inline-flex min-h-11 items-center text-base text-ivory/85 transition-colors hover:text-gold-light"
          >
            الدعوات
          </Link>
          <Link
            to="/pricing"
            className="inline-flex min-h-11 items-center text-base text-ivory/85 transition-colors hover:text-gold-light"
          >
            الباقات والأسعار
          </Link>
          <Link
            to="/auth"
            className="inline-flex min-h-11 items-center text-base text-ivory/85 transition-colors hover:text-gold-light"
          >
            حساب العميل
          </Link>
          <p className="mt-4 max-w-xs text-[0.9375rem] leading-7 text-ivory/75">
            قنوات التواصل وخدمة الطلبات تُعلن عند إطلاق الحسابات.
          </p>
        </nav>
      </div>
      <div className="relative border-t border-ivory/12">
        <div className="container-qira flex flex-col gap-2 py-6 text-[0.9375rem] text-ivory/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© ٢٠٢٦ قِرى</p>
          <p className="font-latin tracking-[0.28em]">QIRA</p>
        </div>
      </div>
    </footer>
  );
}
