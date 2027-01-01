// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// GitHub Pages is a separate static build (`bun run build:pages`): it prerenders
// every public route at the root path (custom domain qira-iq.me) and skips
// Nitro, since Pages has no server runtime. The default build (Lovable/SSR)
// is unchanged.
const isGitHubPagesBuild = process.env.GITHUB_PAGES === "true";

export default defineConfig({
  ...(isGitHubPagesBuild
    ? {
        vite: { base: "/" },
        nitro: false as const,
      }
    : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isGitHubPagesBuild
      ? {
          prerender: {
            enabled: true,
            crawlLinks: true,
            autoSubfolderIndex: true,
            failOnError: true,
            // Staff entrances stay out of the public static site.
            filter: ({ path }: { path: string }) => !path.startsWith("/control"),
          },
          pages: [
            { path: "/" },
            { path: "/templates" },
            { path: "/templates/the-document" },
            { path: "/templates/the-document/preview" },
            { path: "/templates/the-chest" },
            { path: "/templates/the-chest/preview" },
            { path: "/templates/the-story-book" },
            { path: "/templates/the-story-book/preview" },
            { path: "/templates/baghdad-night" },
            { path: "/templates/jasmine-court" },
            { path: "/templates/arabesque-legacy" },
            { path: "/templates/palm-and-gold" },
            { path: "/templates/mirrors-arch" },
            { path: "/templates/golden-noor" },
            { path: "/pricing" },
            { path: "/auth" },
          ],
        }
      : {}),
  },
});
