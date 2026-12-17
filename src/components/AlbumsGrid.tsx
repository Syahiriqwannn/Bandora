"use client";
import { useRef, useState } from "react";
import type { Album } from "@/lib/types";
import { AlbumCard } from "./Cards";
import { Pager } from "./Pager";

const PAGE_SIZE = 18;

export function AlbumsGrid({ items }: { items: { album: Album; bandName?: string }[] }) {
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const go = (p: number) => { setPage(p); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (
    <div ref={top} className="scroll-mt-24">
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-6">
        {items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(({ album, bandName }) => <AlbumCard key={album.slug} album={album} bandName={bandName} />)}
      </div>
      <Pager page={page} pages={pages} onChange={go} className="mt-12" />
    </div>
  );
}
