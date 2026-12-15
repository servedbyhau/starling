import { Header } from "@/components/sites/starling/Header";
import { Footer } from "@/components/sites/starling/sections";
import s from "@/components/sites/starling/starling.module.css";

/** Public pages: fixed header, page content and the footer. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={s.site} id="top">
      <Header />
      <main className={s.main}>{children}</main>
      <Footer />
    </div>
  );
}
