import Image from "next/image";
import { siteSettings } from "@/content/site";

type BrandLogoProps = {
  className?: string;
  title?: string;
  /** Load at once (the header logo), without a preload: the hero photo is the page's one high-priority download. */
  priority?: boolean;
};

/** The logo PNG is 1260×360; Next serves a small WebP/AVIF copy sized to the slot (about 13rem wide at most). */
export function BrandLogo({ className = "", title = "Flowers Boutique, Lake Como", priority = false }: BrandLogoProps) {
  return <Image className={`brand-logo ${className}`} src={siteSettings.logo} alt={title} width={1260} height={360} sizes="(max-width: 767px) 9rem, 14rem" loading={priority ? "eager" : "lazy"} fetchPriority="low" />;
}
