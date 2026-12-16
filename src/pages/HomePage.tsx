import {ArrowRight, Plus} from 'lucide-react';
import {
  Category,
  Division,
  FurnitureItem,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
  TimberFinish,
} from '../data/catalog';
import {HeroCarousel} from '../components/HeroCarousel';
import {CatalogVisual} from '../components/FurnitureElevation';
import {buildCategoryUrl, buildProductUrl} from '../lib/router';

interface HomePageProps {
  products: FurnitureItem[];
  onNavigate: (path: string) => void;
  onAddToInquiry: (
    item: FurnitureItem,
    finish: TimberFinish,
    quantity: number,
    customNote: string,
    openDrawerAfter?: boolean
  ) => void;
}

export function HomePage({
  products,
  onNavigate,
  onAddToInquiry,
}: HomePageProps) {
  const handleCategoryJump = (division: Division, category: Category) => {
    onNavigate(buildCategoryUrl(division, category));
  };

  // Pick up to 6 diverse featured pieces across Home & Office
  const featuredProducts = (() => {
    const home = products.filter((p) => p.division === 'Home Furniture').slice(0, 3);
    const office = products.filter((p) => p.division === 'Office Furniture').slice(0, 3);
    const combined = [...home, ...office];
    if (combined.length >= 6) return combined.slice(0, 6);
    const remaining = products.filter((p) => !combined.some((c) => c.id === p.id));
    return [...combined, ...remaining].slice(0, 6);
  })();

  return (
    <>
      {/* SECTION 1: Storefront Hero & Category Directory */}
      <section className="border-b border-[#E4E1D8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Hero Narrative Left */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-5">
                <div className="text-xs font-medium text-[#5C5B55]">
                  SWEDS WOOD ENTERPRISE · We think and build together
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-[1.08] tracking-tight text-balance">
                  Architectural Woodwork for Living &amp; Workplace
                </h1>
                <p className="text-base text-[#5C5B55] leading-relaxed max-w-md">
                  Handcrafted hardwood furniture and turnkey carpentry services
                  engineered for private residences and corporate offices.
                  Browse our collections by room or request a custom quotation.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href="/catalog"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/catalog');
                    }}
                    className="min-h-[44px] px-6 py-2.5 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Explore Full Catalog</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/services');
                    }}
                    className="min-h-[44px] px-5 py-2.5 text-sm font-medium border border-[#E4E1D8] bg-white hover:border-[#171715] text-[#171715] rounded-md transition-colors inline-flex items-center whitespace-nowrap shrink-0"
                  >
                    Workshop Services
                  </a>
                </div>
              </div>

              {/* Quick Division Summary */}
              <div className="pt-6 border-t border-[#E4E1D8] grid grid-cols-2 gap-6 text-xs">
                <a
                  href="/home-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/home-furniture');
                  }}
                  className="group block"
                >
                  <div className="font-semibold text-[#171715] tabular-nums group-hover:underline underline-offset-4">
                    05 Home Categories
                  </div>
                  <div className="mt-1 text-[#5C5B55]">
                    Bed · Dining · Living · Outdoor · Decor
                  </div>
                </a>
                <a
                  href="/office-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/office-furniture');
                  }}
                  className="group block"
                >
                  <div className="font-semibold text-[#171715] tabular-nums group-hover:underline underline-offset-4">
                    07 Office Categories
                  </div>
                  <div className="mt-1 text-[#5C5B55]">
                    Desks · Chairs · Conference · Reception
                  </div>
                </a>
              </div>
            </div>

            {/* Hero Sliding Showcase Right */}
            <div className="lg:col-span-7">
              <HeroCarousel onSelectCategory={handleCategoryJump} />
            </div>
          </div>

          {/* Full-Width 2-Division Category Links Directory */}
          <div className="mt-10 pt-8 border-t border-[#E4E1D8] grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <a
                  href="/home-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/home-furniture');
                  }}
                  className="text-sm font-semibold text-[#171715] hover:underline underline-offset-4"
                >
                  Home Furniture
                </a>
                <a
                  href="/home-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/home-furniture');
                  }}
                  className="text-xs font-medium text-[#1F352B] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Open Home Page →
                </a>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {HOME_CATEGORIES.map((category) => (
                  <a
                    key={category}
                    href={buildCategoryUrl('Home Furniture', category)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCategoryJump('Home Furniture', category);
                    }}
                    className="text-sm text-[#5C5B55] hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    {category}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <a
                  href="/office-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/office-furniture');
                  }}
                  className="text-sm font-semibold text-[#171715] hover:underline underline-offset-4"
                >
                  Office Furniture
                </a>
                <a
                  href="/office-furniture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/office-furniture');
                  }}
                  className="text-xs font-medium text-[#1F352B] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Open Office Page →
                </a>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {OFFICE_CATEGORIES.map((category) => (
                  <a
                    key={category}
                    href={buildCategoryUrl('Office Furniture', category)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCategoryJump('Office Furniture', category);
                    }}
                    className="text-sm text-[#5C5B55] hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    {category}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Pieces Grid */}
      <section className="py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#5C5B55]">
                01. Signature Showroom Highlights
              </div>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#171715]">
                Selected Home &amp; Office Pieces
              </h2>
            </div>

            <a
              href="/catalog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/catalog');
              }}
              className="text-sm font-medium text-[#1F352B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Browse all {products.length} catalog pieces</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((item) => {
              const productHref = buildProductUrl(item.id);
              const defaultFinish = item.finishes[0] ?? 'Natural White Oak';
              return (
                <article
                  key={item.id}
                  className="group bg-white border border-[#E4E1D8] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <a
                    href={productHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(productHref);
                    }}
                    className="block w-full aspect-[4/3] bg-[#F3F1EC] overflow-hidden border-b border-[#E4E1D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
                  >
                    <CatalogVisual
                      image={item.image}
                      alt={`${item.name} — ${item.category}`}
                      elevationType={item.elevationType}
                      finish={defaultFinish}
                      dimensions={item.dimensions}
                    />
                  </a>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C5B55]">
                        <span className="truncate">
                          {item.category} · {item.division}
                        </span>
                        <span className="shrink-0">{item.leadTime}</span>
                      </div>

                      <h3 className="text-base font-semibold text-[#171715] leading-snug">
                        <a
                          href={productHref}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(productHref);
                          }}
                          className="hover:underline underline-offset-4"
                        >
                          {item.name}
                        </a>
                      </h3>

                      <div className="flex items-baseline justify-between gap-2 pt-1">
                        <span className="text-xs font-mono text-[#5C5B55] tabular-nums">
                          {item.dimensions}
                        </span>
                        <span className="text-[15px] font-medium text-[#171715] tabular-nums whitespace-nowrap">
                          From ${item.guidePrice.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E4E1D8] flex items-center gap-2.5">
                      <a
                        href={productHref}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(productHref);
                        }}
                        className="flex-1 min-h-[40px] px-3 py-2 text-xs font-medium border border-[#E4E1D8] bg-[#F8F7F4] hover:border-[#171715] text-[#171715] rounded-md transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0"
                      >
                        View Details
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onAddToInquiry(item, defaultFinish, 1, '', false)
                        }
                        className="flex-1 min-h-[40px] px-3 py-2 text-xs font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Inquiry</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: Services & Showroom Direct Inquiry Strip */}
      <section className="py-16 border-t border-[#E4E1D8] bg-[#F1EFE9]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          <div className="bg-white border border-[#E4E1D8] rounded-lg p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-[#5C5B55]">
                02. Workshop &amp; Fit-Out Capabilities
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171715]">
                Bespoke Carpentry &amp; Commercial Installation
              </h2>
              <p className="text-sm text-[#5C5B55] leading-relaxed">
                From custom room dimensions and finish sample boxes to full
                corporate office fit-outs and hardwood restoration, explore how
                our Freetown workshop partners with your project team.
              </p>
            </div>
            <div>
              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/services');
                }}
                className="min-h-[42px] px-5 py-2 text-sm font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Explore Workshop Services</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#E4E1D8] rounded-lg p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-[#5C5B55]">
                03. Direct Consultation · Freetown Showroom
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171715]">
                Start an Itemized Project Inquiry
              </h2>
              <p className="text-sm text-[#5C5B55] leading-relaxed">
                Visit us at 2 Sweds Free Avenue Sussex, Freetown Sierra Leone,
                call +232 76 442590, or submit your room quantities and timber
                preferences directly to our estimating desk.
              </p>
            </div>
            <div>
              <a
                href="/inquire"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/inquire');
                }}
                className="min-h-[42px] px-5 py-2 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Open Direct Inquiry Page</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
