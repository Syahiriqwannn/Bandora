import Link from "next/link";
export default function NotFound() {
  return (<div className="wrap pt-24 text-center"><p className="kicker !text-accent-hi">404</p><h1 className="display text-7xl sm:text-9xl">Off the record</h1><p className="mt-4 text-muted">That page isn&apos;t in the archive.</p><Link href="/bands" className="btn mt-8">Explore Bands</Link></div>);
}
