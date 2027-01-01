/* Tailwind CDN tokens. Colours map to the CSS variables in assets/css/style.css (light in :root, dark in html.dark). */
tailwind.config = {
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1320px' }
    },
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', 'surface-2': 'var(--surface-2)',
        ink: 'var(--text)', muted: 'var(--muted)', line: 'var(--border)', grid: 'var(--grid)',
        primary: 'var(--primary)', 'primary-ink': 'var(--primary-ink)', tint: 'var(--primary-tint)',
        coral: 'var(--coral)', 'coral-ink': 'var(--coral-ink)', warn: 'var(--warn)', good: 'var(--good)', night: 'var(--night)'
      },
      fontFamily: {
        display: ['"Red Hat Display"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Red Hat Text"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Red Hat Mono"', 'ui-monospace', 'monospace']
      },
      borderRadius: { plan: '4px', panel: '6px' },
      boxShadow: { dash: 'var(--shadow-lg)', soft: 'var(--shadow-md)' }
    }
  }
};
