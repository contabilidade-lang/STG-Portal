import { useEffect } from 'react'

/**
 * Hook genérico para atalhos de teclado.
 * Suporta modificadores: Control, Meta, Alt, Shift.
 *
 * @example
 * useKeyboardShortcut(['Meta+k', 'Control+k'], openSearch)
 */
export function useKeyboardShortcut(
  shortcuts: string[],
  callback: () => void,
  options: { preventDefault?: boolean; enabled?: boolean } = {},
) {
  const { preventDefault = true, enabled = true } = options

  useEffect(() => {
    if (!enabled) return

    function handler(e: KeyboardEvent) {
      for (const shortcut of shortcuts) {
        const parts = shortcut.toLowerCase().split('+')
        const key = parts[parts.length - 1]
        const needsMeta    = parts.includes('meta')
        const needsControl = parts.includes('control') || parts.includes('ctrl')
        const needsAlt     = parts.includes('alt')
        const needsShift   = parts.includes('shift')

        const keyMatch =
          e.key.toLowerCase() === key ||
          e.code.toLowerCase() === key ||
          e.code.toLowerCase() === `key${key}`

        if (
          keyMatch &&
          (!needsMeta    || e.metaKey) &&
          (!needsControl || e.ctrlKey) &&
          (!needsAlt     || e.altKey) &&
          (!needsShift   || e.shiftKey)
        ) {
          if (preventDefault) e.preventDefault()
          callback()
          return
        }
      }
    }

    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [shortcuts, callback, preventDefault, enabled])
}
