import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppOrderUrl,
  evaluateDiscount,
  formatBRL,
} from '../lib/pricing';
import type {
  CartItem,
  FulfillmentType,
  OrderRecord,
  PaymentMethod,
  StoreConfig,
} from '../types';
import { PAYMENT_METHOD_LABELS, VALIDATION_LIMITS } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  config: StoreConfig;
  onClose: () => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemove: (cartId: string) => void;
  onClearCart: () => void;
  onSubmitOrder: (
    order: Omit<OrderRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<string | undefined>;
}

type DrawerStep = 'cart' | 'checkout' | 'done';

export function CartDrawer({
  open,
  items,
  config,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onSubmitOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('entrega');
  const [address, setAddress] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [reference, setReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix_entrega');
  const [changeFor, setChangeFor] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [completedOrder, setCompletedOrder] = useState<{
    orderCode: string;
    whatsappUrl: string;
    total: number;
    savedToCloud: boolean;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    if (step === 'done' && items.length > 0) {
      setStep('cart');
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, items.length, step]);

  if (!open) return null;

  const subtotal = Number(
    items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0).toFixed(2)
  );
  const discountResult = evaluateDiscount(
    appliedCoupon,
    subtotal,
    config.discounts
  );
  const discount = discountResult.amount;

  const freeThreshold = config.freeDeliveryThreshold || 0;
  const deliveryFee =
    fulfillmentType === 'retirada' || items.length === 0
      ? 0
      : freeThreshold > 0 && subtotal >= freeThreshold
        ? 0
        : config.deliveryFee;

  const total = Number(Math.max(0, subtotal - discount + deliveryFee).toFixed(2));

  const handleApplyCoupon = () => {
    const result = evaluateDiscount(couponInput, subtotal, config.discounts);
    setCouponMessage(result.message);
    if (result.coupon) {
      setAppliedCoupon(result.coupon.code);
    } else {
      setAppliedCoupon('');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 2) {
      setFormError('Informe seu nome completo.');
      return;
    }
    if (!VALIDATION_LIMITS.phoneRegex.test(customerPhone.trim())) {
      setFormError('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (fulfillmentType === 'entrega') {
      if (address.trim().length < 3 || number.trim().length < 1) {
        setFormError('Informe o endereço e o número para entrega.');
        return;
      }
    }

    setSubmitting(true);
    const orderCode = `PR-${Date.now().toString().slice(-5)}`;
    const whatsappUrl = buildWhatsAppOrderUrl({
      whatsappNumber: config.whatsappNumber,
      orderCode,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      fulfillmentType,
      address: address.trim(),
      number: number.trim(),
      complement: complement.trim(),
      reference: reference.trim(),
      paymentMethod,
      changeFor: changeFor.trim(),
      items,
      subtotal,
      deliveryFee,
      discount,
      discountCode: discountResult.coupon?.code,
      total,
      notes: notes.trim(),
    });

    let savedToCloud = false;
    try {
      await onSubmitOrder({
        orderCode,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        fulfillmentType,
        address: fulfillmentType === 'entrega' ? address.trim() : '',
        number: fulfillmentType === 'entrega' ? number.trim() : '',
        complement: fulfillmentType === 'entrega' ? complement.trim() : '',
        reference: fulfillmentType === 'entrega' ? reference.trim() : '',
        paymentMethod,
        changeFor: paymentMethod === 'dinheiro' ? changeFor.trim() : '',
        discountCode: discountResult.coupon?.code || '',
        items: items.map((i) => ({
          name: i.name,
          sizeLabel: i.sizeLabel,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          ...(i.crustName && i.crustPrice > 0 ? { crustName: i.crustName } : {}),
          ...(i.extras.length > 0
            ? { extrasNames: i.extras.map((ex) => ex.name) }
            : {}),
          ...(i.notes ? { notes: i.notes } : {}),
          ...(i.isHalfHalf ? { isHalfHalf: true } : {}),
        })),
        subtotal,
        deliveryFee,
        discount,
        total,
        status: 'novo',
        notes: notes.trim(),
      });
      savedToCloud = true;
    } catch (err) {
      console.warn('Pedido encaminhado apenas para WhatsApp:', err);
    } finally {
      setSubmitting(false);
    }

    setCompletedOrder({ orderCode, whatsappUrl, total, savedToCloud });
    onClearCart();
    setStep('done');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Seu pedido"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#181818] text-[#F5F5F2] w-full max-w-md h-full flex flex-col shadow-2xl border-l border-white/10">
        {/* Header */}
        <div className="px-5 py-4 bg-[#111111] border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Voltar ao carrinho"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-[#F5F5F2]">
              {step === 'cart'
                ? 'Seu pedido'
                : step === 'checkout'
                  ? 'Finalizar pedido'
                  : 'Pedido registrado'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#202020] text-[#F5F5F2] flex items-center justify-center hover:bg-[#F2C32C] hover:text-[#111111] transition-colors cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#202020] flex items-center justify-center text-[#F2C32C] mb-4">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <p className="font-display font-bold text-lg text-[#F5F5F2] mb-1">
                    Seu carrinho está vazio
                  </p>
                  <p className="text-sm text-[#A9A9A5] max-w-[26ch]">
                    Escolha seus sabores no cardápio ou monte sua pizza meio a meio.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex gap-3.5 pb-4 border-b border-white/10"
                    >
                      <div
                        className={`relative w-16 h-16 shrink-0 overflow-hidden bg-[#111111] ${
                          item.isHalfHalf ? 'rounded-full' : 'rounded-xl'
                        }`}
                      >
                        {item.isHalfHalf && item.leftImageUrl && item.rightImageUrl ? (
                          <>
                            <div
                              className="absolute inset-0"
                              style={{ clipPath: 'inset(0 50% 0 0)' }}
                            >
                              <SafeImage
                                src={item.leftImageUrl}
                                alt={item.leftName || ''}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div
                              className="absolute inset-0"
                              style={{ clipPath: 'inset(0 0 0 50%)' }}
                            >
                              <SafeImage
                                src={item.rightImageUrl}
                                alt={item.rightName || ''}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div
                              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#F5F5F2]"
                              aria-hidden="true"
                            />
                          </>
                        ) : (
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.name}
                            fallbackLabel={item.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display font-bold text-sm text-[#F5F5F2] leading-snug">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemove(item.cartId)}
                            className="text-[#A9A9A5] hover:text-red-400 p-1 cursor-pointer shrink-0"
                            aria-label={`Remover ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#A9A9A5] mt-0.5">{item.sizeLabel}</p>
                        {item.crustName && item.crustPrice > 0 && (
                          <p className="text-xs text-[#A9A9A5]">Borda: {item.crustName}</p>
                        )}
                        {item.extras.length > 0 && (
                          <p className="text-xs text-[#A9A9A5]">
                            Extras: {item.extras.map((e) => e.name).join(', ')}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-xs text-[#F2C32C] mt-0.5">Obs.: {item.notes}</p>
                        )}

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center rounded-full border border-white/15 bg-[#111111]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, -1)}
                              className="w-8 h-8 flex items-center justify-center hover:text-[#F2C32C] cursor-pointer"
                              aria-label="Diminuir"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.cartId, 1)}
                              className="w-8 h-8 flex items-center justify-center hover:text-[#F2C32C] cursor-pointer"
                              aria-label="Aumentar"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-display font-bold text-sm text-[#F5F5F2] tabular-nums">
                            {formatBRL(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon */}
                  <div className="pt-2">
                    <label
                      htmlFor="coupon-code"
                      className="text-xs font-semibold text-[#F5F5F2] block mb-1.5"
                    >
                      Cupom de desconto
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="coupon-code"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Ex.: PRIMO10"
                        className="flex-1 rounded-full border border-white/15 bg-[#111111] px-4 py-2.5 text-sm text-[#F5F5F2] uppercase focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2.5 rounded-full bg-[#F2C32C] text-[#111111] text-xs font-display font-bold hover:bg-[#FFCF3F] transition-colors cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                    {couponMessage && (
                      <p
                        className={`text-xs mt-1.5 ${
                          discountResult.coupon ? 'text-[#F2C32C]' : 'text-red-400'
                        }`}
                      >
                        {couponMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="primo-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div>
                <span className="text-xs font-semibold text-[#F5F5F2] block mb-2">
                  Forma de recebimento
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#111111] rounded-full border border-white/10">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('entrega')}
                    className={`py-2.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      fulfillmentType === 'entrega'
                        ? 'bg-[#F2C32C] text-[#111111]'
                        : 'text-[#A9A9A5]'
                    }`}
                  >
                    Entrega
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('retirada')}
                    className={`py-2.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      fulfillmentType === 'retirada'
                        ? 'bg-[#F2C32C] text-[#111111]'
                        : 'text-[#A9A9A5]'
                    }`}
                  >
                    Retirada no balcão
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="chk-name" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                  Nome completo *
                </label>
                <input
                  id="chk-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  maxLength={120}
                  className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                />
              </div>

              <div>
                <label htmlFor="chk-phone" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                  WhatsApp *
                </label>
                <input
                  id="chk-phone"
                  required
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  maxLength={24}
                  className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                />
              </div>

              {fulfillmentType === 'entrega' && (
                <>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="col-span-2">
                      <label htmlFor="chk-address" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                        Endereço *
                      </label>
                      <input
                        id="chk-address"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        maxLength={240}
                        className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-number" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                        Número *
                      </label>
                      <input
                        id="chk-number"
                        required
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        maxLength={30}
                        className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="chk-comp" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                        Complemento
                      </label>
                      <input
                        id="chk-comp"
                        value={complement}
                        onChange={(e) => setComplement(e.target.value)}
                        maxLength={120}
                        placeholder="Apto, bloco..."
                        className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-ref" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                        Referência
                      </label>
                      <input
                        id="chk-ref"
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        maxLength={180}
                        className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <span className="text-xs font-semibold text-[#F5F5F2] block mb-2">
                  Pagamento (na entrega ou retirada)
                </span>
                <div className="space-y-2">
                  {(['pix_entrega', 'cartao_entrega', 'dinheiro'] as PaymentMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                          paymentMethod === method
                            ? 'bg-[#F2C32C]/15 border-[#F2C32C] font-semibold text-[#F5F5F2]'
                            : 'bg-[#111111] border-white/10 text-[#A9A9A5]'
                        }`}
                      >
                        {PAYMENT_METHOD_LABELS[method]}
                      </button>
                    )
                  )}
                </div>
                <p className="text-[11px] text-[#A9A9A5] mt-2">
                  O site não processa pagamentos online nem aprova cobranças fictícias. A confirmação ocorre com a equipe pelo WhatsApp.
                </p>
              </div>

              {paymentMethod === 'dinheiro' && (
                <div>
                  <label htmlFor="chk-change" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                    Troco para quanto?
                  </label>
                  <input
                    id="chk-change"
                    value={changeFor}
                    onChange={(e) => setChangeFor(e.target.value)}
                    placeholder="Ex.: R$ 100,00"
                    maxLength={40}
                    className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="chk-notes" className="text-xs font-semibold text-[#F5F5F2] block mb-1">
                  Observações gerais
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={400}
                  placeholder="Algum recado para a cozinha ou entregador?"
                  className="w-full rounded-xl border border-white/15 bg-[#111111] px-3.5 py-2.5 text-sm text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#F2C32C]"
                />
              </div>
            </form>
          )}

          {step === 'done' && completedOrder && (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#F2C32C]/15 text-[#F2C32C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#F5F5F2] mb-1">
                  Pedido {completedOrder.orderCode}
                </h3>
                <p className="text-sm text-[#A9A9A5] leading-relaxed">
                  {completedOrder.savedToCloud
                    ? 'Pedido registrado no painel da pizzaria. Clique abaixo para enviar o resumo completo pelo WhatsApp.'
                    : 'Resumo pronto! Clique abaixo para enviar seu pedido pelo WhatsApp e aguardar confirmação.'}
                </p>
              </div>

              <div className="bg-[#111111] border border-white/10 rounded-2xl p-4 text-sm">
                <span className="text-[#A9A9A5] block text-xs">Total estimado</span>
                <span className="font-display font-bold text-2xl text-[#F2C32C] tabular-nums">
                  {formatBRL(completedOrder.total)}
                </span>
                <span className="block text-xs text-[#A9A9A5] mt-1">
                  Pagamento a confirmar com a pizzaria
                </span>
              </div>

              <a
                href={completedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] transition min-h-[52px]"
              >
                <MessageCircle className="w-5 h-5" />
                Enviar resumo pelo WhatsApp
                <ExternalLink className="w-4 h-4 opacity-75" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  onClose();
                }}
                className="text-sm font-medium text-[#A9A9A5] hover:text-[#F5F5F2] cursor-pointer"
              >
                Voltar ao cardápio
              </button>
            </div>
          )}
        </div>

        {/* Totals & Action */}
        {step !== 'done' && items.length > 0 && (
          <div className="px-5 py-4 border-t border-white/10 bg-[#111111] space-y-3 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#A9A9A5]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatBRL(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#A9A9A5]">
                <span>Taxa de entrega</span>
                <span className="tabular-nums">
                  {deliveryFee > 0 ? formatBRL(deliveryFee) : 'Grátis / Retirada'}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#F2C32C] font-medium">
                  <span>Desconto ({discountResult.coupon?.code})</span>
                  <span className="tabular-nums">-{formatBRL(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-display font-bold text-lg text-[#F5F5F2] pt-2 border-t border-white/10">
                <span>Total estimado</span>
                <span className="tabular-nums">{formatBRL(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] transition-colors cursor-pointer min-h-[50px]"
              >
                Continuar para finalização
              </button>
            ) : (
              <button
                type="submit"
                form="primo-checkout-form"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] disabled:opacity-60 transition-colors cursor-pointer min-h-[50px]"
              >
                {submitting ? 'Registrando pedido...' : 'Confirmar e gerar WhatsApp'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
