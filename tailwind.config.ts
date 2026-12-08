import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        campaign: {
          dark: '#003B24',
          primary: '#004225',
          accent: '#36B34A',
          red: '#D71920',
          redHover: '#b5141a',
          bgLight: '#F5F8F4',
          card: '#FFFFFF',
          text: '#173B2A',
          muted: '#4A6B5B',
          border: '#D8E5DC',
          surface: '#EBF4EE',
        },
        admin: {
          sidebar: '#0E0C28',
          sidebarActive: '#242849',
          sidebarMuted: '#7A80B4',
          sidebarText: '#A4A8C6',
          canvas: '#EFEFF6',
          canvasDark: '#0B0A1F',
          surface: '#FFFFFF',
          surfaceDark: '#151332',
          border: '#E6E6F2',
          borderDark: '#26244C',
          heading: '#3D405C',
          muted: '#71748D',
          brand: '#5969FF',
          brandHover: '#4554E8',
          pink: '#FF407B',
          cyan: '#25D5F2',
          amber: '#FFC750',
        },
      },
      fontFamily: {
        heading: ['var(--font-hind-siliguri)', 'Hind Siliguri', 'sans-serif'],
        body: ['var(--font-noto-bengali)', 'Noto Sans Bengali', 'sans-serif'],
        admin: ['var(--font-inter)', 'Inter', 'var(--font-noto-bengali)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'campaign-card': '0 10px 30px -10px rgba(0, 59, 36, 0.08), 0 4px 6px -2px rgba(0, 59, 36, 0.04)',
        'campaign-hover': '0 20px 35px -12px rgba(0, 59, 36, 0.16), 0 8px 12px -4px rgba(0, 59, 36, 0.08)',
        'hero-portrait': '0 25px 60px -15px rgba(0, 20, 10, 0.5)',
        'admin-card': '0 1px 3px rgba(14, 12, 40, 0.05), 0 1px 2px rgba(14, 12, 40, 0.03)',
      },
    },
  },
  plugins: [],
};

export default config;
