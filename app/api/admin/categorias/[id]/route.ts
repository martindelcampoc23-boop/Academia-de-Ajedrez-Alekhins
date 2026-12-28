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

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    if (!(await prisma.category.findUnique({ where: { id: params.id } })))
      return NextResponse.json({ error: 'Categoría no encontrada.' }, { status: 404 });
    if (await prisma.category.findFirst({ where: { slug: parsed.data.slug, NOT: { id: params.id } } }))
      return NextResponse.json({ error: 'Ya existe otra categoría con ese slug.' }, { status: 409 });
    const category = await prisma.category.update({
      where: { id: params.id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        ...(parsed.data.description !== undefined ? { description: parsed.data.description || null } : {}),
      },
    });
    await logAudit(guard.user, 'CATEGORY_UPDATE', 'Category', params.id, parsed.data);
    return NextResponse.json({ category });
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    return NextResponse.json({ error: 'Error al actualizar la categoría.' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const cat = await prisma.category.findUnique({
      where: { id: params.id },
      include: { _count: { select: { products: true, subCategories: true } } },
    });
    if (!cat) return NextResponse.json({ error: 'Categoría no encontrada.' }, { status: 404 });

    const moveTo = new URL(req.url).searchParams.get('moveTo');
    const n = cat._count.products;
    if (n > 0) {
      if (!moveTo) {
        return NextResponse.json(
          { error: `No se puede eliminar: ${n} producto(s) usan la categoría "${cat.name}". Reasígnalos a otra categoría primero.`, productCount: n },
          { status: 409 }
        );
      }
      if (moveTo === params.id || !(await prisma.category.findUnique({ where: { id: moveTo } })))
        return NextResponse.json({ error: 'La categoría de destino no es válida.' }, { status: 400 });
    }

    await prisma.$transaction([
      ...(n > 0 && moveTo ? [prisma.product.updateMany({ where: { categoryId: params.id }, data: { categoryId: moveTo } })] : []),
      prisma.category.updateMany({ where: { parentId: params.id }, data: { parentId: null } }),
      prisma.category.delete({ where: { id: params.id } }),
    ]);
    await logAudit(guard.user, 'CATEGORY_DELETE', 'Category', params.id, { name: cat.name, moved: n, moveTo });
    return NextResponse.json({ message: 'Categoría eliminada.' });
  } catch (error) {
    console.error('Error al eliminar categoría:', error);
    return NextResponse.json({ error: 'Error al eliminar la categoría.' }, { status: 500 });
  }
}
