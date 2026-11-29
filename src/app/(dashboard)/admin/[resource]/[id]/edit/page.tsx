import { notFound } from "next/navigation";
import { saveResourceAction } from "@/actions/admin-resources";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { getResource } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";

export default async function EditResourcePage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  await requirePageRole("ADMIN");
  const { resource: key, id } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  const defaults = await resource.load(id);
  if (!defaults) notFound();

  return (
    <>
      <PageHeader title={`Edit ${resource.singular.toLowerCase()}`} breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: resource.title, href: `/admin/${key}` }, { label: "Edit" }]} />
      <Card className="p-6">
        <ResourceForm fields={await resource.fields()} action={saveResourceAction.bind(null, key, id)} defaults={defaults} submitLabel="Save changes" cancelHref={`/admin/${key}`} />
      </Card>
    </>
  );
}
