import { defineConfig, presetUno } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
  ],
  theme: {
    colors: {
      canvas: '#0f1117',
      surface: '#1a1d27',
      surfaceAlt: '#222536',
      border: '#2e3148',
      borderAccent: '#3d4266',
      textPrimary: '#e2e4f0',
      textSecondary: '#8b8fa8',
      textMuted: '#5a5e78',
      question: {
        border: '#4f6ef7',
        bg: '#1c2240',
        label: '#7c94fa',
      },
      answer: {
        border: '#2ea87a',
        bg: '#142d24',
        label: '#4eca9a',
      },
      start: {
        border: '#6b47d6',
        bg: '#1e1635',
        label: '#9b7af5',
      },
      danger: '#e05c5c',
      dangerHover: '#c94444',
    },
  },
})
