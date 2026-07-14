import type { Parcela } from '../types/Parcela'

/** Gera 12 parcelas para uma apólice */
function gerarParcelas(
  apoliceId: string,
  premioTotal: number,
  vigenciaInicio: string,
  pagas: number,    // quantas já foram pagas
  vencidas: number, // quantas estão vencidas (após pagas)
): Parcela[] {
  const valorParcela = Math.round((premioTotal / 12) * 100) / 100
  const base = new Date(vigenciaInicio)
  const parcelas: Parcela[] = []

  for (let i = 1; i <= 12; i++) {
    const venc = new Date(base)
    venc.setMonth(venc.getMonth() + (i - 1))
    const vencISO = venc.toISOString().split('T')[0]

    let status: Parcela['status']
    let dataPagamento: string | undefined
    if (i <= pagas) {
      status = 'paga'
      const pag = new Date(venc)
      pag.setDate(pag.getDate() - 2) // paga 2 dias antes
      dataPagamento = pag.toISOString().split('T')[0]
    } else if (i <= pagas + vencidas) {
      status = 'vencida'
    } else {
      status = 'aberta'
    }

    parcelas.push({
      id: `par-${apoliceId}-${String(i).padStart(2, '0')}`,
      apoliceId,
      numero: i,
      totalParcelas: 12,
      vencimento: vencISO,
      valor: valorParcela,
      valorPago: status === 'paga' ? valorParcela : undefined,
      dataPagamento,
      status,
      linhaDigitavel: status !== 'paga' ? `23793.38128 60007.677249 39000.063900 ${i} 0001${String(Math.floor(Math.random() * 999999999)).padStart(9, '0')}` : undefined,
    })
  }
  return parcelas
}

export const MOCK_PARCELAS: readonly Parcela[] = [
  // apl-001 — vigência 2025-07-09, prêmio 48420 — 1 paga, 0 vencidas
  ...gerarParcelas('apl-001', 48_420, '2025-07-09', 1, 0),
  // apl-002 — vigência 2025-06-01, prêmio 84180 — 3 pagas
  ...gerarParcelas('apl-002', 84_180, '2025-06-01', 3, 0),
  // apl-003 — vigência 2025-04-15, prêmio 36900 — 4 pagas
  ...gerarParcelas('apl-003', 36_900, '2025-04-15', 4, 0),
  // apl-004 — vigência 2025-08-01, prêmio 62400 — 1 paga
  ...gerarParcelas('apl-004', 62_400, '2025-08-01', 1, 0),
  // apl-005 — vigência 2025-09-01, prêmio 4800 — 0 pagas
  ...gerarParcelas('apl-005', 4_800, '2025-09-01', 0, 0),
  // apl-006 — vigência 2025-05-01, prêmio 57600 — 4 pagas, 1 vencida
  ...gerarParcelas('apl-006', 57_600, '2025-05-01', 4, 1),
  // apl-007 — vigência 2025-03-01, prêmio 29160 — 6 pagas
  ...gerarParcelas('apl-007', 29_160, '2025-03-01', 6, 0),
  // apl-008 — vigência 2025-01-01, prêmio 9600 — 9 pagas, 0 vencidas
  ...gerarParcelas('apl-008', 9_600, '2025-01-01', 9, 0),
  // apl-009 (vencida) — vigência 2024-07-09, prêmio 44100 — 12 pagas
  ...gerarParcelas('apl-009', 44_100, '2024-07-09', 12, 0),
  // apl-010 (cancelada) — vigência 2024-01-01, prêmio 31200 — 5 pagas, 1 vencida, rest canceladas
  ...gerarParcelas('apl-010', 31_200, '2024-01-01', 5, 1),
  // apl-011 (renovada) — vigência 2024-05-01, prêmio 51840 — 12 pagas
  ...gerarParcelas('apl-011', 51_840, '2024-05-01', 12, 0),
  // apl-012 — vigência 2025-10-01, prêmio 18000 — 0 pagas (recente)
  ...gerarParcelas('apl-012', 18_000, '2025-10-01', 0, 0),
]
