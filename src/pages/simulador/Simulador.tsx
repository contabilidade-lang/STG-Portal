import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  simular,
  converterEmCotacao,
  CNAE_OPTIONS,
} from '../../services/simulador.service'
import type {
  ProdutoSimulacao,
  ParamsRcAmbiental,
  ParamsTransportes,
  ParamsVida,
  ParamsAP,
  ParamsSimulacao,
} from '../../services/simulador.service'
import { useToast } from '../../components/ToastProvider'
import { fmtBRL } from '../../utils/format'

// ─── Opções de produto ─────────────────────────────────────────────────────────
const PRODUTOS: { value: ProdutoSimulacao; label: string; icon: string }[] = [
  { value: 'rc_ambiental', label: 'RC Ambiental', icon: '🌿' },
  { value: 'transportes', label: 'Transportes', icon: '🚛' },
  { value: 'vida', label: 'Vida em Grupo', icon: '💙' },
  { value: 'ap', label: 'Acidentes Pessoais', icon: '🛡️' },
]

// ─── Campo Slider ─────────────────────────────────────────────────────────────
function SliderField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format: (v: number) => string
}) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <label className="text-sm text-gray-600">{label}</label>
        <span className="text-sm font-semibold text-[var(--stg-navy)]">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-[var(--stg-navy)]"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-0.5">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  )
}

