import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const INCOME_CATEGORIES = [
  'Venta Tienda / Mostrador',
  'Colegiatura / Membresía Academia',
  'Clase Privada Magistral',
  'Inscripción a Torneo / Simultánea',
  'Patrocinio / Donación',
  'Convenio Institucional / Escolar',
  'Otros Ingresos',
];

export const PAYMENT_METHODS = [
  'Transferencia / SPEI',
  'Efectivo',
  'Stripe / Tarjeta',
  'Terminal Bancaria',
  'Depósito en OXXO',
  'Otro',
];

const dateStr = z.string().refine((v) => !isNaN(new Date(v).getTime()), 'Fecha inválida.');

export const incomeCreateSchema = z.object({
  concept: z.string().trim().min(1, 'El concepto es obligatorio.').max(300),
  amount: z.coerce.number({ invalid_type_error: 'Monto inválido.' }).positive('El monto debe ser mayor a 0.'),
  date: dateStr.optional(),
  category: z.string().trim().min(1).max(120).default('Otros Ingresos'),
  paymentMethod: z.string().trim().min(1).max(120).default('Transferencia / SPEI'),
  notes: z.string().trim().max(2000).nullable().optional(),
  receiptUrl: z.string().trim().max(1000).nullable().optional(),
});

export const incomeUpdateSchema = z.object({
  concept: z.string().trim().min(1, 'El concepto es obligatorio.').max(300).optional(),
  amount: z.coerce.number({ invalid_type_error: 'Monto inválido.' }).positive('El monto debe ser mayor a 0.').optional(),
  date: dateStr.optional(),
  category: z.string().trim().min(1).max(120).optional(),
  paymentMethod: z.string().trim().min(1).max(120).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  receiptUrl: z.string().trim().max(1000).nullable().optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
});

export const SUB_STATUSES = ['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELED', 'PAUSED'];

/** Construye el filtro Prisma de ingresos manuales a partir de query params. */
export function buildIncomeWhere(sp: URLSearchParams): Prisma.FinanceEntryWhereInput {
  const where: Prisma.FinanceEntryWhereInput = { type: 'INCOME' };
  const q = sp.get('q')?.trim();
  const category = sp.get('category');
  const method = sp.get('method');
  const from = sp.get('from');
  const to = sp.get('to');
  if (q) {
    where.OR = [{ concept: { contains: q } }, { category: { contains: q } }, { notes: { contains: q } }];
  }
  if (category) where.category = category;
  if (method) where.paymentMethod = method;
  const date: Prisma.DateTimeFilter = {};
  if (from && !isNaN(new Date(from).getTime())) date.gte = new Date(`${from}T00:00:00`);
  if (to && !isNaN(new Date(to).getTime())) date.lte = new Date(`${to}T23:59:59.999`);
  if (date.gte || date.lte) where.date = date;
  return where;
}

export function buildOrderBy(sp: URLSearchParams): Prisma.FinanceEntryOrderByWithRelationInput {
  const sort = sp.get('sort');
  const dir: 'asc' | 'desc' = sp.get('dir') === 'asc' ? 'asc' : 'desc';
  if (sort === 'amount' || sort === 'concept' || sort === 'category' || sort === 'paymentMethod') {
    return { [sort]: dir } as Prisma.FinanceEntryOrderByWithRelationInput;
  }
  return { date: dir };
}
