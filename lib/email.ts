/**
 * lib/email.ts
 * Servicio centralizado de correos corporativos y notificaciones administrativas para Academia Alekhins.
 * Soporta Gmail/SMTP (nodemailer) y Resend API.
 */
import nodemailer from 'nodemailer';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ajedrezprofesional.com';
export const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'academiaalekhins@gmail.com';
const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ||
  (process.env.SMTP_USER ? `Academia Alekhins <${process.env.SMTP_USER}>` : `Academia Alekhins <${ADMIN_EMAIL}>`);

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

function getSmtpTransport() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
}: SendEmailParams): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    if (!to) {
      return { success: false, error: 'Destinatario no especificado' };
    }

    // 1. Intentar envío vía SMTP (Gmail u otro proveedor) si hay credenciales
    const transporter = getSmtpTransport();
    if (transporter) {
      const info = await transporter.sendMail({
        from: FROM_EMAIL,
        to,
        subject,
        html,
        ...(replyTo ? { replyTo } : {}),
      });
      console.info(`📧 [EmailService:SMTP] Correo enviado a ${to} (ID: ${info.messageId})`);
      return { success: true, id: info.messageId };
    }

    // 2. Alternativa: Resend API si está configurada
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [to],
          subject,
          html,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.warn(`⚠️ [EmailService:Resend] Error:`, data);
        return { success: false, error: data.message || 'Error en servicio de correo' };
      }

      console.info(`📧 [EmailService:Resend] Correo enviado a ${to} (ID: ${data.id})`);
      return { success: true, id: data.id };
    }

    console.info(`📬 [EmailService:DEV] Sin SMTP_PASS ni RESEND_API_KEY. Simulado a "${to}" | Asunto: "${subject}"`);
    return { success: true, id: `dev_mock_${Date.now()}` };
  } catch (error: any) {
    console.error(`❌ [EmailService] Excepción al enviar correo a ${to}:`, error);
    return { success: false, error: error.message || 'Error de conexión con servicio de correo' };
  }
}

