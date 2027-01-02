import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

// Bucket público en Supabase Storage
const BUCKET = 'alekhins-files';

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

// 10 MB límite
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

// Extensiones permitidas con su MIME real (respaldo si el navegador envía MIME vacío o octet-stream)
const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  pdf: 'application/pdf',
  pgn: 'application/vnd.chess-pgn',
  txt: 'text/plain',
};

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
  'image/bmp',
  'application/pdf',
  'application/vnd.chess-pgn',
  'text/plain',
]);

export async function POST(req: NextRequest) {
  // 1. Autenticación unificada (soporta NextAuth HTTPS + cookie directa de sesión)
  const user = await getCurrentUser();
  if (!user?.id) {
    return NextResponse.json(
      { error: 'Sesión no detectada. Vuelve a iniciar sesión para subir archivos.' },
      { status: 401 }
    );
  }

  // 2. Parsear multipart
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Formato inválido. Usa multipart/form-data.' }, { status: 400 });
  }

  const file = formData.get('file') as File | null;
  const folder = String(formData.get('folder') || 'misc');

  if (!file) {
    return NextResponse.json({ error: 'Campo "file" requerido.' }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: 'El archivo está vacío.' }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'El archivo excede el límite de 10 MB.' }, { status: 413 });
  }

  // 3. Validar MIME real o por extensión
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const rawMime = (file.type || '').toLowerCase();
  const resolvedMime =
    ALLOWED_MIME.has(rawMime) && rawMime !== ''
      ? rawMime === 'image/jpg' || rawMime === 'image/pjpeg'
        ? 'image/jpeg'
        : rawMime === 'image/x-png'
        ? 'image/png'
        : rawMime
      : EXT_TO_MIME[ext] || '';

  if (!resolvedMime) {
    return NextResponse.json(
      { error: `Tipo de archivo no permitido (${file.type || ext || 'desconocido'}). Usa JPG, PNG, WEBP, GIF, AVIF, SVG, PDF o PGN.` },
      { status: 415 }
    );
  }

  // Carpetas permitidas (whitelist)
  const ALLOWED_FOLDERS = ['tareas', 'partidas', 'avatars', 'misc', 'productos'];
  if (!ALLOWED_FOLDERS.includes(folder)) {
    return NextResponse.json({ error: 'Carpeta de destino inválida.' }, { status: 400 });
  }

  if (folder === 'productos') {
    if (!['ADMIN', 'SUPERADMIN', 'OPERACIONES'].includes(user.role)) {
      return NextResponse.json({ error: 'No tienes permisos para subir imágenes de productos.' }, { status: 403 });
    }
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${user.id}/${Date.now()}_${safeFileName}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // 4. Intentar subir a Supabase Storage (creando el bucket automáticamente si no existe)
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      let { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, buffer, {
          contentType: resolvedMime,
          upsert: false,
        });

      if (uploadError?.message?.toLowerCase().includes('bucket')) {
        await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});
        const retry = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, buffer, {
            contentType: resolvedMime,
            upsert: false,
          });
        uploadError = retry.error;
      }

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
        if (publicUrlData?.publicUrl) {
          return NextResponse.json(
            {
              url: publicUrlData.publicUrl,
              path: storagePath,
              name: file.name,
              size: file.size,
              type: resolvedMime,
              storage: 'supabase',
            },
            { status: 201 }
          );
        }
      } else {
        console.warn('[/api/upload] Supabase upload failed, checking fallback:', uploadError.message);
      }
    } catch (err: any) {
      console.warn('[/api/upload] Supabase exception:', err?.message);
    }
  }

  // 5. Fallback seguro para imágenes (<= 2 MB) si Supabase Storage no está disponible
  if (resolvedMime.startsWith('image/') && file.size <= 2 * 1024 * 1024) {
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${resolvedMime};base64,${base64}`;
    return NextResponse.json(
      {
        url: dataUrl,
        path: storagePath,
        name: file.name,
        size: file.size,
        type: resolvedMime,
        storage: 'inline',
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    {
      error:
        'No se pudo guardar el archivo en Supabase Storage. Verifica que el bucket "alekhins-files" exista y sea público, o intenta con una imagen más ligera (< 2 MB).',
    },
    { status: 503 }
  );
}
