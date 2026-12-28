import { useEffect, useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  BuildYourOwnBanner,
  CategoryShowcaseStrip,
  Footer,
  OurSpaceSection,
  ReviewsTrustSection,
} from './components/HomeShowcaseSections';
import { IntroSplash } from './components/IntroSplash';
import { MenuSection } from './components/MenuSection';
import { PizzaConfiguratorModal } from './components/PizzaConfiguratorModal';
import { ASSETS } from './data/defaultCatalog';
import { useStoreData } from './hooks/useStoreData';
import { formatBRL, getProductPriceForSize } from './lib/pricing';
import type { CartItem, Product } from './types';

const CART_STORAGE_KEY = 'primo_pizzeria_cart_v1';

export default function App() {
  const {
    categories,
    products,
    storeConfig,
    catalogSource,
    authReady,
    user,
    isAdmin,
    seedDefaultCatalogToFirestore,
    saveCategory,
    removeCategory,
    saveProduct,
    removeProduct,
    saveStoreConfig,
    submitOrder,
    fetchOrders,
    updateOrderStatus,
  } = useStoreData();

  const [viewMode, setViewMode] = useState<'store' | 'admin'>('store');
  const [activeCategory, setActiveCategory] = useState<string>('todas');
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [configurator, setConfigurator] = useState<{
    open: boolean;
    mode: 'single' | 'half-half';
    product: Product | null;
  }>({ open: false, mode: 'half-half', product: null });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Lightweight scroll-spy to keep yellow active nav bar accurate
  useEffect(() => {
    if (viewMode !== 'store') return;
    const ids = ['inicio', 'cardapio', 'nossa-pizzaria', 'contato'];
    const onScroll = () => {
      const pos = window.scrollY + 180;
      let current = 'inicio';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= pos) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [viewMode]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.cartId === newItem.cartId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + newItem.quantity,
        };
        return next;
      }
      return [...prev, newItem];
    });
    showToast(`${newItem.name} adicionado ao pedido.`);
  };

  const handleQuickAdd = (product: Product) => {
    const isNonPizza = ['bebidas', 'acompanhamentos', 'combos'].includes(
      product.categoryId
    );
    const sizeId = isNonPizza ? 'unico' : 'grande';
    const sizeLabel = isNonPizza ? 'Unidade' : 'Grande (8 fatias)';
    const unitPrice = getProductPriceForSize(product, sizeId, storeConfig);

    handleAddToCart({
      cartId: `single-${product.id}-${sizeId}-tradicional--`,
      kind: 'single',
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      sizeId,
      sizeLabel,
      crustPrice: 0,
      extras: [],
      notes: '',
      unitPrice,
      quantity: 1,
    });
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((i) => i.cartId !== cartId));
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePickCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    scrollToSection('cardapio');
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const leftProd = products.find((p) => p.id === 'calabresa-especial');
  const rightProd = products.find((p) => p.id === 'frango-catupiry');

  if (viewMode === 'admin') {
    return (
      <ErrorBoundary>
        <AdminDashboard
          authReady={authReady}
          user={user}
          isAdmin={isAdmin}
          catalogSource={catalogSource}
          categories={categories}
          products={products}
          storeConfig={storeConfig}
          onExit={() => {
            setViewMode('store');
            window.scrollTo({ top: 0 });
          }}
          onSeedCatalog={seedDefaultCatalogToFirestore}
          onSaveCategory={saveCategory}
          onDeleteCategory={removeCategory}
          onSaveProduct={saveProduct}
          onDeleteProduct={removeProduct}
          onSaveConfig={saveStoreConfig}
          onFetchOrders={fetchOrders}
          onUpdateOrderStatus={updateOrderStatus}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#111111] text-[#F5F5F2]">
        <IntroSplash />

        <Header
          cartCount={cartCount}
          activeSection={activeSection}
          onOpenCart={() => setCartOpen(true)}
          onNavigateSection={scrollToSection}
          onOpenConfigurator={() =>
            setConfigurator({ open: true, mode: 'half-half', product: null })
          }
        />

        <main>
          <HeroSection
            isOpen={storeConfig.isOpen}
            deliveryTime={storeConfig.estimatedDeliveryTime}
            onViewMenu={() => scrollToSection('cardapio')}
            onStartOrder={() =>
              setConfigurator({ open: true, mode: 'half-half', product: null })
            }
          />

          <CategoryShowcaseStrip
            categories={categories}
            onSelectCategory={handlePickCategory}
          />

          <BuildYourOwnBanner
            leftImage={leftProd?.imageUrl || ASSETS.calabresa}
            rightImage={rightProd?.imageUrl || ASSETS.frangoCatupiry}
            leftName={leftProd?.name || 'Calabresa'}
            rightName={rightProd?.name || 'Frango c/ Catupiry'}
            pricingRuleLabel={
              storeConfig.halfHalfPricingRule === 'average'
                ? 'média dos sabores'
                : 'maior valor entre os sabores'
            }
            onOpenConfigurator={() =>
              setConfigurator({ open: true, mode: 'half-half', product: null })
            }
          />

          <MenuSection
            categories={categories}
            products={products}
            config={storeConfig}
            catalogSource={catalogSource}
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            onSelectProduct={(product) =>
              setConfigurator({ open: true, mode: 'single', product })
            }
            onQuickAdd={handleQuickAdd}
            onOpenConfigurator={() =>
              setConfigurator({ open: true, mode: 'half-half', product: null })
            }
          />

          <OurSpaceSection config={storeConfig} />

          <ReviewsTrustSection config={storeConfig} />
        </main>

        <Footer
          config={storeConfig}
          onNavigateSection={scrollToSection}
          onOpenAdmin={() => {
            setViewMode('admin');
            window.scrollTo({ top: 0 });
          }}
        />

        {/* Compact mobile cart bar */}
        {cartCount > 0 && !cartOpen && !configurator.open && (
          <div className="fixed bottom-4 inset-x-4 sm:hidden z-30">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="w-full px-5 py-3.5 rounded-full bg-[#F2C32C] text-[#111111] shadow-2xl flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-sm font-display font-bold">
                <ShoppingCart className="w-4 h-4" />
                Ver pedido ({cartCount})
              </span>
              <span className="font-display font-black text-base tabular-nums">
                {formatBRL(cartTotal)}
              </span>
            </button>
          </div>
        )}

        {/* Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 sm:bottom-6 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#202020] text-[#F5F5F2] text-sm font-medium shadow-xl border border-[#F2C32C]/40"
          >
            <Check className="w-4 h-4 text-[#F2C32C] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Interactive Half-and-Half / Product Configurator */}
        <PizzaConfiguratorModal
          open={configurator.open}
          mode={configurator.mode}
          initialProduct={configurator.product}
          products={products}
          config={storeConfig}
          onClose={() => setConfigurator((prev) => ({ ...prev, open: false }))}
          onAddToCart={handleAddToCart}
        />

        {/* Cart & WhatsApp Checkout Drawer */}
        <CartDrawer
          open={cartOpen}
          items={cart}
          config={storeConfig}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onClearCart={() => setCart([])}
          onSubmitOrder={submitOrder}
        />
      </div>
    </ErrorBoundary>
  );
}
