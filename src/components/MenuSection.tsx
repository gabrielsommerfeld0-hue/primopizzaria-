import { useMemo, useState } from 'react';
import { Pizza, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { formatBRL, getProductPriceForSize } from '../lib/pricing';
import type { Category, Product, StoreConfig } from '../types';
import { SafeImage } from './SafeImage';

interface MenuSectionProps {
  categories: Category[];
  products: Product[];
  config: StoreConfig;
  catalogSource: 'demo' | 'firebase';
  activeCategory: string;
  onChangeCategory: (categoryId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenConfigurator: () => void;
}

export function MenuSection({
  categories,
  products,
  config,
  catalogSource,
  activeCategory,
  onChangeCategory,
  onSelectProduct,
  onQuickAdd,
  onOpenConfigurator,
}: MenuSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products
      .filter((p) => p.available)
      .filter((p) => (activeCategory === 'todas' ? true : p.categoryId === activeCategory))
      .filter((p) => {
        if (!query) return true;
        return (
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.ingredients.some((i) => i.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [products, activeCategory, searchTerm]);

  const hasDemoItems = useMemo(
    () => catalogSource === 'demo' || products.some((p) => p.isDemo),
    [catalogSource, products]
  );

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name || 'Cardápio';

  return (
    <section
      id="cardapio"
      className="py-16 sm:py-24 bg-[#111111] text-[#F5F5F2] border-t border-white/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#F2C32C] mb-2">
              Cardápio editorial
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#F5F5F2]">
              Escolha seus sabores
            </h2>
            {hasDemoItems && (
              <p className="text-xs text-[#A9A9A5] mt-2 max-w-[60ch]">
                Dados demonstrativos: sabores, ingredientes e valores são ilustrativos e podem ser atualizados pela área administrativa.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenConfigurator}
            className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#F2C32C] text-[#F5F5F2] font-display font-bold text-sm hover:bg-[#F2C32C] hover:text-[#111111] transition-colors cursor-pointer shrink-0 min-h-[46px]"
          >
            <Pizza className="w-4 h-4 text-[#F2C32C] group-hover:text-[#111111] transition-colors" />
            Montar meio a meio
          </button>
        </div>

        {/* Category tabs & search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-9 border-b border-white/10">
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Categorias do cardápio"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'todas'}
              onClick={() => onChangeCategory('todas')}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[42px] ${
                activeCategory === 'todas'
                  ? 'bg-[#F2C32C] text-[#111111]'
                  : 'bg-[#181818] text-[#A9A9A5] hover:text-[#F5F5F2] border border-white/10'
              }`}
            >
              Todas
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => onChangeCategory(cat.id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[42px] ${
                  activeCategory === cat.id
                    ? 'bg-[#F2C32C] text-[#111111]'
                    : 'bg-[#181818] text-[#A9A9A5] hover:text-[#F5F5F2] border border-white/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#A9A9A5] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar sabor ou ingrediente..."
              aria-label="Buscar sabor ou ingrediente"
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#181818] border border-white/12 text-sm text-[#F5F5F2] placeholder:text-[#A9A9A5]/70 focus:outline-none focus:ring-2 focus:ring-[#F2C32C] min-h-[44px]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#181818] rounded-2xl border border-white/10">
            <SlidersHorizontal className="w-8 h-8 text-[#F2C32C] mx-auto mb-3" />
            <p className="font-display font-bold text-lg text-[#F5F5F2] mb-1">
              Nenhum item encontrado
            </p>
            <p className="text-sm text-[#A9A9A5] mb-5">
              Tente limpar a busca ou escolher outra categoria.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                onChangeCategory('todas');
              }}
              className="px-5 py-2.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm cursor-pointer"
            >
              Mostrar tudo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isNonPizza = ['bebidas', 'acompanhamentos', 'combos'].includes(
                product.categoryId
              );
              const startingPrice = isNonPizza
                ? getProductPriceForSize(product, 'unico', config)
                : getProductPriceForSize(product, 'broto', config);

              return (
                <article
                  key={product.id}
                  className="group bg-[#181818] rounded-2xl border border-white/10 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#F2C32C]/55"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="aspect-[4/3] w-full bg-[#111111] overflow-hidden cursor-pointer block"
                  >
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      categoryId={product.categoryId}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>

                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-xs text-[#A9A9A5] mb-1 flex items-center gap-2">
                      <span>{getCategoryName(product.categoryId)}</span>
                      {product.isHalfHalfEligible && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#F2C32C] font-medium">Meio a meio</span>
                        </>
                      )}
                    </p>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left font-display text-xl font-bold text-[#F5F5F2] hover:text-[#F2C32C] transition-colors cursor-pointer mb-2"
                    >
                      {product.name}
                    </button>

                    <p className="text-sm text-[#A9A9A5] leading-relaxed line-clamp-2 mb-5">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] text-[#A9A9A5]">
                          {isNonPizza ? 'Valor' : 'A partir de'}
                        </span>
                        <span className="font-display font-bold text-lg text-[#F5F5F2] tabular-nums">
                          {formatBRL(startingPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="px-3.5 py-2.5 rounded-full border border-white/15 text-[#F5F5F2] text-xs font-semibold hover:border-[#F2C32C] hover:text-[#F2C32C] transition-colors cursor-pointer min-h-[42px]"
                        >
                          Personalizar
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F2C32C] text-[#111111] text-xs font-display font-bold hover:bg-[#FFCF3F] transition-colors cursor-pointer min-h-[42px]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Adicionar
                        </button>
                      </div>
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
