import { z } from 'zod';

const optNum = z.preprocess(
  (v) => (v === '' || v === undefined || v === null ? null : Number(v)),
  z.number().min(0, 'Valor inválido.').nullable()
);

export const variantSchema = z.object({
  id: z.string().optional().nullable(),
  name: z.string().trim().min(1, 'Cada variante necesita un nombre.'),
  sku: z.string().trim().min(1, 'Cada variante necesita un SKU.'),
  price: z.coerce.number({ invalid_type_error: 'Precio de variante inválido.' }).min(0, 'El precio de la variante no puede ser negativo.'),
  stock: z.coerce.number().int('El stock debe ser entero.').min(0, 'El stock no puede ser negativo.').default(0),
  minStockAlert: z.coerce.number().int().min(0).default(5),
  weightKg: optNum.optional(),
  lengthCm: optNum.optional(),
  widthCm: optNum.optional(),
  heightCm: optNum.optional(),
  color: z.string().trim().optional().nullable(),
  material: z.string().trim().optional().nullable(),
  image: z.string().trim().optional().nullable(),
});

export const imageSchema = z.object({
  url: z.string().trim().min(1, 'URL de imagen vacía.'),
  alt: z.string().trim().optional().nullable(),
});

export const baseProductSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  slug: z
    .string()
    .trim()
    .min(2, 'El slug es requerido.')
    .regex(/^[a-z0-9-]+$/, 'El slug solo puede contener minúsculas, números y guiones.'),
  sku: z.string().trim().min(1, 'El SKU es requerido.'),
  description: z.string().trim().min(1, 'La descripción es requerida.'),
  shortDescription: z.string().trim().optional().nullable(),
  price: z.coerce.number({ invalid_type_error: 'Precio inválido.' }).positive('El precio debe ser mayor a 0.'),
  compareAtPrice: z.preprocess(
    (v) => (v === '' || v === undefined || v === null ? null : Number(v)),
    z.number().positive('El precio anterior debe ser mayor a 0.').nullable()
  ),
  categoryId: z.string().min(1, 'Selecciona una categoría.'),
  isPublished: z.boolean().default(true),
  isAcademyRecommended: z.boolean().default(false),
  masterComment: z.string().trim().optional().nullable(),
});

export const productCreateSchema = baseProductSchema.extend({
  variants: z.array(variantSchema).min(1, 'Agrega al menos una variante.'),
  images: z.array(imageSchema).default([]),
});

export const productUpdateSchema = productCreateSchema;
export const productPatchSchema = baseProductSchema.partial();

export function zodMessage(err: z.ZodError): string {
  const i = err.issues[0];
  return i ? i.message : 'Datos inválidos.';
}

export const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { orderBy: { name: 'asc' as const } },
};

export function dupVariantSkus(variants: { sku: string }[]): string | null {
  const seen = new Set<string>();
  for (const v of variants) {
    const k = v.sku.trim().toLowerCase();
    if (seen.has(k)) return v.sku;
    seen.add(k);
  }
  return null;
}
