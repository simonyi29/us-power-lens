import { CompareWorkspace } from "@/components/compare-workspace";
import { buildCompareRows, listSearchableEntities } from "@/lib/data";

type ComparePageProps = {
  searchParams?: {
    ids?: string;
  };
};

export default function ComparePage({ searchParams }: ComparePageProps) {
  const allIds = listSearchableEntities().map((entity) => entity.typed_id);
  const rows = buildCompareRows(allIds);
  const initialIds = searchParams?.ids
    ? searchParams.ids.split(",").map((item) => decodeURIComponent(item))
    : [];

  return <CompareWorkspace rows={rows} initialIds={initialIds} />;
}
