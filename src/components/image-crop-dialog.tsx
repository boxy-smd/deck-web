'use client'

import { Minus, Plus } from 'lucide-react'
import { type KeyboardEvent, useCallback, useEffect, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import 'react-easy-crop/react-easy-crop.css'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const MIN_ZOOM = 1
const MAX_ZOOM = 3

type CropVariant = 'banner' | 'avatar'

const VARIANTS: Record<
  CropVariant,
  {
    cropShape: 'rect' | 'round'
    objectFit: 'horizontal-cover' | 'contain'
    areaClassName: string
    style: NonNullable<React.ComponentProps<typeof Cropper>['style']>
  }
> = {
  banner: {
    cropShape: 'rect',
    objectFit: 'horizontal-cover',
    areaClassName:
      'h-[40vw] max-h-[260px] min-h-[170px] border-deck-border bg-slate-200 sm:aspect-[43/15] sm:h-auto',
    style: {
      containerStyle: {
        background:
          'linear-gradient(180deg, rgba(230,233,242,0.85) 0%, rgba(219,224,236,0.85) 100%)',
      },
      cropAreaStyle: {
        border: '2px solid rgba(20, 22, 28, 0.35)',
        boxShadow: '0 0 0 9999em rgba(11, 15, 25, 0.35)',
      },
      mediaStyle: {
        filter: 'saturate(1.02) contrast(1.01)',
      },
    },
  },
  avatar: {
    cropShape: 'round',
    objectFit: 'contain',
    areaClassName: 'h-[229px] border-[#1b102338] bg-[#aca2b3]',
    style: {
      containerStyle: { background: '#aca2b3' },
      cropAreaStyle: {
        border: '1.5px solid rgba(255, 255, 255, 0.9)',
        boxShadow: '0 0 0 9999em rgba(27, 16, 35, 0.55)',
      },
    },
  },
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () =>
      reject(new Error('Falha ao carregar imagem para recorte'))
    img.src = src
  })
}

export interface ImageCropDialogProps {
  /** Arquivo escolhido pelo usuário; o diálogo fica aberto enquanto houver um. */
  file: File | null
  variant: CropVariant
  outputWidth: number
  outputHeight: number
  title: string
  description: string
  areaLabel: string
  onCancel(): void
  onApply(croppedFile: File): void
}

export function ImageCropDialog({
  file,
  variant,
  outputWidth,
  outputHeight,
  title,
  description,
  areaLabel,
  onCancel,
  onApply,
}: ImageCropDialogProps) {
  const config = VARIANTS[variant]
  const [sourceUrl, setSourceUrl] = useState<string | null>(null)
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)

  useEffect(() => {
    setZoom(MIN_ZOOM)
    setPosition({ x: 0, y: 0 })
    setCroppedAreaPixels(null)

    if (!file) {
      setSourceUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setSourceUrl(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  function changeZoom(value: number) {
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value)))
  }

  const handleCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels)
  }, [])

  function handleAreaKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moveBy = event.shiftKey ? 24 : 8
    const moves: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: -moveBy, y: 0 },
      ArrowRight: { x: moveBy, y: 0 },
      ArrowUp: { x: 0, y: -moveBy },
      ArrowDown: { x: 0, y: moveBy },
    }
    const move = moves[event.key]

    if (!move) {
      return
    }

    event.preventDefault()
    setPosition(current => ({ x: current.x + move.x, y: current.y + move.y }))
  }

  async function applyCrop() {
    if (!(file && sourceUrl && croppedAreaPixels)) {
      return
    }

    const image = await loadImage(sourceUrl)
    const canvas = document.createElement('canvas')
    canvas.width = outputWidth
    canvas.height = outputHeight

    const context = canvas.getContext('2d')

    if (!context) {
      return
    }

    // Com objectFit "contain" a área pode passar da imagem; o fundo fica
    // neutro em vez de transparente (JPEG não tem alfa).
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)

    const sourceX = Math.max(0, Math.round(croppedAreaPixels.x))
    const sourceY = Math.max(0, Math.round(croppedAreaPixels.y))
    const sourceWidth = Math.min(
      image.naturalWidth - sourceX,
      Math.round(croppedAreaPixels.width),
    )
    const sourceHeight = Math.min(
      image.naturalHeight - sourceY,
      Math.round(croppedAreaPixels.height),
    )

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    )

    const blob = await new Promise<Blob | null>(resolve => {
      canvas.toBlob(resolve, 'image/jpeg', 0.92)
    })

    if (!blob) {
      return
    }

    const fileNameBase = file.name.replace(/\.[^.]+$/, '') || 'imagem'

    onApply(
      new File([blob], `${fileNameBase}-crop.jpg`, { type: 'image/jpeg' }),
    )
  }

  return (
    <Dialog open={!!file} onOpenChange={open => !open && onCancel()}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-1rem)] max-w-[720px] gap-4 overflow-y-auto p-4 sm:w-full sm:px-6 sm:pt-6 sm:pb-5">
        <DialogHeader className="gap-1.5 text-left">
          <DialogTitle className="font-semibold text-[#281634] text-lg leading-6">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[#51485b] text-sm leading-5">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div
            className={cn(
              'relative w-full overflow-hidden rounded-[5px] border',
              config.areaClassName,
            )}
            role="application"
            aria-label={areaLabel}
            onKeyDown={handleAreaKeyDown}
          >
            {sourceUrl && (
              <Cropper
                image={sourceUrl}
                crop={position}
                zoom={zoom}
                aspect={outputWidth / outputHeight}
                minZoom={MIN_ZOOM}
                maxZoom={MAX_ZOOM}
                cropShape={config.cropShape}
                objectFit={config.objectFit}
                restrictPosition
                showGrid
                zoomWithScroll
                style={config.style}
                onCropChange={setPosition}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
              />
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Label
              htmlFor={`${variant}-crop-zoom`}
              className="shrink-0 font-medium text-[#281634] text-xs"
            >
              Zoom
            </Label>

            <Button
              type="button"
              size="icon"
              onClick={() => changeZoom(zoom - 0.1)}
              className="size-8 min-w-8 shrink-0 rounded-[5px] text-[#281634]"
              aria-label="Diminuir zoom"
            >
              <Minus className="size-4" />
            </Button>

            <input
              id={`${variant}-crop-zoom`}
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.01}
              value={zoom}
              onChange={event => changeZoom(Number(event.target.value))}
              className="h-2 w-full min-w-0 cursor-pointer accent-deck-darkest"
            />

            <Button
              type="button"
              size="icon"
              onClick={() => changeZoom(zoom + 0.1)}
              className="size-8 min-w-8 shrink-0 rounded-[5px] text-[#281634]"
              aria-label="Aumentar zoom"
            >
              <Plus className="size-4" />
            </Button>
          </div>

          <p className="text-[#61596b] text-xs leading-[18px]">
            Use as setas para mover a foto e Shift + seta para mover mais
            rápido.
          </p>
        </div>

        <DialogFooter className="flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={onCancel}
            className="w-full rounded-[5px] px-4 py-2.5 font-semibold text-[#281634] text-[13px] leading-4 sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="dark"
            onClick={applyCrop}
            disabled={!croppedAreaPixels}
            className="w-full rounded-[5px] px-4 py-2.5 font-semibold text-[13px] text-white leading-4 sm:w-auto"
          >
            Aplicar recorte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
