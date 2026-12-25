'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { usePageTransitionStore } from '@/stores/page-transition-store'

const COVER_MS = 340
const REVEAL_MS = 480
const STAR_EXIT_MS = 180
const MIN_HOLD_MS = 60
const MAX_WAIT_MS = 8000
const FEATHER_PX = 36

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2

const nextFrame = () =>
  new Promise<number>(resolve => requestAnimationFrame(resolve))

/** Roda `draw(progresso)` a cada quadro, de 0 a 1, durante `duration` ms. */
async function animate(
  duration: number,
  draw: (progress: number) => void,
  isCancelled: () => boolean,
) {
  const start = await nextFrame()
  let now = start
  while (now - start < duration) {
    if (isCancelled()) {
      return
    }
    draw((now - start) / duration)
    now = await nextFrame()
  }
  draw(1)
}

/**
 * Camada que cobre a tela a partir de um círculo, troca de rota por baixo e
 * depois abre um furo nesse mesmo ponto para revelar a página nova.
 * Fica no layout raiz para sobreviver à troca de rota.
 */
export function PageTransitionOverlay() {
  const transition = usePageTransitionStore(state => state.transition)
  const finish = usePageTransitionStore(state => state.finish)
  const router = useRouter()
  const pathname = usePathname()
  const pathnameRef = useRef(pathname)
  const layerRef = useRef<HTMLDivElement>(null)
  const starRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  // A cópia da estrela fica por cima de tudo enquanto a tela está coberta.
  useEffect(() => {
    const holder = starRef.current
    const star = transition?.star
    if (!(holder && star)) {
      return
    }
    star.node.removeAttribute('class')
    star.node.style.cssText = 'position:absolute;inset:0;overflow:visible'
    holder.replaceChildren(star.node)
    return () => holder.replaceChildren()
  }, [transition])

  useEffect(() => {
    const layer = layerRef.current
    if (!(transition && layer)) {
      return
    }

    let cancelled = false
    const isCancelled = () => cancelled
    const { x, y, radius, href } = transition
    const farthest = () =>
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ) + FEATHER_PX

    const pageIsReady = () =>
      pathnameRef.current === href &&
      !document.querySelector('[aria-busy="true"]')

    async function waitForPage() {
      const coveredAt = performance.now()
      let now = coveredAt
      while (
        !(pageIsReady() && now - coveredAt >= MIN_HOLD_MS) &&
        now - coveredAt < MAX_WAIT_MS
      ) {
        if (cancelled) {
          return
        }
        now = await nextFrame()
      }
      await nextFrame()
    }

    function hideStar() {
      const holder = starRef.current
      if (!holder) {
        return
      }
      holder.style.transition = `transform ${STAR_EXIT_MS}ms ease-in, opacity ${STAR_EXIT_MS}ms ease-in`
      holder.style.transform = 'scale(0.4) rotate(-45deg)'
      holder.style.opacity = '0'
    }

    async function run(el: HTMLDivElement) {
      // 1. O círculo roxo cresce até cobrir a tela inteira.
      const coverRadius = farthest()
      await animate(
        COVER_MS,
        p => {
          const r = radius + (coverRadius - radius) * easeInOutCubic(p)
          el.style.clipPath = `circle(${r}px at ${x}px ${y}px)`
        },
        isCancelled,
      )
      if (cancelled) {
        return
      }

      // 2. Tela coberta: sobe a camada para frente de tudo e troca de rota.
      el.style.clipPath = 'none'
      el.style.zIndex = '100'
      router.push(href)
      await waitForPage()
      if (cancelled) {
        return
      }

      // 3. A estrela some e um furo abre no mesmo ponto, revelando a página.
      hideStar()
      const revealRadius = farthest()
      await animate(
        REVEAL_MS,
        p => {
          const r = revealRadius * easeInOutCubic(p)
          const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + FEATHER_PX}px)`
          el.style.maskImage = mask
          el.style.webkitMaskImage = mask
        },
        isCancelled,
      )
      if (!cancelled) {
        finish()
      }
    }

    run(layer)

    return () => {
      cancelled = true
    }
  }, [transition, router, finish])

  if (!transition) {
    return null
  }

  const { star } = transition

  return (
    <>
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-auto fixed inset-0 z-40"
        style={{
          backgroundColor: transition.color,
          clipPath: `circle(${transition.radius}px at ${transition.x}px ${transition.y}px)`,
        }}
      />
      {star ? (
        <div
          ref={starRef}
          aria-hidden="true"
          className="pointer-events-none fixed z-[110]"
          style={{
            left: star.left,
            top: star.top,
            width: star.width,
            height: star.height,
            transformOrigin: `${transition.x - star.left}px ${transition.y - star.top}px`,
          }}
        />
      ) : null}
    </>
  )
}
