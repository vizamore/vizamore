/**
 * Vizamore — Tailwind CSS preset (v3 `presets: [...]`; for v4 copy values into @theme)
 *
 *   // tailwind.config.js
 *   module.exports = { presets: [require('./brand-kit/tokens/tailwind.preset.js')], content: [...] }
 *
 * Fonts: load Google Fonts in your <head> (see brand-kit/README.md).
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#EEF7FB', 100: '#DAEFF6', 200: '#B4DFEE', 300: '#82C9E3', 400: '#44AED4',
          500: '#0593C6', 600: '#067EAA', 700: '#07698E', 800: '#085472', 900: '#093F56',
          DEFAULT: '#0593C6',
        },
        coral: {
          50: '#FFF4F2', 100: '#FFE7E4', 200: '#FED0C9', 300: '#FEB0A5', 400: '#FE8978',
          500: '#FD614B', 600: '#E0523D', 700: '#C34230', 800: '#A53322', 900: '#882315',
          DEFAULT: '#FD614B',
        },
        neutral: {
          0: '#FEFDFE', 50: '#F7FAFC', 100: '#EFF5F8', 200: '#E3EAEF', 300: '#C9D4DC',
          400: '#9AAAB6', 500: '#5F717E', 600: '#4E5F6C', 700: '#36454F', 800: '#1F2E39', 900: '#0A1E2B',
        },
        snow: '#FEFDFE',
        'deep-sea': '#0A1E2B',
        success: { DEFAULT: '#1F7A4F', bg: '#E8F5EE' },
        warning: { DEFAULT: '#9A5B00', bg: '#FFF4E0' },
        error:   { DEFAULT: '#B3261E', bg: '#FDECEA' },
      },
      fontFamily: {
        sans:   ['Nunito', 'Segoe UI', 'system-ui', 'sans-serif'],
        accent: ['Charm', 'cursive'],
        meta:   ['Signika', 'Nunito', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.6' }],
        md: ['1.125rem', { lineHeight: '1.6' }],
        lg: ['1.25rem', { lineHeight: '1.5' }],
        xl: ['1.5rem', { lineHeight: '1.3' }],
        '2xl': ['1.875rem', { lineHeight: '1.3', letterSpacing: '-0.015em' }],
        '3xl': ['2.25rem', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        '4xl': ['3rem', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        '5xl': ['3.75rem', { lineHeight: '1.1', letterSpacing: '-0.015em' }],
        '6xl': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.015em' }],
      },
      borderRadius: { sm: '6px', md: '12px', lg: '20px', xl: '32px', pill: '999px' },
      boxShadow: {
        sm: '0 1px 2px rgba(10,30,43,.06), 0 1px 3px rgba(10,30,43,.08)',
        md: '0 4px 12px rgba(10,30,43,.08), 0 2px 4px rgba(10,30,43,.05)',
        lg: '0 16px 40px rgba(10,30,43,.12), 0 4px 10px rgba(10,30,43,.06)',
        brand: '0 10px 30px rgba(5,147,198,.25)',
      },
      maxWidth: { container: '1200px', measure: '68ch' },
      transitionTimingFunction: { 'vz-out': 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
};
