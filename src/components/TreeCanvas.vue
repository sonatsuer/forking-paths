<template>
  <div class="canvas-wrap">
    <!-- Empty state: centered start dialog -->
    <div v-if="!store.hasConversation" class="center-wrap">
      <StartNode @submit="onStartSubmit" />
    </div>

    <!-- Tree SVG — sized to fit the full tree; canvas-wrap scrolls -->
    <svg
      v-else
      ref="svgRef"
      class="tree-svg"
      :width="svgW"
      :height="svgH"
    >
      <g class="tree-root" :transform="gTransform">
        <!-- Edges rendered before nodes so they appear underneath -->
        <TreeEdge
          v-for="edge in layout.edges"
          :key="`${edge.sourceId}-${edge.targetId}`"
          :path="edge.path"
        />

        <!-- Nodes: foreignObject centred on ln.x so edges meet the midpoint -->
        <foreignObject
          v-for="ln in layout.nodes"
          :key="ln.id"
          :x="ln.y"
          :y="ln.x - ln.height / 2"
          :width="ln.width"
          :height="ln.height"
        >
          <div
            :ref="(el) => setNodeEl(ln.id, el as HTMLElement | null)"
            xmlns="http://www.w3.org/1999/xhtml"
            class="fo-wrap"
          >
            <QuestionNode
              v-if="store.nodes[ln.id]?.type === 'question'"
              :node="store.nodes[ln.id]"
            />
            <AnswerNode
              v-else-if="store.nodes[ln.id]?.type === 'answer'"
              :node="store.nodes[ln.id]"
            />
            <ErrorNode
              v-else-if="store.nodes[ln.id]?.type === 'error'"
              :node="store.nodes[ln.id]"
            />
          </div>
        </foreignObject>

        <!-- Inline question input, floated just below the active answer node -->
        <foreignObject
          v-if="activeAnswerLayout"
          :x="activeAnswerLayout.y"
          :y="activeAnswerLayout.x + activeAnswerLayout.height / 2 + 8"
          :width="activeAnswerLayout.width"
          :height="120"
        >
          <div xmlns="http://www.w3.org/1999/xhtml" class="inline-q-wrap">
            <textarea
              ref="inlineTaRef"
              v-model="inlineText"
              class="inline-ta"
              placeholder="Ask a follow-up… (Ctrl+↩ to send)"
              rows="2"
              @keydown.ctrl.enter="submitInline"
              @keydown.escape="store.activeInputParentId = null"
            />
            <div class="inline-btns">
              <button class="btn-sec" @click="store.activeInputParentId = null">Cancel</button>
              <button class="btn-pri" :disabled="!inlineText.trim()" @click="submitInline">Send</button>
            </div>
          </div>
        </foreignObject>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useTreeStore } from '@/stores/treeStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { computeLayout } from '@/utils/treeLayout'
import { computeDocumentLayout } from '@/utils/documentLayout'
import type { LayoutResult } from '@/types/tree'
import TreeEdge from './TreeEdge.vue'
import StartNode from './StartNode.vue'
import QuestionNode from './QuestionNode.vue'
import AnswerNode from './AnswerNode.vue'
import ErrorNode from './ErrorNode.vue'

const PAD = 60   // padding around the tree inside the SVG

const store    = useTreeStore()
const settings = useSettingsStore()
const svgRef = ref<SVGSVGElement | null>(null)
const inlineTaRef = ref<HTMLTextAreaElement | null>(null)
const inlineText = ref('')

// ── Measured heights ───────────────────────────────────────────────────────
const measuredHeights = ref<Record<string, number>>({})
const nodeElMap = new Map<string, HTMLElement>()
let ro: ResizeObserver | null = null

onMounted(() => {
  ro = new ResizeObserver(entries => {
    let changed = false
    const next = { ...measuredHeights.value }
    for (const entry of entries) {
      const h = Math.ceil(entry.contentRect.height)
      for (const [id, el] of nodeElMap) {
        if (el === entry.target && h > 0 && next[id] !== h) {
          next[id] = h
          changed = true
        }
      }
    }
    if (changed) measuredHeights.value = next
  })
})

