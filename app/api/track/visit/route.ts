import { NextResponse } from 'next/server';
import { notifyAdmin } from '@/lib/email';

export const dynamic = 'force-dynamic';

const BOT_RE =
  /bot|crawler|spider|slurp|googlebot|bingbot|facebookexternalhit|curl|wget|python|headless|lighthouse|uptime|monitor|pingdom|gtmetrix/i;

// Deduplicación en memoria por IP + página (1 aviso cada 15 min para proteger la cuota SMTP de Gmail)
const COOLDOWN_MS = 15 * 60 * 1000;
const recentVisits = new Map<string, number>();

function cleanupOldEntries(now: number) {
  if (recentVisits.size < 500) return;
  for (const [k, ts] of recentVisits.entries()) {
    if (now - ts > COOLDOWN_MS) recentVisits.delete(k);
  }
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (!ua || BOT_RE.test(ua)) {
      return NextResponse.json({ ok: true, skipped: 'bot' });
    }

    const body = await req.json().catch(() => ({}));
    const page = typeof body.page === 'string' ? body.page.slice(0, 200) : '/tienda';
    const productName = typeof body.productName === 'string' ? body.productName.slice(0, 200) : '';
    const referrer = typeof body.referrer === 'string' ? body.referrer.slice(0, 200) : 'Directo';

    const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    const dedupeKey = `${ip}|${page}|${productName}`;
    const now = Date.now();
    const lastSent = recentVisits.get(dedupeKey) || 0;
    if (now - lastSent < COOLDOWN_MS) {
      return NextResponse.json({ ok: true, skipped: 'cooldown' });
    }
    recentVisits.set(dedupeKey, now);
    cleanupOldEntries(now);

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
