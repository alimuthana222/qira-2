import { createFileRoute } from "@tanstack/react-router";
import { StaffLoginInterface } from "@/components/auth/AuthInterfaces";

export const Route = createFileRoute("/control/admin/login")({
  head: () => ({
    meta: [
      { title: "دخول فريق الإدارة | قِرى" },
      { name: "description", content: "بوابة منفصلة لفريق إدارة قِرى وفق الصلاحيات الممنوحة من المالك." },
      { property: "og:title", content: "بوابة إدارة قِرى" },
      { property: "og:description", content: "وصول إداري منفصل وفق صلاحيات فردية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <StaffLoginInterface kind="admin" />,
});
