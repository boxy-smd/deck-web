/*
 * Microinteração do botão "Novo Projeto".
 * Hover: uma borda em degradê nasce de onde cada ícone está escondido e se
 * espalha pelo contorno. Clique: quatro ícones (chaves, obturador, joystick e
 * caneta) saltam de trás do botão, giram e viram uma estrela branca dentro de
 * um círculo roxo. Quando a estrela assenta, `onStar` é chamado.
 *
 * Tudo é desenhado em SVG, no sistema de coordenadas de VIEWBOX.
 */

type Point = [number, number]
type Rgb = [number, number, number]
type Mode = 'button' | 'queue' | 'orbit' | 'star'

const NS = 'http://www.w3.org/2000/svg'
const TAU = Math.PI * 2
const RAD = Math.PI / 180

export const VIEWBOX = { x: 50, y: 0, width: 900, height: 526 }
/** Centro, largura e altura do botão dentro do VIEWBOX. */
export const BUTTON = { x: 500.3, y: 264.8, width: 575, height: 131.5 }
const HOVER_WIDTH = 652
const CIRCLE_RADIUS = 106
const STAR_SCALE = 1.06
const POINTS = 72
/** Aceleração de tudo o que acontece depois do clique (1 = protótipo). */
const CLICK_SPEED = 1.45
/** Velocidade com que as cores giram em volta da borda (graus por segundo). */
const BORDER_SPIN = 120
const BORDER_SEGMENTS = 300

