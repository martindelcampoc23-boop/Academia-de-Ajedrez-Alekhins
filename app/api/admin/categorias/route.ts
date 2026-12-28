import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio.'),
  slug: z.string().trim().min(1, 'El slug es obligatorio.').regex(/^[a-z0-9-]+$/, 'El slug solo puede contener minúsculas, números y guiones.'),
  description: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return NextResponse.json({ error: 'Error al consultar categorías.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    const { name, slug, description } = parsed.data;
    if (await prisma.category.findUnique({ where: { slug } }))
      return NextResponse.json({ error: 'Ya existe una categoría con ese slug.' }, { status: 409 });
    const category = await prisma.category.create({ data: { name, slug, description: description || null } });
    await logAudit(guard.user, 'CATEGORY_CREATE', 'Category', category.id, { name, slug });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error('Error al crear categoría:', error);
    return NextResponse.json({ error: 'Error al crear la categoría.' }, { status: 500 });
  }
}