onUnmounted(() => ro?.disconnect())

function setNodeEl(id: string, el: HTMLElement | null) {
  const prev = nodeElMap.get(id)
  if (prev && prev !== el) {
    ro?.unobserve(prev)
    nodeElMap.delete(id)
  }
  if (el) {
    nodeElMap.set(id, el)
    ro?.observe(el)
    const h = Math.ceil(el.getBoundingClientRect().height)
    if (h > 0 && measuredHeights.value[id] !== h) {
      measuredHeights.value = { ...measuredHeights.value, [id]: h }
    }
  } else {
    const copy = { ...measuredHeights.value }
    delete copy[id]
    measuredHeights.value = copy
  }
}

// ── Layout ─────────────────────────────────────────────────────────────────
const layout = computed<LayoutResult>(() =>
  settings.displayMode === 'document'
    ? computeDocumentLayout(store.nodes, store.rootId, measuredHeights.value)
    : computeLayout(store.nodes, store.rootId, measuredHeights.value)
)

const gTransform = computed(() => {
  const nodes = layout.value.nodes
  if (!nodes.length) return `translate(${PAD}, ${PAD})`
  const minX = Math.min(...nodes.map(n => n.x - n.height / 2))
  // Document mode: no x-offset (indentation is baked into ln.y)
  const xOff = settings.displayMode === 'document' ? 0 : PAD
  return `translate(${xOff}, ${Math.round(-minX + PAD)})`
})

// ── Viewport size ──────────────────────────────────────────────────────────
const viewW = ref(window.innerWidth)
const viewH = ref(window.innerHeight - 48)
function onResize() {
  viewW.value = window.innerWidth
  viewH.value = window.innerHeight - 48
}
onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))

// SVG grows with the tree; never smaller than the viewport.
const svgW = computed(() => Math.max(viewW.value, layout.value.totalWidth + PAD * 2))
const svgH = computed(() => Math.max(viewH.value, layout.value.totalHeight + PAD * 2))

// ── Actions ────────────────────────────────────────────────────────────────
function onStartSubmit(text: string) {
  store.addQuestion(null, text)
}

const activeAnswerLayout = computed(() => {
  const pid = store.activeInputParentId
  if (!pid) return null
  return layout.value.nodes.find(n => n.id === pid) ?? null
})

watch(() => store.activeInputParentId, async (id) => {
  if (id) {
    inlineText.value = ''
    await nextTick()
    inlineTaRef.value?.focus()
  }
})

async function submitInline() {
  const t = inlineText.value.trim()
  if (!t) return
  const parentId = store.activeInputParentId!
  store.activeInputParentId = null
  inlineText.value = ''
  await store.addQuestion(parentId, t)
}

// ── Expose for PNG export ──────────────────────────────────────────────────
defineExpose({ svgRef, layout })
</script>

<style scoped>
.canvas-wrap {
  width: 100%;
  height: 100%;
  background: #0f1117;
  overflow: auto;
}
.center-wrap {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tree-svg {
  display: block;
}
.fo-wrap {
  width: 100%;
  height: auto;
  display: inline-block;
}
.inline-q-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 2px;
}
.inline-ta {
  background: #1a1d27;
  border: 1px solid #4f6ef7;
  border-radius: 7px;
  color: #e2e4f0;
  font-family: system-ui, sans-serif;
  font-size: 0.82rem;
  padding: 8px 10px;
  resize: none;
  outline: none;
  line-height: 1.4;
  width: 100%;
  box-sizing: border-box;
}
.inline-btns { display: flex; gap: 6px; justify-content: flex-end; }
.btn-sec, .btn-pri {
  border: none; border-radius: 6px; cursor: pointer;
  font-family: system-ui, sans-serif; font-size: 0.75rem; padding: 5px 12px; font-weight: 500;
}
.btn-sec { background: #222536; color: #8b8fa8; border: 1px solid #3d4266; }
.btn-sec:hover { color: #e2e4f0; }
.btn-pri { background: #4f6ef7; color: #fff; }
.btn-pri:hover:not(:disabled) { background: #3d5ce0; }
.btn-pri:disabled { opacity: 0.4; cursor: not-allowed; }
</style>
