/** Simula latência de rede (200-400ms) para todos os services */
export function delay(ms?: number): Promise<void> {
  const wait = ms ?? 200 + Math.random() * 200
  return new Promise(resolve => setTimeout(resolve, wait))
}

/** Erro padronizado para entidade não encontrada */
export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} não encontrado: ${id}`)
    this.name = 'NotFoundError'
  }
}
