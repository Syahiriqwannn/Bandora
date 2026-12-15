import { AdminAlbums } from "@/components/admin/AdminAlbums";
import { requireAdmin } from "@/lib/admin-auth";
import { canWrite } from "@/lib/config";
import { listAlbums, listBands } from "@/services/catalog";

export default async function AdminAlbumsPage() {
  await requireAdmin();
  const [albums, bands] = await Promise.all([listAlbums(), listBands()]);
  return (
    <div>
      <h1 className="display mb-8 text-5xl sm:text-6xl">Albums</h1>
      <AdminAlbums initial={albums} bands={bands.map((b) => ({ slug: b.slug, name: b.name }))} persist={canWrite} />
    </div>
  );
}
