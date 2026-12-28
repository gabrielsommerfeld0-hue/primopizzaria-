import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Database,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { signInWithGooglePopup, signOutAdmin } from '../lib/firebase';
import { formatBRL, slugifyId } from '../lib/pricing';
import type {
  Category,
  OrderRecord,
  OrderStatus,
  Product,
  StoreConfig,
} from '../types';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../types';
import { PrimoLogo } from './PrimoLogo';

interface AdminDashboardProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  catalogSource: 'demo' | 'firebase';
  categories: Category[];
  products: Product[];
  storeConfig: StoreConfig;
  onExit: () => void;
  onSeedCatalog: () => Promise<void>;
  onSaveCategory: (cat: Category, isNew: boolean) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onSaveProduct: (prod: Product, isNew: boolean) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onSaveConfig: (cfg: StoreConfig) => Promise<void>;
  onFetchOrders: () => Promise<OrderRecord[]>;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
}

type AdminTab = 'pedidos' | 'produtos' | 'categorias' | 'config';

export function AdminDashboard({
  authReady,
  user,
  isAdmin,
  catalogSource,
  categories,
  products,
  storeConfig,
  onExit,
  onSeedCatalog,
  onSaveCategory,
  onDeleteCategory,
  onSaveProduct,
  onDeleteProduct,
  onSaveConfig,
  onFetchOrders,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('pedidos');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [ingredientsText, setIngredientsText] = useState('');

  // Category editor state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);

  // Config editor state
  const [draftConfig, setDraftConfig] = useState<StoreConfig>(storeConfig);

  useEffect(() => {
    setDraftConfig(storeConfig);
  }, [storeConfig]);

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3600);
  };

  const loadOrders = async () => {
    if (!isAdmin) return;
    setLoadingOrders(true);
    try {
      const list = await onFetchOrders();
      setOrders(list);
    } catch {
      notify('Não foi possível carregar os pedidos agora.');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isAdmin && tab === 'pedidos') {
      loadOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, tab]);

  const handleLogin = async () => {
    setBusy(true);
    try {
      await signInWithGooglePopup();
    } catch {
      notify('Não foi possível concluir o login com Google.');
    } finally {
      setBusy(false);
    }
  };

  // Loading auth gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-6">
        <p className="text-sm text-white/70">Verificando acesso administrativo...</p>
      </div>
    );
  }

  // Signed-out login screen
  if (!user) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#181818] border border-white/10 rounded-3xl p-8 text-center">
          <div className="flex justify-center mb-6">
            <PrimoLogo variant="light" size="md" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-2">
            Área administrativa
          </h1>
          <p className="text-sm text-white/70 mb-8 leading-relaxed">
            Entre com a conta Google autorizada para gerenciar cardápio, preços, horários, taxa de entrega e pedidos.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleLogin}
            className="w-full py-3.5 px-5 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] disabled:opacity-60 transition-colors cursor-pointer mb-4"
          >
            {busy ? 'Entrando...' : 'Entrar com Google'}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao site
          </button>
        </div>
      </div>
    );
  }

  // Authenticated non-admin gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#181818] border border-white/10 rounded-3xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#F2C32C] mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold mb-2">Acesso restrito</h1>
          <p className="text-sm text-white/70 mb-6 leading-relaxed">
            A conta <strong>{user.email}</strong> não possui permissão de administrador para esta pizzaria.
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="w-full py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/15 cursor-pointer"
            >
              Sair e trocar conta
            </button>
            <button
              type="button"
              onClick={onExit}
              className="text-xs text-white/60 hover:text-white cursor-pointer"
            >
              Voltar ao site
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Helpers for Product editor
  const startNewProduct = () => {
    setIsNewProduct(true);
    setIngredientsText('');
    setEditingProduct({
      id: '',
      name: '',
      description: '',
      ingredients: [],
      categoryId: categories[0]?.id || 'tradicionais',
      imageUrl: '',
      basePrice: 54.9,
      pricesBySize: { broto: 39.9, media: 48.9, grande: 54.9, familia: 68.9 },
      available: true,
      isFeatured: false,
      isHalfHalfEligible: true,
      isDemo: false,
      sortOrder: products.length + 1,
    });
  };

  const startEditProduct = (prod: Product) => {
    setIsNewProduct(false);
    setIngredientsText(prod.ingredients.join(', '));
    setEditingProduct({
      ...prod,
      pricesBySize: { ...(prod.pricesBySize || {}) },
    });
  };

  const submitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    try {
      const id = isNewProduct
        ? slugifyId(editingProduct.name)
        : editingProduct.id;
      await onSaveProduct(
        {
          ...editingProduct,
          id,
          ingredients: ingredientsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        isNewProduct
      );
      setEditingProduct(null);
      notify(isNewProduct ? 'Produto cadastrado!' : 'Produto atualizado!');
    } catch {
      notify('Erro ao salvar produto. Verifique os dados.');
    } finally {
      setBusy(false);
    }
  };

  const submitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    try {
      const id = isNewCategory
        ? slugifyId(editingCategory.name)
        : editingCategory.id;
      await onSaveCategory({ ...editingCategory, id }, isNewCategory);
      setEditingCategory(null);
      notify(isNewCategory ? 'Categoria criada!' : 'Categoria atualizada!');
    } catch {
      notify('Erro ao salvar categoria.');
    } finally {
      setBusy(false);
    }
  };

  const submitConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSaveConfig(draftConfig);
      notify('Configurações da loja salvas!');
    } catch {
      notify('Erro ao salvar configurações.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#111111]">
      {/* Admin Top Bar */}
      <header className="bg-[#111111] text-white sticky top-0 z-30 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <PrimoLogo variant="light" size="sm" />
            <span className="hidden sm:inline text-xs text-white/55 border-l border-white/15 pl-4">
              Painel administrativo
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Ver site
            </button>
            <button
              type="button"
              onClick={() => signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Feedback Toast */}
        {feedback && (
          <div className="p-3.5 rounded-xl bg-[#111111] text-white text-sm font-medium">
            {feedback}
          </div>
        )}

        {/* First-time Firestore seed banner */}
        {catalogSource === 'demo' && (
          <div className="bg-[#181818] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg mb-1">
                Banco de dados pronto para inicialização
              </h2>
              <p className="text-sm text-white/70">
                Atualmente o site exibe o cardápio demonstrativo local. Clique ao lado para gravar as categorias, produtos e configurações iniciais no Firestore e começar a editar.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onSeedCatalog();
                  notify('Cardápio inicial gravado no Firestore!');
                } catch {
                  notify('Erro ao gravar dados iniciais.');
                } finally {
                  setBusy(false);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] shrink-0 cursor-pointer"
            >
              <Database className="w-4 h-4" />
              Publicar cardápio inicial
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-[#111111]/10">
          {(
            [
              { id: 'pedidos', label: 'Pedidos' },
              { id: 'produtos', label: 'Cardápio' },
              { id: 'categorias', label: 'Categorias' },
              { id: 'config', label: 'Configurações' },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-t-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#111111] text-white'
                  : 'text-[#525860] hover:text-[#111111]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ORDERS TAB */}
        {tab === 'pedidos' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold">Pedidos recebidos</h2>
              <button
                type="button"
                onClick={loadOrders}
                disabled={loadingOrders}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#111111]/12 bg-white text-xs font-semibold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                Atualizar
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#111111]/8 p-12 text-center">
                <p className="font-display font-semibold text-base text-[#111111] mb-1">
                  Nenhum pedido registrado ainda
                </p>
                <p className="text-sm text-[#525860]">
                  Quando um cliente finalizar um pedido pelo site, ele aparecerá aqui com todos os detalhes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#111111]/8 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#111111]/6">
                      <div>
                        <span className="font-display font-bold text-lg text-[#111111] mr-3">
                          {order.orderCode}
                        </span>
                        <span className="text-xs text-[#525860]">
                          {order.fulfillmentType === 'entrega' ? 'Entrega' : 'Retirada'} ·{' '}
                          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-lg tabular-nums">
                          {formatBRL(order.total)}
                        </span>
                        <select
                          aria-label={`Status do pedido ${order.orderCode}`}
                          value={order.status}
                          onChange={async (e) => {
                            const next = e.target.value as OrderStatus;
                            try {
                              await onUpdateOrderStatus(order.id, next);
                              setOrders((prev) =>
                                prev.map((o) =>
                                  o.id === order.id ? { ...o, status: next } : o
                                )
                              );
                              notify(`Status atualizado para ${ORDER_STATUS_LABELS[next]}.`);
                            } catch {
                              notify('Erro ao atualizar status.');
                            }
                          }}
                          className="rounded-xl border border-[#111111]/15 bg-[#F5F5F2] px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                        >
                          {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-[#111111]">{order.customerName}</p>
                        <p className="text-[#525860]">{order.customerPhone}</p>
                        {order.fulfillmentType === 'entrega' && (
                          <p className="text-[#525860] mt-1">
                            {order.address}, {order.number}
                            {order.complement ? ` — ${order.complement}` : ''}
                            {order.reference ? ` (${order.reference})` : ''}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-[#111111]">
                            <strong>{item.quantity}x</strong> {item.name} ({item.sizeLabel})
                            {item.crustName ? ` · Borda: ${item.crustName}` : ''}
                            {item.extrasNames && item.extrasNames.length > 0
                              ? ` · Extras: ${item.extrasNames.join(', ')}`
                              : ''}
                          </p>
                        ))}
                        {order.notes && (
                          <p className="text-xs text-[#9E7508] pt-1">Obs.: {order.notes}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'produtos' && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold">Produtos do cardápio</h2>
              <button
                type="button"
                onClick={startNewProduct}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Novo produto
              </button>
            </div>

            {editingProduct && (
              <form
                onSubmit={submitProduct}
                className="bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-4"
              >
                <h3 className="font-display font-bold text-lg">
                  {isNewProduct ? 'Cadastrar produto' : `Editar: ${editingProduct.name}`}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Nome *</label>
                    <input
                      required
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Categoria *</label>
                    <select
                      value={editingProduct.categoryId}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Descrição</label>
                  <textarea
                    rows={2}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      Ingredientes (separados por vírgula)
                    </label>
                    <input
                      value={ingredientsText}
                      onChange={(e) => setIngredientsText(e.target.value)}
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">
                      URL da fotografia
                    </label>
                    <input
                      value={editingProduct.imageUrl}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                      }
                      placeholder="/src/assets/images/..."
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Preço base (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingProduct.basePrice}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          basePrice: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-[#111111]/15 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  {(['broto', 'media', 'grande', 'familia'] as const).map((sz) => (
                    <div key={sz}>
                      <label className="text-xs font-semibold block mb-1 capitalize">
                        {sz} (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={editingProduct.pricesBySize?.[sz] ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            pricesBySize: {
                              ...(editingProduct.pricesBySize || {}),
                              [sz]: e.target.value === '' ? undefined : Number(e.target.value),
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#111111]/15 px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-5 text-sm pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.available}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, available: e.target.checked })
                      }
                    />
                    Disponível
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                      }
                    />
                    Mais pedida (destaque)
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isHalfHalfEligible}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isHalfHalfEligible: e.target.checked,
                        })
                      }
                    />
                    Aceita meio a meio
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!editingProduct.isDemo}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isDemo: !e.target.checked })
                      }
                    />
                    Marcar como oficial
                  </label>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-sm cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Salvar produto
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-4 py-2.5 rounded-xl text-sm text-[#525860] hover:text-[#111111] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-[#111111]/8 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F5F2] text-xs text-[#525860] border-b border-[#111111]/8">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Produto</th>
                    <th className="py-3.5 px-4 font-semibold">Categoria</th>
                    <th className="py-3.5 px-4 font-semibold">Preço base</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111111]/6">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#F5F5F2]/60">
                      <td className="py-3 px-4 font-semibold text-[#111111]">{prod.name}</td>
                      <td className="py-3 px-4 text-[#525860]">
                        {categories.find((c) => c.id === prod.categoryId)?.name || prod.categoryId}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-medium">
                        {formatBRL(prod.basePrice)}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {prod.available ? 'Ativo' : 'Indisponível'}
                        {prod.isDemo ? ' · Demo' : ''}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEditProduct(prod)}
                          className="p-2 rounded-lg hover:bg-[#111111]/5 text-[#111111] cursor-pointer"
                          aria-label={`Editar ${prod.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onDeleteProduct(prod.id);
                              notify('Produto removido.');
                            } catch {
                              notify('Erro ao remover produto.');
                            }
                          }}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                          aria-label={`Excluir ${prod.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* CATEGORIES TAB */}
        {tab === 'categorias' && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold">Categorias</h2>
              <button
                type="button"
                onClick={() => {
                  setIsNewCategory(true);
                  setEditingCategory({
                    id: '',
                    name: '',
                    description: '',
                    sortOrder: categories.length + 1,
                    active: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nova categoria
              </button>
            </div>

            {editingCategory && (
              <form
                onSubmit={submitCategory}
                className="bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold block mb-1">Nome *</label>
                    <input
                      required
                      value={editingCategory.name}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Ordem</label>
                    <input
                      type="number"
                      value={editingCategory.sortOrder}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          sortOrder: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingCategory.active}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, active: e.target.checked })
                    }
                  />
                  Visível no cardápio
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-sm cursor-pointer"
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="px-4 py-2.5 text-sm text-[#525860] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-[#111111]/8 p-5 flex items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-display font-bold text-base">{cat.name}</h3>
                    <p className="text-xs text-[#525860]">
                      Ordem {cat.sortOrder} · {cat.active ? 'Ativa' : 'Oculta'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewCategory(false);
                        setEditingCategory({ ...cat });
                      }}
                      className="p-2 rounded-lg hover:bg-[#111111]/5 cursor-pointer"
                      aria-label={`Editar ${cat.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await onDeleteCategory(cat.id);
                          notify('Categoria removida.');
                        } catch {
                          notify('Erro ao remover categoria.');
                        }
                      }}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                      aria-label={`Excluir ${cat.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STORE CONFIG TAB */}
        {tab === 'config' && (
          <form
            onSubmit={submitConfig}
            className="bg-white rounded-2xl border border-[#111111]/8 p-6 space-y-6"
          >
            <h2 className="font-display text-xl font-bold">Configurações da pizzaria</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold block mb-1">
                  WhatsApp para pedidos (apenas números com DDI 55)
                </label>
                <input
                  value={draftConfig.whatsappNumber}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, whatsappNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">
                  Regra de cálculo meio a meio
                </label>
                <select
                  value={draftConfig.halfHalfPricingRule}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      halfHalfPricingRule: e.target.value as 'highest' | 'average',
                    })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm bg-white"
                >
                  <option value="highest">Cobrar o sabor de maior valor</option>
                  <option value="average">Cobrar a média dos dois sabores</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">
                  Taxa de entrega (R$)
                </label>
                <input
                  type="number"
                  step="0.10"
                  value={draftConfig.deliveryFee}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      deliveryFee: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">
                  Frete grátis acima de (R$, 0 para desativar)
                </label>
                <input
                  type="number"
                  step="1"
                  value={draftConfig.freeDeliveryThreshold || 0}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      freeDeliveryThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm tabular-nums"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold block mb-1">Endereço</label>
                <input
                  value={draftConfig.address}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, address: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold block mb-1">
                  Horário de funcionamento
                </label>
                <input
                  value={draftConfig.openingHours}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, openingHours: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#111111]/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={draftConfig.isOpen}
                onChange={(e) =>
                  setDraftConfig({ ...draftConfig, isOpen: e.target.checked })
                }
              />
              Loja aberta para receber pedidos agora
            </label>

            {/* Editable Crusts */}
            <div className="pt-4 border-t border-[#111111]/8">
              <h3 className="font-display font-bold text-base mb-3">Bordas recheadas</h3>
              <div className="space-y-2">
                {draftConfig.crusts.map((crust, idx) => (
                  <div key={crust.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      className="col-span-7 rounded-xl border border-[#111111]/15 px-3 py-2 text-sm"
                      value={crust.name}
                      onChange={(e) => {
                        const next = [...draftConfig.crusts];
                        next[idx] = { ...crust, name: e.target.value };
                        setDraftConfig({ ...draftConfig, crusts: next });
                      }}
                    />
                    <input
                      type="number"
                      step="0.50"
                      className="col-span-3 rounded-xl border border-[#111111]/15 px-3 py-2 text-sm tabular-nums"
                      value={crust.price}
                      onChange={(e) => {
                        const next = [...draftConfig.crusts];
                        next[idx] = { ...crust, price: Number(e.target.value) };
                        setDraftConfig({ ...draftConfig, crusts: next });
                      }}
                    />
                    <label className="col-span-2 text-xs flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={crust.active}
                        onChange={(e) => {
                          const next = [...draftConfig.crusts];
                          next[idx] = { ...crust, active: e.target.checked };
                          setDraftConfig({ ...draftConfig, crusts: next });
                        }}
                      />
                      Ativa
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Editable Extras */}
            <div className="pt-4 border-t border-[#111111]/8">
              <h3 className="font-display font-bold text-base mb-3">Adicionais</h3>
              <div className="space-y-2">
                {draftConfig.extras.map((extra, idx) => (
                  <div key={extra.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      className="col-span-7 rounded-xl border border-[#111111]/15 px-3 py-2 text-sm"
                      value={extra.name}
                      onChange={(e) => {
                        const next = [...draftConfig.extras];
                        next[idx] = { ...extra, name: e.target.value };
                        setDraftConfig({ ...draftConfig, extras: next });
                      }}
                    />
                    <input
                      type="number"
                      step="0.50"
                      className="col-span-3 rounded-xl border border-[#111111]/15 px-3 py-2 text-sm tabular-nums"
                      value={extra.price}
                      onChange={(e) => {
                        const next = [...draftConfig.extras];
                        next[idx] = { ...extra, price: Number(e.target.value) };
                        setDraftConfig({ ...draftConfig, extras: next });
                      }}
                    />
                    <label className="col-span-2 text-xs flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={extra.active}
                        onChange={(e) => {
                          const next = [...draftConfig.extras];
                          next[idx] = { ...extra, active: e.target.checked };
                          setDraftConfig({ ...draftConfig, extras: next });
                        }}
                      />
                      Ativo
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Salvar configurações
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
