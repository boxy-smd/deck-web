'use client'

import { ArrowDown } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'
import { type CSSProperties, useEffect, useRef, useState } from 'react'

import ballBlue from '@/assets/widgets/welcome/ball-blue.png'
import ballGreen from '@/assets/widgets/welcome/ball-green.png'
import ballOrange from '@/assets/widgets/welcome/ball-orange.png'
import ballRed from '@/assets/widgets/welcome/ball-red.png'
import sparkleLeft from '@/assets/widgets/welcome/sparkle-left.png'
import sparkleRight from '@/assets/widgets/welcome/sparkle-right.png'
import sparkleTop from '@/assets/widgets/welcome/sparkle-top.png'
import wizard from '@/assets/widgets/welcome/wizard.png'
import { SMD } from '@/components/assets/smd'
import { Button } from '@/components/ui/button'
import { isMotionReduced } from '@/lib/motion'

/*
 * Banner de boas-vindas para quem entra sem estar logado (Figma "Feed"):
 * 1. o mago aparece como no quadro do Figma e as 4 bolinhas das trilhas
 *    começam a girar em volta dele, passando pelas posições do desenho;
 * 2. as bolinhas se juntam sobre o chapéu e viram a estrela do Deck;
 * 3. o mago some, a estrela voa para o meio de "UM SÓ ✦ DECK" e o texto
 *    surge com o botão "Explorar"; a estrela fica girando. O banner some
 *    quando o usuário loga.
 *
 * As imagens são as peças da ilustração do Figma (mago, bolinhas e
 * estrelinhas), todas no sistema de coordenadas do quadro de 329 × 399.
 */

// Linha do tempo (ms).
const WIZARD_IN = 450
const ORBIT_START = 650
const ORBIT_END = 2600
const MERGE_END = 3150
const WIZARD_OUT_START = 2900
const WIZARD_OUT_END = 3350
const POP_END = 3500
const FLY_START = 3350
const FLY_END = 4100
const TEXT_START = 3450

const SCENE = { width: wizard.width, height: wizard.height }

type Point = { x: number; y: number }

interface Piece {
  src: StaticImageData
  /** Centro da peça no quadro do Figma. */
  at: Point
}

// Bolinhas na ordem do caminho (sentido horário): Design, Sistemas,
// Audiovisual e Jogos.
const BALLS: Piece[] = [
  { src: ballRed, at: { x: 32, y: 184.5 } },
  { src: ballBlue, at: { x: 89, y: 63.5 } },
  { src: ballOrange, at: { x: 245, y: 31 } },
  { src: ballGreen, at: { x: 296.5, y: 171.5 } },
]
const SPARKLES: Piece[] = [
  { src: sparkleTop, at: { x: 152.5, y: 45.5 } },
  { src: sparkleLeft, at: { x: 66.5, y: 121.5 } },
  { src: sparkleRight, at: { x: 264.5, y: 125.5 } },
]
// Voltas completas que cada bolinha dá antes de virar estrela.
const TURNS = 1.75
// Onde as bolinhas se juntam e a estrela nasce: sobre o chapéu.
const MERGE_POINT = { x: 165, y: 92 }
const BORN_STAR_SIZE = 60

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const progress = (t: number, start: number, end: number) =>
  clamp((t - start) / (end - start))
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3
const easeOutBack = (p: number) => {
  const c = 1.70158
  return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2
}
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

/** Posição no caminho fechado (Catmull-Rom) que passa pelas 4 bolinhas do
 *  desenho; `s` conta trechos: em s inteiro a bolinha está num ponto dele. */
function pathPoint(s: number): Point {
  const n = BALLS.length
  const i = Math.floor(s)
  const u = s - i
  const p = (k: number) => BALLS[(((i + k) % n) + n) % n].at
  const [p0, p1, p2, p3] = [p(-1), p(0), p(1), p(2)]
  const u2 = u * u
  const u3 = u2 * u
  const blend = (a: number, b: number, c: number, d: number) =>
    0.5 *
    (2 * b +
      (c - a) * u +
      (2 * a - 5 * b + 4 * c - d) * u2 +
      (3 * b - a - 3 * c + d) * u3)
  return { x: blend(p0.x, p1.x, p2.x, p3.x), y: blend(p0.y, p1.y, p2.y, p3.y) }
}

/** Quanto o malabarismo andou (em trechos): começa devagar e acelera, sem
 *  saltos, e segue na velocidade final enquanto as bolinhas se juntam. */
function orbitOffset(t: number) {
  const total = TURNS * BALLS.length
  const duration = ORBIT_END - ORBIT_START
  const p = progress(t, ORBIT_START, ORBIT_END)
  const finalSpeed = (2 * total) / duration
  return total * p * p + Math.max(0, t - ORBIT_END) * finalSpeed
}

interface Stage {
  root: HTMLElement
  wizard: HTMLElement
  balls: (HTMLElement | null)[]
  sparkles: (HTMLElement | null)[]
  star: HTMLElement
  slot: HTMLElement
  scale: number
  /** Converte um ponto do quadro do Figma para coordenadas do banner. */
  toStage: (p: Point) => Point
}