// ─── Plantilla Base Institucional Academia Alekhins (Navy & Dorado) ────────────
function baseEmailTemplate(contentHtml: string): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Academia Alekhins</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0F1D30; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #FAF8F2;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #0F1D30; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #172B46; border-radius: 16px; border: 1px solid #233F65; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
              
              <!-- Header -->
              <tr>
                <td align="center" style="padding: 32px 24px 20px 24px; border-bottom: 1px solid #233F65; background: linear-gradient(180deg, #1C3454 0%, #172B46 100%);">
                  <span style="display: block; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #C5A46D; font-weight: bold; margin-bottom: 8px;">
                    Institución Internacional de Ajedrez
                  </span>
                  <h1 style="margin: 0; font-size: 24px; color: #FAF8F2; font-family: Georgia, serif; font-weight: bold; letter-spacing: 1px;">
                    ACADEMIA ALEKHINS
                  </h1>
                  <span style="display: block; font-size: 12px; color: #C4CBD4; margin-top: 4px;">
                    Dirección Académica: MI Roberto Abel Martín del Campo Cárdenas
                  </span>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding: 32px 28px;">
                  ${contentHtml}
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td align="center" style="padding: 24px; background-color: #0F1D30; border-top: 1px solid #233F65; font-size: 11px; color: #9CA3AF; line-height: 1.6;">
                  <p style="margin: 0 0 8px 0;">
                    © ${new Date().getFullYear()} Academia Alekhins (ajedrezprofesional.com) • ${ADMIN_EMAIL}
                  </p>
                  <p style="margin: 0;">
                    <a href="${SITE_URL}" style="color: #C5A46D; text-decoration: none;">Sitio Web</a> • 
                    <a href="${SITE_URL}/programas" style="color: #C5A46D; text-decoration: none;">Programas</a> • 
                    <a href="${SITE_URL}/tienda" style="color: #C5A46D; text-decoration: none;">Tienda</a> • 
                    <a href="${SITE_URL}/contacto" style="color: #C5A46D; text-decoration: none;">Contacto</a>
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function escapeHtml(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── 0. Notificación Administrativa Central (siempre a academiaalekhins@gmail.com) ─
export async function notifyAdmin(params: {
  badge: string;
  title: string;
  rows: { label: string; value: string }[];
  extraHtml?: string;
  replyTo?: string;
}) {
  const rowsHtml = params.rows
    .map(
      (r) => `
      <tr>
        <td style="padding: 8px 10px; border-bottom: 1px solid #233F65; font-size: 12px; color: #9CA3AF; width: 36%;">${escapeHtml(r.label)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #233F65; font-size: 13px; color: #FAF8F2; font-weight: 600;">${escapeHtml(r.value)}</td>
      </tr>
    `
    )
    .join('');

  const content = `
    <div style="margin-bottom: 18px;">
      <span style="background-color: #0F1D30; color: #C5A46D; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; padding: 4px 10px; border-radius: 20px; border: 1px solid #C5A46D;">
        ${escapeHtml(params.badge)}
      </span>
      <h2 style="color: #FAF8F2; font-size: 20px; margin: 12px 0 4px 0; font-family: Georgia, serif;">
        ${escapeHtml(params.title)}
      </h2>
      <p style="font-size: 12px; color: #9CA3AF; margin: 0;">
        Fecha y hora: ${new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })} (CDMX)
      </p>
    </div>

    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 12px 16px; margin: 16px 0;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        ${rowsHtml}
      </table>
    </div>

    ${params.extraHtml || ''}

    <div style="text-align: center; margin-top: 24px;">
      <a href="${SITE_URL}/admin" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; display: inline-block;">
        Abrir Panel Administrativo
      </a>
    </div>
  `;

  return sendEmail({
    to: ADMIN_EMAIL,
    subject: `[Academia Alekhins] ${params.badge}: ${params.title}`,
    html: baseEmailTemplate(content),
    replyTo: params.replyTo,
  });
}

// ─── 1. Correo Corporativo de Bienvenida / Registro ─────────────────────────────
export async function sendWelcomeEmail(to: string, name: string) {
  const safeName = escapeHtml(name);
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      ¡Te damos la bienvenida a Academia Alekhins, ${safeName}!
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Es un honor recibirte en nuestra institución ajedrecística, dirigida por el <strong>MI Roberto Abel Martín del Campo Cárdenas</strong>. Tu cuenta ha sido activada oficialmente.
    </p>
    
    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <h3 style="color: #FAF8F2; font-size: 14px; margin-top: 0; margin-bottom: 12px;">Tu acceso incluye:</h3>
      <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #C4CBD4; line-height: 1.8;">
        <li><strong style="color: #C5A46D;">Test Diagnóstico de Nivel (10 min):</strong> evalúa tu juego y recibe recomendación de grupo (Amateur o Pro).</li>
        <li><strong style="color: #C5A46D;">Programas Académicos:</strong> Clases 1 a 1 o grupos Amateur (-1800 Elo) y Pro (+1800 Elo).</li>
        <li><strong style="color: #C5A46D;">Tienda Oficial:</strong> sets Staunton, relojes DGT y literatura especializada con seguimiento de pedidos.</li>
      </ul>
    </div>

    <p style="font-size: 13px; color: #C4CBD4; line-height: 1.6;">
      Si necesitas asesoría académica o soporte, responde directamente a este correo o escríbenos a <strong style="color: #C5A46D;">${ADMIN_EMAIL}</strong>.
    </p>

    <div style="text-align: center; margin: 32px 0 16px 0;">
      <a href="${SITE_URL}/mi-cuenta" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 14px; display: inline-block;">
        Ir a Mi Panel de Alumno
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: '¡Bienvenido a Academia Alekhins! Tu cuenta ha sido creada',
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}

// ─── 2. Correo de Confirmación de Pedido ────────────────────────────────────────
export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderNumber: string;
  customerName: string;
  items: { productName: string; variantName?: string | null; quantity: number; unitPrice: number; totalPrice: number }[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  shippingAddress: string;
}) {
  const { to, orderNumber, customerName, items, subtotal, shippingCost, discountAmount, totalAmount } = params;

  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #233F65; font-size: 13px; color: #FAF8F2;">
          <strong>${item.quantity}x</strong> ${escapeHtml(item.productName)} ${item.variantName ? `(${escapeHtml(item.variantName)})` : ''}
        </td>
        <td align="right" style="padding: 12px 0; border-bottom: 1px solid #233F65; font-size: 13px; color: #C5A46D; font-weight: bold;">
          $${item.totalPrice.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
        </td>
      </tr>
    `
    )
    .join('');

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <span style="background-color: #0F1D30; color: #C5A46D; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 4px 12px; border-radius: 20px; border: 1px solid #C5A46D;">
        Pago Confirmado
      </span>
      <h2 style="color: #FAF8F2; font-size: 22px; margin: 12px 0 4px 0; font-family: Georgia, serif;">
        ¡Gracias por tu compra, ${escapeHtml(customerName)}!
      </h2>
      <p style="font-size: 13px; color: #C4CBD4; margin: 0;">
        Número de Pedido: <strong style="color: #C5A46D; font-family: monospace;">${escapeHtml(orderNumber)}</strong>
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #FAF8F2;">
      Hemos recibido tu pedido correctamente. Nuestro equipo ya está preparando tu material reglamentario de ajedrez para su envío asegurado.
    </p>

    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <h3 style="color: #C5A46D; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; margin-bottom: 12px; border-bottom: 1px solid #233F65; padding-bottom: 8px;">
        Desglose de Artículos
      </h3>
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        ${itemsHtml}
      </table>

      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 16px; font-size: 13px;">
        <tr>
          <td style="padding: 4px 0; color: #C4CBD4;">Subtotal:</td>
          <td align="right" style="padding: 4px 0; color: #FAF8F2;">$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</td>
        </tr>
        ${
          discountAmount > 0
            ? `
          <tr>
            <td style="padding: 4px 0; color: #10B981;">Descuento cupón:</td>
            <td align="right" style="padding: 4px 0; color: #10B981;">-$${discountAmount.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</td>
          </tr>
        `
            : ''
        }
        <tr>
          <td style="padding: 4px 0; color: #C4CBD4;">Costo de Envío:</td>
          <td align="right" style="padding: 4px 0; color: #FAF8F2;">${shippingCost === 0 ? '<strong style="color: #10B981;">GRATIS</strong>' : `$${shippingCost.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN`}</td>
        </tr>
        <tr>
          <td style="padding: 12px 0 0 0; font-size: 15px; font-weight: bold; color: #FAF8F2; border-top: 1px solid #233F65;">Total Pagado:</td>
          <td align="right" style="padding: 12px 0 0 0; font-size: 16px; font-weight: bold; color: #C5A46D; border-top: 1px solid #233F65;">$${totalAmount.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin: 32px 0 16px 0;">
      <a href="${SITE_URL}/rastrear-pedido" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 14px; display: inline-block;">
        Rastrear mi Pedido en Tiempo Real
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: `Confirmación de Pedido #${orderNumber} — Academia Alekhins`,
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}

// ─── 3. Correo de Confirmación de Contacto / Lead / Evaluación ──────────────────
export async function sendContactConfirmationEmail(to: string, name: string) {
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      ¡Hola ${escapeHtml(name)}, recibimos tu solicitud!
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Muchas gracias por comunicarte con Academia Alekhins. Tu mensaje ha sido canalizado con nuestro equipo académico y de admisiones.
    </p>
    <p style="font-size: 14px; line-height: 1.7; color: #C4CBD4;">
      Un asesor se pondrá en contacto contigo en menos de 24 horas hábiles para resolver tus dudas y recomendarte el grupo o material ideal.
    </p>
    
    <div style="text-align: center; margin: 28px 0 12px 0;">
      <a href="${SITE_URL}/programas" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; display: inline-block;">
        Explorar Programas Académicos
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: 'Hemos recibido tu solicitud — Academia Alekhins',
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}

// ─── 4. Correo Corporativo de Confirmación de Inscripción / Membresía ─────────
export async function sendSubscriptionConfirmationEmail(to: string, name: string, planName: string, price: number) {
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      ¡Inscripción confirmada en ${escapeHtml(planName)}!
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Hola ${escapeHtml(name)}, tu inscripción en Academia Alekhins ha sido activada exitosamente.
    </p>
    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 18px; margin: 20px 0; font-size: 13px; color: #C4CBD4;">
      <p style="margin: 0 0 8px 0;"><strong style="color: #C5A46D;">Programa:</strong> ${escapeHtml(planName)}</p>
      <p style="margin: 0 0 8px 0;"><strong style="color: #C5A46D;">Inversión:</strong> $${price.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</p>
      <p style="margin: 0;"><strong style="color: #C5A46D;">Acceso incluido:</strong> Clases en vivo + Plataforma Chessgora.com</p>
    </div>
    <div style="text-align: center; margin: 24px 0 12px 0;">
      <a href="${SITE_URL}/mi-cuenta" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 13px; display: inline-block;">
        Ir a Mi Cuenta
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: `Inscripción Confirmada: ${planName} — Academia Alekhins`,
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}

// ─── 6. Informe de Resultado del Test de Nivel ──────────────────────────────────
export async function sendEvaluationReportEmail(to: string, name: string, summary: string) {
  const parts = summary
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const itemsHtml = parts
    .map((p) => `<li style="margin-bottom: 6px; color: #FAF8F2;">${escapeHtml(p)}</li>`)
    .join('');

  const content = `
    <span style="background-color: #0F1D30; color: #C5A46D; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; padding: 4px 10px; border-radius: 20px; border: 1px solid #C5A46D;">
      Diagnóstico de Nivel
    </span>
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 14px; margin-bottom: 12px; font-family: Georgia, serif;">
      Tu Informe de Evaluación, ${escapeHtml(name)}
    </h2>
    <p style="font-size: 14px; line-height: 1.6; color: #FAF8F2;">
      Gracias por completar el diagnóstico de Academia Alekhins. Aquí tienes el resumen de tu evaluación y nuestra recomendación pedagógica:
    </p>
    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 18px 22px; margin: 20px 0;">
      <ul style="margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.7;">
        ${itemsHtml}
      </ul>
    </div>
    <p style="font-size: 13px; color: #C4CBD4; line-height: 1.6;">
      Nuestros grupos oficiales entrenan de martes a jueves (<strong>Grupo Amateur</strong> 6:00–7:00 p. m. y <strong>Grupo Pro</strong> 7:30–8:30 p. m.) desde $399 MXN/mes, con acceso incluido a Chessgora.com.
    </p>
    <div style="text-align: center; margin: 26px 0 10px 0;">
      <a href="${SITE_URL}/programas" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 13px 26px; border-radius: 8px; font-size: 13px; display: inline-block;">
        Ver Horarios y Planes
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: `Tu Diagnóstico de Nivel — Academia Alekhins`,
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}

// ─── 5. Correo de Restablecimiento de Contraseña ──────────────────────────────
export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      Restablecer tu contraseña
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Recibimos una solicitud para restablecer la contraseña de tu cuenta en Academia Alekhins.
    </p>
    <div style="text-align: center; margin: 28px 0;">
      <a href="${resetUrl}" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 14px; display: inline-block;">
        Restablecer Contraseña
      </a>
    </div>
    <p style="font-size: 12px; color: #9CA3AF;">
      Este enlace expirará en 1 hora. Si no solicitaste este cambio, ignora este correo.
    </p>
  `;

  return sendEmail({
    to,
    subject: 'Restablecer contraseña — Academia Alekhins',
    html: baseEmailTemplate(content),
    replyTo: ADMIN_EMAIL,
  });
}
