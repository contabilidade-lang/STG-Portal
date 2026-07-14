// ─── Layout base para todos os e-mails do Portal STG ─────────────────────────
// HTML com estilos inline — compatível com clientes de e-mail

export interface BaseRecipient {
  nome: string
  role: string
  emailDestino: string
}

export function wrap(conteudoHTML: string, destinatario: BaseRecipient): string {
  const ano = new Date().getFullYear()

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portal STG — Notificação</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <!-- Card principal 600px -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;">

          <!-- HEADER NAVY -->
          <tr>
            <td style="background-color:#1e3a5f;border-radius:12px 12px 0 0;padding:28px 40px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td>
                    <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.5px;">STG.</span>
                    <span style="color:#93c5fd;font-size:14px;font-weight:400;margin-left:8px;letter-spacing:0.5px;">Portal do Corretor</span>
                  </td>
                  <td align="right">
                    <span style="color:#93c5fd;font-size:12px;">Notificação automática</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CORPO BRANCO -->
          <tr>
            <td style="background-color:#ffffff;padding:40px 40px 32px;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">
              ${conteudoHTML}
            </td>
          </tr>

          <!-- FOOTER CINZA -->
          <tr>
            <td style="background-color:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:20px 40px;">
              <p style="margin:0 0 6px;color:#64748b;font-size:12px;line-height:1.5;">
                Este e-mail foi enviado automaticamente pelo <strong>Portal STG</strong>. Se tiver dúvidas, entre em contato com seu corretor responsável.
              </p>
              <p style="margin:0;color:#94a3b8;font-size:11px;">
                STG Soluções em Seguros &bull; Av. Paulista, 1000 — São Paulo, SP &bull; CEP 01310-100
              </p>
              <p style="margin:8px 0 0;color:#94a3b8;font-size:11px;">
                &copy; ${ano} Portal STG. Todos os direitos reservados. &bull;
                <span style="color:#3b82f6;">Este é um ambiente de demonstração.</span>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ─── Helpers de formatação ────────────────────────────────────────────────────

export function formatBRL(value: unknown): string {
  const n = Number(value) || 0
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
}

export function formatDate(isoDate: unknown): string {
  if (!isoDate || typeof isoDate !== 'string') return '—'
  try {
    return new Date(isoDate + (isoDate.includes('T') ? '' : 'T00:00:00')).toLocaleDateString('pt-BR')
  } catch {
    return String(isoDate)
  }
}

export function badgePill(text: string, color: string): string {
  return `<span style="display:inline-block;background-color:${color};color:#ffffff;font-size:12px;font-weight:600;padding:3px 10px;border-radius:20px;">${text}</span>`
}

export function infoRow(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#64748b;font-size:13px;width:40%;vertical-align:top;">${label}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#1e293b;font-size:13px;font-weight:600;vertical-align:top;">${value}</td>
    </tr>`
}

export function ctaButton(label: string, href: string, color = '#1e3a5f'): string {
  return `
    <p style="margin:28px 0 0;">
      <a href="${href}" style="display:inline-block;background-color:${color};color:#ffffff;font-size:14px;font-weight:600;padding:14px 28px;border-radius:8px;text-decoration:none;letter-spacing:0.3px;">${label}</a>
    </p>`
}

export function infoTable(rows: [string, string][]): string {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
      style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:20px 0;">
      <tbody>
        ${rows.map(([l, v]) => infoRow(l, v)).join('')}
      </tbody>
    </table>`
}
