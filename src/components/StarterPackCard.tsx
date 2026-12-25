import Link from "next/link";
import { starterPackOffer, type StarterPackPlacement } from "@/lib/content";

export function StarterPackCard({ placement }: { placement: StarterPackPlacement }) {
  const offer = starterPackOffer(placement);
  if (!offer) return null;
  const external = offer.href.startsWith("https://");
  return (
    <aside className="starter-pack" aria-label={offer.name}>
      {offer.comingSoon ? <p className="starter-pack-status">{offer.statusLabel}</p> : null}
      {offer.heading ? <h2>{offer.heading}</h2> : null}
      <p>{offer.body}</p>
      {offer.showCta ? (
        external ? (
          <a className="starter-pack-btn" href={offer.href} rel="noopener noreferrer">
            {offer.cta}
          </a>
        ) : (
          <Link className="starter-pack-btn" href={offer.href}>
            {offer.cta}
          </Link>
        )
      ) : null}
    </aside>
  );
}
