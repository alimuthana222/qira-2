import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { CHEST_EARLY_SCRIPT } from "../components/templates/chest-early";
import { DOCUMENT_EARLY_SCRIPT } from "../components/templates/document-early";
import { LAYERS_EARLY_SCRIPT } from "../components/templates/layers-early";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CONCEALED_ASSETS_SCRIPT } from "../lib/concealed-assets";

function NotFoundComponent() {
  return (
    <main className="qira-pattern flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-lg text-center">
        <p className="font-latin text-8xl text-gold">404</p>
        <h1 className="mt-4 text-4xl font-semibold text-forest">هذه الصفحة غير موجودة</h1>
        <p className="mt-4 text-sm leading-8 text-muted-foreground">
          ربما تغيّر الرابط أو نُقلت الصفحة. يمكنك العودة إلى قِرى ومتابعة استكشاف الدعوات.
        </p>
        <Link to="/" className="btn-qira mt-8">
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="text-4xl font-semibold text-forest">لم نتمكن من عرض الصفحة</h1>
        <p className="mt-4 text-sm leading-8 text-muted-foreground">
          حدث خلل غير متوقع. جرّب تحديث الصفحة أو العودة إلى الرئيسية.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-qira"
          >
            المحاولة مجدداً
          </button>
          <Link to="/" className="btn-qira btn-qira-outline">
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // HTML must revalidate so a fresh deploy is never masked by a stale
      // cached document pointing at old hashed assets. Hashed JS/CSS stay
      // cacheable; GitHub Pages headers still bound how far this reaches.
      { httpEquiv: "Cache-Control", content: "no-cache, must-revalidate" },
      { httpEquiv: "Pragma", content: "no-cache" },
      { httpEquiv: "Expires", content: "0" },
      { title: "قِرى | QIRA — دعوات زفاف رقمية" },
      {
        name: "description",
        content: "دعوة زفاف رقمية تصل ضيوفكما برابط واحد، وتُفتح على الهاتف بهدوء ووضوح.",
      },
      { name: "author", content: "QIRA" },
      { property: "og:title", content: "قِرى | QIRA" },
      {
        property: "og:description",
        content: "دعوة زفاف رقمية بروح الضيافة العراقية، تصل ضيوفكما برابط واحد.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_IQ" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.svg`, type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        // Non-blocking font CSS: a pending stylesheet blocks every
        // classic script after it (incl. «الوثيقة» early interactivity)
        // and first paint. On a slow/blocked fonts.googleapis.com that
        // left the preview visible-but-dead on Ali's device. Fonts swap
        // in when they arrive (display=swap already set).
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap",
        media: "print",
        onLoad: "this.media='all'",
      } as never,
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        {/* «الوثيقة» early interactivity, before any stylesheet: a
            classic script after CSS links waits for those stylesheets
            (incl. Google Fonts) before executing, and a preview-page
            head script never runs on client-side navigation. In the
            root shell it always runs first and watches for the
            template mounting. See document-early.ts. */}
        <script dangerouslySetInnerHTML={{ __html: CONCEALED_ASSETS_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: DOCUMENT_EARLY_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CHEST_EARLY_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LAYERS_EARLY_SCRIPT }} />
        <HeadContent />
        <noscript>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap"
          />
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
