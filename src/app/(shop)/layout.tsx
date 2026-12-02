import { SiteShell } from "@/components/layout/site-shell";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
