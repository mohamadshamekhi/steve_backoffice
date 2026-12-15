export interface ShippingCity {
    province: string;
    city: string;
}

export interface Shipping {
    id: string;
    name: string;
    description: string;
    cost: number;
    is_free?: boolean;
    free_scope?: 'all' | 'cities';
    free_cities?: ShippingCity[];
    is_post_pay?: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface ShippingFormValues {
    name: string;
    description: string;
    cost: string;
    is_free: boolean;
    free_scope: 'all' | 'cities';
    /** کلیدهای `cityKey` */
    free_cities: string[];
    is_post_pay: boolean;
    is_active: boolean;
}

/** نام شهر در چند استان تکرار می‌شود، پس کلید شامل استان هم هست. */
export const cityKey = ({ province, city }: ShippingCity) => `${province}|${city}`;

export const toFormValues = (shipping?: Shipping): ShippingFormValues => ({
    name: shipping?.name ?? '',
    description: shipping?.description ?? '',
    cost: shipping ? String(shipping.cost) : '',
    is_free: shipping?.is_free ?? false,
    free_scope: shipping?.free_scope || 'all',
    free_cities: shipping?.free_cities?.map(cityKey) ?? [],
    is_post_pay: shipping?.is_post_pay ?? false,
    is_active: shipping?.is_active ?? true
});

export const toRequestBody = ({ cost, free_scope, free_cities, ...values }: ShippingFormValues) => ({
    ...values,
    cost: Number(cost.trim()) || 0,
    free_scope,
    free_cities:
        values.is_free && free_scope === 'cities'
            ? free_cities.map((key) => {
                  const [province, city] = key.split('|');
                  return { province, city };
              })
            : []
});
