import {useEffect, useMemo, useState} from 'react';
import {Plus, Search, ShieldCheck, X} from 'lucide-react';
import {
  ALL_CATEGORIES,
  Category,
  Division,
  FurnitureItem,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
  TimberFinish,
} from '../data/catalog';
import {CatalogVisual} from '../components/FurnitureElevation';
import {buildCategoryUrl, buildProductUrl} from '../lib/router';

interface CatalogPageProps {
  products: FurnitureItem[];
  lockedDivision?: Division;
  initialCategory?: string;
  isAdmin: boolean;
  onNavigate: (path: string) => void;
  onAddToInquiry: (
    item: FurnitureItem,
    finish: TimberFinish,
    quantity: number,
    customNote: string,
    openDrawerAfter?: boolean
  ) => void;
}

export function CatalogPage({
  products,
  lockedDivision,
  initialCategory,
  isAdmin,
  onNavigate,
  onAddToInquiry,
}: CatalogPageProps) {
  const [selectedDivision, setSelectedDivision] = useState<'All' | Division>(
    lockedDivision ?? 'All'
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedDivision(lockedDivision ?? 'All');
  }, [lockedDivision]);

  useEffect(() => {
    if (
      initialCategory &&
      (ALL_CATEGORIES as readonly string[]).includes(initialCategory)
    ) {
      setSelectedCategory(initialCategory as Category);
    } else {
      setSelectedCategory('All');
    }
  }, [initialCategory, lockedDivision]);

  const visibleCategories = useMemo<Category[]>(() => {
    if (selectedDivision === 'Home Furniture') return [...HOME_CATEGORIES];
    if (selectedDivision === 'Office Furniture') return [...OFFICE_CATEGORIES];
    return [...ALL_CATEGORIES];
  }, [selectedDivision]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (selectedDivision !== 'All' && item.division !== selectedDivision) {
        return false;
      }
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.name} ${item.category} ${item.division} ${item.materials} ${item.sku}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [products, selectedDivision, selectedCategory, searchQuery]);

  const handleCategoryClick = (category: 'All' | Category) => {
    setSelectedCategory(category);
    if (lockedDivision) {
      onNavigate(buildCategoryUrl(lockedDivision, category));
    }
  };

  const pageTitle =
    lockedDivision === 'Home Furniture'
      ? 'Home Furniture Collections'
      : lockedDivision === 'Office Furniture'
      ? 'Office Furniture Collections'
      : 'Complete Home & Office Catalog';

  const pageSummary =
    lockedDivision === 'Home Furniture'
      ? "Handcrafted solid wood pieces across Bed, Dining, Living Rooms, Outdoor Furniture's, and Decorations."
      : lockedDivision === 'Office Furniture'
      ? 'Architectural commercial furniture across Desks, Chairs, Conference Tables, Workstation, Cabinets, Reception Chairs, and Reception Tables.'
      : 'Browse all 12 residential and commercial woodworking categories crafted to specification.';

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Page Breadcrumb & Header */}
        <div className="border-b border-[#E4E1D8] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <nav aria-label="Breadcrumb" className="text-xs text-[#5C5B55] flex items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#171715] hover:underline underline-offset-4"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-[#171715] font-medium">
                {lockedDivision ?? 'Full Catalog'}
              </span>
              {selectedCategory !== 'All' && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#171715] font-medium">
                    {selectedCategory}
                  </span>
                </>
              )}
            </nav>

            <div className="flex flex-wrap items-center gap-4">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-tight">
                {pageTitle}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-[#5C5B55] max-w-2xl leading-relaxed">
              {pageSummary}
            </p>
            <div>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/admin');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F352B] hover:underline underline-offset-4"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isAdmin
                    ? 'Open Admin Studio to Manage Catalog'
                    : 'Admin Portal: Add Products & Photos'}
                </span>
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Division Page Switcher */}
            <div
              role="navigation"
              aria-label="Division Pages"
              className="inline-flex items-center p-1 bg-[#EFECE5] rounded-md border border-[#E4E1D8]"
            >
              {(
                [
                  {label: 'All Divisions', path: '/catalog', div: 'All'},
                  {
                    label: 'Home Furniture',
                    path: '/home-furniture',
                    div: 'Home Furniture',
                  },
                  {
                    label: 'Office Furniture',
                    path: '/office-furniture',
                    div: 'Office Furniture',
                  },
                ] as const
              ).map((tab) => {
                const active = selectedDivision === tab.div;
                return (
                  <a
                    key={tab.path}
                    href={tab.path}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDivision(tab.div);
                      setSelectedCategory('All');
                      onNavigate(tab.path);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors inline-flex items-center whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#171715] shadow-xs'
                        : 'text-[#5C5B55] hover:text-[#171715]'
                    }`}
                  >
                    {tab.label}
                  </a>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative sm:w-64">
              <Search
                className="w-4 h-4 text-[#5C5B55] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search beds, desks, cabinets..."
                aria-label="Search furniture catalog"
                className="w-full min-h-[44px] pl-9 pr-8 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] placeholder:text-[#8C8A82] focus:outline-none focus:border-[#1F352B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5B55] hover:text-[#171715] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E4E1D8]">
          <button
            type="button"
            onClick={() => handleCategoryClick('All')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#1F352B] border-[#1F352B] text-white'
                : 'bg-white border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715] hover:border-[#171715]'
            }`}
          >
            All Categories (
            {
              products.filter(
                (i) =>
                  selectedDivision === 'All' || i.division === selectedDivision
              ).length
            }
            )
          </button>
          {visibleCategories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1F352B] border-[#1F352B] text-white'
                    : 'bg-white border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715] hover:border-[#171715]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredCatalog.length === 0 ? (
          <div className="py-16 px-6 text-center bg-white border border-[#E4E1D8] rounded-lg space-y-4">
            <p className="text-base font-medium text-[#171715]">
              No furniture pieces match your current filter.
            </p>
            <p className="text-sm text-[#5C5B55]">
              SWEDS WOOD ENTERPRISE builds custom dimensions on request — reset
              your filters or visit our direct inquiry page.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  if (lockedDivision) {
                    onNavigate(buildCategoryUrl(lockedDivision, 'All'));
                  }
                }}
                className="min-h-[40px] px-4 py-2 text-sm font-medium bg-[#1F352B] text-white rounded-md cursor-pointer"
              >
                Reset Filters
              </button>
              <a
                href="/inquire"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/inquire');
                }}
                className="min-h-[40px] px-4 py-2 text-sm font-medium border border-[#E4E1D8] text-[#171715] rounded-md"
              >
                Request Custom Piece
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCatalog.map((item) => {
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

                      <h2 className="text-base font-semibold text-[#171715] leading-snug">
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
                      </h2>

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
                        Specifications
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
        )}
      </div>
    </section>
  );
}
