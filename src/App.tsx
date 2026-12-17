import {useCallback, useEffect, useState} from 'react';
import {User} from 'firebase/auth';
import {
  CATALOG_ITEMS,
  FurnitureItem,
  STARTER_SERVICES,
  ServiceItem,
  TimberFinish,
} from './data/catalog';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {
  InquiryDrawer,
  InquiryLineItem,
  SubmittedInquiry,
} from './components/InquiryDrawer';
import {HomePage} from './pages/HomePage';
import {AboutPage} from './pages/AboutPage';
import {CatalogPage} from './pages/CatalogPage';
import {ProductDetailPage} from './pages/ProductDetailPage';
import {ServicesPage} from './pages/ServicesPage';
import {BlogPage} from './pages/BlogPage';
import {InquiryPage} from './pages/InquiryPage';
import {AdminPage} from './pages/AdminPage';
import {useAppRouter} from './lib/router';
import {
  checkIsUserAdmin,
  fetchMergedCatalogAndServices,
  signOutAdmin,
  subscribeToAuth,
  testFirestoreConnection,
} from './lib/firebase';

const STORAGE_LIST_KEY = 'sweds_wood_inquiry_list_v1';
const STORAGE_HISTORY_KEY = 'sweds_wood_inquiry_history_v1';

export default function App() {
  const {route, navigate} = useAppRouter();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedServiceNote, setSelectedServiceNote] = useState<string | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Credential Admin Role State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [localAdminUsername, setLocalAdminUsername] = useState<string | null>(
    null
  );

  // Live Firestore & Server Products & Services (with starter showcase fallback when empty)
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
      const {products, services} = await fetchMergedCatalogAndServices();
      setLiveProducts(products);
      setLiveServices(services);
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

  useEffect(() => {
    const titles: Record<typeof route.page, string> = {
      home: 'SWEDS WOOD ENTERPRISE — Bespoke Home & Office Furniture',
      about: 'About Us — SWEDS WOOD ENTERPRISE',
      'home-furniture': 'Home Furniture — SWEDS WOOD ENTERPRISE',
      'office-furniture': 'Office Furniture — SWEDS WOOD ENTERPRISE',
      catalog: 'Products Catalog — SWEDS WOOD ENTERPRISE',
      product: 'Product Specification — SWEDS WOOD ENTERPRISE',
      services: 'Workshop & Fit-Out Services — SWEDS WOOD ENTERPRISE',
      blog: 'Blog & Craftsmanship Journal — SWEDS WOOD ENTERPRISE',
      contact: 'Contact Us — SWEDS WOOD ENTERPRISE',
      admin: 'Admin Studio — SWEDS WOOD ENTERPRISE',
    };
    document.title = titles[route.page];
  }, [route.page]);

  const effectiveIsAdmin = isAdmin || Boolean(localAdminUsername);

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
        route={route}
        inquiryCount={totalInquiryQuantity}
        onNavigate={navigate}
        onOpenInquiryDrawer={() => setIsDrawerOpen(true)}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <HomePage
            products={displayedProducts}
            onNavigate={navigate}
            onAddToInquiry={handleAddToInquiry}
          />
        )}

        {route.page === 'about' && (
          <AboutPage
            services={displayedServices}
            onNavigate={navigate}
            onInquireService={handleInquireService}
          />
        )}

        {route.page === 'home-furniture' && (
          <CatalogPage
            products={displayedProducts}
            lockedDivision="Home Furniture"
            initialCategory={route.category}
            isAdmin={effectiveIsAdmin}
            onNavigate={navigate}
            onAddToInquiry={handleAddToInquiry}
          />
        )}

        {route.page === 'office-furniture' && (
          <CatalogPage
            products={displayedProducts}
            lockedDivision="Office Furniture"
            initialCategory={route.category}
            isAdmin={effectiveIsAdmin}
            onNavigate={navigate}
            onAddToInquiry={handleAddToInquiry}
          />
        )}

        {route.page === 'catalog' && (
          <CatalogPage
            products={displayedProducts}
            initialCategory={route.category}
            isAdmin={effectiveIsAdmin}
            onNavigate={navigate}
            onAddToInquiry={handleAddToInquiry}
          />
        )}

        {route.page === 'product' && (
          <ProductDetailPage
            productId={route.id}
            products={displayedProducts}
            onNavigate={navigate}
            onAddToInquiry={handleAddToInquiry}
          />
        )}

        {route.page === 'services' && (
          <ServicesPage
            services={displayedServices}
            isAdmin={effectiveIsAdmin}
            onNavigate={navigate}
            onInquireService={handleInquireService}
          />
        )}

        {route.page === 'blog' && <BlogPage onNavigate={navigate} />}

        {route.page === 'contact' && (
          <InquiryPage
            inquiryItems={inquiryItems}
            submittedHistory={submittedHistory}
            onNavigate={navigate}
            onOpenInquiryDrawer={() => setIsDrawerOpen(true)}
            onRecordInquiry={handleRecordInquiry}
          />
        )}

        {route.page === 'admin' && (
          <AdminPage
            user={authUser}
            isAdmin={isAdmin}
            localAdminUsername={localAdminUsername}
            authLoading={authLoading}
            liveProducts={liveProducts}
            liveServices={liveServices}
            usingStarterFallback={usingStarterFallback}
            onRefreshCatalog={loadCatalogAndServices}
            onLocalAdminLogin={(username) => setLocalAdminUsername(username)}
            onSignOut={async () => {
              await signOutAdmin();
              setLocalAdminUsername(null);
            }}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        onOpenInquiryDrawer={() => setIsDrawerOpen(true)}
      />

      {/* Toast Feedback for Quick Add */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 bg-[#231413] text-white px-4 py-3 rounded-lg shadow-lg border border-[#422321] flex items-center gap-4 text-xs"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsDrawerOpen(true);
            }}
            className="font-semibold text-[#E5C8BF] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            View List
          </button>
        </div>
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
    </div>
  );
}