/** Centraliza a peça (tamanho nativo) no ponto e aplica a escala. */
function placePiece(el: HTMLElement, piece: Piece, at: Point, scale: number) {
  el.style.translate = `${at.x - piece.src.width / 2}px ${at.y - piece.src.height / 2}px`
  el.style.scale = String(scale)
}

/** Bolinhas: giram em volta do mago (por trás dele no trecho de baixo) e
 *  convergem para cima do chapéu, onde viram a estrela. */
function placeBalls(stage: Stage, t: number) {
  const merge = easeInOutCubic(progress(t, ORBIT_END, MERGE_END))
  const offset = orbitOffset(t)
  const mergeAt = stage.toStage(MERGE_POINT)

  stage.balls.forEach((ball, i) => {
    if (!ball) {
      return
    }
    const s = i + offset
    const onPath = stage.toStage(pathPoint(s))
    const appear = easeOutBack(progress(t, 120 + i * 110, 520 + i * 110))
    const at = {
      x: lerp(onPath.x, mergeAt.x, merge),
      y: lerp(onPath.y, mergeAt.y, merge),
    }
    placePiece(ball, BALLS[i], at, stage.scale * appear * (1 - 0.6 * merge))
    // O trecho de baixo (do verde de volta ao vermelho) passa por trás do mago.
    const behind = Math.floor(s) % BALLS.length === BALLS.length - 1
    ball.style.zIndex = behind && merge < 0.4 ? '1' : '3'
    ball.style.opacity = t < MERGE_END ? '1' : '0'
  })
}

/** Estrelinhas: aparecem com o mago, piscam e somem antes da estrela. */
function placeSparkles(stage: Stage, t: number) {
  const fade =
    easeOutCubic(progress(t, 250, 650)) *
    (1 - easeInOutCubic(progress(t, ORBIT_END - 200, ORBIT_END + 250)))

  stage.sparkles.forEach((sparkle, i) => {
    if (!sparkle) {
      return
    }
    const piece = SPARKLES[i]
    const twinkle = 0.8 + 0.2 * Math.sin(t / 260 + i * 2.1)
    placePiece(
      sparkle,
      piece,
      stage.toStage(piece.at),
      stage.scale * fade * twinkle,
    )
    sparkle.style.opacity = String(fade)
  })
}

/** Estrela do Deck: nasce sobre o chapéu e voa, em arco, até o título. */
function placeStar(stage: Stage, t: number) {
  const { star, slot, root, scale } = stage
  const rootRect = root.getBoundingClientRect()
  const slotRect = slot.getBoundingClientRect()
  const from = stage.toStage(MERGE_POINT)
  const pop = progress(t, MERGE_END - 80, POP_END)
  const fly = easeInOutCubic(progress(t, FLY_START, FLY_END))
  const toX = slotRect.left - rootRect.left + slotRect.width / 2
  const toY = slotRect.top - rootRect.top + slotRect.height / 2
  const size = lerp(BORN_STAR_SIZE * scale, slotRect.width, fly)
  const x = lerp(from.x, toX, fly)
  const y = lerp(from.y, toY, fly) - Math.sin(fly * Math.PI) * 40 * scale
  // Termina num múltiplo de 45°: a estrela de 8 pontas fica igual à do título.
  const rotation = lerp(-180, 0, easeOutCubic(pop)) + fly * 360
  const born = t >= MERGE_END - 80

  star.style.width = `${size}px`
  star.style.height = `${size}px`
  star.style.translate = `${x - size / 2}px ${y - size / 2}px`
  star.style.rotate = `${rotation}deg`
  star.style.scale = String(born ? easeOutBack(pop) : 0)
  star.style.opacity = born ? '1' : '0'
}

function drawFrame(stage: Stage, t: number) {
  const wizardIn = easeOutCubic(progress(t, 0, WIZARD_IN))
  const wizardOut = easeInOutCubic(
    progress(t, WIZARD_OUT_START, WIZARD_OUT_END),
  )
  stage.wizard.style.opacity = String(wizardIn * (1 - wizardOut))
  stage.wizard.style.scale = String(
    stage.scale * (0.94 + 0.06 * wizardIn - 0.08 * wizardOut),
  )

  placeBalls(stage, t)
  placeSparkles(stage, t)
  placeStar(stage, t)
}

type Phase = 'intro' | 'text' | 'done'

interface WelcomeBannerProps {
  /** Botão "Explorar": leva até o feed. */
  onExplore: () => void
}

