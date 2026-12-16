import React, {useCallback, useEffect, useState} from 'react';
import {User} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Database,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_TIMBER_FINISHES,
  CATALOG_ITEMS,
  CATEGORY_TO_ELEVATION,
  Category,
  Division,
  FurnitureItem,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
  SHOWCASE_IMAGES,
  STARTER_SERVICES,
  STUDIO_IMAGE_PRESETS,
  ServiceItem,
  TimberFinish,
} from '../data/catalog';
import {
  InquiryRecord,
  adminCreateProduct,
  adminCreateService,
  adminDeleteInquiry,
  adminDeleteProduct,
  adminDeleteService,
  adminFetchInquiries,
  adminSeedStarterCatalog,
  adminUpdateInquiryStatus,
  adminUpdateProduct,
  adminUpdateService,
  formatReadableError,
  loginAdminWithCredentials,
  signInAdminWithGoogle,
  uploadAdminPhoto,
} from '../lib/firebase';
import {SYSTEM_LOGO_URL} from '../lib/router';

interface AdminPageProps {
  user: User | null;
  isAdmin: boolean;
  localAdminUsername: string | null;
  authLoading: boolean;
  liveProducts: FurnitureItem[];
  liveServices: ServiceItem[];
  usingStarterFallback: boolean;
  onRefreshCatalog: () => Promise<void>;
  onLocalAdminLogin: (username: string) => void;
  onSignOut: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'products' | 'services' | 'inquiries';

export function AdminPage({
  user,
  isAdmin,
  localAdminUsername,
  authLoading,
  liveProducts,
  liveServices,
  usingStarterFallback,
  onRefreshCatalog,
  onLocalAdminLogin,
  onSignOut,
  onNavigate,
}: AdminPageProps) {
  const isAuthorizedAdmin = isAdmin || Boolean(localAdminUsername);
  const activeActorId =
    user?.uid || (localAdminUsername ? `local:${localAdminUsername}` : '');
  const activeAdminLabel =
    localAdminUsername || user?.email || 'Administrator';

  const [loginUsername, setLoginUsername] = useState('Paul');
  const [loginPassword, setLoginPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodDivision, setProdDivision] = useState<Division>('Home Furniture');
  const [prodCategory, setProdCategory] = useState<Category>('Bed');
  const [prodPrice, setProdPrice] = useState('1850');
  const [prodDimensions, setProdDimensions] = useState('200 × 90 × 75 cm');
  const [prodLeadTime, setProdLeadTime] = useState('3–4 Weeks');
  const [prodMaterials, setProdMaterials] = useState('Kiln-dried solid hardwood');
  const [prodDescription, setProdDescription] = useState('');
  const [prodFinishes, setProdFinishes] = useState<TimberFinish[]>([
    'Natural White Oak',
    'Smoked Walnut',
  ]);
  const [prodImageUrl, setProdImageUrl] = useState<string>(
    STUDIO_IMAGE_PRESETS[0].url
  );
  const [prodAvailability, setProdAvailability] = useState('Made to Order');
  const [uploadingProdPhoto, setUploadingProdPhoto] = useState(false);

  // Service Form State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCategory, setSvcCategory] = useState('Custom Production');
  const [svcSummary, setSvcSummary] = useState('');
  const [svcDeliverables, setSvcDeliverables] = useState('');
  const [svcTurnaround, setSvcTurnaround] = useState('2–4 Weeks');
  const [svcPriceNote, setSvcPriceNote] = useState('Quoted per specification');
  const [svcImageUrl, setSvcImageUrl] = useState<string>(
    STUDIO_IMAGE_PRESETS[10].url
  );
  const [uploadingSvcPhoto, setUploadingSvcPhoto] = useState(false);

  const loadInquiries = useCallback(async () => {
    try {
      const list = await adminFetchInquiries();
      setInquiries(list);
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Could not load inquiries.'));
    }
  }, []);

  useEffect(() => {
    if (isAuthorizedAdmin && activeTab === 'inquiries') {
      void loadInquiries();
    }
  }, [isAuthorizedAdmin, activeTab, loadInquiries]);

  const handleCredentialSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!loginUsername.trim() || !loginPassword) {
      setErrorMsg('Please enter both username and password.');
      return;
    }
    setBusy(true);
    try {
      const session = await loginAdminWithCredentials(
        loginUsername.trim(),
        loginPassword
      );
      setLoginPassword('');
      onLocalAdminLogin(session.username);
    } catch (err) {
      setErrorMsg(
        formatReadableError(
          err,
          'Invalid administrator username or password.'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setErrorMsg(
        formatReadableError(
          err,
          'Unable to complete Google sign-in. Please try again.'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSignOut = async () => {
    setErrorMsg(null);
    setFeedback(null);
    try {
      await onSignOut();
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Unable to sign out right now.'));
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdSku('');
    setProdName('');
    setProdDivision('Home Furniture');
    setProdCategory('Bed');
    setProdPrice('1850');
    setProdDimensions('200 × 90 × 75 cm');
    setProdLeadTime('3–4 Weeks');
    setProdMaterials('Kiln-dried solid hardwood');
    setProdDescription('');
    setProdFinishes(['Natural White Oak', 'Smoked Walnut']);
    setProdImageUrl(STUDIO_IMAGE_PRESETS[0].url);
    setProdAvailability('Made to Order');
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setSvcTitle('');
    setSvcCategory('Custom Production');
    setSvcSummary('');
    setSvcDeliverables('');
    setSvcTurnaround('2–4 Weeks');
    setSvcPriceNote('Quoted per specification');
    setSvcImageUrl(STUDIO_IMAGE_PRESETS[10].url);
  };

  const CATEGORY_DEFAULT_PHOTO: Record<Category, string> = {
    Bed: SHOWCASE_IMAGES.homeBed,
    Dining: SHOWCASE_IMAGES.hero,
    'Living Rooms': SHOWCASE_IMAGES.homeLivingOutdoor,
    "Outdoor Furniture's": SHOWCASE_IMAGES.homeOutdoorTeak,
    Decorations: SHOWCASE_IMAGES.homeDecorations,
    Desks: SHOWCASE_IMAGES.officeDeskChair,
    Chairs: SHOWCASE_IMAGES.officeErgonomicChair,
    'Conference Tables': SHOWCASE_IMAGES.officeConferenceWorkstation,
    Workstation: SHOWCASE_IMAGES.officeConferenceWorkstation,
    Cabinets: SHOWCASE_IMAGES.officeCabinetsCredenza,
    'Reception Chairs': SHOWCASE_IMAGES.officeReceptionCabinet,
    'Reception Tables': SHOWCASE_IMAGES.officeReceptionCabinet,
  };

  const handleCategorySelect = (cat: Category) => {
    const isHome = (HOME_CATEGORIES as readonly string[]).includes(cat);
    const nextDivision: Division = isHome ? 'Home Furniture' : 'Office Furniture';
    setProdDivision(nextDivision);
    setProdCategory(cat);
    if (!editingProductId) {
      setProdImageUrl(CATEGORY_DEFAULT_PHOTO[cat]);
      if (!prodSku.trim()) {
        const prefix = cat
          .replace(/[^A-Za-z]/g, '')
          .slice(0, 3)
          .toUpperCase();
        setProdSku(`SWE-${prefix}-${Math.floor(100 + Math.random() * 899)}`);
      }
    }
  };

  const handleDivisionChange = (div: Division) => {
    setProdDivision(div);
    const nextCat: Category = div === 'Home Furniture' ? 'Bed' : 'Desks';
    setProdCategory(nextCat);
    if (!editingProductId) {
      setProdImageUrl(CATEGORY_DEFAULT_PHOTO[nextCat]);
    }
  };

  const toggleFinish = (finish: TimberFinish) => {
    setProdFinishes((prev) =>
      prev.includes(finish)
        ? prev.length > 1
          ? prev.filter((f) => f !== finish)
          : prev
        : [...prev, finish]
    );
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'product' | 'service'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a JPEG, PNG, or WebP image file.');
      return;
    }

    const setLoader =
      target === 'product' ? setUploadingProdPhoto : setUploadingSvcPhoto;
    setLoader(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const uploadedUrl = await uploadAdminPhoto(dataUrl);
      if (target === 'product') {
        setProdImageUrl(uploadedUrl);
      } else {
        setSvcImageUrl(uploadedUrl);
      }
      setFeedback('Photo uploaded and attached.');
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to upload image.'));
    } finally {
      setLoader(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedAdmin || !activeActorId) return;
    setErrorMsg(null);
    setFeedback(null);
    if (
      prodName.trim().length < 2 ||
      prodSku.trim().length < 2 ||
      prodDescription.trim().length < 2 ||
      prodDimensions.trim().length < 2 ||
      prodLeadTime.trim().length < 2 ||
      prodMaterials.trim().length < 2
    ) {
      setErrorMsg(
        'Product name, SKU, dimensions, lead time, materials, and description must each be at least 2 characters.'
      );
      return;
    }
    setBusy(true);
    try {
      const payload = {
        sku: prodSku,
        name: prodName,
        division: prodDivision,
        category: prodCategory,
        guidePrice: Number(prodPrice) || 0,
        dimensions: prodDimensions,
        leadTime: prodLeadTime,
        materials: prodMaterials,
        description: prodDescription,
        finishes: prodFinishes,
        imageUrl: prodImageUrl || STUDIO_IMAGE_PRESETS[0].url,
        elevationType: CATEGORY_TO_ELEVATION[prodCategory],
        availabilityTag: prodAvailability,
      };
      if (editingProductId) {
        await adminUpdateProduct(editingProductId, payload);
        setFeedback(`Updated product "${prodName}".`);
      } else {
        await adminCreateProduct(payload, activeActorId);
        setFeedback(`Published new product "${prodName}".`);
      }
      resetProductForm();
      await onRefreshCatalog();
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to save product.'));
    } finally {
      setBusy(false);
    }
  };

  const handleEditProduct = (item: FurnitureItem) => {
    setEditingProductId(item.id);
    setProdSku(item.sku);
    setProdName(item.name);
    setProdDivision(item.division);
    setProdCategory(item.category);
    setProdPrice(String(item.guidePrice));
    setProdDimensions(item.dimensions);
    setProdLeadTime(item.leadTime);
    setProdMaterials(item.materials);
    setProdDescription(item.description);
    setProdFinishes(item.finishes);
    setProdImageUrl(item.image || STUDIO_IMAGE_PRESETS[0].url);
    setProdAvailability(item.availabilityTag || '');
    setActiveTab('products');
  };

  const handleDeleteProduct = async (item: FurnitureItem) => {
    setErrorMsg(null);
    setFeedback(null);
    setBusy(true);
    try {
      await adminDeleteProduct(item.id);
      setFeedback(`Removed "${item.name}".`);
      await onRefreshCatalog();
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to delete product.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedAdmin || !activeActorId) return;
    setErrorMsg(null);
    setFeedback(null);
    if (
      svcTitle.trim().length < 2 ||
      svcCategory.trim().length < 2 ||
      svcSummary.trim().length < 2 ||
      svcDeliverables.trim().length < 2 ||
      svcTurnaround.trim().length < 2 ||
      !svcPriceNote.trim()
    ) {
      setErrorMsg(
        'Please complete all service fields (title, category, summary, deliverables, turnaround, and pricing note).'
      );
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: svcTitle,
        category: svcCategory,
        summary: svcSummary,
        deliverables: svcDeliverables,
        turnaround: svcTurnaround,
        priceNote: svcPriceNote,
        imageUrl: svcImageUrl || STUDIO_IMAGE_PRESETS[10].url,
      };
      if (editingServiceId) {
        await adminUpdateService(editingServiceId, payload);
        setFeedback(`Updated service "${svcTitle}".`);
      } else {
        await adminCreateService(payload, activeActorId);
        setFeedback(`Published new service "${svcTitle}".`);
      }
      resetServiceForm();
      await onRefreshCatalog();
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to save service.'));
    } finally {
      setBusy(false);
    }
  };

  const handleEditService = (svc: ServiceItem) => {
    setEditingServiceId(svc.id);
    setSvcTitle(svc.title);
    setSvcCategory(svc.category);
    setSvcSummary(svc.summary);
    setSvcDeliverables(svc.deliverables);
    setSvcTurnaround(svc.turnaround);
    setSvcPriceNote(svc.priceNote);
    setSvcImageUrl(svc.imageUrl);
    setActiveTab('services');
  };

  const handleDeleteService = async (svc: ServiceItem) => {
    setErrorMsg(null);
    setFeedback(null);
    setBusy(true);
    try {
      await adminDeleteService(svc.id);
      setFeedback(`Removed service "${svc.title}".`);
      await onRefreshCatalog();
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to delete service.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarterData = async () => {
    if (!isAuthorizedAdmin || !activeActorId) return;
    setErrorMsg(null);
    setFeedback(null);
    setBusy(true);
    try {
      const existingProdIds = new Set(liveProducts.map((p) => p.id));
      const existingSvcIds = new Set(liveServices.map((s) => s.id));
      await adminSeedStarterCatalog(
        CATALOG_ITEMS,
        STARTER_SERVICES,
        activeActorId,
        existingProdIds,
        existingSvcIds
      );
      await onRefreshCatalog();
      setFeedback(
        'Published starter products across all 12 categories and 4 workshop services to the live database.'
      );
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to seed catalog.'));
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatusChange = async (
    id: string,
    status: InquiryRecord['status']
  ) => {
    try {
      await adminUpdateInquiryStatus(id, status);
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? {...inq, status} : inq))
      );
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to update inquiry status.'));
    }
  };

  const handleDeleteInquiryRecord = async (id: string) => {
    try {
      await adminDeleteInquiry(id);
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    } catch (err) {
      setErrorMsg(formatReadableError(err, 'Failed to delete inquiry.'));
    }
  };

  const hasMissingStarter =
    CATALOG_ITEMS.some((p) => !liveProducts.some((lp) => lp.id === p.id)) ||
    STARTER_SERVICES.some((s) => !liveServices.some((ls) => ls.id === s.id));

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Page Header */}
        <div className="bg-white border border-[#E4E1D8] rounded-lg px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={SYSTEM_LOGO_URL}
              alt="SWEDS WOOD ENTERPRISE Logo"
              className="w-11 h-11 rounded-md border border-[#E4E1D8] bg-white p-0.5 object-contain shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1F352B]" aria-hidden="true" />
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171715]">
                  Admin Catalog &amp; Services Studio
                </h1>
              </div>
              <p className="text-xs text-[#5C5B55]">
                Restricted to authorized SWEDS WOOD ENTERPRISE administrators
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {(user || localAdminUsername) && (
              <button
                type="button"
                onClick={() => void handleAdminSignOut()}
                className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-[#E4E1D8] bg-white hover:bg-[#F1EFE9] text-[#171715] rounded-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-medium border border-[#E4E1D8] bg-[#F8F7F4] hover:bg-[#EFECE5] text-[#171715] rounded-md inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Storefront</span>
            </a>
          </div>
        </div>

        {/* Auth Gates / Main Studio */}
        {authLoading && !localAdminUsername ? (
          <div className="py-16 bg-white border border-[#E4E1D8] rounded-lg text-center text-sm text-[#5C5B55]">
            Verifying administrator session...
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="max-w-md mx-auto my-8 bg-white border border-[#E4E1D8] rounded-lg p-8 space-y-5">
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl font-semibold text-[#171715]">
                Administrator Sign-In Required
              </h2>
              <p className="text-sm text-[#5C5B55] leading-relaxed">
                Sign in with your SWEDS WOOD ENTERPRISE administrator
                credentials to add, edit, or remove products, services, and
                photos.
              </p>
            </div>

            {user && (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-md text-xs space-y-2">
                <div>
                  Google account{' '}
                  <span className="font-semibold">{user.email}</span> does not
                  have administrator access. Sign in with administrator
                  credentials below or switch Google accounts.
                </div>
                <button
                  type="button"
                  onClick={() => void handleAdminSignOut()}
                  className="font-medium underline cursor-pointer"
                >
                  Sign out Google account
                </button>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 text-left bg-red-50 border border-red-200 text-red-900 rounded-md text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCredentialSignIn} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Username *
                </label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter administrator username"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Password *
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Signing in...' : 'Sign In with Username & Password'}
              </button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-[#E4E1D8]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-2 text-[#5C5B55]">or</span>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleAdminSignIn()}
              className="w-full min-h-[42px] px-5 py-2 text-sm font-medium border border-[#E4E1D8] bg-[#F8F7F4] hover:bg-[#EFECE5] text-[#171715] rounded-md transition-colors cursor-pointer disabled:opacity-50"
            >
              Sign in with Google
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Banner & Starter Seeder */}
            <div className="bg-white border border-[#E4E1D8] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#5C5B55]">
                Signed in as{' '}
                <span className="font-semibold text-[#171715]">
                  {activeAdminLabel}
                </span>{' '}
                ·{' '}
                {usingStarterFallback
                  ? 'Showing starter preview until live database is populated'
                  : `${liveProducts.length} live products · ${liveServices.length} live services`}
              </div>

              {(usingStarterFallback || hasMissingStarter) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSeedStarterData()}
                  className="min-h-[38px] px-4 py-1.5 text-xs font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {usingStarterFallback
                      ? 'Publish 12 Starter Products & 4 Services'
                      : 'Fill Missing Starter Categories'}
                  </span>
                </button>
              )}
            </div>

            {feedback && (
              <div className="p-3 bg-white border border-[#1F352B] text-[#1F352B] rounded-md text-xs font-medium flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-red-900 rounded-md text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-[#E4E1D8] pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-[#1F352B] text-white'
                    : 'bg-white border border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715]'
                }`}
              >
                Products ({liveProducts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === 'services'
                    ? 'bg-[#1F352B] text-white'
                    : 'bg-white border border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715]'
                }`}
              >
                Services ({liveServices.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === 'inquiries'
                    ? 'bg-[#1F352B] text-white'
                    : 'bg-white border border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715]'
                }`}
              >
                Customer Inquiries
              </button>
            </div>

            {/* TAB 1: PRODUCTS */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                {/* 12-Category Quick Selector Matrix */}
                <div className="bg-white border border-[#E4E1D8] rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#171715]">
                      Select Category to Add or Inspect
                    </span>
                    <span className="text-xs text-[#5C5B55] tabular-nums">
                      {ALL_CATEGORIES.length} supported categories
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_CATEGORIES.map((cat) => {
                      const count = liveProducts.filter(
                        (p) => p.category === cat
                      ).length;
                      const selected = prodCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleCategorySelect(cat)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                            selected
                              ? 'bg-[#1F352B] border-[#1F352B] text-white'
                              : 'bg-[#F8F7F4] border-[#E4E1D8] text-[#171715] hover:border-[#171715]'
                          }`}
                        >
                          {cat} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <form
                    onSubmit={handleSaveProduct}
                    className="lg:col-span-6 bg-white border border-[#E4E1D8] rounded-lg p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-[#171715]">
                        {editingProductId
                          ? `Edit ${prodCategory} Product`
                          : `Add ${prodCategory} Product`}
                      </h2>
                      {editingProductId && (
                        <button
                          type="button"
                          onClick={resetProductForm}
                          className="text-xs text-[#5C5B55] underline cursor-pointer"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          placeholder={`e.g. Bespoke ${prodCategory}`}
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          SKU Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={prodSku}
                          onChange={(e) => setProdSku(e.target.value)}
                          placeholder="e.g. SWE-HB-109"
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Division
                        </label>
                        <select
                          value={prodDivision}
                          onChange={(e) =>
                            handleDivisionChange(e.target.value as Division)
                          }
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        >
                          <option value="Home Furniture">Home Furniture</option>
                          <option value="Office Furniture">
                            Office Furniture
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Category (All 12)
                        </label>
                        <select
                          value={prodCategory}
                          onChange={(e) =>
                            handleCategorySelect(e.target.value as Category)
                          }
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        >
                          <optgroup label="Home Furniture">
                            {HOME_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Office Furniture">
                            {OFFICE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Guide Price ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={prodPrice}
                          onChange={(e) => setProdPrice(e.target.value)}
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Dimensions
                        </label>
                        <input
                          type="text"
                          required
                          value={prodDimensions}
                          onChange={(e) => setProdDimensions(e.target.value)}
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Lead Time
                        </label>
                        <input
                          type="text"
                          required
                          value={prodLeadTime}
                          onChange={(e) => setProdLeadTime(e.target.value)}
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Materials &amp; Joinery
                        </label>
                        <input
                          type="text"
                          required
                          value={prodMaterials}
                          onChange={(e) => setProdMaterials(e.target.value)}
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#171715] mb-1">
                          Availability Label
                        </label>
                        <input
                          type="text"
                          value={prodAvailability}
                          onChange={(e) => setProdAvailability(e.target.value)}
                          placeholder="e.g. Made to Order, In Stock"
                          className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#171715] mb-1">
                        Description *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={prodDescription}
                        onChange={(e) => setProdDescription(e.target.value)}
                        placeholder="Describe craftsmanship, comfort, and commercial or residential use..."
                        className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                    </div>

                    <div>
                      <div className="text-xs font-medium text-[#171715] mb-1.5">
                        Available Timber Finishes
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ALL_TIMBER_FINISHES.map((fin) => {
                          const active = prodFinishes.includes(fin);
                          return (
                            <button
                              key={fin}
                              type="button"
                              onClick={() => toggleFinish(fin)}
                              className={`px-2.5 py-1 text-xs rounded-md border cursor-pointer ${
                                active
                                  ? 'bg-[#1F352B] border-[#1F352B] text-white'
                                  : 'bg-[#F8F7F4] border-[#E4E1D8] text-[#5C5B55]'
                              }`}
                            >
                              {fin}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#E4E1D8]">
                      <label className="block text-xs font-medium text-[#171715]">
                        Product Photo (Upload, Choose Gallery, or URL)
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md inline-flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {uploadingProdPhoto ? 'Uploading...' : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              void handlePhotoUpload(e, 'product')
                            }
                          />
                        </label>
                        <select
                          value={
                            STUDIO_IMAGE_PRESETS.some(
                              (p) => p.url === prodImageUrl
                            )
                              ? prodImageUrl
                              : ''
                          }
                          onChange={(e) => {
                            if (e.target.value) setProdImageUrl(e.target.value);
                          }}
                          className="flex-1 min-h-[38px] px-2.5 py-1.5 text-xs bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                        >
                          <option value="">Select Studio Gallery Photo...</option>
                          {STUDIO_IMAGE_PRESETS.map((preset) => (
                            <option key={preset.url} value={preset.url}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={prodImageUrl}
                        onChange={(e) => setProdImageUrl(e.target.value)}
                        placeholder="/uploads/... or https://..."
                        className="w-full min-h-[36px] px-3 py-1 text-xs font-mono bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                      {prodImageUrl && (
                        <div className="aspect-[16/9] w-full rounded-md overflow-hidden border border-[#E4E1D8] bg-[#F1EFE9]">
                          <img
                            src={prodImageUrl}
                            alt="Product preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[42px] px-4 py-2 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {editingProductId
                          ? 'Save Product Changes'
                          : 'Publish Product'}
                      </span>
                    </button>
                  </form>

                  {/* Existing Live Products List */}
                  <div className="lg:col-span-6 space-y-3">
                    <h2 className="text-sm font-semibold text-[#171715]">
                      Published Products in Database ({liveProducts.length})
                    </h2>
                    {liveProducts.length === 0 ? (
                      <div className="p-6 bg-white border border-[#E4E1D8] rounded-lg text-sm text-[#5C5B55]">
                        No products saved in Firestore yet. Use the form on the
                        left to add a product, or click &ldquo;Publish 12
                        Starter Products &amp; 4 Services&rdquo; above.
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                        {liveProducts.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 bg-white border border-[#E4E1D8] rounded-lg flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={item.image || STUDIO_IMAGE_PRESETS[0].url}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-16 h-12 rounded-sm object-cover border border-[#E4E1D8] shrink-0 bg-[#F1EFE9]"
                              />
                              <div className="min-w-0">
                                <div className="text-xs text-[#5C5B55] truncate">
                                  {item.category} · {item.sku}
                                </div>
                                <div className="text-sm font-semibold text-[#171715] truncate">
                                  {item.name}
                                </div>
                                <div className="text-xs font-mono text-[#5C5B55] tabular-nums">
                                  ${item.guidePrice.toLocaleString()}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleEditProduct(item)}
                                aria-label={`Edit ${item.name}`}
                                className="w-9 h-9 flex items-center justify-center rounded-md border border-[#E4E1D8] hover:bg-[#F1EFE9] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(item)}
                                aria-label={`Delete ${item.name}`}
                                className="w-9 h-9 flex items-center justify-center rounded-md border border-[#E4E1D8] text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SERVICES */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <form
                  onSubmit={handleSaveService}
                  className="lg:col-span-6 bg-white border border-[#E4E1D8] rounded-lg p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#171715]">
                      {editingServiceId
                        ? 'Edit Workshop Service'
                        : 'Add New Service'}
                    </h2>
                    {editingServiceId && (
                      <button
                        type="button"
                        onClick={resetServiceForm}
                        className="text-xs text-[#5C5B55] underline cursor-pointer"
                      >
                        Cancel edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#171715] mb-1">
                        Service Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={svcTitle}
                        onChange={(e) => setSvcTitle(e.target.value)}
                        placeholder="e.g. Custom Reception Build-Out"
                        className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171715] mb-1">
                        Service Category *
                      </label>
                      <input
                        type="text"
                        required
                        value={svcCategory}
                        onChange={(e) => setSvcCategory(e.target.value)}
                        className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#171715] mb-1">
                      Summary *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={svcSummary}
                      onChange={(e) => setSvcSummary(e.target.value)}
                      placeholder="Describe scope, craftsmanship process, and client outcomes..."
                      className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#171715] mb-1">
                      Key Deliverables *
                    </label>
                    <input
                      type="text"
                      required
                      value={svcDeliverables}
                      onChange={(e) => setSvcDeliverables(e.target.value)}
                      placeholder="Shop drawings, timber finish samples, on-site installation"
                      className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#171715] mb-1">
                        Turnaround Time
                      </label>
                      <input
                        type="text"
                        required
                        value={svcTurnaround}
                        onChange={(e) => setSvcTurnaround(e.target.value)}
                        className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#171715] mb-1">
                        Price Guide Note
                      </label>
                      <input
                        type="text"
                        required
                        value={svcPriceNote}
                        onChange={(e) => setSvcPriceNote(e.target.value)}
                        className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#E4E1D8]">
                    <label className="block text-xs font-medium text-[#171715]">
                      Service Photo (Upload, Choose Gallery, or URL)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="min-h-[38px] px-3 py-1.5 text-xs font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {uploadingSvcPhoto ? 'Uploading...' : 'Upload Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => void handlePhotoUpload(e, 'service')}
                        />
                      </label>
                      <select
                        value={
                          STUDIO_IMAGE_PRESETS.some(
                            (p) => p.url === svcImageUrl
                          )
                            ? svcImageUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) setSvcImageUrl(e.target.value);
                        }}
                        className="flex-1 min-h-[38px] px-2.5 py-1.5 text-xs bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                      >
                        <option value="">Select Studio Gallery Photo...</option>
                        {STUDIO_IMAGE_PRESETS.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={svcImageUrl}
                      onChange={(e) => setSvcImageUrl(e.target.value)}
                      className="w-full min-h-[36px] px-3 py-1 text-xs font-mono bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                    />
                    {svcImageUrl && (
                      <div className="aspect-[16/9] w-full rounded-md overflow-hidden border border-[#E4E1D8] bg-[#F1EFE9]">
                        <img
                          src={svcImageUrl}
                          alt="Service preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[42px] px-4 py-2 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {editingServiceId
                        ? 'Save Service Changes'
                        : 'Publish Service'}
                    </span>
                  </button>
                </form>

                {/* Existing Live Services List */}
                <div className="lg:col-span-6 space-y-3">
                  <h2 className="text-sm font-semibold text-[#171715]">
                    Published Services in Database ({liveServices.length})
                  </h2>
                  {liveServices.length === 0 ? (
                    <div className="p-6 bg-white border border-[#E4E1D8] rounded-lg text-sm text-[#5C5B55]">
                      No services saved in Firestore yet. Add a service on the
                      left or publish the starter set above.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                      {liveServices.map((svc) => (
                        <div
                          key={svc.id}
                          className="p-3 bg-white border border-[#E4E1D8] rounded-lg flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={svc.imageUrl}
                              alt={svc.title}
                              referrerPolicy="no-referrer"
                              className="w-16 h-12 rounded-sm object-cover border border-[#E4E1D8] shrink-0 bg-[#F1EFE9]"
                            />
                            <div className="min-w-0">
                              <div className="text-xs text-[#5C5B55] truncate">
                                {svc.category} · {svc.turnaround}
                              </div>
                              <div className="text-sm font-semibold text-[#171715] truncate">
                                {svc.title}
                              </div>
                              <div className="text-xs text-[#5C5B55] truncate">
                                {svc.priceNote}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditService(svc)}
                              aria-label={`Edit ${svc.title}`}
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-[#E4E1D8] hover:bg-[#F1EFE9] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteService(svc)}
                              aria-label={`Delete ${svc.title}`}
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-[#E4E1D8] text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: CUSTOMER INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#171715]">
                    Submitted Customer Inquiries ({inquiries.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => void loadInquiries()}
                    className="text-xs font-medium text-[#1F352B] underline cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="p-6 bg-white border border-[#E4E1D8] rounded-lg text-sm text-[#5C5B55]">
                    No customer inquiries recorded in Firestore yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-4 bg-white border border-[#E4E1D8] rounded-lg space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="text-xs text-[#5C5B55] tabular-nums">
                              <span className="font-mono font-semibold text-[#171715]">
                                {inq.referenceId}
                              </span>{' '}
                              · {inq.projectType} · {inq.createdAtText}
                            </div>
                            <div className="text-sm font-semibold text-[#171715] mt-0.5">
                              {inq.fullName} — {inq.email} · {inq.phone}
                            </div>
                            {inq.location && (
                              <div className="text-xs text-[#5C5B55]">
                                Location: {inq.location}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) =>
                                void handleInquiryStatusChange(
                                  inq.id,
                                  e.target.value as InquiryRecord['status']
                                )
                              }
                              className="min-h-[36px] px-2.5 py-1 text-xs font-medium bg-[#F8F7F4] border border-[#E4E1D8] rounded-md"
                            >
                              <option value="New">New</option>
                              <option value="Quoted">Quoted</option>
                              <option value="In Production">
                                In Production
                              </option>
                              <option value="Completed">Completed</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                void handleDeleteInquiryRecord(inq.id)
                              }
                              aria-label={`Delete inquiry ${inq.referenceId}`}
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-[#E4E1D8] text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <ul className="text-xs text-[#5C5B55] space-y-0.5 border-t border-[#E4E1D8] pt-2">
                          {inq.itemsSummary.map((line, i) => (
                            <li key={i}>· {line}</li>
                          ))}
                        </ul>
                        {inq.message && (
                          <p className="text-xs text-[#171715] bg-[#F8F7F4] p-2.5 rounded-md">
                            {inq.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
