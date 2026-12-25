'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { isMotionReduced } from '@/lib/motion'

/**
 * Card que expande até virar a página do projeto.
 *
 * Ao clicar num link com `data-card-expand`, o card cresce do próprio lugar
 * até cobrir a tela enquanto o fundo escurece e desfoca, e a capa voa para o
 * lugar da capa na página do projeto. Quando a página nova está pronta por
 * baixo, a cobertura some e a capa pousa sobre a capa de verdade.
 *
 * Marcações usadas:
 * - `data-card-expand` no link do card;
 * - `data-project-card` e `data-card-banner` dentro do card;
 * - `data-project-banner` na capa da página do projeto.
 */

/** Rapidez da mola: maior = mais rápido (19 ≈ 0,4 s, como no protótipo). */
const RITMO = 19
const FADE_MS = 260
const MAX_WAIT_MS = 8000
const IMAGE_WAIT_MS = 1500
const CONTENT_FADE_END = 0.6
const VEIL = 'rgb(18 0 27 / 0.62)'

type Rect = { left: number; top: number; width: number; height: number }

const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const lerpRect = (a: Rect, b: Rect, k: number): Rect => ({
  left: lerp(a.left, b.left, k),
  top: lerp(a.top, b.top, k),
  width: lerp(a.width, b.width, k),
  height: lerp(a.height, b.height, k),
})
const toRect = ({ left, top, width, height }: DOMRect): Rect => ({
  left,
  top,
  width,
  height,
})
const place = (el: HTMLElement, r: Rect) => {
  el.style.transform = `translate(${r.left}px, ${r.top}px)`
  el.style.width = `${r.width}px`
  el.style.height = `${r.height}px`
}
const nextFrame = () =>
  new Promise<number>(resolve => requestAnimationFrame(resolve))
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Mola com amortecimento crítico de 0 a 1: arranca rápido, assenta macio e
 * não quica. Chama `draw(p)` a cada quadro.
 */
async function spring(draw: (p: number) => void) {
  let p = 0
  let v = 0
  let before = await nextFrame()
  for (;;) {
    const now = await nextFrame()
    let dt = Math.min(0.05, (now - before) / 1000)
    before = now
    while (dt > 0) {
      const h = Math.min(dt, 1 / 240)
      v += (RITMO * RITMO * (1 - p) - 2 * RITMO * v) * h
      p += v * h
      dt -= h
    }
    if (Math.abs(1 - p) < 0.0006 && Math.abs(v) < 0.01) {
      draw(1)
      return
    }
    draw(p)
  }
}

async function fade(el: HTMLElement) {
  el.style.transition = `opacity ${FADE_MS}ms ease-out`
  el.style.opacity = '0'
  await sleep(FADE_MS)
}

/** Onde a capa deve ficar na página do projeto, antes de ela existir. */
function predictBanner(): Rect {
  const vw = document.documentElement.clientWidth
  const width = Math.min(860, vw - 24)
  const height = vw >= 1024 ? 300 : 200
  return {
    left: (vw - width) / 2,
    top: Math.round(window.innerHeight * 0.22),
    width,
    height,
  }
}

function fixedLayer(zIndex: number) {
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = `position:fixed;left:0;top:0;z-index:${zIndex};will-change:transform`
  document.body.append(el)
  return el
}

/** Monta as camadas da animação a partir do card clicado. */
function buildLayers(card: HTMLElement) {
  const cardRect = toRect(card.getBoundingClientRect())
  const cardBanner = card.querySelector<HTMLElement>('[data-card-banner]')

  const veil = fixedLayer(90)
  veil.style.cssText += `;inset:0;background:${VEIL};backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);opacity:0`

  const plate = fixedLayer(91)
  plate.style.cssText +=
    ';overflow:hidden;background:var(--color-deck-bg);border:2px solid var(--color-deck-border);border-radius:12px'

  // Cópia do card (título, selos, descrição), que some nos primeiros quadros.
  const content = card.cloneNode(true) as HTMLElement
  content.style.cssText = `position:absolute;left:-2px;top:-2px;width:${cardRect.width}px;height:${cardRect.height}px;translate:none;box-shadow:none;transition:none;pointer-events:none`
  plate.append(content)

  const banner = cardBanner ? fixedLayer(92) : null
  const bannerFrom = cardBanner
    ? toRect(cardBanner.getBoundingClientRect())
    : null
  if (banner && cardBanner) {
    banner.style.cssText +=
      ';background-color:#475569;background-size:cover;background-position:center'
    banner.style.backgroundImage = cardBanner.style.backgroundImage
  }

  return { cardRect, veil, plate, content, banner, bannerFrom }
}

type Layers = ReturnType<typeof buildLayers>

function drawOpening(layers: Layers, bannerTo: Rect, p: number) {
  const viewport: Rect = {
    left: 0,
    top: 0,
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
  }
  place(layers.plate, lerpRect(layers.cardRect, viewport, p))
  layers.plate.style.borderRadius = `${lerp(12, 0, p)}px`
  layers.plate.style.borderColor = `rgb(208 203 225 / ${1 - p})`
  layers.content.style.opacity = String(Math.max(0, 1 - p / CONTENT_FADE_END))
  layers.veil.style.opacity = String(Math.min(1, Math.max(0, p)))
  if (layers.banner && layers.bannerFrom) {
    place(layers.banner, lerpRect(layers.bannerFrom, bannerTo, p))
  }
}

async function waitFor(check: () => boolean, maxMs: number) {
  const start = performance.now()
  while (!check() && performance.now() - start < maxMs) {
    await nextFrame()
  }
  return check()
}

export function CardExpandTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const pathnameRef = useRef(pathname)
  const busyRef = useRef(false)

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    async function run(link: HTMLAnchorElement, card: HTMLElement) {
      const href = link.getAttribute('href') ?? '/'
      busyRef.current = true
      router.prefetch(href)
      const layers = buildLayers(card)
      card.style.opacity = '0'
      const predicted = predictBanner()

      router.push(href)
      await spring(p => drawOpening(layers, predicted, p))

      // A página nova monta por baixo da cobertura.
      await waitFor(
        () =>
          pathnameRef.current === href &&
          !!document.querySelector('[data-project-banner]'),
        MAX_WAIT_MS,
      )
      const realBanner = document.querySelector<HTMLElement>(
        '[data-project-banner]',
      )
      const img = realBanner?.querySelector('img')
      if (img) {
        await waitFor(() => img.complete, IMAGE_WAIT_MS)
      }

      layers.veil.remove()
      if (layers.banner && realBanner) {
        const to = toRect(realBanner.getBoundingClientRect())
        const { banner } = layers
        await Promise.all([
          spring(q => place(banner, lerpRect(predicted, to, q))),
          fade(layers.plate),
        ])
        await fade(banner)
      } else {
        await fade(layers.plate)
      }

      layers.plate.remove()
      layers.banner?.remove()
      card.style.opacity = ''
      busyRef.current = false
    }

    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        isMotionReduced()
      ) {
        return
      }
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        'a[data-card-expand]',
      )
      const card = link?.querySelector<HTMLElement>('[data-project-card]')
      if (!(link && card)) {
        return
      }
      event.preventDefault()
      if (!busyRef.current) {
        run(link, card)
      }
    }

    // Na captura, antes do Link do Next, que respeita o preventDefault.
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [router])

  return null
}
