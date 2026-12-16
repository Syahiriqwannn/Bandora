import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <div className="wrap pt-24 text-center">
          <p className="kicker !text-accent-hi">404</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">Off the record</h1>
          <p className="mt-4 text-muted">That page isn&apos;t in the archive.</p>
          <Link href="/bands" className="btn mt-8">Explore Bands</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
