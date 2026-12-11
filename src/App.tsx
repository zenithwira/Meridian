import { useCallback, useMemo, useState } from "react";
import { CATALOGUES, CAPABILITIES, PRODUCT_COLLECTIONS } from "./data/siteData";
import { QuotePrefill, SiteContext } from "./components/ui";
import {
  AboutSection,
  Header,
  HeroSection,
  Preloader,
  ProductCollectionsSection,
} from "./components/HeroAndProducts";
import {
  CatalogueLibrarySection,
  FlipbookModal,
} from "./components/FlipbookLibrary";
import { CustomizationStudioSection } from "./components/CustomizationStudio";
import {
  AnimatedCountersSection,
  CapabilitiesSection,
  DataVisualizationSection,
  ManufacturingProcessSection,
  QualityAndCertificationsSection,
} from "./components/ManufacturingAndGraphs";
import {
  BackToTopButton,
  BuyerExperienceSection,
  FooterSection,
  RequestQuoteSection,
} from "./components/BuyerAndQuote";

const CATALOGUE_TO_QUOTE_CATEGORY: Record<string, string> = {
  matchday: "Football Jerseys",
  training: "Training Wear",
  warmup: "Tracksuits",
  uniforms: "Basketball Uniforms",
  gym: "Gym Apparel",
  teamwear: "Teamwear",
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const smoothScrollTo = (id: string) => {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
};

export function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [activeCatalogue, setActiveCatalogue] = useState<{
    id: string;
    page: number;
  } | null>(null);
  const [customizerSelection, setCustomizerSelection] = useState<{
    id: string;
    n: number;
  } | null>(null);
  const [productCategorySelection, setProductCategorySelection] = useState<{
    category: string;
    n: number;
  } | null>(null);
  const [openProductRef, setOpenProductRef] = useState<{
    ref: string;
    n: number;
  } | null>(null);
  const [capabilitySelection, setCapabilitySelection] = useState<{
    title: string;
    n: number;
  } | null>(null);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | null>(null);

  const scrollToQuote = () => smoothScrollTo("quote");

  const contextValue = useMemo(
    () => ({
      openCatalogue: (id: string, page = 0) =>
        setActiveCatalogue({ id, page }),
      selectCustomizerProduct: (productId: string) => {
        smoothScrollTo("customise");
        setCustomizerSelection((prev) => ({
          id: productId,
          n: (prev?.n ?? 0) + 1,
        }));
      },
      selectProductCategory: (category: string) => {
        smoothScrollTo("products");
        setProductCategorySelection((prev) => ({
          category,
          n: (prev?.n ?? 0) + 1,
        }));
      },
      openProductByRef: (ref: string) => {
        const match = PRODUCT_COLLECTIONS.find((p) => p.ref === ref);
        if (!match) return;
        smoothScrollTo("products");
        setOpenProductRef((prev) => ({
          ref,
          n: (prev?.n ?? 0) + 1,
        }));
      },
      selectCapability: (title: string) => {
        const exists = CAPABILITIES.some((c) => c.title === title);
        if (!exists) return;
        smoothScrollTo("capabilities");
        setCapabilitySelection((prev) => ({
          title,
          n: (prev?.n ?? 0) + 1,
        }));
      },
      prefillQuote: (data: Omit<QuotePrefill, "n">) =>
        setQuotePrefill((prev) => ({
          ...data,
          n: (prev?.n ?? 0) + 1,
        })),
    }),
    []
  );

  const openedCatalogueObj = activeCatalogue
    ? CATALOGUES.find((c) => c.id === activeCatalogue.id)
    : undefined;

  const handleCloseCatalogue = useCallback(() => {
    setActiveCatalogue(null);
  }, []);

  const handleQuoteFromCatalogue = useCallback(() => {
    const catId = activeCatalogue?.id ?? "";
    const catObj = CATALOGUES.find((c) => c.id === catId);
    const mappedCategory = CATALOGUE_TO_QUOTE_CATEGORY[catId] || "Custom Sportswear";
    setActiveCatalogue(null);
    setQuotePrefill((prev) => ({
      category: mappedCategory,
      reference: catObj ? `MAW-${catObj.code}-${catObj.year.slice(2)}` : undefined,
      requirements: catObj
        ? `Enquiry from ${catObj.title} — ${catObj.subtitle} (${catObj.year} Catalogue).`
        : undefined,
      n: (prev?.n ?? 0) + 1,
    }));
    setTimeout(scrollToQuote, 120);
  }, [activeCatalogue]);

  const handleRevealHero = useCallback(() => {
    setHeroReady(true);
  }, []);

  return (
    <SiteContext.Provider value={contextValue}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Preloader onReveal={handleRevealHero} />
      <Header />
      <main id="main">
        <HeroSection ready={heroReady} />
        <AboutSection />
        <ProductCollectionsSection
          externalCategorySelection={productCategorySelection}
          externalOpenProductRef={openProductRef}
        />
        <CatalogueLibrarySection />
        <CapabilitiesSection externalCapabilitySelection={capabilitySelection} />
        <AnimatedCountersSection />
        <DataVisualizationSection />
        <CustomizationStudioSection externalProductId={customizerSelection} />
        <ManufacturingProcessSection />
        <QualityAndCertificationsSection />
        <BuyerExperienceSection />
        <RequestQuoteSection prefill={quotePrefill} />
      </main>
      <FooterSection />
      <BackToTopButton />

      {openedCatalogueObj && activeCatalogue && (
        <FlipbookModal
          key={openedCatalogueObj.id}
          catalogue={openedCatalogueObj}
          startPage={activeCatalogue.page}
          onClose={handleCloseCatalogue}
          onQuote={handleQuoteFromCatalogue}
        />
      )}
    </SiteContext.Provider>
  );
}

export default App;
