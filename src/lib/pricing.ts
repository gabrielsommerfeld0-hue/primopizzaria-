import type {
  CartItem,
  DiscountCoupon,
  FulfillmentType,
  HalfHalfPricingRule,
  PaymentMethod,
  Product,
  SizeId,
  StoreConfig,
} from '../types';
import { PAYMENT_METHOD_LABELS } from '../types';

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function getProductPriceForSize(
  product: Product,
  sizeId: SizeId,
  config: StoreConfig
): number {
  if (product.pricesBySize && typeof product.pricesBySize[sizeId] === 'number') {
    return product.pricesBySize[sizeId]!;
  }
  if (sizeId === 'unico') {
    return product.basePrice;
  }
  const size = config.sizes.find((s) => s.id === sizeId);
  const multiplier = size ? size.multiplier : 1;
  return Number((product.basePrice * multiplier).toFixed(2));
}

export function calculateHalfHalfBasePrice(
  left: Product,
  right: Product,
  sizeId: SizeId,
  config: StoreConfig,
  overrideRule?: HalfHalfPricingRule
): number {
  const leftPrice = getProductPriceForSize(left, sizeId, config);
  const rightPrice = getProductPriceForSize(right, sizeId, config);
  const rule = overrideRule ?? config.halfHalfPricingRule;
  if (rule === 'average') {
    return Number(((leftPrice + rightPrice) / 2).toFixed(2));
  }
  return Math.max(leftPrice, rightPrice);
}

export function evaluateDiscount(
  codeRaw: string,
  subtotal: number,
  coupons: DiscountCoupon[]
): { coupon: DiscountCoupon | null; amount: number; message: string } {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { coupon: null, amount: 0, message: '' };
  const found = coupons.find((c) => c.active && c.code.toUpperCase() === code);
  if (!found) {
    return { coupon: null, amount: 0, message: 'Cupom não encontrado ou inativo.' };
  }
  if (subtotal < found.minSubtotal) {
    return {
      coupon: null,
      amount: 0,
      message: `Válido para pedidos a partir de ${formatBRL(found.minSubtotal)}.`,
    };
  }
  const rawDiscount =
    found.type === 'percent' ? (subtotal * found.value) / 100 : found.value;
  const amount = Number(Math.min(rawDiscount, subtotal).toFixed(2));
  return {
    coupon: found,
    amount,
    message:
      found.type === 'percent'
        ? `Cupom ${found.code} aplicado (${found.value}% off).`
        : `Cupom ${found.code} aplicado (-${formatBRL(found.value)}).`,
  };
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  address?: string;
  number?: string;
  complement?: string;
  reference?: string;
  paymentMethod: PaymentMethod;
  changeFor?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  discountCode?: string;
  total: number;
  notes?: string;
}): string {
  const cleanPhone = params.whatsappNumber.replace(/\D/g, '');
  const lines: string[] = [
    `*Novo pedido — PRIMO PIZZERIA*`,
    `Código: *${params.orderCode}*`,
    ``,
    `*Cliente:* ${params.customerName}`,
    `*WhatsApp:* ${params.customerPhone}`,
    `*Modalidade:* ${params.fulfillmentType === 'entrega' ? 'Entrega' : 'Retirada no balcão'}`,
  ];

  if (params.fulfillmentType === 'entrega') {
    lines.push(
      `*Endereço:* ${params.address || ''}, ${params.number || ''}${
        params.complement ? ` — ${params.complement}` : ''
      }`
    );
    if (params.reference) {
      lines.push(`*Referência:* ${params.reference}`);
    }
  }

  lines.push(``, `*Itens do pedido:*`);
  for (const item of params.items) {
    lines.push(`• ${item.quantity}x ${item.name} (${item.sizeLabel}) — ${formatBRL(item.unitPrice * item.quantity)}`);
    if (item.crustName && item.crustPrice > 0) {
      lines.push(`   Borda: ${item.crustName}`);
    }
    if (item.extras.length > 0) {
      lines.push(`   Extras: ${item.extras.map((e) => e.name).join(', ')}`);
    }
    if (item.notes) {
      lines.push(`   Obs.: ${item.notes}`);
    }
  }

  lines.push(
    ``,
    `Subtotal: ${formatBRL(params.subtotal)}`,
    `Entrega: ${params.deliveryFee > 0 ? formatBRL(params.deliveryFee) : 'Grátis / Retirada'}`
  );
  if (params.discount > 0) {
    lines.push(
      `Desconto${params.discountCode ? ` (${params.discountCode})` : ''}: -${formatBRL(params.discount)}`
    );
  }
  lines.push(`*Total estimado:* ${formatBRL(params.total)}`);
  lines.push(`*Pagamento:* ${PAYMENT_METHOD_LABELS[params.paymentMethod]}`);
  if (params.paymentMethod === 'dinheiro' && params.changeFor) {
    lines.push(`*Troco para:* ${params.changeFor}`);
  }
  if (params.notes) {
    lines.push(``, `*Observações:* ${params.notes}`);
  }
  lines.push(``, `_Obs.: Pedido enviado pelo site. Aguardando confirmação da pizzaria._`);

  const text = encodeURIComponent(lines.join('\n'));
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function slugifyId(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `item-${Date.now()}`
  );
}
