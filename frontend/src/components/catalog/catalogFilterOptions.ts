export interface CatalogFilters {
  isLocal: boolean;
  locations: string[];
  paymentMethods: string[];
  shippingOptions: string[];
  promoPrograms: string[];
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  isLocal: false,
  locations: [],
  paymentMethods: [],
  shippingOptions: [],
  promoPrograms: [],
  minPrice: '',
  maxPrice: '',
};

export interface FilterOption {
  value: string;
  label: string;
}

export const DEFAULT_POPULAR_CITIES: string[] = [
  'Jakarta',
  'Surabaya',
  'Bandung',
  'Medan',
  'Bekasi',
  'Semarang',
];

export const INDONESIAN_CITIES: string[] = [
  'Ambon',
  'Balikpapan',
  'Banda Aceh',
  'Bandar Lampung',
  'Bandung',
  'Banjarmasin',
  'Batam',
  'Batu',
  'Bekasi',
  'Bengkulu',
  'Binjai',
  'Blitar',
  'Bogor',
  'Bontang',
  'Cilegon',
  'Cimahi',
  'Cirebon',
  'Denpasar',
  'Depok',
  'Dumai',
  'Gorontalo',
  'Gresik',
  'Jakarta',
  'Jakarta Barat',
  'Jakarta Pusat',
  'Jakarta Selatan',
  'Jakarta Timur',
  'Jakarta Utara',
  'Jambi',
  'Jayapura',
  'Jember',
  'Karawang',
  'Kediri',
  'Kendari',
  'Kupang',
  'Madiun',
  'Magelang',
  'Makassar',
  'Malang',
  'Manado',
  'Mataram',
  'Medan',
  'Mojokerto',
  'Padang',
  'Palangkaraya',
  'Palembang',
  'Palu',
  'Pangkal Pinang',
  'Pekalongan',
  'Pekanbaru',
  'Pematangsiantar',
  'Pontianak',
  'Probolinggo',
  'Purwokerto',
  'Salatiga',
  'Samarinda',
  'Semarang',
  'Serang',
  'Sidoarjo',
  'Singkawang',
  'Sleman',
  'Solo (Surakarta)',
  'Sorong',
  'Sukabumi',
  'Surabaya',
  'Tangerang',
  'Tangerang Selatan',
  'Tanjungpinang',
  'Tarakan',
  'Tasikmalaya',
  'Tegal',
  'Ternate',
  'Yogyakarta',
];

export const PAYMENT_METHOD_OPTIONS: FilterOption[] = [
  { value: 'cod', label: 'COD (Bayar di tempat)' },
  { value: 'installment', label: 'Cicilan' },
];

export const SHIPPING_OPTION_LIST: FilterOption[] = [
  { value: 'instant', label: 'Instant' },
  { value: 'same_day', label: 'Same Day' },
  { value: 'regular', label: 'Reguler' },
  { value: 'pickup', label: 'Ambil di tempat' },
  { value: 'next_day', label: 'Next Day' },
];

export const PROMO_PROGRAM_OPTIONS: FilterOption[] = [
  { value: 'discount', label: 'Dengan diskon' },
  { value: 'ready_stock', label: 'Ready Stock' },
  { value: 'wholesale', label: 'Grosir' },
  { value: 'free_return', label: 'Bebas pengembalian' },
  { value: 'original_100', label: '100% Ori' },
];
