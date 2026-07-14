import { useQuery } from '@tanstack/react-query'
import { produtosService } from '../../services/produtos.service'

export const produtosKeys = {
  all:    ['produtos'] as const,
  list:   (apenasAtivos: boolean) => ['produtos', 'list', apenasAtivos] as const,
  detail: (id: string) => ['produtos', 'detail', id] as const,
}

export function useProdutos(apenasAtivos = true) {
  return useQuery({
    queryKey: produtosKeys.list(apenasAtivos),
    queryFn:  () => produtosService.listProdutos(apenasAtivos),
  })
}

export function useProduto(id: string) {
  return useQuery({
    queryKey: produtosKeys.detail(id),
    queryFn:  () => produtosService.getProduto(id),
    enabled:  Boolean(id),
  })
}
