/**
 * lib/email.ts
 * Servicio centralizado de correos transaccionales e informativos para Academia Alekhins.
 * Soporta Resend API y registro estructurado en modo desarrollo.
 */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ajedrezprofesional.com';
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Academia Alekhins <contacto@ajedrezprofesional.com>';
const RESEND_API_KEY = process.env.RESEND_API_KEY;

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    if (!to) {
      return { success: false, error: 'Destinatario no especificado' };
    }

    if (RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [to],
          subject,
          html,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.warn(`⚠️ [EmailService] Resend API respondió con error:`, data);
        return { success: false, error: data.message || 'Error en servicio de correo' };
      }

      console.info(`📧 [EmailService] Correo enviado exitosamente a ${to} (ID: ${data.id})`);
      return { success: true, id: data.id };
    } else {
      console.info(`📬 [EmailService:DEV] Correo simulado a "${to}" | Asunto: "${subject}"`);
      return { success: true, id: `dev_mock_${Date.now()}` };
    }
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
                    © ${new Date().getFullYear()} Academia Alekhins (ajedrezprofesional.com). Todos los derechos reservados.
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

// ─── 1. Correo de Bienvenida / Registro ─────────────────────────────────────────
export async function sendWelcomeEmail(to: string, name: string) {
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      ¡Te damos la bienvenida a Academia Alekhins, ${name}!
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Es un gran honor recibirte en nuestra comunidad ajedrecística. Tu cuenta ha sido creada exitosamente y ya tienes acceso a nuestro ecosistema de formación y tienda especializada.
    </p>
    
    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <h3 style="color: #FAF8F2; font-size: 14px; margin-top: 0; margin-bottom: 12px;">Lo que puedes hacer ahora:</h3>
      <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #C4CBD4; line-height: 1.8;">
        <li>Realizar nuestro <strong style="color: #C5A46D;">Test Diagnóstico de Nivel</strong> en 60 segundos.</li>
        <li>Explorar los <strong style="color: #C5A46D;">Programas Académicos</strong> para todos los niveles.</li>
        <li>Adquirir relojes DGT, tableros y libros oficiales en la <strong style="color: #C5A46D;">Tienda Especializada</strong>.</li>
      </ul>
    </div>

    <div style="text-align: center; margin: 32px 0 16px 0;">
      <a href="${SITE_URL}/mi-cuenta" style="background-color: #C5A46D; color: #0F1D30; font-weight: bold; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 14px; display: inline-block;">
        Ir a Mi Panel de Alumno
      </a>
    </div>
  `;

  return sendEmail({
    to,
    subject: '¡Bienvenido a Academia Alekhins!',
    html: baseEmailTemplate(content),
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
          <strong>${item.quantity}x</strong> ${item.productName} ${item.variantName ? `(${item.variantName})` : ''}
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
        ¡Gracias por tu compra, ${customerName}!
      </h2>
      <p style="font-size: 13px; color: #C4CBD4; margin: 0;">
        Número de Pedido: <strong style="color: #C5A46D; font-family: monospace;">${orderNumber}</strong>
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #FAF8F2;">
      Hemos recibido tu pedido correctamente. Nuestro equipo ya está preparando tu material reglamentario de ajedrez para su envío asegurado.
    </p>

    <!-- Resumen de Artículos -->
    <div style="background-color: #0F1D30; border: 1px solid #233F65; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <h3 style="color: #C5A46D; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-top: 0; margin-bottom: 12px; border-bottom: 1px solid #233F65; padding-bottom: 8px;">
        Desglose de Artículos
      </h3>
      <table border="0" cellpadding="0" cellspacing="0" width="100%">
        ${itemsHtml}
      </table>

      <!-- Totales -->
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
  });
}

// ─── 3. Correo de Confirmación de Contacto / Lead ──────────────────────────────
export async function sendContactConfirmationEmail(to: string, name: string) {
  const content = `
    <h2 style="color: #C5A46D; font-size: 20px; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif;">
      ¡Hola ${name}, recibimos tu solicitud!
    </h2>
    <p style="font-size: 14px; line-height: 1.7; color: #FAF8F2;">
      Muchas gracias por comunicarte con Academia Alekhins. Tu mensaje ha sido canalizado con nuestro equipo académico y de admisiones.
    </p>
    <p style="font-size: 14px; line-height: 1.7; color: #C4CBD4;">
      Un asesor se pondrá en contacto contigo en menos de 24 horas hábiles para resolver tus dudas y recomendarte el programa o material ideal para tus metas.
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
  });
}
