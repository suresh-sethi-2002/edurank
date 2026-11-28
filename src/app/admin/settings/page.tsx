import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { siteContentPrefix } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await prisma.siteSetting.findMany({ where: { NOT: { key: { startsWith: siteContentPrefix } } }, orderBy: { key: "asc" } });
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 20 });

  async function saveSettings(formData: FormData) {
    "use server";
    await requireAdmin();
    // Process existing settings updates
    for (const setting of settings) {
      const val = formData.get(`setting_${setting.id}`);
      if (val !== null) {
        await prisma.siteSetting.updateMany({
          where: { id: setting.id, NOT: { key: { startsWith: siteContentPrefix } } },
          data: { value: val.toString() }
        });
      }
    }
    
    // Process new setting
    const newKey = formData.get("new_key")?.toString().trim();
    const newVal = formData.get("new_val");
    if (newKey && !newKey.startsWith(siteContentPrefix) && newVal) {
      await prisma.siteSetting.create({
        data: { key: newKey, value: newVal.toString() }
      });
    }

    revalidatePath("/admin/settings");
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Admin</span>
          <h1>Site Settings & Operations</h1>
          <p>SEO settings, subscriber visibility, sitemap actions, and operational controls.</p>
        </div>
      </div>
      <div className="grid-2">
        <div className="form-card">
          <h2 style={{ fontSize: 20 }}>SEO Settings</h2>
          <form action={saveSettings}>
            <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
              {settings.map((setting) => (
                <label className="form-field" key={setting.id}>
                  <span>{setting.key}</span>
                  <input className="form-input" name={`setting_${setting.id}`} defaultValue={setting.value} />
                </label>
              ))}
            </div>
            
            <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px dashed #cbd5e1" }}>
              <h3 style={{ fontSize: 16, marginBottom: 12 }}>Add New Setting</h3>
              <div style={{ display: "flex", gap: 8 }}>
                <input className="form-input" name="new_key" placeholder="Key (e.g. socialUrl)" />
                <input className="form-input" name="new_val" placeholder="Value" />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: 24, width: "100%" }}>Save Settings</button>
          </form>
        </div>
        <div className="admin-panel">
          <div style={{ padding: 16 }}>
            <h2 style={{ fontSize: 20 }}>Recent Subscribers</h2>
          </div>
          <table className="admin-table">
            <tbody>
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td>{subscriber.email}</td>
                  <td><span className="badge badge-green">{subscriber.status}</span></td>
                  <td>{subscriber.createdAt.toISOString().slice(0, 10)}</td>
                </tr>
              ))}
              {subscribers.length === 0 && (
                <tr><td colSpan={3} className="muted" style={{ padding: 16 }}>No subscribers yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
