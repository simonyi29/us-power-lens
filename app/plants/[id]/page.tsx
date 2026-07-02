import { notFound } from "next/navigation";
import { EntityDetail } from "@/components/entity-detail";
import { getPlantById, listPlants } from "@/lib/data";

export function generateStaticParams() {
  return listPlants().map((plant) => ({ id: plant.id }));
}

export default function PlantDetailPage({ params }: { params: { id: string } }) {
  const plant = getPlantById(params.id);
  if (!plant) notFound();

  return <EntityDetail type="plant" entity={plant} />;
}
