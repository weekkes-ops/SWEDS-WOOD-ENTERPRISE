import {useCallback, useEffect, useMemo, useState} from 'react';
import {User} from 'firebase/auth';
import {ArrowRight, Plus, Search, ShieldCheck, X} from 'lucide-react';
import {
  ALL_CATEGORIES,
  CATALOG_ITEMS,
  Category,
  Division,
  FurnitureItem,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
  STARTER_SERVICES,
  ServiceItem,
  TimberFinish,
} from './data/catalog';
import {Header} from './components/Header';
import {HeroCarousel} from './components/HeroCarousel';
import {CatalogVisual} from './components/FurnitureElevation';
import {ProductModal} from './components/ProductModal';
import {
  InquiryDrawer,
  InquiryLineItem,
  SubmittedInquiry,
} from './components/InquiryDrawer';
import {DirectInquirySection} from './components/DirectInquirySection';
import {ServicesSection} from './components/ServicesSection';
import {AdminStudioModal} from './components/AdminStudioModal';
import {
  checkIsUserAdmin,
  fetchProductsFromFirestore,
  fetchServicesFromFirestore,
  subscribeToAuth,
  testFirestoreConnection,
} from './lib/firebase';

const STORAGE_LIST_KEY = 'sweds_wood_inquiry_list_v1';
const STORAGE_HISTORY_KEY = 'sweds_wood_inquiry_history_v1';

