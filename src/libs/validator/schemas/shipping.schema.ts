import { z } from 'zod';

export const shippingValidationSchema = z
    .object({
        name: z.string({ message: 'نام الزامی است' }),
        description: z.string().optional(),
        cost: z.string().optional(),
        is_free: z.boolean(),
        free_scope: z.enum(['all', 'cities']),
        free_cities: z.array(z.string()).optional(),
        is_post_pay: z.boolean()
    })
    .superRefine((v, ctx) => {
        if (v.is_free && v.free_scope === 'cities' && !v.free_cities?.length) {
            ctx.addIssue({ code: 'custom', path: ['free_cities'], message: 'حداقل یک شهر انتخاب کنید' });
        }

        if (v.is_post_pay || (v.is_free && v.free_scope === 'all')) return;

        const cost = v.cost?.trim() ?? '';
        if (!/^[0-9]*$/.test(cost)) {
            ctx.addIssue({ code: 'custom', path: ['cost'], message: 'هزینه را فقط با اعداد انگلیسی وارد کنید' });
        } else if (!v.is_free && !Number(cost)) {
            ctx.addIssue({
                code: 'custom',
                path: ['cost'],
                message: 'هزینه را وارد کنید، یا ارسال رایگان یا پس‌کرایه را روشن کنید'
            });
        }
    });
