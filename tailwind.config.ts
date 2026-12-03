import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        sm: "2rem",
        lg: "3rem",
        xl: "4.5rem",
      },
      screens: {
        sm: "600px",
        md: "768px",
        lg: "992px",
        xl: "1200px",
        "2xl": "1360px",
      },
    },
    screens: {
      xs: "375px",
      sm: "600px",
      md: "768px",
      lg: "992px",
      xl: "1200px",
      "2xl": "1360px",
    },
    extend: {
      spacing: {
        section: "80px",
        "section-md": "48px",
        "section-sm": "32px",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          glow: "hsl(var(--primary-glow))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        green: {
          50: "hsl(var(--mc-green-50))",
          100: "hsl(var(--mc-green-100))",
          200: "hsl(var(--mc-green-200))",
          500: "hsl(var(--mc-green-500))",
          600: "hsl(var(--mc-green-600))",
          700: "hsl(var(--mc-green-700))",
          900: "hsl(var(--mc-green-900))",
        },
        charcoal: {
          50: "hsl(var(--charcoal-50))",
          100: "hsl(var(--charcoal-100))",
          200: "hsl(var(--charcoal-200))",
          300: "hsl(var(--charcoal-300))",
          500: "hsl(var(--charcoal-500))",
          700: "hsl(var(--charcoal-700))",
          800: "hsl(var(--charcoal-800))",
          900: "hsl(var(--charcoal-900))",
        },
        success: {
          50: "hsl(var(--success-50))",
          500: "hsl(var(--success-500))",
          700: "hsl(var(--success-700))",
        },
        warning: {
          50: "hsl(var(--warning-50))",
          500: "hsl(var(--warning-500))",
          700: "hsl(var(--warning-700))",
        },
        error: {
          50: "hsl(var(--error-50))",
          500: "hsl(var(--error-500))",
          700: "hsl(var(--error-700))",
        },
        info: {
          50: "hsl(var(--info-50))",
          500: "hsl(var(--info-500))",
          700: "hsl(var(--info-700))",
        },
        bankexpert: {
          primary: "hsl(var(--bankexpert-primary))",
          "primary-light": "hsl(var(--bankexpert-primary-light))",
          "primary-dark": "hsl(var(--bankexpert-primary-dark))",
          secondary: "hsl(var(--bankexpert-secondary))",
          accent: "hsl(var(--bankexpert-accent))",
        },
      },
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-accent': 'var(--gradient-accent)',
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-card': 'var(--gradient-card)',
        'gradient-shimmer': 'var(--gradient-shimmer)',
        'gradient-glass': 'var(--gradient-glass)',
      },
      boxShadow: {
        'sm': 'var(--shadow-sm)',
        'md': 'var(--shadow-md)',
        'lg': 'var(--shadow-lg)',
        'xl': 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        'glow': 'var(--shadow-glow)',
        'card': 'var(--shadow-card)',
        'card-hover': 'var(--shadow-card-hover)',
      },
      fontFamily: {
        // Ruloans: Inter for body/nav/card text, Montserrat for headings and buttons.
        // `lato` / `roboto` utilities are kept as aliases so existing classNames resolve to Inter.
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        inter: ['var(--font-inter)', 'Inter', 'sans-serif'],
        lato: ['var(--font-inter)', 'Inter', 'sans-serif'],
        roboto: ['var(--font-inter)', 'Inter', 'sans-serif'],
        lora: ['var(--font-lora)', 'Lora', 'serif'],
        montserrat: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],
        mono: ['Roboto Mono', 'monospace'],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0", opacity: "0" },
          to: { height: "var(--radix-accordion-content-height)", opacity: "1" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)", opacity: "1" },
          to: { height: "0", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-out": {
          "0%": { opacity: "1", transform: "translateY(0)" },
          "100%": { opacity: "0", transform: "translateY(10px)" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "fade-out": "fade-out 0.3s ease-out",
        "scale-in": "scale-in 0.2s ease-out",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "float": "float 3s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