export function WelcomeBanner({ onExplore }: WelcomeBannerProps) {
  const rootRef = useRef<HTMLElement>(null)
  const wizardRef = useRef<HTMLDivElement>(null)
  const ballRefs = useRef<(HTMLDivElement | null)[]>([])
  const sparkleRefs = useRef<(HTMLDivElement | null)[]>([])
  const starRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>('intro')

  useEffect(() => {
    const root = rootRef.current
    const wizardEl = wizardRef.current
    const star = starRef.current
    const slot = slotRef.current
    if (!(root && wizardEl && star && slot) || isMotionReduced()) {
      setPhase('done')
      return
    }

    // Em telas estreitas a cena inteira encolhe para caber.
    const scale = Math.min(
      1,
      root.clientWidth / (SCENE.width + 30),
      root.clientHeight / (SCENE.height + 30),
    )
    const stage: Stage = {
      root,
      wizard: wizardEl,
      balls: ballRefs.current,
      sparkles: sparkleRefs.current,
      star,
      slot,
      scale,
      // O quadro do mago fica centralizado no banner.
      toStage: ({ x, y }) => ({
        x: root.clientWidth / 2 + (x - SCENE.width / 2) * scale,
        y: root.clientHeight / 2 + (y - SCENE.height / 2) * scale,
      }),
    }

    let frame = 0
    let start = 0
    let textShown = false

    function tick(now: number) {
      start ||= now
      const t = now - start
      drawFrame(stage, t)

      if (!textShown && t >= TEXT_START) {
        textShown = true
        setPhase('text')
      }
      if (t >= FLY_END) {
        setPhase('done')
        return
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const playing = phase !== 'done'

  return (
    <section
      ref={rootRef}
      data-phase={phase}
      aria-label="Boas-vindas"
      className="welcome-banner relative flex h-[440px] w-full max-w-[1036px] items-center justify-center overflow-hidden px-3 lg:h-[600px] lg:px-0"
    >
      <div className="flex flex-col items-center text-center">
        <p
          className="welcome-reveal font-extrabold text-deck-darkest text-lg uppercase leading-tight tracking-tight sm:text-2xl lg:text-[32px]"
          style={{ '--reveal-delay': '0ms' } as CSSProperties}
        >
          Todos os projetos, todas as áreas
        </p>

        <h1 className="mt-1 flex items-center justify-center gap-3 font-extrabold text-5xl text-deck-purple uppercase leading-none tracking-tight sm:gap-3 sm:text-7xl lg:mt-2 lg:gap-4 lg:text-[96px]">
          <span
            className="welcome-reveal welcome-reveal--left"
            style={{ '--reveal-delay': '140ms' } as CSSProperties}
          >
            Um só
          </span>
          <span
            ref={slotRef}
            className="relative inline-block size-12 shrink-0 sm:size-[72px] lg:size-[100px]"
          >
            <SMD
              foregroundColor="transparent"
              aria-hidden="true"
              className={`welcome-star size-full ${playing ? 'invisible' : ''}`}
            />
          </span>
          <span
            className="welcome-reveal welcome-reveal--right"
            style={{ '--reveal-delay': '140ms' } as CSSProperties}
          >
            Deck
          </span>
        </h1>

        <p
          className="welcome-reveal mt-6 max-w-[520px] text-base text-deck-secondary-text leading-normal lg:mt-8 lg:text-xl"
          style={{ '--reveal-delay': '300ms' } as CSSProperties}
        >
          Conheça o repositório de trabalhos multidisciplinares do curso de{' '}
          <b className="font-semibold text-deck-darkest">
            Sistemas e Mídias Digitais
          </b>
        </p>

        <span
          className="welcome-reveal mt-6 lg:mt-8"
          style={{ '--reveal-delay': '440ms' } as CSSProperties}
        >
          <Button
            variant="dark"
            size="sm"
            onClick={onExplore}
            className="h-[35px] gap-2.5 px-7 font-normal"
          >
            Explorar
            <ArrowDown size={16} aria-hidden="true" />
          </Button>
        </span>
      </div>

      {playing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div
            ref={wizardRef}
            className="absolute z-2 opacity-0"
            // Centralizado por left/top; a escala parte do centro.
            style={{
              ...SCENE,
              left: `calc(50% - ${SCENE.width / 2}px)`,
              top: `calc(50% - ${SCENE.height / 2}px)`,
            }}
          >
            <Image src={wizard} alt="" priority unoptimized />
          </div>

          {BALLS.map((ball, i) => (
            <div
              key={ball.src.src}
              ref={el => {
                ballRefs.current[i] = el
              }}
              className="absolute top-0 left-0"
              style={{ scale: 0 }}
            >
              <Image src={ball.src} alt="" priority unoptimized />
            </div>
          ))}

          {SPARKLES.map((sparkle, i) => (
            <div
              key={sparkle.src.src}
              ref={el => {
                sparkleRefs.current[i] = el
              }}
              className="absolute top-0 left-0 z-3 opacity-0"
            >
              <Image src={sparkle.src} alt="" priority unoptimized />
            </div>
          ))}

          <div ref={starRef} className="absolute top-0 left-0 z-4 opacity-0">
            <SMD foregroundColor="transparent" className="size-full" />
          </div>
        </div>
      )}
    </section>
  )
}
