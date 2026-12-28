import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

// POST: Crear nuevo ingreso o egreso manual
export async function POST(req: Request) {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;

    const body = await req.json();
    const { type, category, concept, amount, date, paymentMethod, notes, receiptUrl } = body;

    if (!type || !['INCOME', 'EXPENSE'].includes(type)) {
      return NextResponse.json({ error: 'El tipo debe ser INCOME (Ingreso) o EXPENSE (Egreso).' }, { status: 400 });
    }
    if (!concept || String(concept).trim().length === 0) {
      return NextResponse.json({ error: 'El concepto o descripción es obligatorio.' }, { status: 400 });
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'El monto debe ser un número positivo válido.' }, { status: 400 });
    }

    const entry = await prisma.financeEntry.create({
      data: {
        type,
        category: category || (type === 'INCOME' ? 'Ingreso General' : 'Gasto Operativo'),
        concept: String(concept).trim(),
        amount: numAmount,
        date: date ? new Date(date) : new Date(),
        paymentMethod: paymentMethod || 'Transferencia',
        notes: notes ? String(notes).trim() : null,
        receiptUrl: receiptUrl ? String(receiptUrl).trim() : null,
      },
    });

    await logAudit(guard.user, 'CREATE', 'FinanceEntry', entry.id, { type, concept: entry.concept, amount: entry.amount });
    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (error) {
    console.error('Error al registrar movimiento financiero:', error);
    return NextResponse.json({ error: 'Error interno al registrar el movimiento.' }, { status: 500 });
  }
}

// DELETE: Eliminar un movimiento manual
export async function DELETE(req: Request) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID de registro requerido.' }, { status: 400 });
    }

    const existing = await prisma.financeEntry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Registro no encontrado.' }, { status: 404 });
    }

    await prisma.financeEntry.delete({ where: { id } });
    await logAudit(guard.user, 'DELETE', 'FinanceEntry', id, {
      type: existing.type, concept: existing.concept, amount: existing.amount,
    });

    return NextResponse.json({ success: true, message: 'Registro financiero eliminado correctamente.' });
  } catch (error) {
    console.error('Error al eliminar movimiento financiero:', error);
    return NextResponse.json({ error: 'Error interno al eliminar el movimiento.' }, { status: 500 });
  }
}

// PUT: Modificar un movimiento manual existente (actualización parcial)
export async function PUT(req: Request) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const body = await req.json();
    const { id, type, category, concept, amount, date, paymentMethod, notes, receiptUrl } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID requerido.' }, { status: 400 });
    }
    if (type !== undefined && !['INCOME', 'EXPENSE'].includes(type)) {
      return NextResponse.json({ error: 'Tipo inválido.' }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (type) data.type = type;
    if (category) data.category = category;
    if (concept !== undefined) {
      if (!String(concept).trim()) return NextResponse.json({ error: 'El concepto es obligatorio.' }, { status: 400 });
      data.concept = String(concept).trim();
    }
    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return NextResponse.json({ error: 'Monto inválido.' }, { status: 400 });
      }
      data.amount = numAmount;
    }
    if (date) {
      const d = new Date(date);
      if (isNaN(d.getTime())) return NextResponse.json({ error: 'Fecha inválida.' }, { status: 400 });
      data.date = d;
    }
    if (paymentMethod) data.paymentMethod = paymentMethod;
    if (notes !== undefined) data.notes = notes ? String(notes).trim() : null;
    if (receiptUrl !== undefined) data.receiptUrl = receiptUrl ? String(receiptUrl).trim() : null;

    const existing = await prisma.financeEntry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Registro no encontrado.' }, { status: 404 });
    }

    const updated = await prisma.financeEntry.update({ where: { id }, data });
    await logAudit(guard.user, 'UPDATE', 'FinanceEntry', id, { before: existing, changes: data });

    return NextResponse.json({ success: true, entry: updated });
  } catch (error) {
    console.error('Error al actualizar movimiento financiero:', error);
    return NextResponse.json({ error: 'Error al actualizar registro.' }, { status: 500 });
  }
}
