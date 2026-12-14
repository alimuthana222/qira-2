import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Info, LockKeyhole, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

function AuthNotice({ children }: { children: string }) {
  return (
    <div className="flex items-start gap-3 border border-gold/35 bg-secondary/55 p-4 text-[0.63rem] leading-6 text-forest-soft" role="note">
      <Info className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

function PasswordField() {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id="password"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        className="field-qira pl-12"
        placeholder="••••••••"
        dir="ltr"
        aria-describedby="auth-phase-note"
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-forest"
        aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function UnavailableButton({ label }: { label: string }) {
  return (
    <button type="button" disabled className="btn-qira w-full cursor-not-allowed opacity-55" aria-describedby="auth-phase-note">
      {label}
      <LockKeyhole className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function CustomerAuthInterface() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between">
            <BrandMark />
            <Link to="/" className="inline-flex items-center gap-2 text-[0.62rem] text-muted-foreground hover:text-forest">
              <ArrowRight className="h-3.5 w-3.5" /> العودة للموقع
            </Link>
          </div>
          <div className="mt-12">
            <p className="eyebrow-qira">حساب العملاء</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-forest">{mode === "login" ? "أهلاً بعودتك" : "ابدأ حكاية دعوتك"}</h1>
            <p className="mt-3 text-[0.7rem] leading-7 text-muted-foreground">مكان واحد لإدارة مناسبتك ودعوات ضيوفك بعد تفعيل الحسابات.</p>
          </div>
          <div className="mt-8 grid grid-cols-2 border-b border-border" role="tablist" aria-label="تسجيل الدخول أو إنشاء حساب">
            <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => setMode("login")} className={cn("border-b-2 py-3 text-xs", mode === "login" ? "border-gold text-forest" : "border-transparent text-muted-foreground")}>تسجيل الدخول</button>
            <button type="button" role="tab" aria-selected={mode === "register"} onClick={() => setMode("register")} className={cn("border-b-2 py-3 text-xs", mode === "register" ? "border-gold text-forest" : "border-transparent text-muted-foreground")}>حساب جديد</button>
          </div>
          <form className="mt-7 space-y-5" onSubmit={(event: FormEvent) => event.preventDefault()}>
            {mode === "register" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="display-name" className="text-[0.65rem] font-medium text-forest">الاسم</label>
                  <input id="display-name" name="displayName" autoComplete="name" className="field-qira" placeholder="اسمك الكريم" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-[0.65rem] font-medium text-forest">رقم الهاتف</label>
                  <input id="phone" name="phone" type="tel" autoComplete="tel" className="field-qira text-left" placeholder="07XX XXX XXXX" dir="ltr" />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="email" className="text-[0.65rem] font-medium text-forest">البريد الإلكتروني</label>
              <input id="email" name="email" type="email" autoComplete="email" className="field-qira text-left" placeholder="name@example.com" dir="ltr" />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-[0.65rem] font-medium text-forest">كلمة المرور</label>
              <PasswordField />
            </div>
            <AuthNotice>واجهة الحساب جاهزة للمراجعة. لم نفعّل إنشاء الحسابات أو تسجيل الدخول قبل اعتماد بنية قاعدة البيانات وسياسات الحماية.</AuthNotice>
            <UnavailableButton label={mode === "login" ? "تسجيل الدخول — المرحلة الثانية" : "إنشاء الحساب — المرحلة الثانية"} />
          </form>
          <p id="auth-phase-note" className="mt-5 text-center text-[0.56rem] leading-6 text-muted-foreground">لن تُرسل أو تُحفظ أي بيانات تدخلها في هذه الواجهة التمهيدية.</p>
        </div>
      </section>
      <section className="qira-pattern relative hidden overflow-hidden bg-forest p-12 text-ivory lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10 flex items-center justify-between text-[0.6rem] text-gold-light">
          <span className="font-latin tracking-[0.25em]">YOUR STORY, BEAUTIFULLY TOLD</span>
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="relative z-10 max-w-lg">
          <p className="font-display text-6xl leading-[1.45]">«الدعوة أول الفرح،<br />وديّته تبدأ من قِرى.»</p>
          <div className="gold-rule mt-10 w-40" />
          <p className="mt-6 text-xs leading-8 text-ivory/65">قوالب أصلية، تفاصيل شخصية، وإدارة مدروسة لضيوفك وفق الباقة التي تختارها.</p>
        </div>
        <p className="relative z-10 font-display text-2xl text-gold-light">دعوتك.. بكرم من أصالتنا</p>
      </section>
    </main>
  );
}

interface StaffLoginProps {
  kind: "owner" | "admin";
}

export function StaffLoginInterface({ kind }: StaffLoginProps) {
  const owner = kind === "owner";
  return (
    <main className="qira-pattern relative flex min-h-screen items-center justify-center overflow-hidden bg-forest-deep px-5 py-10 text-ivory">
      <div className="absolute inset-x-0 top-0 h-1 bg-gold" />
      <section className="relative w-full max-w-md border border-gold/25 bg-forest p-7 shadow-device sm:p-10">
        <div className="flex items-start justify-between gap-5">
          <BrandMark inverse />
          <span className="border border-gold/35 px-3 py-1.5 text-[0.54rem] text-gold-light">{owner ? "بوابة المالك" : "بوابة الإدارة"}</span>
        </div>
        <div className="my-8 h-px bg-gold/20" />
        <div className="flex h-12 w-12 items-center justify-center border border-gold/35 text-gold">
          {owner ? <ShieldCheck className="h-5 w-5" /> : <LockKeyhole className="h-5 w-5" />}
        </div>
        <p className="mt-6 text-[0.58rem] tracking-wide text-gold">وصول مقيّد ومنفصل</p>
        <h1 className="mt-2 text-3xl font-semibold">{owner ? "دخول مالك المنصة" : "دخول فريق الإدارة"}</h1>
        <p className="mt-3 text-[0.65rem] leading-7 text-ivory/55">
          {owner ? "صلاحيات كاملة لإدارة المنصة والحسابات الإدارية." : "يظهر لكل حساب ما تسمح به الصلاحيات الممنوحة من المالك فقط."}
        </p>
        <form className="mt-8 space-y-5" onSubmit={(event: FormEvent) => event.preventDefault()}>
          <div className="space-y-2">
            <label htmlFor="staff-email" className="text-[0.62rem] text-gold-light">البريد الإلكتروني</label>
            <input id="staff-email" type="email" autoComplete="username" className="field-qira border-gold/25 bg-forest-deep text-left text-ivory" placeholder="name@example.com" dir="ltr" />
          </div>
          <div className="space-y-2">
            <label htmlFor="staff-password" className="text-[0.62rem] text-gold-light">كلمة المرور</label>
            <input id="staff-password" type="password" autoComplete="current-password" className="field-qira border-gold/25 bg-forest-deep text-left text-ivory" placeholder="••••••••" dir="ltr" />
          </div>
          <div className="border border-gold/20 bg-forest-deep/60 p-4 text-[0.6rem] leading-6 text-ivory/60" id="auth-phase-note" role="note">
            الدخول غير مفعّل في مرحلة الأساس. ستُطبّق المصادقة والصلاحيات على الخادم وقاعدة البيانات بعد مراجعة البنية الأمنية.
          </div>
          <UnavailableButton label="الدخول — بانتظار اعتماد الحماية" />
        </form>
        <Link to="/" className="mt-7 inline-flex items-center gap-2 text-[0.58rem] text-ivory/45 hover:text-gold-light">
          <ArrowRight className="h-3.5 w-3.5" /> العودة إلى الموقع العام
        </Link>
      </section>
      <p className="absolute bottom-5 font-latin text-[0.55rem] tracking-[0.3em] text-gold/50">QIRA · RESTRICTED ACCESS</p>
    </main>
  );
}
