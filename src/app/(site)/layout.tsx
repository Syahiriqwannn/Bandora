import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

/** Public site chrome: header and footer. The admin area does not use this layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:bg-accent focus:px-4 focus:py-2">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
