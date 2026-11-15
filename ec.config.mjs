import { defineEcConfig } from 'astro-expressive-code'
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers'

export default defineEcConfig({
    themes: ['github-dark'],
    plugins: [pluginLineNumbers()],
    styleOverrides: {
        borderRadius: '8px',
        borderWidth: '0',
        codePaddingBlock: '16px',
        codePaddingInline: '24px',
        codeFontSize: '14px',
        codeLineHeight: '1.5',
        codeFontFamily: "'JetBrainsMono NF', var(--font-mono), 'Consolas'",
        frames: {
            shadowColor: 'transparent',
            inlineButtonBackground: 'rgba(72, 72, 72, 0.7)',
            inlineButtonForeground: '#eee',
            inlineButtonBackgroundIdleOpacity: '1',
        },
        lineNumbers: { foreground: 'rgba(255, 255, 255, 0.35)' },
    },
})
