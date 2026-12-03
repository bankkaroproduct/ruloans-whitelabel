import { brandConfig, getPrimaryColor, getSecondaryColor } from '@/config/brand.config';

/**
 * BrandStyles Component (Server Component)
 * 
 * Injects brand colors as CSS custom properties into the document head.
 * This prevents the "flash of unstyled content" (FOUC) by ensuring
 * styles are part of the initial HTML payload.
 */
/** Strip characters that could break out of a CSS value context */
const sanitizeCSSValue = (value: string): string =>
    value.replace(/[<>"'\\;{}]/g, '');

export const BrandStyles = () => {
    const { colors } = brandConfig;
    const primary = sanitizeCSSValue(getPrimaryColor());
    const primaryHue = sanitizeCSSValue(String(colors.primaryHue));
    const primarySaturation = sanitizeCSSValue(String(colors.primarySaturation));
    const primaryGlow = `${primaryHue} ${primarySaturation} 45%`;
    const secondary = sanitizeCSSValue(getSecondaryColor());
    const secondaryHue = sanitizeCSSValue(String(colors.secondaryHue));
    const secondarySaturation = sanitizeCSSValue(String(colors.secondarySaturation));

    const cssVariables = `
        :root {
            --primary: ${primary};
            --primary-glow: ${primaryGlow};
            --ring: ${primary};
            --accent-foreground: ${primary};
            
            /* Brand scale follows the secondary (navy) colour */
            --mc-green-50: ${secondaryHue} 60% 97%;
            --mc-green-100: ${secondaryHue} 100% 94%;
            --mc-green-200: ${secondaryHue} 50% 86%;
            --mc-green-500: ${secondary};
            --mc-green-600: ${secondaryHue} ${secondarySaturation} 30%;
            --mc-green-700: ${secondaryHue} ${secondarySaturation} 25%;
            --mc-green-900: ${secondaryHue} 33% 18%;

            --accent: ${primaryHue} ${primarySaturation} 97%;
            --secondary: ${secondaryHue} 100% 96%;
            --secondary-foreground: ${secondary};

            --gradient-hero: linear-gradient(180deg, hsl(0 0% 100%), hsl(${secondaryHue} 100% 94%));
            --gradient-accent: linear-gradient(135deg, hsl(${primary}), hsl(${primaryGlow}));
            --shadow-glow: 0 0 30px hsl(${primaryHue} 100% 45% / 0.3);
        }
    `;

    return (
        <style id="brand-styles" dangerouslySetInnerHTML={{ __html: cssVariables }} />
    );
};
