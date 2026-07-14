import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import {
  listByCategoria,
  searchMateriais,
  download,
  publicarMaterial,
} from '../../services/materiais.service'
import { MOCK_MATERIAIS } from '../../mocks/materiais.mock'
import type { CategoriaMaterial, Material } from '../../types/Material'
import { CATEGORIA_LABELS } from '../../types/Material'
import { useToast } from '../../components/ToastProvider'

// ─── Ícones por categoria ─────────────────────────────────────────────────────
const CAT_ICONS: Record<CategoriaMaterial, string> = {
  pdf_venda:       '📊',
  condicoes_gerais:'📋',
  tabela_comissao: '💰',
  treinamento:     '🎓',
  comunicado:      '📢',
  formulario:      '📝',
}

const CATEGORIAS: CategoriaMaterial[] = [
  'pdf_venda',
  'condicoes_gerais',
  'tabela_comissao',
  'treinamento',
  'comunicado',
  'formulario',
]

// ─── Card de material ──────────────────────────────────────────────────────────
function MaterialCard({
  material,
  onDownload,
}: {
  material: Material
  onDownload: (id: string, nome: string) => void
}) {
  const tamanhoLabel =
    material.tamanhoKb < 1024
      ? `${material.tamanhoKb} KB`
      : `${(material.tamanhoKb / 1024).toFixed(1)} MB`

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col">
      {/* Categoria badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{CAT_ICONS[material.categoria]}</span>
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          {CATEGORIA_LABELS[material.categoria]}
        </span>
      </div>

      {/* Título */}
      <h3 className="text-sm font-bold text-gray-800 mb-1 line-clamp-2">{material.titulo}</h3>
      <p className="text-xs text-gray-500 mb-3 flex-1 line-clamp-2">{material.descricao}</p>

      {/* Produto tag */}
      {material.produtoNome && (
        <span className="inline-block text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded mb-3">
          {material.produtoNome}
        </span>
      )}

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
        <span>{tamanhoLabel}</span>
        <span>⬇ {material.downloadsCount} downloads</span>
        <span>{new Date(material.publicadoEm).toLocaleDateString('pt-BR')}</span>
      </div>

      {/* Botão download */}
      <button
        onClick={() => onDownload(material.id, material.titulo)}
        className="w-full py-2 px-4 rounded-lg text-sm font-medium bg-[var(--stg-navy)] text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
      >
        <span>⬇️</span> Baixar
      </button>
    </div>
  )
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function Materiais() {
  const { user } = useAuth()
  const toast = useToast()

  const isAdmin = user?.role === 'admin'

  const [categoria, setCategoria] = useState<CategoriaMaterial | undefined>(undefined)
  const [busca, setBusca] = useState('')
  const [materiais, setMateriais] = useState<Material[]>(() => MOCK_MATERIAIS)
  const [baixando, setBaixando] = useState<string | null>(null)

  // Publicar modal
  const [publicarModal, setPublicarModal] = useState(false)
  const [novoMat, setNovoMat] = useState<Partial<Material>>({
    categoria: 'comunicado',
    titulo: '',
    descricao: '',
    arquivoNome: '',
    tamanhoKb: 100,
    publicadoEm: new Date().toISOString().slice(0, 10),
    publicadoPor: user?.name ?? 'Admin',
  })

  // Filtra materiais
  const materiaisFiltrados = searchMateriais(busca, categoria)

  async function handleDownload(id: string, nome: string) {
    if (baixando) return
    setBaixando(id)
    try {
      const dataUri = await download(id)
      if (dataUri) {
        const a = document.createElement('a')
        a.href = dataUri
        a.download = `${nome}.pdf`
        a.click()
      }
      toast.success(`Download de "${nome}" iniciado`)
      // Atualiza contador
      setMateriais(listByCategoria(categoria))
    } catch {
      toast.error('Erro ao baixar material')
    } finally {
      setBaixando(null)
    }
  }

  async function handlePublicar() {
    if (!novoMat.titulo || !novoMat.arquivoNome) {
      toast.error('Preencha título e nome do arquivo')
      return
    }
    try {
      await publicarMaterial({
        categoria: novoMat.categoria as CategoriaMaterial,
        titulo: novoMat.titulo!,
        descricao: novoMat.descricao ?? '',
        arquivoNome: novoMat.arquivoNome!,
        tamanhoKb: novoMat.tamanhoKb ?? 100,
        publicadoEm: novoMat.publicadoEm ?? new Date().toISOString(),
        publicadoPor: novoMat.publicadoPor ?? 'Admin',
      })
      toast.success('Material publicado com sucesso')
      setMateriais(listByCategoria(categoria))
      setPublicarModal(false)
    } catch {
      toast.error('Erro ao publicar material')
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-page)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--stg-navy)]">📚 Biblioteca de Materiais</h1>
          <p className="text-sm text-gray-500 mt-1">
            {materiaisFiltrados.length} material(is) disponíve(is)
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setPublicarModal(true)}
            className="px-4 py-2 rounded-lg bg-[var(--stg-navy)] text-white text-sm font-medium hover:opacity-90 flex items-center gap-2"
          >
            <span>+</span> Publicar material
          </button>
        )}
      </div>

      <div className="flex gap-6">
        {/* Sidebar de categorias */}
        <aside className="w-52 flex-shrink-0 space-y-1">
          {/* Busca */}
          <div className="mb-4">
            <input
              type="text"
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar material..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>

          <button
            onClick={() => setCategoria(undefined)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
              !categoria
                ? 'bg-[var(--stg-navy)] text-white font-medium'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span>📁</span> Todos
          </button>

          {CATEGORIAS.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoria(cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                categoria === cat
                  ? 'bg-[var(--stg-navy)] text-white font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>{CAT_ICONS[cat]}</span>
              {CATEGORIA_LABELS[cat]}
            </button>
          ))}
        </aside>

        {/* Grid de materiais */}
        <div className="flex-1">
          {materiaisFiltrados.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>Nenhum material encontrado</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {materiaisFiltrados.map(mat => (
                <MaterialCard
                  key={mat.id}
                  material={mat}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal publicar (admin) */}
      {publicarModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold text-gray-800">+ Publicar Material</h2>

            <div>
              <label className="text-sm text-gray-600 block mb-1">Categoria</label>
              <select
                value={novoMat.categoria}
                onChange={e => setNovoMat(p => ({ ...p, categoria: e.target.value as CategoriaMaterial }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                {CATEGORIAS.map(c => (
                  <option key={c} value={c}>{CATEGORIA_LABELS[c]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600 block mb-1">Título *</label>
              <input
                value={novoMat.titulo}
                onChange={e => setNovoMat(p => ({ ...p, titulo: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="Ex: Guia de Venda RC Ambiental"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600 block mb-1">Descrição</label>
              <textarea
                value={novoMat.descricao}
                onChange={e => setNovoMat(p => ({ ...p, descricao: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none h-20"
              />
            </div>

            <div>
              <label className="text-sm text-gray-600 block mb-1">Nome do arquivo *</label>
              <input
                value={novoMat.arquivoNome}
                onChange={e => setNovoMat(p => ({ ...p, arquivoNome: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                placeholder="guia_venda_rc.pdf"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePublicar}
                className="flex-1 py-2 rounded-lg bg-[var(--stg-navy)] text-white font-medium text-sm"
              >
                Publicar
              </button>
              <button
                onClick={() => setPublicarModal(false)}
                className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
