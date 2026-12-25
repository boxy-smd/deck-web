/**
 * Faz os cards entrarem em sequência ao rolar a página, como no demo
 * "Stagger items in on scroll" da GSAP (ScrollTrigger.batch): cada card sobe
 * 100 px enquanto aparece, e os que entram juntos na tela vêm um depois do
 * outro. Ao sair da tela o card volta a ficar escondido, então a entrada se
 * repete ao rolar de volta.
 *
 * Use como ref: `<Link ref={revealOnScroll} …>`.
 */

import { isMotionReduced, onMotionChange } from './motion'

const OFFSET_PX = 100
const DURATION_MS = 500
const STAGGER_MS = 150
const EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'

let observer: IntersectionObserver | null = null
const tracked = new Set<HTMLElement>()
let motionSynced = false

function clear(el: HTMLElement) {
  el.style.transition = ''
  el.style.opacity = ''
  el.style.translate = ''
}

function hide(el: HTMLElement, offset: number) {
  if (isMotionReduced()) {
    return
  }
  el.style.transition = 'none'
  el.style.opacity = '0'
  el.style.translate = `0 ${offset}px`
}

function show(el: HTMLElement, delay: number) {
  if (isMotionReduced()) {
    clear(el)
    return
  }
  el.style.transition = `opacity ${DURATION_MS}ms ${EASE} ${delay}ms, translate ${DURATION_MS}ms ${EASE} ${delay}ms`
  el.style.opacity = '1'
  el.style.translate = '0 0'
}

function handleEntries(entries: IntersectionObserverEntry[]) {
  const entering = entries
    .filter(entry => entry.isIntersecting)
    .sort(
      (a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top ||
        a.boundingClientRect.left - b.boundingClientRect.left,
    )

  entering.forEach((entry, index) => {
    show(entry.target as HTMLElement, index * STAGGER_MS)
  })

  for (const entry of entries) {
    if (entry.isIntersecting) {
      continue
    }
    const leftAbove =
      entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0)
    hide(entry.target as HTMLElement, leftAbove ? -OFFSET_PX : OFFSET_PX)
  }
}

function getObserver() {
  observer ??= new IntersectionObserver(handleEntries)
  // Ao desligar as animações, os cards escondidos aparecem na hora.
  if (!motionSynced) {
    motionSynced = true
    onMotionChange(() => {
      if (isMotionReduced()) {
        tracked.forEach(clear)
      }
    })
  }
  return observer
}

export function revealOnScroll(el: HTMLElement | null) {
  if (!el) {
    return
  }

  hide(el, OFFSET_PX)
  tracked.add(el)
  getObserver().observe(el)

  return () => {
    tracked.delete(el)
    getObserver().unobserve(el)
  }
}
