import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Minus, Pizza, Plus, X } from 'lucide-react';
import {
  calculateHalfHalfBasePrice,
  formatBRL,
  getProductPriceForSize,
} from '../lib/pricing';
import type { CartItem, Product, SizeId, StoreConfig } from '../types';
import { SafeImage } from './SafeImage';

interface PizzaConfiguratorModalProps {
  open: boolean;
  mode: 'single' | 'half-half';
  initialProduct: Product | null;
  products: Product[];
  config: StoreConfig;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function PizzaConfiguratorModal({
  open,
  mode,
  initialProduct,
  products,
  config,
  onClose,
  onAddToCart,
}: PizzaConfiguratorModalProps) {
  const halfEligible = useMemo(
    () => products.filter((p) => p.available && p.isHalfHalfEligible),
    [products]
  );

  const activeSizes = useMemo(
    () => config.sizes.filter((s) => s.active),
    [config.sizes]
  );
  const activeCrusts = useMemo(
    () => config.crusts.filter((c) => c.active),
    [config.crusts]
  );
  const activeExtras = useMemo(
    () => config.extras.filter((e) => e.active),
    [config.extras]
  );

  const isNonPizza =
    initialProduct &&
    ['bebidas', 'acompanhamentos', 'combos'].includes(initialProduct.categoryId) &&
    mode === 'single';

  const [isHalfHalf, setIsHalfHalf] = useState(mode === 'half-half');
  const [sizeId, setSizeId] = useState<SizeId>('grande');
  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');
  const [activeSide, setActiveSide] = useState<'left' | 'right'>('left');
  const [crustId, setCrustId] = useState<string>('tradicional');
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!open) return;
    setQuantity(1);
    setNotes('');
    setSelectedExtraIds([]);
    setCrustId(activeCrusts[0]?.id || 'tradicional');
    setActiveSide('left');

    const defaultIsHalf = mode === 'half-half';
    setIsHalfHalf(defaultIsHalf);

    if (
      initialProduct &&
      ['bebidas', 'acompanhamentos', 'combos'].includes(initialProduct.categoryId) &&
      !defaultIsHalf
    ) {
      setSizeId('unico');
    } else {
      const preferred =
        activeSizes.find((s) => s.id === 'grande')?.id ||
        activeSizes[0]?.id ||
        'grande';
      setSizeId(preferred);
    }

