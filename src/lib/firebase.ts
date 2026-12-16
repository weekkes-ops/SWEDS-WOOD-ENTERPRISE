import {initializeApp} from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  Category,
  Division,
  ElevationType,
  FurnitureItem,
  ServiceItem,
  TimberFinish,
} from '../data/catalog';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({prompt: 'select_account'});

export const BOOTSTRAPPED_ADMIN_EMAIL = 'dgookt@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatReadableError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (!raw) return fallback;

  if (raw.includes('auth/unauthorized-domain')) {
    return 'This website domain is not yet authorized in Firebase Authentication. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing Google verification.';
  }

  try {
    const parsed = JSON.parse(raw) as {error?: string};
    if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
      return parsed.error;
    }
  } catch {
    // Plain string error
  }

  return raw;
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeToAuth(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface ProductPayload {
  sku: string;
  name: string;
  division: Division;
  category: Category;
  guidePrice: number;
  dimensions: string;
  leadTime: string;
  materials: string;
  description: string;
  finishes: TimberFinish[];
  imageUrl: string;
  elevationType: ElevationType;
  availabilityTag?: string;
}

export interface ServicePayload {
  title: string;
  category: string;
  summary: string;
  deliverables: string;
  turnaround: string;
  priceNote: string;
  imageUrl: string;
}

export interface InquiryRecord {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  projectType: 'Residential Home' | 'Corporate Office' | 'Hospitality / Mixed';
  location: string;
  message: string;
  itemsSummary: string[];
  estimatedTotal: number;
  status: 'New' | 'Quoted' | 'In Production' | 'Completed';
  createdAtText: string;
}

function makeSlugId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function fetchProductsFromFirestore(): Promise<FurnitureItem[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sku: String(data.sku || ''),
        name: String(data.name || ''),
        division: data.division as Division,
        category: data.category as Category,
        guidePrice: Number(data.guidePrice || 0),
        dimensions: String(data.dimensions || ''),
        leadTime: String(data.leadTime || ''),
        materials: String(data.materials || ''),
        description: String(data.description || ''),
        finishes: Array.isArray(data.finishes)
          ? (data.finishes as TimberFinish[])
          : ['Natural White Oak'],
        image: String(data.imageUrl || ''),
        elevationType: (data.elevationType || 'desk') as ElevationType,
        availabilityTag: data.availabilityTag
          ? String(data.availabilityTag)
          : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchServicesFromFirestore(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        category: String(data.category || ''),
        summary: String(data.summary || ''),
        deliverables: String(data.deliverables || ''),
        turnaround: String(data.turnaround || ''),
        priceNote: String(data.priceNote || ''),
        imageUrl: String(data.imageUrl || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminCreateProduct(
  payload: ProductPayload,
  uid: string
): Promise<string> {
  const id = makeSlugId('prod');
  const path = `products/${id}`;
  try {
    const docData: Record<string, unknown> = {
      sku: payload.sku.trim().slice(0, 40),
      name: payload.name.trim().slice(0, 120),
      division: payload.division,
      category: payload.category,
      guidePrice: Math.max(0, Math.min(1000000, Number(payload.guidePrice) || 0)),
      dimensions: payload.dimensions.trim().slice(0, 80),
      leadTime: payload.leadTime.trim().slice(0, 50),
      materials: payload.materials.trim().slice(0, 300),
      description: payload.description.trim().slice(0, 1200),
      finishes: payload.finishes.slice(0, 6),
      imageUrl: payload.imageUrl.trim().slice(0, 500),
      elevationType: payload.elevationType.trim().slice(0, 40),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.availabilityTag?.trim()) {
      docData.availabilityTag = payload.availabilityTag.trim().slice(0, 40);
    }
    await setDoc(doc(db, 'products', id), docData);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminUpdateProduct(
  id: string,
  payload: ProductPayload
): Promise<void> {
  const path = `products/${id}`;
  try {
    const updateData: Record<string, unknown> = {
      sku: payload.sku.trim().slice(0, 40),
      name: payload.name.trim().slice(0, 120),
      division: payload.division,
      category: payload.category,
      guidePrice: Math.max(0, Math.min(1000000, Number(payload.guidePrice) || 0)),
      dimensions: payload.dimensions.trim().slice(0, 80),
      leadTime: payload.leadTime.trim().slice(0, 50),
      materials: payload.materials.trim().slice(0, 300),
      description: payload.description.trim().slice(0, 1200),
      finishes: payload.finishes.slice(0, 6),
      imageUrl: payload.imageUrl.trim().slice(0, 500),
      elevationType: payload.elevationType.trim().slice(0, 40),
      availabilityTag: (payload.availabilityTag || '').trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    };
    await updateDoc(doc(db, 'products', id), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminCreateService(
  payload: ServicePayload,
  uid: string
): Promise<string> {
  const id = makeSlugId('svc');
  const path = `services/${id}`;
  try {
    await setDoc(doc(db, 'services', id), {
      title: payload.title.trim().slice(0, 120),
      category: payload.category.trim().slice(0, 60),
      summary: payload.summary.trim().slice(0, 1000),
      deliverables: payload.deliverables.trim().slice(0, 400),
      turnaround: payload.turnaround.trim().slice(0, 60),
      priceNote: payload.priceNote.trim().slice(0, 80),
      imageUrl: payload.imageUrl.trim().slice(0, 500),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminUpdateService(
  id: string,
  payload: ServicePayload
): Promise<void> {
  const path = `services/${id}`;
  try {
    await updateDoc(doc(db, 'services', id), {
      title: payload.title.trim().slice(0, 120),
      category: payload.category.trim().slice(0, 60),
      summary: payload.summary.trim().slice(0, 1000),
      deliverables: payload.deliverables.trim().slice(0, 400),
      turnaround: payload.turnaround.trim().slice(0, 60),
      priceNote: payload.priceNote.trim().slice(0, 80),
      imageUrl: payload.imageUrl.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSeedStarterCatalog(
  products: FurnitureItem[],
  services: ServiceItem[],
  uid: string,
  existingProductIds: Set<string> = new Set(),
  existingServiceIds: Set<string> = new Set()
): Promise<void> {
  const path = 'products+services';
  try {
    const batch = writeBatch(db);
    let ops = 0;

    for (const p of products) {
      if (existingProductIds.has(p.id)) continue;
      const ref = doc(db, 'products', p.id);
      const docData: Record<string, unknown> = {
        sku: p.sku.slice(0, 40),
        name: p.name.slice(0, 120),
        division: p.division,
        category: p.category,
        guidePrice: p.guidePrice,
        dimensions: p.dimensions.slice(0, 80),
        leadTime: p.leadTime.slice(0, 50),
        materials: p.materials.slice(0, 300),
        description: p.description.slice(0, 1200),
        finishes: p.finishes.slice(0, 6),
        imageUrl: (p.image || '').slice(0, 500),
        elevationType: p.elevationType,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (p.availabilityTag) {
        docData.availabilityTag = p.availabilityTag.slice(0, 40);
      }
      batch.set(ref, docData);
      ops += 1;
    }

    for (const s of services) {
      if (existingServiceIds.has(s.id)) continue;
      const ref = doc(db, 'services', s.id);
      batch.set(ref, {
        title: s.title.slice(0, 120),
        category: s.category.slice(0, 60),
        summary: s.summary.slice(0, 1000),
        deliverables: s.deliverables.slice(0, 400),
        turnaround: s.turnaround.slice(0, 60),
        priceNote: s.priceNote.slice(0, 80),
        imageUrl: s.imageUrl.slice(0, 500),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      ops += 1;
    }

    if (ops > 0) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitInquiryToFirestore(input: {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  projectType: 'Residential Home' | 'Corporate Office' | 'Hospitality / Mixed';
  location: string;
  message: string;
  itemsSummary: string[];
  estimatedTotal: number;
}): Promise<void> {
  const id = input.referenceId;
  const path = `inquiries/${id}`;
  try {
    const safeItems = input.itemsSummary
      .slice(0, 30)
      .map((item) => item.trim().slice(0, 240));
    await setDoc(doc(db, 'inquiries', id), {
      referenceId: id.slice(0, 32),
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      phone: input.phone.trim().slice(0, 40),
      projectType: input.projectType,
      location: input.location.trim().slice(0, 200),
      message: input.message.trim().slice(0, 2000),
      itemsSummary: safeItems.length > 0 ? safeItems : ['General Catalog Inquiry'],
      estimatedTotal: Math.max(0, Math.min(10000000, Number(input.estimatedTotal) || 0)),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminFetchInquiries(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as {toDate?: () => Date} | undefined;
      const dateText = ts?.toDate
        ? ts.toDate().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
        : 'Just now';
      return {
        id: d.id,
        referenceId: String(data.referenceId || d.id),
        fullName: String(data.fullName || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        projectType: data.projectType as InquiryRecord['projectType'],
        location: String(data.location || ''),
        message: String(data.message || ''),
        itemsSummary: Array.isArray(data.itemsSummary)
          ? data.itemsSummary.map(String)
          : [],
        estimatedTotal: Number(data.estimatedTotal || 0),
        status: (data.status || 'New') as InquiryRecord['status'],
        createdAtText: dateText,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateInquiryStatus(
  id: string,
  status: InquiryRecord['status']
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadAdminPhoto(dataUrl: string): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Admin sign-in is required to upload photos.');
  }
  const token = await user.getIdToken();
  const res = await fetch('/api/uploads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({dataUrl}),
  });
  const payload = (await res.json()) as {url?: string; error?: string};
  if (!res.ok || !payload.url) {
    throw new Error(payload.error || 'Photo upload failed.');
  }
  return payload.url;
}
