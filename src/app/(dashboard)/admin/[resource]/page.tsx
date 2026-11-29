import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { deleteResourceAction } from "@/actions/admin-resources";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { FilterBar } from "@/components/admin/filter-bar";
import { Pagination } from "@/components/admin/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getResource } from "@/lib/admin-resources";
import { requirePageRole } from "@/lib/auth-guards";
import { first } from "@/lib/format";
import { pagesFor, parsePage } from "@/lib/pagination";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const r = getResource((await params).resource);
  return { title: r?.title ?? "Not found" };
}

export default async function ResourceListPage({ params, searchParams }: Props) {
  await requirePageRole("ADMIN");
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();

  const sp = await searchParams;
  const search = first(sp.q)?.trim() ?? "";
  const page = parsePage(first(sp.page));
  const { rows, total } = await resource.list({ search, page });
  const pages = pagesFor(total);

  return (
    <>
      <PageHeader
        title={resource.title}
        description={resource.description}
        breadcrumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: resource.title }]}
        actions={<Button asChild><Link href={`/admin/${key}/new`}><Plus /> Add {resource.singular.toLowerCase()}</Link></Button>}
      />
      <FilterBar action={`/admin/${key}`} search={search} searchPlaceholder={resource.searchHint} />
      <DataTable
        columns={resource.columns}
        emptyTitle={search ? "No matching records" : `No ${resource.title.toLowerCase()} yet`}
        emptyText={search ? "Try a different search." : `Add your first ${resource.singular.toLowerCase()} to get started.`}
        rows={rows.map((r) => ({
          id: r.id,
          cells: r.cells.map((c, i) => (i === 0 ? <span className="font-medium">{c}</span> : c)),
          actions: (
            <>
              {resource.rowActions?.(r.id).map((a) => (
                <Button key={a.href} asChild variant="ghost" size="sm"><Link href={a.href}>{a.label}</Link></Button>
              ))}
              <Button asChild variant="ghost" size="sm"><Link href={`/admin/${key}/${r.id}/edit`}><Pencil /> <span className="hidden sm:inline">Edit</span></Link></Button>
              <DeleteButton action={deleteResourceAction.bind(null, key, r.id)} itemName={resource.singular.toLowerCase()} />
            </>
          ),
        }))}
      />
      {total > 0 && <Pagination page={Math.min(page, pages)} pages={pages} total={total} basePath={`/admin/${key}`} params={{ q: search }} />}
    </>
  );
}
