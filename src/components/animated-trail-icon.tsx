import type { ElementType } from 'react'
import { cn } from '@/lib/utils'

/**
 * Movimento de cada ícone de trilha, o mesmo dos ícones do botão
 * "Novo Projeto": a caneta balança, as chaves abrem e fecham, o obturador
 * gira de 60 em 60 graus e a alavanca do joystick inclina.
 * Ele roda só quando o chip com a classe `trail-chip` está em hover ou com foco
 * pelo teclado. As animações ficam em `globals.css`.
 */
export type TrailIconMotion = 'pen' | 'braces' | 'shutter' | 'joystick' | 'star'

const MOTION_BY_TRAIL: Record<string, TrailIconMotion> = {
  Design: 'pen',
  Sistemas: 'braces',
  Audiovisual: 'shutter',
  Jogos: 'joystick',
  SMD: 'star',
}

export function getTrailIconMotion(trailName: string) {
  return MOTION_BY_TRAIL[trailName]
}

interface AnimatedTrailIconProps {
  icon: ElementType
  motion?: TrailIconMotion
  className?: string
  innerColor: string
  foregroundColor?: string
}

export function AnimatedTrailIcon({
  icon: Icon,
  motion,
  className,
  ...colors
}: AnimatedTrailIconProps) {
  // A alavanca e a base do joystick são um desenho só: duas cópias recortadas
  // deixam a alavanca inclinar enquanto a base fica parada.
  if (motion === 'joystick') {
    return (
      <span
        aria-hidden="true"
        data-motion="joystick"
        className={cn('trail-icon relative inline-block shrink-0', className)}
      >
        <Icon
          className="trail-icon-base absolute inset-0 size-full"
          {...colors}
        />
        <Icon
          className="trail-icon-stick absolute inset-0 size-full"
          {...colors}
        />
      </span>
    )
  }

  return (
    <Icon
      aria-hidden="true"
      data-motion={motion}
      className={cn('trail-icon shrink-0', className)}
      {...colors}
    />
  )
}
