'use client';

import cities from 'libs/constants/cities.json';
import { Input, Switch } from 'libs/ui';
import Fieldset from 'libs/ui/form/FieldSet/Fieldset';
import MultiSelectInput from 'libs/ui/multiSelect';
import { cn } from 'libs/utilities';
import type { ShippingFormValues } from './shipping.form';
import { cityKey } from './shipping.form';

const cityOptions = cities.flatMap(({ province, cities }) =>
    cities.map((city) => ({ value: cityKey({ province, city }), label: `${city} (${province})` }))
);

const SCOPES = [
    { value: 'all', label: 'همه شهرها' },
    { value: 'cities', label: 'شهرهای انتخابی' }
] as const;

interface PricingFieldsProps {
    values: ShippingFormValues;
    errors: Record<string, unknown>;
    touched: Record<string, unknown>;
    setValues: (values: ShippingFormValues) => void;
}

/** رایگان / پس‌کرایه / هزینه — مشترک بین فرم درج و ویرایش نحوه ارسال. */
const PricingFields = ({ values, errors, touched, setValues }: PricingFieldsProps) => {
    const set = (patch: Partial<ShippingFormValues>) => {
        const next = { ...values, ...patch };
        // روشی که همه‌جا رایگان است پس‌کرایه ندارد
        if (next.is_free && next.free_scope === 'all') next.is_post_pay = false;
        setValues(next);
    };

    const freeEverywhere = values.is_free && values.free_scope === 'all';
    const freeInCities = values.is_free && values.free_scope === 'cities';
    const costUnused = freeEverywhere || values.is_post_pay;
    const fieldState = { errors: errors as never, touched: touched as never };

    const costHint = freeEverywhere
        ? 'این روش برای همه شهرها رایگان است'
        : values.is_post_pay
          ? 'هزینه موقع تحویل از مشتری گرفته می‌شود'
          : freeInCities
            ? 'هزینه برای بقیه شهرها؛ اگر صفر باشد، این روش فقط به شهرهای انتخابی نمایش داده می‌شود'
            : 'هزینه را با اعداد انگلیسی وارد کنید';

    return (
        <div className='col-span-full flex flex-col gap-3'>
            <div className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
                <div className='flex items-center justify-between gap-4'>
                    <div>
                        <div className='font-medium'>ارسال رایگان</div>
                        <div className='text-xs text-gray-500'>برای همه شهرها یا فقط شهرهایی که انتخاب می‌کنید</div>
                    </div>
                    <Switch
                        name='is_free'
                        aria-label='ارسال رایگان'
                        checked={values.is_free}
                        onChange={(is_free) => set({ is_free })}
                    />
                </div>

                {values.is_free && (
                    <div className='mt-4 flex flex-col gap-3'>
                        <div className='flex flex-wrap gap-2' role='radiogroup' aria-label='محدوده ارسال رایگان'>
                            {SCOPES.map((scope) => (
                                <label
                                    key={scope.value}
                                    className={cn(
                                        'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm',
                                        values.free_scope === scope.value
                                            ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10'
                                            : 'border-gray-300 dark:border-gray-700'
                                    )}
                                >
                                    <input
                                        type='radio'
                                        name='free_scope'
                                        className='accent-brand-500'
                                        checked={values.free_scope === scope.value}
                                        onChange={() => set({ free_scope: scope.value })}
                                    />
                                    {scope.label}
                                </label>
                            ))}
                        </div>

                        {freeInCities && (
                            <Fieldset name='free_cities' label='شهرهای رایگان' {...fieldState} className='w-full'>
                                <MultiSelectInput
                                    name='free_cities'
                                    aria-label='شهرهای رایگان'
                                    placeholder='نام شهر را جستجو کنید...'
                                    closeMenuOnSelect={false}
                                    options={cityOptions}
                                    value={values.free_cities}
                                    error={Boolean(touched.free_cities && errors.free_cities)}
                                    onChange={(free_cities) => set({ free_cities })}
                                />
                            </Fieldset>
                        )}
                    </div>
                )}
            </div>

            <div
                className={cn(
                    'flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700',
                    freeEverywhere && 'opacity-60'
                )}
            >
                <div>
                    <div className='font-medium'>پس‌کرایه</div>
                    <div className='text-xs text-gray-500'>
                        {freeEverywhere
                            ? 'وقتی ارسال برای همه شهرها رایگان است، پس‌کرایه معنی ندارد'
                            : freeInCities
                              ? 'بقیه شهرها هزینه را موقع تحویل می‌پردازند'
                              : 'مشتری هزینه ارسال را موقع تحویل می‌پردازد'}
                    </div>
                </div>
                <Switch
                    name='is_post_pay'
                    aria-label='پس‌کرایه'
                    disabled={freeEverywhere}
                    checked={values.is_post_pay}
                    onChange={(is_post_pay) => set({ is_post_pay })}
                />
            </div>

            <Fieldset label='هزینه (تومان)' name='cost' {...fieldState} hint={costHint} className='w-full'>
                <Input
                    name='cost'
                    type='text'
                    inputMode='numeric'
                    aria-label='هزینه'
                    disabled={costUnused}
                    error={Boolean(touched.cost && errors.cost)}
                    onChange={(e) => set({ cost: e.target.value })}
                    value={costUnused ? '' : values.cost}
                />
            </Fieldset>
        </div>
    );
};

export default PricingFields;
