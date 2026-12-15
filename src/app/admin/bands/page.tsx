import { AdminBands } from "@/components/admin/AdminBands";
import { requireAdmin } from "@/lib/admin-auth";
import { canWrite } from "@/lib/config";
import { listBands } from "@/services/catalog";

export default async function AdminBandsPage() {
  await requireAdmin();
  return (
    <div>
      <h1 className="display mb-8 text-5xl sm:text-6xl">Bands</h1>
      <AdminBands initial={await listBands()} persist={canWrite} />
    </div>
  );
}
