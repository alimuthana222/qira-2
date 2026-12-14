import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";

const navigation = [
  { to: "/", label: "الرئيسية" },
  { to: "/templates", label: "قوالب الدعوات" },
  { to: "/pricing", label: "الباقات والأسعار" },
] as const;

export function PublicHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-md">
      <div className="container-qira flex h-[4.75rem] items-center justify-between gap-5">
        <BrandMark />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="التنقل الرئيسي">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="relative py-2 text-[0.72rem] font-medium text-muted-foreground transition-colors hover:text-forest"
              activeProps={{ className: "text-forest after:absolute after:bottom-0 after:right-0 after:h-px after:w-full after:bg-gold" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/auth" className="text-[0.7rem] font-medium text-forest underline decoration-gold/60 underline-offset-8">
            حسابي
          </Link>
          <Link to="/templates" className="btn-qira min-h-10 px-5 py-2 text-[0.68rem]">
            ابدأ دعوتك
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center border border-border text-forest lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" className="border-t border-border bg-paper px-6 py-6 lg:hidden" aria-label="التنقل على الهاتف">
          <div className="container-qira flex flex-col gap-1 px-0">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                onClick={() => setOpen(false)}
                className="border-b border-border/70 py-4 text-sm text-forest"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/auth" onClick={() => setOpen(false)} className="btn-qira mt-5 w-full">
              دخول العملاء
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
