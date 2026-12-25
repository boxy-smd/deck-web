import { useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Plus, X } from 'lucide-react'
import { useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  CharacterCount,
  FieldError,
  FieldLabel,
} from '@/components/ui/form-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useTagsDependencies } from '@/contexts/hooks/use-tags-dependencies'
import type { RegisterFormSchema } from '@/hooks/auth/use-register'
import { getTrailsControllerFetchTrailsQueryKey } from '@/http/api'
import { getTrailConfig } from '@/lib/trails-config'
import { cn } from '@/lib/utils'

// O mesmo limite do schema (use-register) e do perfil.
const ABOUT_MAX_LENGTH = 200

const semesters = [
  { value: 1, label: '1º Semestre' },
  { value: 2, label: '2º Semestre' },
  { value: 3, label: '3º Semestre' },
  { value: 4, label: '4º Semestre' },
  { value: 5, label: '5º Semestre' },
  { value: 6, label: '6º Semestre' },
  { value: 7, label: '7º Semestre' },
  { value: 8, label: '8º Semestre' },
  { value: 9, label: '9º Semestre' },
  { value: 10, label: '10º Semestre' },
  { value: 11, label: '11º Semestre' },
  { value: 12, label: '12º Semestre' },
]

interface MoreYouRegisterStepProps {
  isSubmitting: boolean
  submitError: string | null
}

export function MoreYouRegisterStep({
  isSubmitting,
  submitError,
}: MoreYouRegisterStepProps) {
  const { trails } = useTagsDependencies()
  const queryClient = useQueryClient()

  const {
    register,
    formState: { errors },
    setValue,
    trigger,
    watch,
  } = useFormContext<RegisterFormSchema>()

  const selectedTrails = watch('trails')
  const selectedSemester = watch('semester')
  const hasNoTrails = trails.data.length === 0

  function retryFetchTrails() {
    queryClient
      .refetchQueries({ queryKey: getTrailsControllerFetchTrailsQueryKey() })
      .catch(() => undefined)
  }

  // "Sobre você" é opcional; só semestre e trilhas são obrigatórios.
  const hasStepErrors = Boolean(
    errors.semester || errors.trails || errors.about,
  )
  const isFormValid =
    !hasStepErrors && Boolean(selectedSemester) && !!selectedTrails?.length

  return (
    <div className="flex min-h-[610px] w-full max-w-[420px] flex-col rounded-md border border-deck-border bg-deck-bg px-6 pt-7 pb-7 lg:px-8 lg:pt-9 lg:pb-8">
      <div className="flex grow flex-col justify-between gap-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="font-semibold text-[32px] text-deck-darkest leading-none">
              Finalize seu Perfil!
            </h1>

            <p className="text-base text-deck-secondary-text leading-tight">
              Esse é o seu espaço para compartilhar um pouco mais sobre você.
            </p>
          </div>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="semester">Semestre atual *</FieldLabel>

              <Select
                value={selectedSemester ? String(selectedSemester) : undefined}
                onValueChange={value => {
                  setValue('semester', Number(value))
                  trigger('semester')
                }}
              >
                <SelectTrigger
                  id="semester"
                  className="rounded-md border border-deck-border bg-deck-bg p-3 text-base"
                >
                  <SelectValue
                    className="text-deck-placeholder"
                    placeholder="Selecione o seu semestre"
                  />
                </SelectTrigger>

                <SelectContent>
                  {semesters.map(semester => (
                    <SelectItem
                      key={semester.value}
                      value={String(semester.value)}
                    >
                      {semester.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FieldError>{errors.semester?.message}</FieldError>
            </div>

            <div className="flex w-full flex-col gap-3">
              <FieldLabel>Trilhas de interesse *</FieldLabel>

              {hasNoTrails && trails.isLoading && (
                <p className="text-deck-secondary-text text-sm">
                  Carregando trilhas...
                </p>
              )}

              {hasNoTrails && !trails.isLoading && (
                <div className="flex items-center gap-2" role="alert">
                  <CircleAlert className="size-4 shrink-0 text-red-800" />
                  <p className="text-red-800 text-sm">
                    Não foi possível carregar as trilhas.{' '}
                    <button
                      type="button"
                      className="font-semibold underline"
                      onClick={retryFetchTrails}
                    >
                      Tentar novamente
                    </button>
                  </p>
                </div>
              )}

              <ToggleGroup
                className="flex flex-wrap justify-start gap-3"
                type="multiple"
                value={selectedTrails ?? []}
                aria-label="Trilhas de interesse"
                onValueChange={value => {
                  setValue('trails', value)
                  trigger('trails')
                }}
              >
                {trails.data?.map(option => {
                  const isSelected = selectedTrails?.includes(option.id)
                  const {
                    icon: Icon,
                    color,
                    textColor,
                    bgColor,
                  } = getTrailConfig(option.name, option)

                  return (
                    <ToggleGroupItem
                      key={option.id}
                      value={option.id}
                      className={cn(
                        'gap-2 rounded-[18px] px-3 py-1.5 font-medium text-sm',
                        isSelected
                          ? cn(bgColor, textColor, 'hover:opacity-90')
                          : 'bg-transparent text-deck-placeholder hover:bg-deck-clear-tone',
                      )}
                      variant={isSelected ? 'addedTo' : 'toAdd'}
                    >
                      <Icon
                        innerColor={isSelected ? color : '#70677B'}
                        foregroundColor="transparent"
                        className="size-[18px]"
                      />

                      {option.name}

                      {isSelected ? (
                        <X className="size-[18px]" />
                      ) : (
                        <Plus className="size-[18px]" />
                      )}
                    </ToggleGroupItem>
                  )
                })}
              </ToggleGroup>

              <FieldError>{errors.trails?.message}</FieldError>
            </div>

            <div className="flex w-full flex-col gap-3">
              <FieldLabel htmlFor="about">Sobre você</FieldLabel>

              <Textarea
                id="about"
                placeholder="Escreva um pouco sobre você"
                className="h-[100px] w-full resize-none rounded-md border border-deck-border bg-deck-bg p-3 text-base text-deck-darkest placeholder:text-deck-placeholder"
                maxLength={ABOUT_MAX_LENGTH}
                {...register('about')}
              />

              <div className="flex items-start gap-3">
                <FieldError>{errors.about?.message}</FieldError>
                <CharacterCount value={watch('about')} max={ABOUT_MAX_LENGTH} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <FieldError>{submitError}</FieldError>

          <Button
            className="w-full"
            variant="dark"
            size="lg"
            type="submit"
            disabled={!isFormValid || isSubmitting}
          >
            {isSubmitting ? 'Criando conta...' : 'Concluir'}
          </Button>
        </div>
      </div>
    </div>
  )
}
