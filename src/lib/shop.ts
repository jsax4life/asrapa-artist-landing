/** « Ma boutique » de l'artiste (/artist/shop). Rien n'est en vente sans l'accord de l'équipe AsraPa. */
import type { AxiosRequestConfig } from 'axios';
import { apiClient, ApiError } from './api';

export type ProductStatus = 'draft' | 'in_review' | 'awaiting_stock' | 'live' | 'sold_out' | 'rejected';

export interface ArtistProduct {
  _id: string;
  name: string;
  category: string;
  description?: string;
  priceFcfa: number;
  status: ProductStatus;
  rejectionReason?: string;
  photos: { name: string; url: string }[];
  variants: { _id: string; label: string; declared: number; available: number }[];
}

export interface ShopSummary {
  reservedFcfa: number;
  availableFcfa: number;
  paidFcfa: number;
  unitsSold: number;
  productsLive: number;
  commissionRate: number;
}

export interface Earning {
  _id: string;
  name?: string;
  variantLabel?: string;
  qty?: number;
  amountFcfa: number;
  status: 'reserved' | 'available' | 'in_batch' | 'paid' | 'cancelled';
  createdAt: string;
}

export interface PayoutAccount {
  operator: 'airtel' | 'moov';
  msisdnLast4: string;
  holderName: string;
  status: 'pending' | 'verified';
}

export interface MyShop {
  summary: ShopSummary;
  products: ArtistProduct[];
  earnings: Earning[];
  account: PayoutAccount | null;
}

export interface ProductFields {
  name: string;
  category: string;
  description: string;
  priceFcfa: number;
  variants: { label: string; declared: number }[];
}

export const CATEGORIES = ['tshirt', 'cap', 'sweat', 'poster', 'other'];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
export const MIN_PRICE = 500;
export const MAX_PHOTOS = 4;
export const OPERATORS = [
  { id: 'airtel', name: 'Airtel Money' },
  { id: 'moov', name: 'Moov Money' },
];

export const hasSizes = (category: string) => category === 'tshirt' || category === 'sweat';
/** Une fois envoyé à l'équipe, le produit ne se modifie plus. */
export const canEdit = (p: ArtistProduct) => p.status === 'draft' || p.status === 'rejected';
/** Même calcul que le serveur : la commission est arrondie, l'artiste a le reste. */
export const shareOf = (price: number, commissionRate: number) => price - Math.round(price * commissionRate);

const call = async <T>(config: AxiosRequestConfig): Promise<T> => (await apiClient.request({ ...config, url: `/artist/shop${config.url}` })).data?.data;

/** Null tant que la boutique n'est pas ouverte sur le serveur (404). */
export async function fetchMyShop(): Promise<MyShop | null> {
  try {
    const [summary, { products }, { earnings }, { account }] = await Promise.all([
      call<ShopSummary>({ url: '/summary' }),
      call<{ products: ArtistProduct[] }>({ url: '/products' }),
      call<{ earnings: Earning[] }>({ url: '/earnings' }),
      call<{ account: PayoutAccount | null }>({ url: '/payout-account' }),
    ]);
    return { summary, products, earnings, account };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const saveProduct = (fields: Partial<ProductFields>, id?: string) =>
  call<{ product: ArtistProduct }>({ method: id ? 'PATCH' : 'POST', url: id ? `/products/${id}` : '/products', data: fields }).then((d) => d.product);
export const addPhoto = (id: string, file: File) =>
  call({ method: 'POST', url: `/products/${id}/photos`, data: file, headers: { 'Content-Type': file.type }, timeout: 120_000 });
export const removePhoto = (id: string, name: string) => call({ method: 'DELETE', url: `/products/${id}/photos/${encodeURIComponent(name)}` });
export const removeProduct = (id: string) => call({ method: 'DELETE', url: `/products/${id}` });
export const savePayoutAccount = (data: { operator: string; msisdn: string; holderName: string }) => call({ method: 'PUT', url: '/payout-account', data });

/** L'artiste a coché les deux engagements. Un produit refusé redevient un brouillon avant de repartir. */
export async function submitProduct(product: ArtistProduct) {
  if (product.status === 'rejected') await saveProduct({}, product._id);
  await call({ method: 'POST', url: `/products/${product._id}/submit`, data: { rightsConfirmed: true, consignmentAccepted: true } });
}
