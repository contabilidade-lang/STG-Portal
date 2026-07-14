import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { registerAllEventHandlers } from './services/events/eventBus'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,   // 5 minutos — dado considerado fresco
      gcTime:    10 * 60 * 1000,  // 10 minutos no cache
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Registra handlers do EventBus ANTES de renderizar o app
registerAllEventHandlers().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <HashRouter>
            <App />
          </HashRouter>
        </QueryClientProvider>
      </ErrorBoundary>
    </React.StrictMode>,
  )
})

// __hideSplash() é chamado no App.tsx via useEffect — após o primeiro commit do React
