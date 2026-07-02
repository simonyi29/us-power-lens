import { IntakeWorkspace } from "@/components/intake-workspace";
import { getDeliveryOffer } from "@/lib/offers";

type IntakePageProps = {
  searchParams?: {
    offerId?: string;
  };
};

export default function IntakePage({ searchParams }: IntakePageProps) {
  const offer =
    getDeliveryOffer(searchParams?.offerId ?? "") ?? getDeliveryOffer("starter-brief");

  if (!offer) {
    throw new Error("Default delivery offer is missing.");
  }

  return <IntakeWorkspace offer={offer} />;
}