    const first =
      initialProduct && initialProduct.isHalfHalfEligible
        ? initialProduct.id
        : halfEligible[0]?.id || '';
    const second = halfEligible.find((p) => p.id !== first)?.id || first;
    setLeftId(first);
    setRightId(second);
  }, [open, mode, initialProduct, halfEligible, activeSizes, activeCrusts]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const leftProduct =
    halfEligible.find((p) => p.id === leftId) || halfEligible[0] || null;
  const rightProduct =
    halfEligible.find((p) => p.id === rightId) || halfEligible[1] || leftProduct;
  const singleProduct = initialProduct || leftProduct;

  if (!singleProduct && !isHalfHalf) return null;

  const selectedSizeObj = activeSizes.find((s) => s.id === sizeId);
  const sizeLabel = isNonPizza
    ? 'Unidade'
    : selectedSizeObj
      ? `${selectedSizeObj.label} (${selectedSizeObj.slices} fatias)`
      : 'Grande';

  const selectedCrust =
    !isNonPizza && activeCrusts.find((c) => c.id === crustId);
  const crustPrice = selectedCrust ? selectedCrust.price : 0;

  const chosenExtras = !isNonPizza
    ? activeExtras.filter((e) => selectedExtraIds.includes(e.id))
    : [];
  const extrasTotal = chosenExtras.reduce((sum, e) => sum + e.price, 0);

  let basePrice = 0;
  if (isHalfHalf && leftProduct && rightProduct) {
    basePrice = calculateHalfHalfBasePrice(
      leftProduct,
      rightProduct,
      sizeId,
      config
    );
  } else if (singleProduct) {
    basePrice = getProductPriceForSize(singleProduct, sizeId, config);
  }

  const unitPrice = Number((basePrice + crustPrice + extrasTotal).toFixed(2));
  const totalPrice = Number((unitPrice * quantity).toFixed(2));

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const swapHalves = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const handleConfirm = () => {
    if (isHalfHalf && leftProduct && rightProduct) {
      onAddToCart({
        cartId: `half-${leftProduct.id}-${rightProduct.id}-${sizeId}-${crustId}-${selectedExtraIds.sort().join(',')}-${notes.trim()}`,
        kind: 'half-half',
        isHalfHalf: true,
        leftProductId: leftProduct.id,
        rightProductId: rightProduct.id,
        leftName: leftProduct.name,
        rightName: rightProduct.name,
        leftImageUrl: leftProduct.imageUrl,
        rightImageUrl: rightProduct.imageUrl,
        leftIngredients: leftProduct.ingredients,
        rightIngredients: rightProduct.ingredients,
        name: `½ ${leftProduct.name} + ½ ${rightProduct.name}`,
        imageUrl: leftProduct.imageUrl,
        sizeId,
        sizeLabel,
        crustId: selectedCrust ? selectedCrust.id : undefined,
        crustName: selectedCrust ? selectedCrust.name : undefined,
        crustPrice,
        extras: chosenExtras.map((e) => ({ id: e.id, name: e.name, price: e.price })),
        notes: notes.trim(),
        unitPrice,
        quantity,
      });
    } else if (singleProduct) {
      onAddToCart({
        cartId: `single-${singleProduct.id}-${sizeId}-${crustId}-${selectedExtraIds.sort().join(',')}-${notes.trim()}`,
        kind: 'single',
        productId: singleProduct.id,
        name: singleProduct.name,
        imageUrl: singleProduct.imageUrl,
        sizeId,
        sizeLabel,
        crustId: selectedCrust ? selectedCrust.id : undefined,
        crustName: selectedCrust ? selectedCrust.name : undefined,
        crustPrice,
        extras: chosenExtras.map((e) => ({ id: e.id, name: e.name, price: e.price })),
        notes: notes.trim(),
        unitPrice,
        quantity,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isHalfHalf ? 'Monte sua pizza meio a meio' : singleProduct?.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#181818] text-[#F5F5F2] w-full sm:max-w-5xl max-h-[94vh] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0 bg-[#111111]">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#F5F5F2] truncate">
              {isHalfHalf
                ? 'Monte sua Pizza — Meio a Meio'
                : singleProduct?.name}
            </h2>
            <p className="text-xs text-[#A9A9A5]">
              {isNonPizza
                ? 'Selecione a quantidade e adicione ao seu pedido'
                : 'Escolha tamanho, sabores, borda e adicionais em tempo real'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#202020] text-[#F5F5F2] flex items-center justify-center hover:bg-[#F2C32C] hover:text-[#111111] transition-colors cursor-pointer shrink-0"
            aria-label="Fechar configurador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Unified Pizza Stage */}
          <div className="lg:col-span-5 bg-[#111111] p-6 sm:p-8 flex flex-col items-center justify-center lg:sticky lg:top-0 border-b lg:border-b-0 lg:border-r border-white/10">
            {isHalfHalf && leftProduct && rightProduct ? (
              <>
                <div className="relative p-3.5 rounded-full bg-gradient-to-br from-[#6E472B]/55 via-[#3B2618]/40 to-[#111111] border border-[#8A5E3B]/40 shadow-[0_24px_60px_rgba(0,0,0,0.85)] mb-5">
                  <div className="relative w-[240px] h-[240px] sm:w-[288px] sm:h-[288px] rounded-full overflow-hidden bg-[#181818]">
                    {/* Left half */}
                    <div
                      className="absolute inset-0 transition-opacity duration-200"
                      style={{ clipPath: 'inset(0 50% 0 0)' }}
                    >
                      <SafeImage
                        key={leftProduct.id}
                        src={leftProduct.imageUrl}
                        alt={`Metade 1: ${leftProduct.name}`}
                        fallbackLabel={leftProduct.name}
                        className="w-full h-full object-cover scale-[1.05]"
                      />
                    </div>
                    {/* Right half */}
                    <div
                      className="absolute inset-0 transition-opacity duration-200"
                      style={{ clipPath: 'inset(0 0 0 50%)' }}
                    >
                      <SafeImage
                        key={rightProduct.id}
                        src={rightProduct.imageUrl}
                        alt={`Metade 2: ${rightProduct.name}`}
                        fallbackLabel={rightProduct.name}
                        className="w-full h-full object-cover scale-[1.05]"
                      />
                    </div>
                    {/* Realistic subtle divider */}
                    <div
                      className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#F5F5F2]/85 shadow-[0_0_10px_rgba(0,0,0,0.8)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={swapHalves}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2C32C] hover:text-[#F5F5F2] transition-colors mb-5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  Trocar lados
                </button>

                <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-[#F2C32C] font-semibold block mb-1">
                      1ª metade
                    </span>
                    <p className="font-display font-bold text-sm text-[#F5F5F2] mb-1">
                      {leftProduct.name}
                    </p>
                    <p className="text-[#A9A9A5] leading-relaxed">
                      {leftProduct.ingredients.join(', ')}
                    </p>
                  </div>
                  <div className="pl-3 border-l border-white/10">
                    <span className="text-[#F2C32C] font-semibold block mb-1">
                      2ª metade
                    </span>
                    <p className="font-display font-bold text-sm text-[#F5F5F2] mb-1">
                      {rightProduct.name}
                    </p>
                    <p className="text-[#A9A9A5] leading-relaxed">
                      {rightProduct.ingredients.join(', ')}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              singleProduct && (
                <div className="w-full flex flex-col items-center text-center">
                  <div
                    className={`w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] ${
                      isNonPizza ? 'rounded-2xl' : 'rounded-full'
                    } overflow-hidden shadow-2xl border-4 border-white/10 bg-[#181818] mb-5`}
                  >
                    <SafeImage
                      src={singleProduct.imageUrl}
                      alt={singleProduct.name}
                      categoryId={singleProduct.categoryId}
                      fallbackLabel={singleProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#F5F5F2] mb-2">
                    {singleProduct.name}
                  </h3>
                  <p className="text-sm text-[#A9A9A5] max-w-[34ch] leading-relaxed mb-3">
                    {singleProduct.description}
                  </p>
                  <p className="text-xs text-[#F2C32C]/85">
                    {singleProduct.ingredients.join(' · ')}
                  </p>
                </div>
              )
            )}
          </div>

          {/* Right Configuration Panel */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-7 bg-[#181818]">
            {!isNonPizza && initialProduct?.isHalfHalfEligible && (
              <div className="flex items-center gap-2 p-1 rounded-full bg-[#111111] border border-white/10">
                <button
                  type="button"
                  onClick={() => setIsHalfHalf(false)}
                  className={`flex-1 py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    !isHalfHalf
                      ? 'bg-[#F5F5F2] text-[#111111]'
                      : 'text-[#A9A9A5] hover:text-[#F5F5F2]'
                  }`}
                >
                  Inteira (1 sabor)
                </button>
                <button
                  type="button"
                  onClick={() => setIsHalfHalf(true)}
                  className={`flex-1 py-2.5 px-3 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isHalfHalf
                      ? 'bg-[#F2C32C] text-[#111111]'
                      : 'text-[#A9A9A5] hover:text-[#F5F5F2]'
                  }`}
                >
                  <Pizza className="w-3.5 h-3.5" />
                  Meio a meio (2 sabores)
                </button>
              </div>
            )}

            {/* 1. Size */}
            {!isNonPizza && (
              <div>
                <h3 className="font-display font-bold text-base text-[#F5F5F2] mb-3">
                  1. Escolha o tamanho
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {activeSizes.map((s) => {
                    const pricePreview =
                      isHalfHalf && leftProduct && rightProduct
                        ? calculateHalfHalfBasePrice(
                            leftProduct,
                            rightProduct,
                            s.id,
                            config
                          )
                        : singleProduct
                          ? getProductPriceForSize(singleProduct, s.id, config)
                          : 0;
                    const active = sizeId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSizeId(s.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[76px] ${
                          active
                            ? 'bg-[#F2C32C] text-[#111111] border-[#F2C32C]'
                            : 'bg-[#111111] text-[#F5F5F2] border-white/10 hover:border-[#F2C32C]/60'
                        }`}
                      >
                        <span className="font-display font-bold text-sm block">
                          {s.label}
                        </span>
                        <span
                          className={`text-[11px] block mb-1 ${
                            active ? 'text-[#111111]/75' : 'text-[#A9A9A5]'
                          }`}
                        >
                          {s.slices} fatias · {s.diameterCm}cm
                        </span>
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            active ? 'text-[#111111]' : 'text-[#F2C32C]'
                          }`}
                        >
                          {formatBRL(pricePreview)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Two Flavor Pickers */}
            {isHalfHalf && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="font-display font-bold text-base text-[#F5F5F2]">
                    2. Escolha os 2 sabores
                  </h3>
                  <span className="text-xs text-[#A9A9A5]">
                    Regra:{' '}
                    {config.halfHalfPricingRule === 'average'
                      ? 'média dos sabores'
                      : 'maior valor entre os sabores'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <button
                    type="button"
                    onClick={() => setActiveSide('left')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      activeSide === 'left'
                        ? 'bg-[#F2C32C]/15 border-[#F2C32C] text-[#F5F5F2]'
                        : 'bg-[#111111] border-white/10 text-[#A9A9A5]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#F2C32C] block">
                      1ª metade (esquerda)
                    </span>
                    <span className="font-display font-bold text-sm text-[#F5F5F2] truncate block">
                      {leftProduct?.name || 'Selecionar'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSide('right')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      activeSide === 'right'
                        ? 'bg-[#F2C32C]/15 border-[#F2C32C] text-[#F5F5F2]'
                        : 'bg-[#111111] border-white/10 text-[#A9A9A5]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#F2C32C] block">
                      2ª metade (direita)
                    </span>
                    <span className="font-display font-bold text-sm text-[#F5F5F2] truncate block">
                      {rightProduct?.name || 'Selecionar'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {halfEligible.map((flavor) => {
                    const isSelectedOnActive =
                      activeSide === 'left'
                        ? leftId === flavor.id
                        : rightId === flavor.id;
                    const price = getProductPriceForSize(flavor, sizeId, config);

                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => {
                          if (activeSide === 'left') {
                            setLeftId(flavor.id);
                            setActiveSide('right');
                          } else {
                            setRightId(flavor.id);
                          }
                        }}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelectedOnActive
                            ? 'bg-[#F2C32C] text-[#111111] border-[#F2C32C]'
                            : 'bg-[#111111] text-[#F5F5F2] border-white/10 hover:border-[#F2C32C]/55'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-[#202020]">
                          <SafeImage
                            src={flavor.imageUrl}
                            alt={flavor.name}
                            fallbackLabel={flavor.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="font-display font-bold text-sm block truncate">
                            {flavor.name}
                          </span>
                          <span
                            className={`text-xs font-semibold tabular-nums ${
                              isSelectedOnActive ? 'text-[#111111]/80' : 'text-[#F2C32C]'
                            }`}
                          >
                            {formatBRL(price)}
                          </span>
                        </div>
                        {isSelectedOnActive && (
                          <Check className="w-4 h-4 text-[#111111] shrink-0 mr-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Crust */}
            {!isNonPizza && activeCrusts.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-base text-[#F5F5F2] mb-3">
                  {isHalfHalf ? '3. Escolha a borda' : '2. Escolha a borda'}
                </h3>
                <div className="space-y-2">
                  {activeCrusts.map((crust) => {
                    const active = crustId === crust.id;
                    return (
                      <button
                        key={crust.id}
                        type="button"
                        onClick={() => setCrustId(crust.id)}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left text-sm transition-colors cursor-pointer min-h-[48px] ${
                          active
                            ? 'bg-[#F2C32C]/12 border-[#F2C32C] text-[#F5F5F2] font-semibold'
                            : 'bg-[#111111] border-white/10 text-[#F5F5F2]/85 hover:border-white/25'
                        }`}
                      >
                        <span>{crust.name}</span>
                        <span className="tabular-nums text-xs font-semibold text-[#F2C32C] shrink-0">
                          {crust.price > 0 ? `+ ${formatBRL(crust.price)}` : 'Inclusa'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Extras */}
            {!isNonPizza && activeExtras.length > 0 && (
              <div>
                <h3 className="font-display font-bold text-base text-[#F5F5F2] mb-3">
                  {isHalfHalf ? '4. Ingredientes extras' : '3. Ingredientes extras'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeExtras.map((extra) => {
                    const checked = selectedExtraIds.includes(extra.id);
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        onClick={() => toggleExtra(extra.id)}
                        className={`flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-left text-sm transition-colors cursor-pointer min-h-[48px] ${
                          checked
                            ? 'bg-[#F2C32C]/15 border-[#F2C32C] text-[#F5F5F2] font-medium'
                            : 'bg-[#111111] border-white/10 text-[#F5F5F2]/85 hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              checked
                                ? 'bg-[#F2C32C] border-[#F2C32C] text-[#111111]'
                                : 'border-white/30'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className="truncate">{extra.name}</span>
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#F2C32C] shrink-0">
                          +{formatBRL(extra.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Observations */}
            <div>
              <label
                htmlFor="item-notes"
                className="font-display font-bold text-base text-[#F5F5F2] block mb-2"
              >
                Observações do pedido
              </label>
              <textarea
                id="item-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={240}
                rows={2}
                placeholder="Ex.: tirar cebola, massa bem assada, cortar em mais fatias..."
                className="w-full rounded-xl border border-white/12 bg-[#111111] px-4 py-3 text-sm text-[#F5F5F2] placeholder:text-[#A9A9A5]/70 focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
              />
            </div>
          </div>
        </div>

        {/* Sticky Action Bar */}
        <div className="px-5 sm:px-7 py-4 bg-[#111111] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <div className="inline-flex items-center rounded-full border border-white/15 bg-[#181818]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 flex items-center justify-center text-[#F5F5F2] hover:text-[#F2C32C] cursor-pointer"
                aria-label="Diminuir quantidade"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-display font-bold text-sm tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-11 h-11 flex items-center justify-center text-[#F5F5F2] hover:text-[#F2C32C] cursor-pointer"
                aria-label="Aumentar quantidade"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right sm:text-left">
              <span className="block text-[11px] text-[#A9A9A5]">Total do item</span>
              <span className="font-display font-bold text-xl text-[#F5F5F2] tabular-nums">
                {formatBRL(totalPrice)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm sm:text-base hover:bg-[#FFCF3F] transition-colors cursor-pointer min-h-[50px]"
          >
            Adicionar ao carrinho · {formatBRL(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
