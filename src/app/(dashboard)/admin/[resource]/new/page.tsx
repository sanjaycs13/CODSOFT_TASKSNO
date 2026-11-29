import { notFound } from "next/navigation";
import { saveResourceAction } from "@/actions/admin-resources";
import { ResourceForm } from "@/components/admin/resource-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { getResource } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";

export default async function NewResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  await requirePageRole("ADMIN");
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();

  return (
    <>
      <PageHeader title={`Add ${resource.singular.toLowerCase()}`} breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: resource.title, href: `/admin/${key}` }, { label: "New" }]} />
      <Card className="p-6">
        <ResourceForm fields={await resource.fields()} action={saveResourceAction.bind(null, key, null)} submitLabel={`Create ${resource.singular.toLowerCase()}`} cancelHref={`/admin/${key}`} />
      </Card>
    </>
  );
}
