import { Check, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { QiraPackage } from "@/data/packages";
import { formatIqd } from "@/data/packages";
import { cn } from "@/lib/utils";

const featureCopy: Record<QiraPackage["id"], string[]> = {
  starter: [
    "اختيار أي قالب دعوة",
    "تخصيص الأسماء وتفاصيل المناسبة",
    "رابط دعوة عام واحد",
    "مشاركة عبر واتساب وخريطة للموقع",
    "تعديل التفاصيل حتى موعد الإغلاق",
  ],
  premium: [
    "جميع مزايا الدعوة في باقة بداية",
    "300 دعوة ضيوف مشمولة",
    "رابط مستقل وQR لكل ضيف",
    "تأكيد أو اعتذار عن الحضور RSVP",
    "إدارة الضيوف وعدد المرافقين",
    "ألبوم صور العروسين وخريطة الموقع",
  ],
  royal: [
    "جميع مزايا باقة مميزة",
    "500 دعوة ضيوف مشمولة",
    "شاشة افتتاح وترحيب متحركة",
    "مجموعات للأهل والأصدقاء",
    "تحليلات الحضور وتسجيل الوصول",
    "تصدير Excel وPDF ودعم ذو أولوية",
  ],
};

export function PackageCard({ pkg }: { pkg: QiraPackage }) {
  return (
    <article className={cn("relative flex h-full flex-col border bg-paper p-7", pkg.featured ? "border-gold shadow-gold" : "border-border")}>
      {pkg.featured && (
        <span className="absolute left-6 top-0 -translate-y-1/2 bg-gold px-4 py-1.5 text-[0.58rem] font-semibold text-forest-deep">تجربة متكاملة للضيوف</span>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-latin text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">{pkg.nameEn}</p>
          <h3 className="mt-2 text-4xl font-semibold text-forest">{pkg.nameAr}</h3>
        </div>
        <span className="mt-2 border border-gold/40 px-2.5 py-1 text-[0.55rem] text-gold-deep">مناسبة واحدة</span>
      </div>
      <p className="mt-4 min-h-12 text-[0.68rem] leading-7 text-muted-foreground">{pkg.description}</p>
      <div className="my-6 border-y border-border py-5">
        <p className="font-latin text-4xl font-semibold text-forest" dir="ltr">{formatIqd(pkg.priceIqd)}</p>
        <p className="mt-2 text-[0.62rem] text-muted-foreground">
          {pkg.includedInvitations > 0 ? `${pkg.includedInvitations} دعوة ضيوف مشمولة` : "رابط عام واحد · دون روابط ضيوف منفصلة"}
        </p>
      </div>
      <ul className="mb-8 flex flex-1 flex-col gap-3.5">
        {featureCopy[pkg.id].map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-[0.68rem] leading-6 text-forest-soft">
            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-gold-deep" strokeWidth={1.8} aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link to="/auth" className={cn("btn-qira w-full", pkg.featured && "btn-qira-gold")}>
        البدء بهذه الباقة
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
    </article>
  );
}
