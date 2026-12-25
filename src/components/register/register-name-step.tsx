import { Pencil } from 'lucide-react'
import { type ChangeEvent, useEffect, useState } from 'react'
import { useFormContext } from 'react-hook-form'

import { ImageCropDialog } from '@/components/image-crop-dialog'
import { Button } from '@/components/ui/button'
import { FieldError, FieldLabel } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import type { RegisterFormSchema } from '@/hooks/auth/use-register'

interface RegisterNameProps {
  onGoToNextStep: () => void
}

export function RegisterNameStep({ onGoToNextStep }: RegisterNameProps) {
  const {
    register,
    setValue,
    getValues,
    trigger,
    formState: { errors },
    watch,
  } = useFormContext<RegisterFormSchema>()

  // Começa com a foto já escolhida, caso o usuário tenha voltado a este passo.
  const [image, setImage] = useState<File | undefined>(() =>
    getValues('profileImage'),
  )
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [cropFile, setCropFile] = useState<File | null>(null)

  useEffect(() => {
    if (!image) {
      setImagePreviewUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(image)
    setImagePreviewUrl(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [image])

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (file) {
      setCropFile(file)
    }
  }

  function applyProfileCrop(croppedFile: File) {
    setValue('profileImage', croppedFile)
    setImage(croppedFile)
    setCropFile(null)
  }

  const [username, firstName, lastName] = watch([
    'username',
    'firstName',
    'lastName',
  ])

  const hasStepErrors = Boolean(
    errors.username || errors.firstName || errors.lastName,
  )
  const isFormValid =
    !hasStepErrors && Boolean(username && firstName && lastName)

  async function handleNextStep() {
    const isValid = await trigger(['username', 'firstName', 'lastName'])

    if (isValid) {
      onGoToNextStep()
    }
  }

  return (
    <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border border-deck-border bg-deck-bg px-6 pt-7 pb-7 lg:px-8 lg:pt-9 lg:pb-8">
      <div className="flex grow flex-col justify-between gap-8">
        <div className="flex flex-col gap-[30px]">
          <div className="flex justify-center">
            <div className="relative size-[100px] rounded-full bg-deck-border">
              {imagePreviewUrl && (
                // biome-ignore lint/performance/noImgElement: prévia local (blob:), fora do otimizador do Next
                <img
                  alt="Prévia da foto de perfil"
                  src={imagePreviewUrl}
                  className="size-full rounded-full object-cover"
                />
              )}

              <label
                htmlFor="profile-image"
                className="absolute top-[60px] left-[60px] flex cursor-pointer items-center justify-center rounded-full bg-deck-bg-button p-2 text-deck-darkest hover:bg-deck-bg-hover"
                aria-label={
                  image ? 'Trocar foto de perfil' : 'Adicionar foto de perfil'
                }
              >
                <Pencil className="size-6" />
              </label>
            </div>

            <input
              onChange={handleImageChange}
              type="file"
              id="profile-image"
              accept="image/*"
              className="sr-only"
            />
          </div>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="username">Username *</FieldLabel>

              <div className="flex flex-col gap-2">
                <Input
                  id="username"
                  variant={errors.username ? 'error' : 'default'}
                  type="text"
                  autoComplete="username"
                  placeholder="Crie um username"
                  aria-invalid={!!errors.username}
                  {...register('username')}
                />

                <FieldError>{errors.username?.message}</FieldError>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="firstName">Nome *</FieldLabel>

              <div className="flex flex-col gap-2">
                <Input
                  id="firstName"
                  variant={errors.firstName ? 'error' : 'default'}
                  type="text"
                  autoComplete="given-name"
                  placeholder="Insira seu nome"
                  aria-invalid={!!errors.firstName}
                  {...register('firstName')}
                />

                <FieldError>{errors.firstName?.message}</FieldError>
              </div>
            </div>

            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="lastName">Sobrenome *</FieldLabel>

              <div className="flex flex-col gap-2">
                <Input
                  id="lastName"
                  variant={errors.lastName ? 'error' : 'default'}
                  type="text"
                  autoComplete="family-name"
                  placeholder="Insira seu sobrenome"
                  aria-invalid={!!errors.lastName}
                  {...register('lastName')}
                />

                <FieldError>{errors.lastName?.message}</FieldError>
              </div>
            </div>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleNextStep}
          className="w-full"
          variant="dark"
          size="lg"
          disabled={!isFormValid}
        >
          Avançar
        </Button>
      </div>

      <ImageCropDialog
        file={cropFile}
        variant="avatar"
        outputWidth={400}
        outputHeight={400}
        title="Recortar foto de perfil"
        description="Arraste para reposicionar a foto e use o zoom para ajustar o recorte."
        areaLabel="Área de recorte da foto de perfil. Arraste para mover e use as setas do teclado para ajuste fino."
        onCancel={() => setCropFile(null)}
        onApply={applyProfileCrop}
      />
    </div>
  )
}
