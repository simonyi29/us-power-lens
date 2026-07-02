import { notFound } from "next/navigation";
import { EntityDetail } from "@/components/entity-detail";
import { getUtilityById, listUtilities } from "@/lib/data";

export function generateStaticParams() {
  return listUtilities().map((utility) => ({ id: utility.id }));
}

export default function UtilityDetailPage({ params }: { params: { id: string } }) {
  const utility = getUtilityById(params.id);
  if (!utility) notFound();

  return <EntityDetail type="utility" entity={utility} />;
}
