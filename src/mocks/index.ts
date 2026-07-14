// ─── Barrel de mocks — APENAS para uso interno dos services ──────────────────
// Componentes NÃO devem importar daqui diretamente.
// Use sempre src/services/*.service.ts

export { MOCK_CORRETORAS } from './corretoras.mock'
export { MOCK_USERS, getMockUserByRole } from './users.mock'
export { MOCK_SEGURADOS } from './segurados.mock'
export { MOCK_PRODUTOS } from './produtos.mock'
export {
  MOCK_APOLICES,
  MOCK_COBERTURAS,
  MOCK_EVENTOS_TIMELINE,
} from './apolices.mock'
export { MOCK_PARCELAS } from './parcelas.mock'
export { MOCK_ENDOSSOS } from './endossos.mock'
export {
  MOCK_SINISTROS,
  MOCK_DOCUMENTOS_SINISTRO,
  MOCK_EVENTOS_REGULACAO,
} from './sinistros.mock'
export { MOCK_COMISSOES } from './comissoes.mock'
export { MOCK_COTACOES } from './cotacoes.mock'