export const COLORS = {
  button: '#1f002e',
  purple: '#8b00d0',
  text: '#f8fafc',
  wave: '#b84df0',
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (x: number) => {
  const v = clamp(x)
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2
}
const toRgb = (hex: string): Rgb => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
]
const mixRgb = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`
const rotatePoint = (p: Point, deg: number): Point => {
  const c = Math.cos(deg * RAD)
  const s = Math.sin(deg * RAD)
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]
}

const BUTTON_RGB = toRgb(COLORS.button)
const PURPLE_RGB = toRgb(COLORS.purple)
const WHITE: Rgb = [255, 255, 255]

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  parent?: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag)
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value))
  }
  parent?.append(node)
  return node
}

/* ---------- formas dos ícones ---------- */
const BRACE =
  'M-7.1 -22.8C-15.5 -22.8 -19.7 -18.5 -19.7 -10.5V-7C-19.7 -5 -20.7 -4 -22.6 -4H-24.8V4H-22.6C-20.7 4 -19.7 5 -19.7 7V10.5C-19.7 18.5 -15.5 22.8 -7.1 22.8V15.1H-8.5C-11.3 15.1 -12.5 13.6 -12.5 10.8V7C-12.5 3.6 -13 1.4 -14.6 0C-13 -1.4 -12.5 -3.6 -12.5 -7V-10.8C-12.5 -13.6 -11.3 -15.1 -8.5 -15.1H-7.1Z'
const BLADE = 'M-17.1 -24.6A30 30 0 0 1 7.2 -29.1V-9.8Z'
const ellipse = (y: number, rx: number, ry: number) =>
  `M${-rx} ${y}A${rx} ${ry} 0 1 1 ${rx} ${y}A${rx} ${ry} 0 1 1 ${-rx} ${y}Z`

interface PieceDef {
  d: string
  hole?: string
  turn?: number
  mirror?: boolean
  stick?: boolean
}

interface IconDef {
  name: 'braces' | 'shutter' | 'joystick' | 'pen'
  color: string
  x: number
  y: number
  quadrant: number
  pieces: PieceDef[]
}

const ICON_DEFS: IconDef[] = [
  {
    name: 'braces',
    color: '#0581c4',
    x: 186.6,
    y: 127.8,
    quadrant: 3,
    pieces: [{ d: BRACE }, { d: BRACE, mirror: true }],
  },
  {
    name: 'shutter',
    color: '#e99700',
    x: 858.9,
    y: 139,
    quadrant: 0,
    pieces: [0, 1, 2, 3, 4, 5].map(i => ({ d: BLADE, turn: i * 60 })),
  },
  {
    name: 'joystick',
    color: '#5bad5e',
    x: 622.2,
    y: 417.3,
    quadrant: 1,
    pieces: [
      {
        d: 'M-24.5 8C-22 0 -12 -5 0 -5C12 -5 22 0 24.5 8V17C17 25.5 8 29.5 0 29.5C-8 29.5 -17 25.5 -24.5 17Z',
        hole: ellipse(8.5, 18.2, 9.4),
      },
      { d: ellipse(8.3, 11.7, 5.6) },
      {
        d: 'M-6.1 8V-11.1A10.3 10.3 0 1 1 6.1 -11.1V8A6.1 4 0 0 1 -6.1 8Z',
        stick: true,
      },
    ],
  },
  {
    name: 'pen',
    color: '#d41919',
    x: 141.4,
    y: 382.5,
    quadrant: 2,
    pieces: [
      {
        d: 'M-1.5 -29.5H-2.4Q-3 -29.5 -3.4 -28.8L-20.8 3.5C-13.5 10 -9.2 19.1 -8.6 29.4C-3 30.9 3 30.9 8.6 29.4C9.2 19.1 13.5 10 20.8 3.5L3.4 -28.8Q3 -29.5 2.4 -29.5H1.5V-.45A4.5 4.5 0 1 1 -1.5 -.45Z',
      },
    ],
  },
]

/* As 8 pontas da estrela: 4 grandes e 4 diagonais. Cada ícone vira uma de cada. */
const STAR_TIPS: Point[][] = [
  [
    [0, -72],
    [17.8, -36.2],
    [0, 0],
    [-17.8, -36.2],
  ],
  [
    [44.6, -44.6],
    [36.2, -17.8],
    [0, 0],
    [17.8, -36.2],
  ],
]
/* A caneta tem uma peça só, então ela vira as duas pontas juntas. */
const STAR_TIPS_JOINED: Point[] = [
  [0, -72],
  [17.8, -36.2],
  [44.6, -44.6],
  [36.2, -17.8],
  [0, 0],
  [-17.8, -36.2],
]
const ICON_DEPTH = [9, 14, 11, 7]
/** Tamanho dos ícones coloridos em relação ao desenho original. */
const ICON_SCALE = 1.3
/** Maior distância do centro de um ícone até a borda dele, em unidades. */
const ICON_RADIUS = 31
/** Folga mínima entre os ícones e o topo da janela, em px. */
const TOP_MARGIN_PX = 10

/* ---------- morph: todo contorno vira POINTS pontos ---------- */
const polygonArea = (pts: Point[]) =>
  pts.reduce((sum, p, i) => {
    const q = pts[(i + 1) % pts.length]
    return sum + p[0] * q[1] - q[0] * p[1]
  }, 0)
const clockwise = (pts: Point[]) =>
  polygonArea(pts) < 0 ? pts.slice().reverse() : pts
const toPath = (pts: Point[]) =>
  `M${pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}Z`
const centroid = (pts: Point[]): Point => [
  pts.reduce((s, p) => s + p[0], 0) / pts.length,
  pts.reduce((s, p) => s + p[1], 0) / pts.length,
]
/** Gira a lista de destino para o menor deslocamento total entre os pontos. */
function alignPoints(from: Point[], to: Point[]) {
  const a = centroid(from)
  const b = centroid(to)
  let best = Number.POSITIVE_INFINITY
  let offset = 0
  for (let o = 0; o < POINTS; o++) {
    let sum = 0
    for (let i = 0; i < POINTS; i += 3) {
      const q = to[(i + o) % POINTS]
      sum +=
        (from[i][0] - a[0] - q[0] + b[0]) ** 2 +
        (from[i][1] - a[1] - q[1] + b[1]) ** 2
    }
    if (sum < best) {
      best = sum
      offset = o
    }
  }
  return to.map((_, i) => to[(i + offset) % POINTS])
}

/* ---------- borda em degradê ---------- */
/** Ponto a uma fração u do perímetro de um retângulo arredondado. */
function perimeterPoint(u: number, w: number, h: number, r: number): Point {
  const lx = w - 2 * r
  const ly = h - 2 * r
  const q = (Math.PI * r) / 2
  const hx = w / 2
  const hy = h / 2
  let d = (((u % 1) + 1) % 1) * (2 * (lx + ly) + 4 * q)
  const arc = (cx: number, cy: number, g: number): Point => [
    cx + Math.sin(g + d / r) * r,
    cy - Math.cos(g + d / r) * r,
  ]
  const sides: [number, (dist: number) => Point][] = [
    [lx, dist => [-hx + r + dist, -hy]],
    [q, () => arc(hx - r, -hy + r, 0)],
    [ly, dist => [hx, -hy + r + dist]],
    [q, () => arc(hx - r, hy - r, Math.PI / 2)],
    [lx, dist => [hx - r - dist, hy]],
    [q, () => arc(-hx + r, hy - r, Math.PI)],
    [ly, dist => [-hx, hy - r - dist]],
  ]
  for (const [length, at] of sides) {
    if (d < length) {
      return at(d)
    }
    d -= length
  }
  return arc(-hx + r, -hy + r, Math.PI * 1.5)
}

const roundedBox = (w: number, h: number, r: number) => {
  const f = (n: number) => n.toFixed(2)
  return `M${f(-w / 2 + r)} ${f(-h / 2)}h${f(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${f(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${f(-w + 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${f(-h + 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
}

/* ---------- tipos de execução ---------- */
interface Piece extends PieceDef {
  from: Point[]
  to: Point[]
  end: string
  holeFrom?: Point[]
  holeCenter?: Point
  node: SVGPathElement
  baseTransform: string
  morph: number
}

interface Icon extends IconDef {
  rgb: Rgb
  group: SVGGElement
  parts: Piece[]
  originX: number
  originY: number
  e: number
  v: number
  px: number
  py: number
  rot: number
  wait: number
  arrivedAt: number
  angle0: number
  radius0: number
  rot0: number
}

interface Segment {
  node: SVGPathElement
  x: number
  y: number
  /** Posição do segmento no contorno, em graus a partir do topo. */
  angle: number
  start: number[]
  distances: number[]
}

interface Pose {
  x: number
  y: number
  rot: number
  scale: number
  life: number
  opacity: number
  morph: number
}

interface Phase {
  orbiting: boolean
  b: number
  squish: number
  s: number
  pulse: number
}

export interface PublishAnimationOptions {
  svg: SVGSVGElement
  /** Prefixo único para os ids das máscaras. */
  idPrefix: string
  reducedMotion: boolean
  /** Espessura da borda colorida, em unidades do desenho. */
  borderWidth: number
  onStar: () => void
}

export class PublishAnimation {
  private calm: boolean
  private readonly ringWidth: number
  private readonly onStar: () => void
  private readonly svg: SVGSVGElement
  private readonly scene: SVGGElement
  private readonly layer: SVGGElement
  private readonly body: SVGGElement
  private readonly shape: SVGRectElement
  private readonly border: SVGGElement
  private readonly ringShape: SVGPathElement
  private readonly label: SVGTextElement
  private readonly wave: SVGCircleElement
  private readonly sparkle: SVGPathElement
  private readonly slot: SVGPathElement
  private readonly meter: SVGPathElement
  private readonly icons: Icon[]
  private readonly segments: Segment[]

  private mode: Mode = 'button'
  private hovering = false
  private leftFor = 0
  private t = 0
  private clock = 0
  private h = 0
  private hv = 0
  private mx = 0
  private my = 0
  private ax = 0
  private ay = 0
  private gathered = false
  private gatheredFor = 0
  private full = 0
  private fullV = 0
  private borderOpacity = 0
  private painted = false
  private borderWidth = 0
  private frame = 0
  private last = 0
  private destroyed = false
  /** Topo da janela no sistema do desenho: nenhum ícone passa daqui. */
  private topLimit = Number.NEGATIVE_INFINITY

  constructor({
    svg,
    idPrefix,
    reducedMotion,
    borderWidth,
    onStar,
  }: PublishAnimationOptions) {
    this.svg = svg
    this.calm = reducedMotion
    this.ringWidth = borderWidth
    this.onStar = onStar

    const defs = svgEl('defs', {}, svg)
    const slotMask = svgEl(
      'mask',
      {
        id: `${idPrefix}-slot`,
        maskUnits: 'userSpaceOnUse',
        x: -200,
        y: -200,
        width: 400,
        height: 400,
      },
      defs,
    )
    svgEl(
      'rect',
      { x: -200, y: -200, width: 400, height: 400, fill: '#fff' },
      slotMask,
    )
    this.slot = svgEl(
      'path',
      { d: 'M-3 -9.1H3V6.3A3 3 0 0 1 -3 6.3Z', fill: '#000' },
      slotMask,
    )
    const ringMask = svgEl(
      'mask',
      {
        id: `${idPrefix}-ring`,
        maskUnits: 'userSpaceOnUse',
        x: -400,
        y: -120,
        width: 800,
        height: 240,
      },
      defs,
    )
    this.ringShape = svgEl(
      'path',
      { fill: '#fff', 'fill-rule': 'evenodd' },
      ringMask,
    )
    this.meter = svgEl('path', {}, defs)

    this.scene = svgEl('g', {}, svg)
    this.layer = svgEl('g', {}, this.scene)
    this.body = svgEl('g', {}, this.scene)
    this.wave = svgEl(
      'circle',
      { r: 0, fill: 'none', stroke: COLORS.wave },
      this.body,
    )
    this.shape = svgEl('rect', {}, this.body)
    this.border = svgEl(
      'g',
      {
        opacity: 0,
        fill: 'none',
        'stroke-width': this.ringWidth + 4,
        mask: `url(#${idPrefix}-ring)`,
      },
      this.body,
    )
    this.label = svgEl(
      'text',
      {
        y: 22,
        fill: COLORS.text,
        'font-size': 62,
        'font-weight': 500,
        'text-anchor': 'middle',
      },
      this.body,
    )
    this.label.textContent = 'Novo Projeto'
    this.sparkle = svgEl(
      'path',
      {
        d: 'M0 -20.5L6 -6L20.5 0L6 6L0 20.5L-6 6L-20.5 0L-6 -6Z',
        'stroke-width': 3,
        'stroke-linejoin': 'round',
        fill: COLORS.purple,
        stroke: COLORS.purple,
      },
      this.scene,
    )

    this.icons = ICON_DEFS.map(def => this.buildIcon(def, idPrefix))
    this.segments = Array.from({ length: BORDER_SEGMENTS }, () => ({
      node: svgEl('path', {}, this.border),
      x: 0,
      y: 0,
      angle: 0,
      start: [],
      distances: [],
    }))

    this.step(0)
  }

  /* ---------- API pública ---------- */
  /** Liga/desliga o modo sem movimento (preferência do site ou do sistema). */
  setReducedMotion(value: boolean) {
    this.calm = value
  }

  setHover(value: boolean) {
    if (value) {
      this.measureTop()
    }
    this.hovering = value
    this.wake()
  }

  setPointer(clientX: number, clientY: number) {
    const r = this.svg.getBoundingClientRect()
    this.mx = ((clientX - r.left) / r.width - 0.5) * 2
    this.my = ((clientY - r.top) / r.height - 0.5) * 2
  }

  /** Começa a sequência. Retorna false se ela já estava em andamento. */
  press() {
    if (this.mode !== 'button') {
      return false
    }
    this.measureTop()
    this.mode = 'queue'
    this.wake()
    return true
  }

  /** Mede onde está o topo da janela em relação ao desenho. */
  private measureTop() {
    const r = this.svg.getBoundingClientRect()
    if (r.height > 0) {
      this.topLimit =
        VIEWBOX.y + ((TOP_MARGIN_PX - r.top) * VIEWBOX.height) / r.height
    }
  }

  /** Mantém o ícone inteiro abaixo do topo da janela. */
  private keepBelowTop(y: number, scale: number) {
    return Math.max(y, this.topLimit + ICON_RADIUS * Math.max(0, scale))
  }

  /** Retângulo do círculo roxo na tela, para a transição de página. */
  circleRect() {
    return this.shape.getBoundingClientRect()
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.frame)
    this.svg.replaceChildren()
  }

  /* ---------- montagem ---------- */
  private sample(d: string): Point[] {
    this.meter.setAttribute('d', d)
    const length = this.meter.getTotalLength()
    return Array.from({ length: POINTS }, (_, i) => {
      const p = this.meter.getPointAtLength((length * i) / POINTS)
      return [p.x, p.y]
    })
  }

  private buildIcon(def: IconDef, idPrefix: string): Icon {
    const group = svgEl('g', {}, this.layer)
    const target =
      def.name === 'joystick'
        ? svgEl('g', { mask: `url(#${idPrefix}-slot)` }, group)
        : group
    const turn = def.quadrant * 90
    const parts = def.pieces.map((piece, i) => {
      const tips = def.pieces.length === 1 ? STAR_TIPS_JOINED : STAR_TIPS[i % 2]
      const poly = tips.map(q => rotatePoint(q, turn))
      let base = this.sample(piece.d)
      if (piece.mirror) {
        base = base.map(q => [-q[0], q[1]])
      }
      if (piece.turn) {
        const deg = piece.turn
        base = base.map(q => rotatePoint(q, deg))
      }
      const from = clockwise(base)
      const node = svgEl(
        'path',
        {
          'fill-rule': 'evenodd',
          'stroke-linejoin': 'round',
          d: piece.d + (piece.hole ?? ''),
        },
        target,
      )
      let baseTransform = ''
      if (piece.mirror) {
        baseTransform = 'scale(-1 1)'
      } else if (piece.turn) {
        baseTransform = `rotate(${piece.turn})`
      }
      return {
        ...piece,
        from,
        to: alignPoints(from, clockwise(this.sample(toPath(poly)))),
        end: toPath(poly),
        holeFrom: piece.hole ? this.sample(piece.hole) : undefined,
        holeCenter: piece.hole ? rotatePoint([12, -30], turn) : undefined,
        node,
        baseTransform,
        morph: -1,
      }
    })
    // Ponto de onde o ícone sai: escondido atrás do botão.
    const originX = clamp(
      def.x,
      BUTTON.x - BUTTON.width / 2 + 50,
      BUTTON.x + BUTTON.width / 2 - 50,
    )
    const originY = BUTTON.y + Math.sign(def.y - BUTTON.y) * 22
    return {
      ...def,
      rgb: toRgb(def.color),
      group,
      parts,
      originX,
      originY,
      e: 0,
      v: 0,
      px: originX,
      py: originY,
      rot: 0,
      wait: 0,
      arrivedAt: -1,
      angle0: 0,
      radius0: 0,
      rot0: 0,
    }
  }

  /* ---------- laço ---------- */
  private wake() {
    if (this.frame || this.destroyed) {
      return
    }
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.loop)
  }

  private readonly loop = (now: number) => {
    let dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    while (dt > 0) {
      const part = Math.min(dt, 1 / 90)
      this.step(this.mode === 'button' ? part : part * CLICK_SPEED)
      dt -= part
    }
    if (this.isIdle()) {
      this.frame = 0
      return
    }
    this.frame = requestAnimationFrame(this.loop)
  }

  /** Em repouso, o laço para e só volta com hover, foco ou clique. */
  private isIdle() {
    const still = (n: number) => Math.abs(n) < 1e-4
    return (
      this.mode === 'button' &&
      !(this.hovering || this.gathered) &&
      this.borderOpacity === 0 &&
      [this.h, this.hv, this.full, this.fullV].every(still) &&
      this.icons.every(ic => ic.e === 0 && ic.v === 0)
    )
  }

  private step(dt: number) {
    this.clock += dt
    this.t += dt
    this.updateHover(dt)
    this.updateSprings(dt)
    const phase = this.phase()
    const ready = this.updateIcons(dt, phase)
    this.drawBody(dt, phase)
    this.drawSparkle(phase)
    this.updateMode(ready)
  }

  private updateHover(dt: number) {
    const active = this.hovering || this.mode === 'queue'
    this.leftFor = active ? 0 : this.leftFor + dt
    const inside = this.mode === 'button' && (active || this.leftFor < 0.14)
    if (!inside) {
      this.gathered = false
    } else if (!this.gathered) {
      this.gathered = true
      this.gatheredFor = 0
      this.painted = false
      if (this.borderOpacity <= 0) {
        for (const ic of this.icons) {
          ic.arrivedAt = -1
        }
      }
    }
    if (this.gathered) {
      this.gatheredFor += dt
    }
  }

  private updateSprings(dt: number) {
    const target = this.hovering ? 1 : 0
    this.hv += (target - this.h) * 190 * dt - this.hv * 17 * dt
    this.h += this.hv * dt
    const k = Math.min(1, dt * 6)
    this.ax += ((this.hovering ? this.mx : 0) - this.ax) * k
    this.ay += ((this.hovering ? this.my : 0) - this.ay) * k
  }

  private phase(): Phase {
    const orbiting = this.mode === 'orbit' || this.mode === 'star'
    const s = this.t - 1.22
    return {
      orbiting,
      s,
      b: orbiting ? smooth((this.t - 0.12) / 0.72) : 0,
      squish: orbiting ? -0.06 * Math.sin(Math.PI * clamp(this.t / 0.24)) : 0,
      pulse: orbiting && s > 0 ? Math.exp(-5 * s) * Math.sin(13 * s) : 0,
    }
  }

  /* ---------- ícones ---------- */
  private updateIcons(dt: number, phase: Phase) {
    let ready = true
    for (const [i, ic] of this.icons.entries()) {
      const pose = phase.orbiting
        ? this.orbitPose(ic, i, phase)
        : this.queuePose(ic, i, dt)
      if (!phase.orbiting && ic.e < 0.93) {
        ready = false
      }
      const quirk = this.personality(ic, pose, phase.orbiting)
      ic.px = pose.x
      ic.py = pose.y
      ic.rot = pose.rot
      this.drawIcon(ic, pose, quirk)
    }
    return ready
  }

  private orbitPose(ic: Icon, i: number, phase: Phase): Pose {
    const tt = this.t - i * 0.045
    const m = smooth((tt - 0.12) / 1.0)
    const morph = smooth((tt - 0.5) / 0.62)
    const angle = ic.angle0 + m * TAU
    const r =
      ic.radius0 * (1 - m) * (1 + 0.13 * Math.sin(Math.PI * clamp(tt / 0.34)))
    const settled = this.mode === 'star'
    const sway =
      settled && !this.calm
        ? 2.5 * Math.sin((this.t - 2) * 1.6) * clamp((this.t - 2) / 1.5)
        : 0
    const pop = ICON_SCALE * (1 + 0.45 * Math.sin(Math.PI * clamp(tt / 0.9)))
    const scale =
      lerp(pop, STAR_SCALE, morph) *
      (1 + phase.pulse * 0.2 + (settled ? this.h * 0.05 : 0))
    return {
      x: BUTTON.x + Math.cos(angle) * r * 400,
      y: this.keepBelowTop(BUTTON.y + Math.sin(angle) * r * 200, scale),
      rot:
        lerp(ic.rot0, 360, m) + phase.pulse * 22 * (morph >= 1 ? 1 : 0) + sway,
      scale,
      life: 1 - clamp(this.t / 0.25),
      opacity: 1,
      morph,
    }
  }

  private queuePose(ic: Icon, i: number, dt: number): Pose {
    const open = this.mode === 'queue'
    if (open) {
      ic.wait -= dt
    } else {
      ic.wait = i * 0.05
    }
    const target = open && ic.wait <= 0 ? 1 : 0
    if (this.calm) {
      ic.e = target
    } else {
      const damping = target ? 11.5 : 20
      ic.v += ((target - ic.e) * 130 - ic.v * damping) * dt
      ic.e += ic.v * dt
      if (!target && ic.e < 0) {
        ic.e = 0
        ic.v = 0
      }
    }
    // A cor deste ícone começa a se espalhar pela borda.
    if (this.gathered && ic.arrivedAt < 0 && this.gatheredFor >= i * 0.07) {
      ic.arrivedAt = this.clock
    }
    const e = ic.e
    const side = ic.x < BUTTON.x ? -1 : 1
    const arc = Math.sin(Math.PI * clamp(e)) * 26
    const life = this.calm ? 0 : clamp(e)
    const float = Math.sin(this.clock * 1.9 + i * 1.7) * 4 * life
    const depth = ICON_DEPTH[i]
    // Se não houver espaço acima, o ícone repousa mais abaixo.
    const restY = Math.max(
      ic.y,
      this.topLimit + ICON_RADIUS * ICON_SCALE + depth + 4,
    )
    const scale = lerp(0.25, ICON_SCALE, e)
    const y = lerp(ic.originY, restY, e) - arc + float + this.ay * depth * life
    return {
      x: lerp(ic.originX, ic.x, e) + side * arc * 0.4 + this.ax * depth * life,
      y: this.keepBelowTop(y, scale),
      rot: (1 - e) * side * -130,
      scale,
      life,
      opacity: clamp(e * 8),
      morph: 0,
    }
  }

  /** Movimento próprio de cada ícone. Pode alterar a rotação da pose. */
  private personality(ic: Icon, pose: Pose, orbiting: boolean) {
    let spread = 0
    let tilt = 0
    switch (ic.name) {
      case 'braces':
        spread = (1.5 + 2.5 * Math.sin(this.clock * 3.4)) * pose.life
        break
      case 'shutter': {
        const c = this.clock / 1.5
        const turn = ((Math.floor(c) % 6) + smooth((c % 1) * 1.6)) * 60
        if (!(orbiting || this.calm)) {
          pose.rot += turn
        }
        break
      }
      case 'joystick':
        tilt = 17 * Math.sin(this.clock * 3.1) * pose.life
        break
      default:
        if (!orbiting) {
          pose.rot += 13 * Math.sin(this.clock * 2.7) * pose.life
        }
    }
    return { spread, tilt }
  }

  private morphPiece(piece: Piece, k: number) {
    if (piece.morph === k) {
      return
    }
    piece.morph = k
    let d: string
    if (k === 0) {
      d = piece.d + (piece.hole ?? '')
    } else if (k === 1) {
      d = piece.end
    } else {
      d = toPath(
        piece.from.map((q, n) => [
          lerp(q[0], piece.to[n][0], k),
          lerp(q[1], piece.to[n][1], k),
        ]),
      )
      const { holeFrom, holeCenter } = piece
      if (holeFrom && holeCenter) {
        const f = clamp(k * 1.6)
        d += toPath(
          holeFrom.map(q => [
            lerp(q[0], holeCenter[0] * k, f),
            lerp(q[1], holeCenter[1] * k, f),
          ]),
        )
      }
    }
    piece.node.setAttribute('d', d)
    piece.node.setAttribute('stroke-width', String(4 * k))
  }

  private drawIcon(
    ic: Icon,
    pose: Pose,
    { spread, tilt }: { spread: number; tilt: number },
  ) {
    ic.group.setAttribute(
      'transform',
      `translate(${pose.x.toFixed(2)} ${pose.y.toFixed(2)}) rotate(${pose.rot.toFixed(2)}) scale(${Math.max(0, pose.scale).toFixed(4)})`,
    )
    ic.group.setAttribute('opacity', String(pose.opacity))
    const k = pose.morph
    const ink = k ? mixRgb(ic.rgb, WHITE, clamp((k - 0.25) / 0.6)) : ic.color
    for (const [j, piece] of ic.parts.entries()) {
      this.morphPiece(piece, k)
      piece.node.setAttribute('fill', ink)
      piece.node.setAttribute('stroke', k ? ink : 'none')
      let transform = k === 0 ? piece.baseTransform : ''
      if (spread) {
        transform = `translate(${j ? spread : -spread} 0) ${transform}`
      }
      if (piece.stick && tilt) {
        transform = `rotate(${tilt.toFixed(2)} 0 8)`
      }
      piece.node.setAttribute('transform', transform)
    }
    if (ic.name === 'joystick') {
      this.slot.setAttribute(
        'transform',
        `rotate(${tilt.toFixed(2)} 0 8) translate(0 8) scale(${1 - clamp(k * 3)}) translate(0 -8)`,
      )
    }
  }

  /* ---------- corpo: botão ↔ círculo ---------- */
  private drawBody(dt: number, { b, squish, pulse }: Phase) {
    const arrived = this.gathered && this.icons.some(ic => ic.arrivedAt >= 0)
    const target = arrived ? 1 : 0
    if (this.calm) {
      this.full = target
    } else {
      this.fullV += (target - this.full) * 110 * dt - this.fullV * 15 * dt
      this.full += this.fullV * dt
    }
    const buttonWidth = BUTTON.width + (HOVER_WIDTH - BUTTON.width) * this.full
    this.borderOpacity = arrived
      ? Math.min(1, this.borderOpacity + dt * 9)
      : Math.max(0, this.borderOpacity - dt * 3.5)
    this.border.setAttribute(
      'opacity',
      (this.borderOpacity * (1 - clamp(b * 4))).toFixed(3),
    )
    if (this.borderOpacity > 0) {
      this.shapeBorder(buttonWidth)
      if (arrived) {
        this.paintBorder()
      }
    } else {
      this.painted = false
    }

    const w = lerp(buttonWidth, CIRCLE_RADIUS * 2, b)
    const h = lerp(BUTTON.height, CIRCLE_RADIUS * 2, b)
    const lift = this.mode === 'star' ? this.h * 0.05 : this.h * 0.022 * (1 - b)
    const scale = 1 + squish + pulse * 0.2 + lift
    this.shape.setAttribute('x', String(-w / 2))
    this.shape.setAttribute('y', String(-h / 2))
    this.shape.setAttribute('width', String(w))
    this.shape.setAttribute('height', String(h))
    this.shape.setAttribute('rx', String(lerp(22, CIRCLE_RADIUS, clamp(b))))
    this.shape.setAttribute('fill', mixRgb(BUTTON_RGB, PURPLE_RGB, clamp(b)))
    this.body.setAttribute(
      'transform',
      `translate(${BUTTON.x} ${(BUTTON.y - 3 * this.h * (1 - clamp(b))).toFixed(2)}) scale(${scale.toFixed(4)})`,
    )
    const text = 1 - clamp(b * 2.6)
    this.label.setAttribute('opacity', String(text))
    this.label.setAttribute('transform', `scale(${lerp(0.72, 1, text)})`)
  }

  private shapeBorder(width: number) {
    if (Math.abs(width - this.borderWidth) < 0.05) {
      return
    }
    this.borderWidth = width
    const f = (n: number) => n.toFixed(2)
    // Os segmentos passam pelo meio do anel da borda.
    const t = this.ringWidth
    const w = width - t
    const h = BUTTON.height - t
    for (const [i, seg] of this.segments.entries()) {
      const p = perimeterPoint((i - 0.12) / BORDER_SEGMENTS, w, h, 22 - t / 2)
      const q = perimeterPoint((i + 1.12) / BORDER_SEGMENTS, w, h, 22 - t / 2)
      seg.x = (p[0] + q[0]) / 2
      seg.y = (p[1] + q[1]) / 2
      seg.node.setAttribute('d', `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`)
      seg.angle = Math.atan2(seg.x, -seg.y) / RAD
      // Distância até o ponto de entrada de cada ícone e a cor por proximidade.
      seg.distances = this.icons.map(ic =>
        Math.hypot(
          seg.x - (ic.originX - BUTTON.x),
          seg.y - (Math.sign(ic.originY - BUTTON.y) * BUTTON.height) / 2,
        ),
      )
      const weights = seg.distances.map(d => 1 / (d + 12) ** 3.2)
      const total = weights.reduce((a, v) => a + v, 0)
      seg.start = [0, 1, 2].map(
        j =>
          this.icons.reduce((a, ic, n) => a + ic.rgb[j] * weights[n], 0) /
          total,
      )
    }
    this.ringShape.setAttribute(
      'd',
      roundedBox(width, BUTTON.height, 22) +
        roundedBox(width - 2 * t, BUTTON.height - 2 * t, 22 - t),
    )
  }

  /**
   * A cor nasce onde cada ícone entrou, se espalha e assenta no degradê, que
   * continua girando em volta do botão enquanto a borda estiver visível.
   */
  private paintBorder() {
    const lastArrival = Math.max(
      ...this.icons.map(ic =>
        ic.arrivedAt < 0 ? Number.POSITIVE_INFINITY : ic.arrivedAt,
      ),
    )
    const blend = smooth((this.clock - lastArrival - 0.05) / 1.1)
    const spreading = !this.painted
    this.painted = blend >= 1
    const spin = this.calm ? 0 : (this.clock * BORDER_SPIN) % 360
    for (const seg of this.segments) {
      if (spreading) {
        seg.node.setAttribute('opacity', this.spreadOpacity(seg).toFixed(2))
      }
      const end = gradientAt(seg.angle - spin)
      seg.node.setAttribute('stroke', mixRgb(seg.start, end, blend))
    }
  }

  /** Quanto da cor já chegou a este segmento, vinda do ícone mais próximo. */
  private spreadOpacity(seg: Segment) {
    let opacity = 0
    for (const [n, ic] of this.icons.entries()) {
      if (ic.arrivedAt >= 0) {
        const grow = 1 - (1 - clamp((this.clock - ic.arrivedAt) / 0.75)) ** 3
        opacity = Math.max(opacity, clamp((grow * 460 - seg.distances[n]) / 80))
      }
    }
    return opacity
  }

  /* ---------- brilho central e onda ---------- */
  private drawSparkle({ orbiting, s }: Phase) {
    let glow = 0
    let spin = 0
    if (orbiting && s > 0.02) {
      const x = s - 0.02
      glow = 1 - Math.exp(-6.5 * x) * Math.cos(12 * x)
      spin = -180 * Math.exp(-5 * x)
      if (this.mode === 'star' && !this.calm) {
        glow *= 1 + 0.1 * Math.sin((this.t - 2) * 3.2) * clamp(this.t - 2)
      }
    }
    this.sparkle.setAttribute(
      'transform',
      `translate(${BUTTON.x} ${BUTTON.y}) rotate(${spin.toFixed(1)}) scale(${(glow * STAR_SCALE).toFixed(4)})`,
    )
    const wave = orbiting && !this.calm ? clamp(s / 0.75) : 0
    const eased = 1 - (1 - wave) ** 3
    this.wave.setAttribute('r', String(CIRCLE_RADIUS + eased * 95))
    this.wave.setAttribute(
      'stroke-width',
      String(wave > 0 && wave < 1 ? 14 * (1 - eased) : 0),
    )
  }

  /* ---------- transições de estado ---------- */
  private updateMode(ready: boolean) {
    if (this.mode === 'orbit' && this.t > 1.9) {
      this.mode = 'star'
      this.onStar()
    }
    if (this.mode === 'queue' && ready) {
      this.launch()
    }
  }

  private launch() {
    for (const ic of this.icons) {
      const u = (ic.px - BUTTON.x) / 400
      const v = (ic.py - BUTTON.y) / 200
      ic.angle0 = Math.atan2(v, u)
      ic.radius0 = Math.hypot(u, v)
      ic.rot0 = ic.name === 'shutter' ? ic.rot % 60 : ic.rot
    }
    // Os ícones passam para a frente do botão.
    this.scene.insertBefore(this.layer, this.sparkle)
    this.mode = 'orbit'
    this.t = this.calm ? 3 : 0
  }
}

/** Degradê da borda: as cores dos ícones, na ordem em que aparecem. */
function gradientAt(deg: number) {
  const red = toRgb(ICON_DEFS[3].color)
  const green = toRgb(ICON_DEFS[2].color)
  const orange = toRgb(ICON_DEFS[1].color)
  const blue = toRgb(ICON_DEFS[0].color)
  const g = (((deg + 27.5) % 360) + 360) % 360
  let from = blue
  let to = red
  let k = (g - 278.4) / 81.6
  if (g < 130.5) {
    from = red
    to = green
    k = g / 130.5
  } else if (g < 278.4) {
    from = orange
    to = blue
    k = (g - 130.5) / 147.9
  }
  return from.map((v, i) => lerp(v, to[i], k))
}
