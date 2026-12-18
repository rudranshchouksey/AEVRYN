import type { ComponentType } from "react";
import { branding } from "@/content/services-pages/branding";
import { businessLaunch } from "@/content/services-pages/business-launch";
import { marketingGrowth } from "@/content/services-pages/marketing-growth";
import { mediaProduction } from "@/content/services-pages/media-production";
import { talentPartnerships } from "@/content/services-pages/talent-partnerships";
import { creativeAdvertising } from "@/content/services-pages/creative-advertising";
import { productDesign } from "@/content/services-pages/product-design";
import { technologyAi } from "@/content/services-pages/technology-ai";
import type { ServicePageContent } from "@/content/services-pages/types";
import { BrandingPage } from "./branding/page";
import { BusinessLaunchPage } from "./business-launch/page";
import { MarketingGrowthPage } from "./marketing-growth/page";
import { MediaProductionPage } from "./media-production/page";
import { TalentPartnershipsPage } from "./talent-partnerships/page";
import { CreativeAdvertisingPage } from "./creative-advertising/page";
import { ProductDesignPage } from "./product-design/page";
import { TechnologyAiPage } from "./technology-ai/page";

/**
 * Service page registry: slug → content + its individually art-directed page
 * component. A division only gets a route once its page is registered here
 * (generateStaticParams reads this map; unknown slugs 404).
 */
export type ServicePageEntry = { content: ServicePageContent; Page: ComponentType };

export const servicePages: Record<string, ServicePageEntry> = {
  [technologyAi.slug]: { content: technologyAi, Page: TechnologyAiPage },
  [productDesign.slug]: { content: productDesign, Page: ProductDesignPage },
  [branding.slug]: { content: branding, Page: BrandingPage },
  [creativeAdvertising.slug]: { content: creativeAdvertising, Page: CreativeAdvertisingPage },
  [marketingGrowth.slug]: { content: marketingGrowth, Page: MarketingGrowthPage },
  [mediaProduction.slug]: { content: mediaProduction, Page: MediaProductionPage },
  [talentPartnerships.slug]: { content: talentPartnerships, Page: TalentPartnershipsPage },
  [businessLaunch.slug]: { content: businessLaunch, Page: BusinessLaunchPage },
};
