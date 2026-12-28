export type SizeId = 'broto' | 'media' | 'grande' | 'familia' | 'unico';

export type OrderStatus =
  | 'novo'
  | 'confirmado'
  | 'preparo'
  | 'saiu_entrega'
  | 'concluido'
  | 'cancelado';

export type FulfillmentType = 'entrega' | 'retirada';

export type PaymentMethod = 'pix_entrega' | 'cartao_entrega' | 'dinheiro';

export type HalfHalfPricingRule = 'highest' | 'average';

export interface SizeOption {
  id: Exclude<SizeId, 'unico'>;
  label: string;
  slices: number;
  diameterCm: number;
  multiplier: number;
  active: boolean;
}

export interface CrustOption {
  id: string;
  name: string;
  price: number;
  active: boolean;
}

export interface ExtraOption {
  id: string;
  name: string;
  price: number;
  active: boolean;
}

export interface DiscountCoupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotal: number;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  categoryId: string;
  imageUrl: string;
  basePrice: number;
  pricesBySize?: Partial<Record<SizeId, number>>;
  available: boolean;
  isFeatured: boolean;
  isHalfHalfEligible: boolean;
  isDemo: boolean;
  sortOrder: number;
}

export interface StoreConfig {
  storeName: string;
  tagline?: string;
  address: string;
  whatsappNumber: string;
  deliveryFee: number;
  freeDeliveryThreshold?: number;
  estimatedDeliveryTime?: string;
  halfHalfPricingRule: HalfHalfPricingRule;
  openingHours: string;
  instagramUrl?: string;
  googleMapsUrl?: string;
  googleReviewsUrl?: string;
  isOpen: boolean;
  sizes: SizeOption[];
  crusts: CrustOption[];
  extras: ExtraOption[];
  discounts: DiscountCoupon[];
}

export interface CartItem {
  cartId: string;
  kind: 'single' | 'half-half';
  productId?: string;
  leftProductId?: string;
  rightProductId?: string;
  name: string;
  imageUrl: string;
  leftImageUrl?: string;
  rightImageUrl?: string;
  sizeId: SizeId;
  sizeLabel: string;
  crustId?: string;
  crustName?: string;
  crustPrice: number;
  extras: { id: string; name: string; price: number }[];
  notes: string;
  unitPrice: number;
  quantity: number;
  isHalfHalf?: boolean;
  leftName?: string;
  rightName?: string;
  leftIngredients?: string[];
  rightIngredients?: string[];
}

export interface OrderRecord {
  id: string;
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
  discountCode?: string;
  items: {
    name: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    crustName?: string;
    extrasNames?: string[];
    notes?: string;
    isHalfHalf?: boolean;
  }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  idRegex: /^[a-zA-Z0-9_-]+$/,
  phoneRegex: /^[0-9+\-()\s]{8,24}$/,
  whatsappRegex: /^[0-9+\-()\s]{0,24}$/,
  productNameMax: 100,
  productDescMax: 360,
  categoryNameMax: 80,
  categoryDescMax: 240,
  addressMax: 240,
  notesMax: 400,
  customerNameMax: 120,
  orderItemsMax: 30,
  ingredientsMax: 24,
} as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  novo: 'Novo',
  confirmado: 'Confirmado',
  preparo: 'Em preparo',
  saiu_entrega: 'Saiu para entrega',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix_entrega: 'Pix na entrega / retirada',
  cartao_entrega: 'Cartão na maquininha',
  dinheiro: 'Dinheiro',
};
