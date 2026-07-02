import { ReportWorkspace } from "@/components/report-workspace";
import { buildCompareRows, generateChineseReport, listSearchableEntities } from "@/lib/data";

type ReportPageProps = {
  searchParams?: {
    ids?: string;
  };
};

export default function ReportPage({ searchParams }: ReportPageProps) {
  const allIds = listSearchableEntities().map((entity) => entity.typed_id);
  const rows = buildCompareRows(allIds);
  const initialIds = searchParams?.ids
    ? searchParams.ids.split(",").map((item) => decodeURIComponent(item))
    : [];
  const report = generateChineseReport(initialIds);

  return <ReportWorkspace rows={rows} initialIds={initialIds} initialReport={report} />;
}
