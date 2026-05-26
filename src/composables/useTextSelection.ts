import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export interface SelectionState {
  text: string
  rect: DOMRect
}

/**
 * Detects text selection within a given element.
 * Returns reactive `selection` (null when nothing selected).
 */
export function useTextSelection(containerRef: Ref<HTMLElement | null>) {
  const selection = ref<SelectionState | null>(null)

  function onMouseUp() {
    // Small delay so the browser finalises the selection
    setTimeout(() => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || !containerRef.value) {
        selection.value = null
        return
      }
      const range = sel.getRangeAt(0)
      if (!containerRef.value.contains(range.commonAncestorContainer)) {
        selection.value = null
        return
      }
      const text = sel.toString().trim()
      if (!text) { selection.value = null; return }
      selection.value = { text, rect: range.getBoundingClientRect() }
    }, 10)
  }

  function onMouseDown(e: MouseEvent) {
    // Only clear if click is outside the container
    if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
      selection.value = null
    }
  }

  onMounted(() => {
    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mousedown', onMouseDown)
  })

  onUnmounted(() => {
    document.removeEventListener('mouseup', onMouseUp)
    document.removeEventListener('mousedown', onMouseDown)
  })

  return { selection }
}
