import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppNotification, NotificationType, NotificationTone } from '../types/Notification'

// ─── Re-exportações de compatibilidade ───────────────────────────────────────
export type { NotificationType, NotificationTone }
export type { AppNotification }

// ─── Tipos de Toast ───────────────────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  readonly id: string
  readonly type: ToastType
  readonly message: string
  readonly descricao?: string
  readonly duration?: number
}

// ─── Estado ───────────────────────────────────────────────────────────────────

interface NotificationsState {
  // ── Toasts (in-memory, não persistidos) ──────────────────────────────────
  toasts: Toast[]
  addToast: (t: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void

  // ── Notificações persistidas ──────────────────────────────────────────────
  notifications: AppNotification[]
  /** IDs de usuários já seedados (evita re-seed) */
  seededUsers: string[]

  /** Conta de notificações não lidas para o userId corrente */
  unreadCount: (userId?: string) => number

  addNotification: (n: Omit<AppNotification, 'id' | 'criadaEm'>) => void
  seedNotifications: (userId: string, notifs: AppNotification[]) => void
  markAsRead: (id: string) => void
  markAllAsRead: (userId?: string) => void
  deleteNotification: (id: string) => void
  deleteSelected: (ids: string[]) => void
  markSelectedAsRead: (ids: string[]) => void
  clearAll: () => void

  // ── Compatibilidade com código legado (Fase 1-3) ──────────────────────────
  /** @deprecated use notifications */
  getNotificationsForUser: (userId: string) => AppNotification[]
}

// ─── Gerador de ID ────────────────────────────────────────────────────────────

let _toastSeq = 0
function nextToastId() {
  return `toast-${Date.now()}-${++_toastSeq}`
}

function nextNotifId() {
  return `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      // ── Toasts ────────────────────────────────────────────────────────────
      toasts: [],

      addToast: (t) =>
        set(s => ({
          toasts: [...s.toasts, { ...t, id: nextToastId() }],
        })),

      removeToast: (id) =>
        set(s => ({ toasts: s.toasts.filter(n => n.id !== id) })),

      // ── Notificações ──────────────────────────────────────────────────────
      notifications: [],
      seededUsers: [],

      unreadCount: (userId) => {
        const notifs = get().notifications
        return notifs.filter(n => !n.lida && (!userId || n.destinatarioUserId === userId)).length
      },

      addNotification: (n) => {
        const newNotif: AppNotification = {
          ...n,
          id: nextNotifId(),
          criadaEm: new Date().toISOString(),
        }
        set(s => ({
          notifications: [newNotif, ...s.notifications],
        }))
        // Auto-toast ao adicionar notificação
        const { addToast } = get()
        const toneToType: Record<string, ToastType> = {
          success: 'success',
          danger: 'error',
          warning: 'warning',
          info: 'info',
        }
        addToast({
          type: toneToType[n.tone ?? 'info'] ?? 'info',
          message: n.titulo,
          descricao: n.descricao,
          duration: 5000,
        })
      },

      seedNotifications: (userId, notifs) => {
        const { seededUsers, notifications } = get()
        // Não re-seeda se já seedou este userId
        if (seededUsers.includes(userId)) return
        // Adiciona apenas notifs que não existem ainda
        const existingIds = new Set(notifications.map(n => n.id))
        const newNotifs = notifs.filter(n => !existingIds.has(n.id))
        set(s => ({
          notifications: [...newNotifs, ...s.notifications],
          seededUsers: [...s.seededUsers, userId],
        }))
      },

      markAsRead: (id) =>
        set(s => ({
          notifications: s.notifications.map(n =>
            n.id === id ? { ...n, lida: true } : n,
          ),
        })),

      markAllAsRead: (userId) => {
        set(s => ({
          notifications: s.notifications.map(n =>
            (!userId || n.destinatarioUserId === userId) ? { ...n, lida: true } : n,
          ),
        }))
      },

      markSelectedAsRead: (ids) => {
        const idSet = new Set(ids)
        set(s => ({
          notifications: s.notifications.map(n =>
            idSet.has(n.id) ? { ...n, lida: true } : n,
          ),
        }))
      },

      deleteNotification: (id) =>
        set(s => ({
          notifications: s.notifications.filter(n => n.id !== id),
        })),

      deleteSelected: (ids) => {
        const idSet = new Set(ids)
        set(s => ({
          notifications: s.notifications.filter(n => !idSet.has(n.id)),
        }))
      },

      clearAll: () => set({ notifications: [], seededUsers: [] }),

      getNotificationsForUser: (userId) =>
        get().notifications.filter(n => n.destinatarioUserId === userId),
    }),
    {
      name: 'stg.notifications',
      // Persistir notificações e seededUsers — toasts são efêmeros
      partialize: (state) => ({
        notifications: state.notifications,
        seededUsers: state.seededUsers,
      }),
    },
  ),
)
