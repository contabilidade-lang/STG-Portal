import type { Comissao } from '../types/Comissao'
import { MOCK_PARCELAS } from './parcelas.mock'
import { MOCK_APOLICES } from './apolices.mock'

/** Gera comissões automaticamente a partir das parcelas pagas */
function gerarComissoes(): Comissao[] {
  const comissoes: Comissao[] = []
  let idx = 1

  for (const parcela of MOCK_PARCELAS) {
    if (parcela.status !== 'paga') continue

    const apolice = MOCK_APOLICES.find(a => a.id === parcela.apoliceId)
    if (!apolice) continue

    // Corretora A (Intact) = 25%, Corretora B (Log Brasil) = 22%
    const percentual = apolice.corretoraId === 'cor-001' ? 25 : 22
    const valorComissao = Math.round(parcela.valor * (percentual / 100) * 100) / 100

    const compDate = new Date(parcela.dataPagamento ?? parcela.vencimento)
    const competencia = `${compDate.getFullYear()}-${String(compDate.getMonth() + 1).padStart(2, '0')}`

    comissoes.push({
      id: `com-${String(idx).padStart(4, '0')}`,
      apoliceId: apolice.id,
      apoliceNumero: apolice.numero,
      corretorId: apolice.corretorId,
      corretoraId: apolice.corretoraId,
      parcelaId: parcela.id,
      numeroParcela: parcela.numero,
      valorBase: parcela.valor,
      percentual,
      valorComissao,
      status: 'paga',
      competencia,
      dataPagamento: parcela.dataPagamento,
      criadoEm: parcela.dataPagamento ?? parcela.vencimento,
    })
    idx++
  }

  return comissoes
}

export const MOCK_COMISSOES: readonly Comissao[] = gerarComissoes()