export default function App() {
  const [selectedDivision, setSelectedDivision] = useState<'All' | Division>(
    'All'
  );
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>(
    'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<FurnitureItem | null>(
    null
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedServiceNote, setSelectedServiceNote] = useState<string | null>(
    null
  );
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Admin Role State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Live Firestore Products & Services (with starter showcase fallback when DB empty)
  const [liveProducts, setLiveProducts] = useState<FurnitureItem[]>([]);
  const [liveServices, setLiveServices] = useState<ServiceItem[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  const [inquiryItems, setInquiryItems] = useState<InquiryLineItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LIST_KEY);
      return raw ? (JSON.parse(raw) as InquiryLineItem[]) : [];
    } catch {
      return [];
    }
  });

  const [submittedHistory, setSubmittedHistory] = useState<SubmittedInquiry[]>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
        return raw ? (JSON.parse(raw) as SubmittedInquiry[]) : [];
      } catch {
        return [];
      }
    }
  );

  const loadCatalogAndServices = useCallback(async () => {
    try {
      const [prods, svcs] = await Promise.all([
        fetchProductsFromFirestore(),
        fetchServicesFromFirestore(),
      ]);
      setLiveProducts(prods);
      setLiveServices(svcs);
    } catch {
      // Fallback to showcase items if initial read fails
    } finally {
      setCatalogLoaded(true);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void loadCatalogAndServices();
  }, [loadCatalogAndServices]);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      setAuthUser(user);
      if (!user) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      void checkIsUserAdmin(user)
        .then((ok) => setIsAdmin(ok))
        .catch(() => setIsAdmin(false))
        .finally(() => setAuthLoading(false));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIST_KEY, JSON.stringify(inquiryItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [inquiryItems]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_HISTORY_KEY,
        JSON.stringify(submittedHistory)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [submittedHistory]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const usingStarterFallback =
    catalogLoaded && liveProducts.length === 0 && liveServices.length === 0;

  const displayedProducts =
    liveProducts.length > 0 ? liveProducts : CATALOG_ITEMS;
  const displayedServices =
    liveServices.length > 0 ? liveServices : STARTER_SERVICES;

  const totalInquiryQuantity = inquiryItems.reduce(
    (sum, line) => sum + line.quantity,
    0
  );

  const visibleCategories = useMemo<Category[]>(() => {
    if (selectedDivision === 'Home Furniture') return [...HOME_CATEGORIES];
    if (selectedDivision === 'Office Furniture') return [...OFFICE_CATEGORIES];
    return [...ALL_CATEGORIES];
  }, [selectedDivision]);

  const filteredCatalog = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return displayedProducts.filter((item) => {
      if (selectedDivision !== 'All' && item.division !== selectedDivision) {
        return false;
      }
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (query) {
        const haystack =
          `${item.name} ${item.category} ${item.division} ${item.materials} ${item.sku}`.toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });
  }, [displayedProducts, selectedDivision, selectedCategory, searchQuery]);

  const handleDivisionSelect = (division: 'All' | Division) => {
    setSelectedDivision(division);
    setSelectedCategory('All');
  };

  const handleCategoryJump = (division: Division, category: Category) => {
    setSelectedDivision(division);
    setSelectedCategory(category);
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  const handleAddToInquiry = (
    item: FurnitureItem,
    finish: TimberFinish,
    quantity: number,
    customNote: string,
    openDrawerAfter = false
  ) => {
    const key = `${item.id}::${finish}::${customNote}`;
    setInquiryItems((prev) => {
      const existing = prev.find((line) => line.key === key);
      if (existing) {
        return prev.map((line) =>
          line.key === key
            ? {...line, quantity: line.quantity + quantity}
            : line
        );
      }
      return [...prev, {key, item, finish, quantity, customNote}];
    });

    if (openDrawerAfter) {
      setIsDrawerOpen(true);
    } else {
      setToastMessage(`Added ${quantity}× ${item.name} to Inquiry List`);
    }
  };

  const handleInquireService = (service: ServiceItem) => {
    setSelectedServiceNote(`${service.title} (${service.category})`);
    setIsDrawerOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setInquiryItems((prev) =>
      prev
        .map((line) =>
          line.key === key
            ? {...line, quantity: line.quantity + delta}
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setInquiryItems((prev) => prev.filter((line) => line.key !== key));
  };

  const handleRecordInquiry = (record: SubmittedInquiry) => {
    setSubmittedHistory((prev) => [record, ...prev]);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#171715]">
      <Header
        inquiryCount={totalInquiryQuantity}
        onOpenInquiryDrawer={() => setIsDrawerOpen(true)}
        onNavigateDivision={(division) => handleDivisionSelect(division)}
      />

      <main className="flex-1">
        {/* SECTION 1: Storefront Hero */}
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
                    Handcrafted hardwood furniture and turnkey carpentry
                    services engineered for private residences and corporate
                    offices. Explore our collections and request an itemized
                    quotation.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <a
                      href="#catalog"
                      className="min-h-[44px] px-6 py-2.5 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <span>Explore Products</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#services"
                      className="min-h-[44px] px-5 py-2.5 text-sm font-medium border border-[#E4E1D8] bg-white hover:border-[#171715] text-[#171715] rounded-md transition-colors inline-flex items-center whitespace-nowrap shrink-0"
                    >
                      View Services
                    </a>
                  </div>
                </div>

                {/* Quick Division Summary */}
                <div className="pt-6 border-t border-[#E4E1D8] grid grid-cols-2 gap-6 text-xs">
                  <div>
                    <div className="font-semibold text-[#171715] tabular-nums">
                      05 Home Categories
                    </div>
                    <div className="mt-1 text-[#5C5B55]">
                      Bed · Dining · Living · Outdoor · Decor
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-[#171715] tabular-nums">
                      07 Office Categories
                    </div>
                    <div className="mt-1 text-[#5C5B55]">
                      Desks · Chairs · Conference · Reception
                    </div>
                  </div>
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
                    href="#catalog"
                    onClick={() => handleDivisionSelect('Home Furniture')}
                    className="text-sm font-semibold text-[#171715] hover:underline underline-offset-4"
                  >
                    Home Furniture
                  </a>
                  <a
                    href="#catalog"
                    onClick={() => handleDivisionSelect('Home Furniture')}
                    className="text-xs font-medium text-[#1F352B] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    View all 5
                  </a>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {HOME_CATEGORIES.map((category) => (
                    <a
                      key={category}
                      href="#catalog"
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
                    href="#catalog"
                    onClick={() => handleDivisionSelect('Office Furniture')}
                    className="text-sm font-semibold text-[#171715] hover:underline underline-offset-4"
                  >
                    Office Furniture
                  </a>
                  <a
                    href="#catalog"
                    onClick={() => handleDivisionSelect('Office Furniture')}
                    className="text-xs font-medium text-[#1F352B] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    View all 7
                  </a>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {OFFICE_CATEGORIES.map((category) => (
                    <a
                      key={category}
                      href="#catalog"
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

        {/* SECTION 2: Interactive 12-Category Furniture Catalog */}
        <section id="catalog" className="py-16 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
            {/* Catalog Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium text-[#5C5B55]">
                    01. Product Specification Directory
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAdminOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F352B] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isAdmin
                        ? 'Manage Products & Services'
                        : 'Admin: Add Products & Services'}
                    </span>
                  </button>
                </div>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#171715]">
                  Home &amp; Office Collections
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Division Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Furniture Divisions"
                  className="inline-flex items-center p-1 bg-[#EFECE5] rounded-md border border-[#E4E1D8]"
                >
                  {(['All', 'Home Furniture', 'Office Furniture'] as const).map(
                    (div) => {
                      const active = selectedDivision === div;
                      return (
                        <button
                          key={div}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => handleDivisionSelect(div)}
                          className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#171715] shadow-xs'
                              : 'text-[#5C5B55] hover:text-[#171715]'
                          }`}
                        >
                          {div === 'All' ? 'All Divisions' : div}
                        </button>
                      );
                    }
                  )}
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
                onClick={() => setSelectedCategory('All')}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#1F352B] border-[#1F352B] text-white'
                    : 'bg-white border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715] hover:border-[#171715]'
                }`}
              >
                All Categories (
                {
                  displayedProducts.filter(
                    (i) =>
                      selectedDivision === 'All' ||
                      i.division === selectedDivision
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
                    onClick={() => setSelectedCategory(category)}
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

            {/* 3-Column Product Grid */}
            {filteredCatalog.length === 0 ? (
              <div className="py-16 px-6 text-center bg-white border border-[#E4E1D8] rounded-lg space-y-4">
                <p className="text-base font-medium text-[#171715]">
                  No furniture pieces match your current filter.
                </p>
                <p className="text-sm text-[#5C5B55]">
                  SWEDS WOOD ENTERPRISE builds custom dimensions on request —
                  reset your filters or submit a bespoke inquiry below.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDivision('All');
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="min-h-[40px] px-4 py-2 text-sm font-medium bg-[#1F352B] text-white rounded-md cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCatalog.map((item) => (
                  <article
                    key={item.id}
                    className="group bg-white border border-[#E4E1D8] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Top Visual Plate */}
                    <button
                      type="button"
                      onClick={() => setActiveProduct(item)}
                      className="block w-full aspect-[4/3] bg-[#F3F1EC] overflow-hidden border-b border-[#E4E1D8] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
                    >
                      <CatalogVisual
                        image={item.image}
                        alt={`${item.name} — ${item.category}`}
                        elevationType={item.elevationType}
                        finish={item.finishes[0] ?? 'Natural White Oak'}
                        dimensions={item.dimensions}
                      />
                    </button>

                    {/* Card Details — Identical Field Order */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5B55]">
                          <span className="truncate">
                            {item.category} · {item.division}
                          </span>
                          <span className="shrink-0">{item.leadTime}</span>
                        </div>

                        <h3 className="text-base font-semibold text-[#171715] leading-snug">
                          <button
                            type="button"
                            onClick={() => setActiveProduct(item)}
                            className="text-left hover:underline underline-offset-4 cursor-pointer"
                          >
                            {item.name}
                          </button>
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

                      {/* Actions Row */}
                      <div className="pt-3 border-t border-[#E4E1D8] flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(item)}
                          className="flex-1 min-h-[40px] px-3 py-2 text-xs font-medium border border-[#E4E1D8] bg-[#F8F7F4] hover:border-[#171715] text-[#171715] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Specifications
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToInquiry(
                              item,
                              item.finishes[0] ?? 'Natural White Oak',
                              1,
                              '',
                              false
                            )
                          }
                          className="flex-1 min-h-[40px] px-3 py-2 text-xs font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add to Inquiry</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: Workshop & Turnkey Services */}
        <ServicesSection
          services={displayedServices}
          onInquireService={handleInquireService}
        />

        {/* SECTION 4: Craftsmanship & Direct Inquiry Form */}
        <DirectInquirySection onRecordInquiry={handleRecordInquiry} />
      </main>

      {/* SECTION 5: Architectural Footer */}
      <footer className="bg-[#171715] text-[#F8F7F4] py-12 border-t border-[#2E2D29]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-2xl font-semibold tracking-tight">
              SWEDS WOOD ENTERPRISE
            </div>
            <p className="text-xs font-medium text-[#D6C5A9]">
              We think and build together
            </p>
            <p className="text-sm text-[#B8B5AC] leading-relaxed max-w-sm">
              Architectural residential and commercial timber furniture crafted
              to specification. Direct inquiries, custom dimensions, and
              turnkey office fit-outs.
            </p>
            <div className="pt-2 space-y-1 text-xs text-[#D6C5A9]">
              <div>2 Sweds Free Avenue Sussex, Freetown Sierra Leone</div>
              <div>
                Contact:{' '}
                <a
                  href="tel:+23276442590"
                  className="text-white hover:underline underline-offset-4 tabular-nums"
                >
                  +232 76 442590
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <div className="font-semibold text-white">Home Furniture</div>
            <ul className="space-y-1.5 text-[#B8B5AC]">
              {HOME_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => handleCategoryJump('Home Furniture', cat)}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs">
            <div className="font-semibold text-white">Office Furniture</div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[#B8B5AC]">
              {OFFICE_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => handleCategoryJump('Office Furniture', cat)}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-[#2E2D29] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C998F]">
          <span>
            © {new Date().getFullYear()} SWEDS WOOD ENTERPRISE. All rights
            reserved.
          </span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="text-[#F8F7F4] hover:underline underline-offset-4 cursor-pointer"
            >
              Open Inquiry &amp; Quote List
            </button>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#D6C5A9] hover:text-white hover:underline underline-offset-4 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Studio</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Feedback for Quick Add */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 bg-[#171715] text-white px-4 py-3 rounded-lg shadow-lg border border-[#2E2D29] flex items-center gap-4 text-xs"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsDrawerOpen(true);
            }}
            className="font-semibold text-[#D6C5A9] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            View List
          </button>
        </div>
      )}

      {/* Specification & Inquiry Modal */}
      {activeProduct && (
        <ProductModal
          item={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToInquiry={handleAddToInquiry}
        />
      )}

      {/* Slide-over Inquiry Drawer */}
      <InquiryDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        items={inquiryItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearItems={() => setInquiryItems([])}
        submittedHistory={submittedHistory}
        onRecordInquiry={handleRecordInquiry}
        selectedServiceNote={selectedServiceNote}
        onClearServiceNote={() => setSelectedServiceNote(null)}
      />

      {/* Admin-Only Products, Services & Inquiries Studio */}
      <AdminStudioModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        user={authUser}
        isAdmin={isAdmin}
        authLoading={authLoading}
        liveProducts={liveProducts}
        liveServices={liveServices}
        usingStarterFallback={usingStarterFallback}
        onRefreshCatalog={loadCatalogAndServices}
      />
    </div>
  );
}
