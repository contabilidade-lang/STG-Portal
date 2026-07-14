export const fmtBRL = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

export const fmtNum = (v: number) =>
  new Intl.NumberFormat('pt-BR').format(v)

export const fmtDate = (iso: string) => {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

export const fmtDateLong = (iso: string) => {
  if (!iso) return '—'
  return new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

/** Retorna % transcorrido entre duas datas ISO */
export function vigenciaPct(inicio: string, fim: string): number {
  const now = Date.now()
  const start = new Date(inicio).getTime()
  const end = new Date(fim).getTime()
  if (now <= start) return 0
  if (now >= end) return 100
  return Math.round(((now - start) / (end - start)) * 100)
}

/** Dias restantes de vigência */
export function diasRestantes(fim: string): number {
  const diff = new Date(fim).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / 86_400_000))
}
