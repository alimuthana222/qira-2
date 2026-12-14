import { createFileRoute } from "@tanstack/react-router";
import { StaffLoginInterface } from "@/components/auth/AuthInterfaces";

export const Route = createFileRoute("/control/owner/login")({
  head: () => ({
    meta: [
      { title: "دخول مالك المنصة | قِرى" },
      { name: "description", content: "بوابة منفصلة ومقيّدة لمالك منصة قِرى." },
      { property: "og:title", content: "بوابة مالك قِرى" },
      { property: "og:description", content: "وصول مقيّد لإدارة منصة قِرى." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <StaffLoginInterface kind="owner" />,
});
