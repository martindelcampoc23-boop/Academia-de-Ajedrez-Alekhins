import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const createItemSchema = z.object({
  kind: z.enum(['pgn', 'pdf']),
  title: z.string().trim().min(2).max(160),
  url: z.string().url().optional(),
  pgnText: z.string().max(150000).optional(),
  gameCount: z.number().int().min(0).optional(),
  fileSize: z.number().int().min(0).optional(),
});

export interface LibraryItem {
  id: string;
  kind: 'pgn' | 'pdf';
  title: string;
  url: string | null;
  hasInlinePgn: boolean;
  pgnText?: string;
  gameCount: number;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

function isTeacherRole(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH';
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get('id');

    // Si piden un item específico por ID, incluir su pgnText completo
    if (idParam) {
      const row = await prisma.auditLog.findUnique({ where: { id: idParam } });
      if (!row || row.entity !== 'AULA_LIBRARY') {
        return NextResponse.json({ error: 'Archivo no encontrado.' }, { status: 404 });
      }
      const d = JSON.parse(row.details || '{}');
      return NextResponse.json({
        item: {
          id: row.id,
          kind: row.action === 'pdf' ? 'pdf' : 'pgn',
          title: String(d.title || 'Sin título'),
          url: d.url || null,
          hasInlinePgn: Boolean(d.pgnText),
          pgnText: d.pgnText || undefined,
          gameCount: Number(d.gameCount || 0),
          fileSize: Number(d.fileSize || 0),
          uploadedBy: String(d.uploadedBy || 'Maestro'),
          createdAt: row.timestamp.toISOString(),
        },
      });
    }

    const rows = await prisma.auditLog.findMany({
      where: { entity: 'AULA_LIBRARY' },
      orderBy: { timestamp: 'desc' },
      take: 100,
    });

    const items: LibraryItem[] = rows
      .map((r) => {
        try {
          const d = JSON.parse(r.details || '{}');
          return {
            id: r.id,
            kind: (r.action === 'pdf' ? 'pdf' : 'pgn') as 'pgn' | 'pdf',
            title: String(d.title || 'Sin título'),
            url: d.url || null,
            hasInlinePgn: Boolean(d.pgnText),
            gameCount: Number(d.gameCount || 0),
            fileSize: Number(d.fileSize || 0),
            uploadedBy: String(d.uploadedBy || 'Maestro'),
            createdAt: r.timestamp.toISOString(),
          };
        } catch {
          return null;
        }
      })
      .filter((x): x is LibraryItem => Boolean(x));

    return NextResponse.json({ items, isTeacher: isTeacherRole(user.role) });
  } catch (error) {
    console.warn('[AulaLibrary GET]', error);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isTeacherRole(user.role)) {
      return NextResponse.json({ error: 'Solo maestros y admins pueden guardar material en la nube.' }, { status: 403 });
    }

    const parsed = createItemSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }

    const d = parsed.data;
    if (!d.url && !d.pgnText) {
      return NextResponse.json({ error: 'Debes proporcionar una URL o contenido PGN.' }, { status: 400 });
    }

    const payload = {
      title: d.title,
      url: d.url || null,
      pgnText: d.pgnText || null,
      gameCount: d.gameCount || 0,
      fileSize: d.fileSize || (d.pgnText ? d.pgnText.length : 0),
      uploadedBy: user.name || user.email?.split('@')[0] || 'Maestro',
    };

    const row = await prisma.auditLog.create({
      data: {
        userId: user.id || null,
        userEmail: user.email || null,
        action: d.kind,
        entity: 'AULA_LIBRARY',
        details: JSON.stringify(payload),
      },
    });

    return NextResponse.json(
      {
        saved: true,
        item: {
          id: row.id,
          kind: d.kind,
          title: payload.title,
          url: payload.url,
          hasInlinePgn: Boolean(payload.pgnText),
          gameCount: payload.gameCount,
          fileSize: payload.fileSize,
          uploadedBy: payload.uploadedBy,
          createdAt: row.timestamp.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.warn('[AulaLibrary POST]', error);
    return NextResponse.json({ error: 'No se pudo guardar en la nube.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isTeacherRole(user.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta ID.' }, { status: 400 });

    const existing = await prisma.auditLog.findUnique({ where: { id } });
    if (!existing || existing.entity !== 'AULA_LIBRARY') {
      return NextResponse.json({ error: 'Archivo no encontrado.' }, { status: 404 });
    }

    await prisma.auditLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.warn('[AulaLibrary DELETE]', error);
    return NextResponse.json({ error: 'No se pudo eliminar.' }, { status: 500 });
  }
}
