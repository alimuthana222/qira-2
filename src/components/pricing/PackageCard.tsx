import { Link } from "@tanstack/react-router";
import type { QiraPackage } from "@/data/packages";
import { formatIqd } from "@/data/packages";
import { cn } from "@/lib/utils";
import { ArrowThin } from "@/components/brand/icons";

const featureCopy: Record<QiraPackage["id"], string[]> = {
  starter: [
    "تصاميم قيد التطوير تُطلق تباعًا",
    "تخصيص الأسماء وتفاصيل المناسبة",
    "رابط دعوة عام واحد",
    "مشاركة عبر واتساب وخريطة للموقع",
    "تأكيد الحضور أو الاعتذار RSVP وعدد المرافقين",
    "تعديل التفاصيل حتى موعد الإغلاق",
  ],
  premium: [
    "كل ما في باقة بداية",
    "٣٠٠ دعوة ضيوف مشمولة",
    "رابط مستقل وQR لكل ضيف",
    "اسم كل ضيف مكتوب في دعوته",
    "قالب قِرى الأول «الوثيقة»",
    "إدارة الضيوف ومتابعة ردودهم",
    "ألبوم صور العروسين وخريطة الموقع",
  ],
  royal: [
    "كل ما في باقة مميزة",
    "٥٠٠ دعوة ضيوف مشمولة",
    "شاشة افتتاح وترحيب متحركة",
    "مجموعات للأهل والأصدقاء",
    "تحليلات الحضور وتسجيل الوصول",
    "تصدير Excel وPDF ودعم ذو أولوية",
  ],
};

export function PackageCard({ pkg }: { pkg: QiraPackage }) {
  return (
    <article
      className={cn(
        "flex h-full flex-col border-t pt-8",
        pkg.featured ? "border-gold" : "border-border",
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-4xl font-bold text-forest">{pkg.nameAr}</h3>
        {pkg.featured && (
          <span className="text-[0.9375rem] text-gold-deep">الأكثر اكتمالًا للضيوف</span>
        )}
      </div>
      <p className="mt-3 min-h-14 text-base leading-7 text-muted-foreground">{pkg.description}</p>
      <p className="mt-6 flex items-baseline gap-3">
        <span className="font-display text-[2.6rem] font-bold leading-none text-forest">
          {new Intl.NumberFormat("ar-IQ").format(pkg.priceIqd)}
        </span>
        <span className="text-base text-muted-foreground">دينار · لمناسبة واحدة</span>
      </p>
      <p className="mt-2 text-[0.9375rem] text-muted-foreground">
        {pkg.includedInvitations > 0
          ? `${new Intl.NumberFormat("ar-IQ").format(pkg.includedInvitations)} دعوة ضيوف مشمولة`
          : "رابط عام واحد، دون روابط ضيوف منفصلة"}
      </p>
      <ul className="mb-9 mt-7 flex flex-1 flex-col gap-3 border-t border-border/80 pt-6">
        {featureCopy[pkg.id].map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-base leading-7 text-forest-soft">
            <span
              aria-hidden="true"
              className="mt-[0.72rem] h-1 w-1 shrink-0 rounded-full bg-gold"
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/auth"
        className="link-qira self-start py-1 text-[1.0625rem]"
        aria-label={`البدء بباقة ${pkg.nameAr} بسعر ${formatIqd(pkg.priceIqd)}`}
      >
        البدء بهذه الباقة
        <ArrowThin className="h-5 w-5" />
      </Link>
    </article>
  );
}
