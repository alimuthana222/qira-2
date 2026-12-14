import { createFileRoute } from "@tanstack/react-router";
import { CustomerAuthInterface } from "@/components/auth/AuthInterfaces";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "دخول العملاء وإنشاء حساب | قِرى" },
      { name: "description", content: "بوابة عملاء قِرى لإدارة دعوات الزفاف والمناسبات والضيوف." },
      { property: "og:title", content: "حساب العملاء | قِرى" },
      { property: "og:description", content: "مكان واحد لدعوتك ومناسبتك وضيوفك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CustomerAuthInterface,
});