// ─── Formulário RC Ambiental ──────────────────────────────────────────────────
function FormRcAmbiental({
  params,
  onChange,
}: {
  params: ParamsRcAmbiental
  onChange: (p: Partial<ParamsRcAmbiental>) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm text-gray-600 block mb-1">Faturamento anual estimado</label>
        <input
          type="number"
          value={params.faturamentoAnual}
          min={100_000}
          step={100_000}
          onChange={e => onChange({ faturamentoAnual: Number(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="text-sm text-gray-600 block mb-1">Atividade (CNAE)</label>
        <select
          value={params.cnae}
          onChange={e => onChange({ cnae: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          {CNAE_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <SliderField
        label="LMI (Limite máx. de indenização)"
        value={params.lmi}
        min={100_000}
        max={5_000_000}
        step={100_000}
        onChange={v => onChange({ lmi: v })}
        format={v => fmtBRL(v)}
      />
      <div>
        <label className="text-sm text-gray-600 block mb-1">Franquia</label>
        <div className="flex gap-2">
          {(['basica', 'media', 'ampla'] as const).map(f => (
            <button
              key={f}
              onClick={() => onChange({ franquia: f })}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                params.franquia === f
                  ? 'bg-[var(--stg-navy)] text-white border-[var(--stg-navy)]'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {f === 'basica' ? 'Básica' : f === 'media' ? 'Média' : 'Ampla'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Formulário Transportes ───────────────────────────────────────────────────
function FormTransportes({
  params,
  onChange,
}: {
  params: ParamsTransportes
  onChange: (p: Partial<ParamsTransportes>) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm text-gray-600 block mb-1">Número de veículos</label>
        <input
          type="number"
          value={params.frota}
          min={1}
          max={500}
          onChange={e => onChange({ frota: Number(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="text-sm text-gray-600 block mb-1">Tipo de carga</label>
        <select
          value={params.tipoCarga}
          onChange={e => onChange({ tipoCarga: e.target.value as ParamsTransportes['tipoCarga'] })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="geral">Geral</option>
          <option value="frigorificada">Frigorificada</option>
          <option value="perigosa">Carga perigosa</option>
          <option value="granel">Granel</option>
          <option value="eletronicos">Eletrônicos</option>
        </select>
      </div>
      <div>
        <label className="text-sm text-gray-600 block mb-1">Rota principal</label>
        <div className="flex gap-2">
          {(['local', 'regional', 'nacional'] as const).map(r => (
            <button
              key={r}
              onClick={() => onChange({ rota: r })}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                params.rota === r
                  ? 'bg-[var(--stg-navy)] text-white border-[var(--stg-navy)]'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {r === 'local' ? 'Local' : r === 'regional' ? 'Regional' : 'Nacional'}
            </button>
          ))}
        </div>
      </div>
      <SliderField
        label="LMI por viagem"
        value={params.lmi}
        min={100_000}
        max={5_000_000}
        step={50_000}
        onChange={v => onChange({ lmi: v })}
        format={v => fmtBRL(v)}
      />
    </div>
  )
}

// ─── Formulário Vida ───────────────────────────────────────────────────────────
function FormVida({
  params,
  onChange,
}: {
  params: ParamsVida
  onChange: (p: Partial<ParamsVida>) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm text-gray-600 block mb-1">Número de vidas</label>
        <input
          type="number"
          value={params.numVidas}
          min={1}
          onChange={e => onChange({ numVidas: Number(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <SliderField
        label="Faixa etária média"
        value={params.faixaEtariaMedia}
        min={18}
        max={70}
        step={1}
        onChange={v => onChange({ faixaEtariaMedia: v })}
        format={v => `${v} anos`}
      />
      <SliderField
        label="Capital segurado por vida"
        value={params.capitalPorVida}
        min={10_000}
        max={500_000}
        step={10_000}
        onChange={v => onChange({ capitalPorVida: v })}
        format={v => fmtBRL(v)}
      />
    </div>
  )
}

// ─── Formulário AP ────────────────────────────────────────────────────────────
function FormAP({
  params,
  onChange,
}: {
  params: ParamsAP
  onChange: (p: Partial<ParamsAP>) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm text-gray-600 block mb-1">Número de pessoas</label>
        <input
          type="number"
          value={params.numPessoas}
          min={1}
          onChange={e => onChange({ numPessoas: Number(e.target.value) })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="text-sm text-gray-600 block mb-1">Nível de risco da atividade</label>
        <div className="flex gap-2">
          {(['baixo', 'medio', 'alto'] as const).map(n => (
            <button
              key={n}
              onClick={() => onChange({ nivelRisco: n })}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                params.nivelRisco === n
                  ? 'bg-[var(--stg-navy)] text-white border-[var(--stg-navy)]'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {n === 'baixo' ? 'Baixo' : n === 'medio' ? 'Médio' : 'Alto'}
            </button>
          ))}
        </div>
      </div>
      <SliderField
        label="Capital por pessoa"
        value={params.capital}
        min={10_000}
        max={500_000}
        step={10_000}
        onChange={v => onChange({ capital: v })}
        format={v => fmtBRL(v)}
      />
    </div>
  )
}

// ─── Defaults ──────────────────────────────────────────────────────────────────
const DEFAULT_RC: ParamsRcAmbiental = {
  faturamentoAnual: 5_000_000,
  cnae: 'industria_quimica',
  lmi: 1_000_000,
  franquia: 'media',
}
const DEFAULT_TR: ParamsTransportes = {
  frota: 5,
  tipoCarga: 'geral',
  rota: 'regional',
  lmi: 1_000_000,
}
const DEFAULT_VI: ParamsVida = {
  numVidas: 50,
  faixaEtariaMedia: 35,
  capitalPorVida: 100_000,
}
const DEFAULT_AP: ParamsAP = {
  numPessoas: 10,
  nivelRisco: 'medio',
  capital: 100_000,
}

// ─── Página ────────────────────────────────────────────────────────────────────
export default function Simulador() {
  const navigate = useNavigate()
  const toast = useToast()

  const [produto, setProduto] = useState<ProdutoSimulacao>('rc_ambiental')
  const [rcParams, setRcParams] = useState<ParamsRcAmbiental>(DEFAULT_RC)
  const [trParams, setTrParams] = useState<ParamsTransportes>(DEFAULT_TR)
  const [viParams, setViParams] = useState<ParamsVida>(DEFAULT_VI)
  const [apParams, setApParams] = useState<ParamsAP>(DEFAULT_AP)

  // Monta params tipados
  const params: ParamsSimulacao = useMemo(() => {
    if (produto === 'rc_ambiental') return { produto, ...rcParams }
    if (produto === 'transportes') return { produto, ...trParams }
    if (produto === 'vida') return { produto, ...viParams }
    return { produto: 'ap', ...apParams }
  }, [produto, rcParams, trParams, viParams, apParams])

  // Cálculo em tempo real
  const resultado = useMemo(() => simular(params), [params])

  function handleConverterCotacao() {
    converterEmCotacao(resultado)
    toast.success('Rascunho criado! Redirecionando para o wizard...')
    setTimeout(() => navigate('/cotacoes/nova'), 800)
  }

  function handleCopiarLink() {
    const url = `${window.location.origin}/simulador?produto=${produto}`
    navigator.clipboard.writeText(url).catch(() => {/* ignore */})
    toast.success('Link copiado!')
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-page)' }}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-[var(--stg-navy)]">⚡ Simulador Rápido</h1>
          <p className="text-sm text-gray-500 mt-1">Estimativa de prêmio em tempo real — sem precisar abrir o wizard completo.</p>
        </div>

        {/* Layout 2/3 + 1/3 */}
        <div className="grid grid-cols-3 gap-6">

          {/* Formulário (2/3) */}
          <div className="col-span-2 space-y-5">

            {/* Seletor de produto */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <label className="text-sm font-semibold text-gray-700 block mb-3">Produto</label>
              <div className="grid grid-cols-4 gap-2">
                {PRODUTOS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => setProduto(p.value)}
                    className={`p-3 rounded-xl text-center border-2 transition-all ${
                      produto === p.value
                        ? 'border-[var(--stg-navy)] bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{p.icon}</div>
                    <div className="text-xs font-medium text-gray-700">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Campos do produto */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Parâmetros — {PRODUTOS.find(p => p.value === produto)?.label}
              </h2>
              {produto === 'rc_ambiental' && (
                <FormRcAmbiental params={rcParams} onChange={p => setRcParams(prev => ({ ...prev, ...p }))} />
              )}
              {produto === 'transportes' && (
                <FormTransportes params={trParams} onChange={p => setTrParams(prev => ({ ...prev, ...p }))} />
              )}
              {produto === 'vida' && (
                <FormVida params={viParams} onChange={p => setViParams(prev => ({ ...prev, ...p }))} />
              )}
              {produto === 'ap' && (
                <FormAP params={apParams} onChange={p => setApParams(prev => ({ ...prev, ...p }))} />
              )}
            </div>
          </div>

          {/* Painel resultado (1/3) */}
          <div className="col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-5 sticky top-6 space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 border-b pb-3">💰 Simulação</h2>

              {/* Prêmio */}
              <div>
                <p className="text-xs text-gray-500 mb-1">Prêmio estimado</p>
                <p className="text-3xl font-bold text-[var(--stg-navy)]">
                  {fmtBRL(resultado.premioAnual)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  ou <strong>{fmtBRL(resultado.premioMensal)}</strong> / mês
                </p>
              </div>

              {/* Comissão */}
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Sua comissão estimada</p>
                <p className="text-xl font-bold text-green-700">
                  {fmtBRL(resultado.comissaoEstimada)}
                </p>
                <p className="text-xs text-gray-500">(15% do prêmio)</p>
              </div>

              {/* Aviso */}
              <p className="text-xs text-gray-400">
                ⚠️ Valores aproximados. O prêmio final depende da análise técnica e subscrição.
              </p>

              {/* Ações */}
              <div className="space-y-2 pt-2 border-t">
                <button
                  onClick={handleConverterCotacao}
                  className="w-full py-2.5 px-4 rounded-lg bg-[var(--stg-navy)] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <span>📄</span> Converter em cotação
                </button>
                <button
                  onClick={handleCopiarLink}
                  className="w-full py-2.5 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <span>🔗</span> Copiar link público
                </button>
                <button
                  onClick={() => {
                    const texto = `Simulação STG: ${PRODUTOS.find(p => p.value === produto)?.label} — Prêmio estimado: ${fmtBRL(resultado.premioAnual)}/ano. Veja mais no portal.`
                    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank')
                  }}
                  className="w-full py-2.5 px-4 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <span>📤</span> Enviar ao cliente
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
