import { NextResponse } from 'next/server';
import { notifyAdmin } from '@/lib/email';

export const dynamic = 'force-dynamic';

const BOT_RE = /bot|crawler|spider|slurp|googlebot|bingbot|facebookexternalhit|curl|wget|python/i;

export async function POST(req: Request) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (BOT_RE.test(ua)) {
      return NextResponse.json({ ok: true, skipped: 'bot' });
    }

    const body = await req.json().catch(() => ({}));
    const page = typeof body.page === 'string' ? body.page.slice(0, 200) : '/tienda';
    const productName = typeof body.productName === 'string' ? body.productName.slice(0, 200) : '';
    const referrer = typeof body.referrer === 'string' ? body.referrer.slice(0, 200) : 'Directo';

    await notifyAdmin({
      badge: productName ? 'VISTA DE PRODUCTO' : 'VISITA A LA TIENDA',
      title: productName ? `Un visitante está viendo: ${productName}` : 'Un visitante entró a la Tienda Oficial',
      rows: [
        { label: 'Página visitada', value: page },
        ...(productName ? [{ label: 'Producto', value: productName }] : []),
        { label: 'Origen / Referrer', value: referrer || 'Directo' },
        { label: 'Navegador', value: ua.slice(0, 120) || 'Desconocido' },
      ],
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.warn('[TrackVisit] Error:', error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
