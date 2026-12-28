import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_CONFIG,
} from '../data/defaultCatalog';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type {
  Category,
  OrderRecord,
  OrderStatus,
  Product,
  StoreConfig,
} from '../types';

export function useStoreData() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [catalogSource, setCatalogSource] = useState<'demo' | 'firebase'>('demo');
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      await testConnection();

      const [catsSnap, prodsSnap, configSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(100))),
        getDoc(doc(db, 'config', 'store')),
      ]);

      let hasRemoteData = false;

      if (!catsSnap.empty) {
        hasRemoteData = true;
        setCategories(
          catsSnap.docs.map((d) => ({
            ...(d.data() as Omit<Category, 'id'>),
            id: d.id,
          }))
        );
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }

      if (!prodsSnap.empty) {
        hasRemoteData = true;
        setProducts(
          prodsSnap.docs.map((d) => ({
            ...(d.data() as Omit<Product, 'id'>),
            id: d.id,
          }))
        );
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }

      if (configSnap.exists()) {
        hasRemoteData = true;
        const data = configSnap.data() as StoreConfig;
        setStoreConfig({
          ...DEFAULT_STORE_CONFIG,
          ...data,
        });
      } else {
        setStoreConfig(DEFAULT_STORE_CONFIG);
      }

      setCatalogSource(hasRemoteData ? 'firebase' : 'demo');
    } catch (error) {
      // Keep storefront functional with demo defaults if offline or rules not yet initialized
      console.warn('Usando cardápio demonstrativo local:', error);
      setCatalogSource('demo');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const seedDefaultCatalogToFirestore = useCallback(async () => {
    const batch = writeBatch(db);

    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        id: cat.id,
        name: cat.name,
        description: cat.description || '',
        sortOrder: cat.sortOrder,
        active: cat.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const prod of DEFAULT_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        name: prod.name,
        description: prod.description,
        ingredients: prod.ingredients,
        categoryId: prod.categoryId,
        imageUrl: prod.imageUrl,
        basePrice: prod.basePrice,
        ...(prod.pricesBySize ? { pricesBySize: prod.pricesBySize } : {}),
        available: prod.available,
        isFeatured: prod.isFeatured,
        isHalfHalfEligible: prod.isHalfHalfEligible,
        isDemo: prod.isDemo,
        sortOrder: prod.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'config', 'store'), {
      ...DEFAULT_STORE_CONFIG,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      await loadCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [loadCatalog]);

  const saveCategory = useCallback(
    async (cat: Category, isNew: boolean) => {
      const path = `categories/${cat.id}`;
      try {
        if (isNew) {
          await setDoc(doc(db, 'categories', cat.id), {
            id: cat.id,
            name: cat.name.trim(),
            description: (cat.description || '').trim(),
            sortOrder: Number(cat.sortOrder) || 0,
            active: cat.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'categories', cat.id), {
            id: cat.id,
            name: cat.name.trim(),
            description: (cat.description || '').trim(),
            sortOrder: Number(cat.sortOrder) || 0,
            active: cat.active,
            updatedAt: serverTimestamp(),
          });
        }
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [loadCatalog]
  );

  const removeCategory = useCallback(
    async (categoryId: string) => {
      const path = `categories/${categoryId}`;
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [loadCatalog]
  );

  const saveProduct = useCallback(
    async (product: Product, isNew: boolean) => {
      const path = `products/${product.id}`;
      const cleanPrices = product.pricesBySize
        ? Object.fromEntries(
            Object.entries(product.pricesBySize).filter(
              ([k, v]) =>
                ['broto', 'media', 'grande', 'familia', 'unico'].includes(k) &&
                typeof v === 'number' &&
                !Number.isNaN(v)
            )
          )
        : undefined;

      const payload: Record<string, unknown> = {
        name: product.name.trim().slice(0, 100),
        description: product.description.trim().slice(0, 360),
        ingredients: product.ingredients.map((i) => i.trim()).filter(Boolean).slice(0, 24),
        categoryId: product.categoryId,
        imageUrl: product.imageUrl.trim().slice(0, 500),
        basePrice: Number(product.basePrice) || 0,
        available: product.available,
        isFeatured: product.isFeatured,
        isHalfHalfEligible: product.isHalfHalfEligible,
        isDemo: product.isDemo,
        sortOrder: Number(product.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      };
      if (cleanPrices && Object.keys(cleanPrices).length > 0) {
        payload.pricesBySize = cleanPrices;
      }

      try {
        if (isNew) {
          await setDoc(doc(db, 'products', product.id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'products', product.id), payload);
        }
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [loadCatalog]
  );

  const removeProduct = useCallback(
    async (productId: string) => {
      const path = `products/${productId}`;
      try {
        await deleteDoc(doc(db, 'products', productId));
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [loadCatalog]
  );

  const saveStoreConfig = useCallback(
    async (nextConfig: StoreConfig) => {
      const path = 'config/store';
      try {
        const ref = doc(db, 'config', 'store');
        const snap = await getDoc(ref);
        const payload = {
          storeName: nextConfig.storeName.trim().slice(0, 80),
          tagline: (nextConfig.tagline || '').trim().slice(0, 160),
          address: nextConfig.address.trim().slice(0, 240),
          whatsappNumber: nextConfig.whatsappNumber.trim().slice(0, 24),
          deliveryFee: Math.max(0, Number(nextConfig.deliveryFee) || 0),
          freeDeliveryThreshold: Math.max(0, Number(nextConfig.freeDeliveryThreshold) || 0),
          estimatedDeliveryTime: (nextConfig.estimatedDeliveryTime || '').trim().slice(0, 60),
          halfHalfPricingRule: nextConfig.halfHalfPricingRule,
          openingHours: nextConfig.openingHours.trim().slice(0, 240),
          instagramUrl: (nextConfig.instagramUrl || '').trim().slice(0, 300),
          googleMapsUrl: (nextConfig.googleMapsUrl || '').trim().slice(0, 500),
          googleReviewsUrl: (nextConfig.googleReviewsUrl || '').trim().slice(0, 500),
          isOpen: Boolean(nextConfig.isOpen),
          sizes: nextConfig.sizes.slice(0, 10),
          crusts: nextConfig.crusts.slice(0, 20),
          extras: nextConfig.extras.slice(0, 30),
          discounts: nextConfig.discounts.slice(0, 20),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, payload);
        }
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [loadCatalog]
  );

  const submitOrder = useCallback(
    async (order: Omit<OrderRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const path = `orders/${orderId}`;
      try {
        const cleanPayload: Record<string, unknown> = {
          orderCode: order.orderCode,
          customerName: order.customerName.trim().slice(0, 120),
          customerPhone: order.customerPhone.trim().slice(0, 24),
          fulfillmentType: order.fulfillmentType,
          paymentMethod: order.paymentMethod,
          items: order.items.slice(0, 30),
          subtotal: Math.max(0, Number(order.subtotal.toFixed(2))),
          deliveryFee: Math.max(0, Number(order.deliveryFee.toFixed(2))),
          discount: Math.max(0, Number(order.discount.toFixed(2))),
          total: Math.max(0, Number(order.total.toFixed(2))),
          status: 'novo',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        if (order.address) cleanPayload.address = order.address.trim().slice(0, 240);
        if (order.number) cleanPayload.number = order.number.trim().slice(0, 30);
        if (order.complement) cleanPayload.complement = order.complement.trim().slice(0, 120);
        if (order.reference) cleanPayload.reference = order.reference.trim().slice(0, 180);
        if (order.changeFor) cleanPayload.changeFor = order.changeFor.trim().slice(0, 40);
        if (order.discountCode) cleanPayload.discountCode = order.discountCode.trim().slice(0, 40);
        if (order.notes) cleanPayload.notes = order.notes.trim().slice(0, 400);

        await setDoc(doc(db, 'orders', orderId), cleanPayload);
        return orderId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const fetchOrders = useCallback(async (): Promise<OrderRecord[]> => {
    const path = 'orders';
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))
      );
      return snap.docs.map((d) => ({
        ...(d.data() as Omit<OrderRecord, 'id'>),
        id: d.id,
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, notes?: string) => {
      const path = `orders/${orderId}`;
      try {
        const updatePayload: Record<string, unknown> = {
          status,
          updatedAt: serverTimestamp(),
        };
        if (typeof notes === 'string') {
          updatePayload.notes = notes.trim().slice(0, 400);
        }
        await updateDoc(doc(db, 'orders', orderId), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    []
  );

  return {
    categories,
    products,
    storeConfig,
    catalogSource,
    loadingCatalog,
    authReady,
    user,
    isAdmin,
    loadCatalog,
    seedDefaultCatalogToFirestore,
    saveCategory,
    removeCategory,
    saveProduct,
    removeProduct,
    saveStoreConfig,
    submitOrder,
    fetchOrders,
    updateOrderStatus,
  };
}
