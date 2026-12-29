import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/components/brand/BrandMark";
import { MenuLines } from "@/components/brand/icons";

const navigation = [
  { to: "/templates", label: "الدعوات" },
  { to: "/pricing", label: "الباقات" },
] as const;

export function PublicHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-ivory/92 backdrop-blur-md">
      <div className="container-qira flex h-[4.5rem] items-center lg:h-[4.75rem] justify-between gap-6">
        <BrandMark />
        <nav className="hidden items-center gap-10 lg:flex" aria-label="التنقل الرئيسي">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative py-2 text-base text-forest-soft transition-colors hover:text-forest"
              activeProps={{
                className:
                  "text-forest after:absolute after:bottom-0 after:right-0 after:h-px after:w-full after:bg-gold",
              }}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/auth"
            className="py-2 text-base text-forest-soft transition-colors hover:text-forest"
          >
            حساب العميل
          </Link>
          <Link to="/templates" className="btn-qira !min-h-11 !px-6 !py-2">
            ابدأ دعوتك
          </Link>
        </nav>
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center text-forest lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        >
          <MenuLines open={open} />
        </button>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          className="border-t border-border bg-paper lg:hidden"
          aria-label="التنقل على الهاتف"
        >
          <div className="container-qira flex flex-col py-4">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="border-b border-border/70 py-4 font-display text-2xl font-bold text-forest"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="py-4 font-display text-2xl font-bold text-forest"
            >
              حساب العميل
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
