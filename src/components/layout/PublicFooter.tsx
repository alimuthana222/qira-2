import { Link } from "@tanstack/react-router";
import { Instagram, MessageCircle } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

export function PublicFooter() {
  return (
    <footer className="bg-forest-deep text-ivory">
      <div className="container-qira grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:py-16">
        <div>
          <BrandMark inverse />
          <p className="mt-5 max-w-xs font-display text-2xl text-gold-light">دعوتك.. بكرم من أصالتنا</p>
          <p className="mt-3 max-w-sm text-[0.68rem] leading-7 text-ivory/60">
            دعوات زفاف رقمية تحمل دفء الضيافة العراقية وتفاصيل مناسبتكما، من أول معاينة حتى لحظة الوصول.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-semibold text-gold">اكتشف قِرى</h2>
          <div className="mt-5 flex flex-col items-start gap-4 text-[0.7rem] text-ivory/70">
            <Link to="/templates" className="transition-colors hover:text-gold-light">قوالب الدعوات</Link>
            <Link to="/pricing" className="transition-colors hover:text-gold-light">الباقات والأسعار</Link>
            <Link to="/auth" className="transition-colors hover:text-gold-light">حساب العميل</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-semibold text-gold">تواصل معنا</h2>
          <p className="mt-5 text-[0.68rem] leading-7 text-ivory/60">ستُعلن قنوات خدمة العملاء ودعم المناسبات<br />عند إطلاق خدمة الطلبات.</p>
          <div className="mt-5 flex gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-ivory/20 text-gold-light" aria-label="واتساب — يتوفر مع إطلاق الحسابات"><MessageCircle className="h-4 w-4" /></span>
            <span className="flex h-10 w-10 items-center justify-center border border-ivory/20 text-gold-light" aria-label="إنستغرام — قريباً"><Instagram className="h-4 w-4" /></span>
          </div>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-qira flex flex-col gap-3 py-5 text-[0.58rem] text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© ٢٠٢٦ قِرى. صُممت للحظات التي لا تتكرر.</p>
          <p className="font-latin tracking-[0.2em]">QIRA · IRAQ</p>
        </div>
      </div>
    </footer>
  );
}
