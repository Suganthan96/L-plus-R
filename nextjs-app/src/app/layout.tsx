import { Suspense } from 'react'
import AnimationBootstrap from '@/components/AnimationBootstrap'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-color-mode="dark" className="lenis">
      <head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="stylesheet" href="/styles/tailwind_voc3ofbk.css" />
        <link rel="stylesheet" href="/styles/fonts_latin_hwnc9bw_.css" />
        <link rel="stylesheet" href="/styles/inline_styles.css" />
        <link rel="modulepreload" href="/js/Background.client-DAlns2hy.js" />
        <link rel="modulepreload" href="/js/three.core-DVcoLpfz.js" />
        <link rel="modulepreload" href="/js/react-three-fiber.esm-Dxg-PL46.js" />
        <link rel="modulepreload" href="/js/RendererPipeline-C-qDNVzC.js" />
        <link rel="modulepreload" href="/js/useSectionRegistry-CSYYzxX_.js" />
        <link rel="modulepreload" href="/js/useSectionStore-DpEt-wwN.js" />
        <link rel="modulepreload" href="/js/lenisManager-BuYlhEBR.js" />
      </head>
      <body>
        {children}
        <Suspense fallback={null}>
          <AnimationBootstrap />
        </Suspense>
      </body>
    </html>
  )
}
