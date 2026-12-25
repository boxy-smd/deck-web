'use client'

import {
  AlertCircle,
  Check,
  ChevronsUpDown,
  Minus,
  Plus,
  X,
} from 'lucide-react'
import { type ChangeEvent, useEffect, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { ImageCropDialog } from '@/components/image-crop-dialog'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { InlineErrorNotice } from '@/components/ui/inline-error-notice'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { Professor } from '@/entities/professor'
import type { Subject } from '@/entities/subject'
import type { Trail } from '@/entities/trail'
import type { CreateProjectFormSchema } from '@/hooks/project/use-publish-project'
import { getMultiTrailConfig, getTrailConfig } from '@/lib/trails-config'
import { cn } from '@/lib/utils'
import { Button } from '../../ui/button'
import { Label } from '../../ui/label'
import { Skeleton } from '../../ui/skeleton'

export interface ProjectPageProps {
  onNextStep(): void
  professors: Professor[] | undefined
  subjects: Subject[] | undefined
  trails: Trail[] | undefined
  draftData?: Partial<CreateProjectFormSchema>
  onSaveDraft(): void
  isSavingDraft: boolean
  isAdvancing: boolean
  requestError?: string | null
  onDismissRequestError?(): void
}

const CROP_OUTPUT_WIDTH = 1720
const CROP_OUTPUT_HEIGHT = 600
// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: This component is complex by nature
export function RegisterProjectStep({
  onNextStep,
  professors,
  subjects,
  trails,
  onSaveDraft,
  isSavingDraft,
  isAdvancing,
  requestError,
  onDismissRequestError,
  draftData,
}: ProjectPageProps) {
  const {
    formState: { errors },
    getValues,
    register,
    setValue,
    trigger,
    watch,
  } = useFormContext<CreateProjectFormSchema>()

  const [bannerUrl, setBannerUrl] = useState<string | null>(
    draftData?.bannerUrl ||
      (getValues('banner') &&
        URL.createObjectURL(getValues('banner') as File)) ||
      null,
  )
  const watchedBannerUrl = watch('bannerUrl')
  const [localBannerObjectUrl, setLocalBannerObjectUrl] = useState<
    string | null
  >(null)
  const [cropFile, setCropFile] = useState<File | null>(null)

  const selectedTrails = watch('trailsIds') || []
  const selectedProfessors = watch('professorsIds') || []
  const selectedSubjectId = watch('subjectId') || ''
  const [subjectOpen, setSubjectOpen] = useState(false)
  const sortedSubjects = [...(subjects || [])].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }),
  )
  const selectedSubjectName =
    sortedSubjects.find(subject => subject.id === selectedSubjectId)?.name || ''

  const selectedTrailsNames = selectedTrails.map(
    trailId => trails?.find(trail => trail.id === trailId)?.name ?? '',
  )

  // Obtém a configuração da trilha (SMD se múltiplas, ou a trilha selecionada)
  const multiTrailConfig = getMultiTrailConfig()
  const singleTrailConfig = selectedTrailsNames[0]
    ? getTrailConfig(selectedTrailsNames[0])
    : null

  const trailTheme =
    selectedTrails.length > 0
      ? selectedTrails.length > 1
        ? [
            multiTrailConfig.textColor,
            multiTrailConfig.bgColor,
            multiTrailConfig.color,
          ]
        : singleTrailConfig
          ? [
              singleTrailConfig.textColor,
              singleTrailConfig.bgColor,
              singleTrailConfig.color,
            ]
          : [cn('text-deck-secondary-text'), cn('bg-deck-bg-button'), '#70677B']
      : [cn('text-deck-secondary-text'), cn('bg-deck-bg-button'), '#70677B']

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (file) {
      setCropFile(file)
    }
  }

  function applyBannerCrop(croppedFile: File) {
    const objectUrl = URL.createObjectURL(croppedFile)

    setValue('banner', croppedFile, {
      shouldDirty: true,
      shouldTouch: true,
    })
    setBannerUrl(objectUrl)
    setLocalBannerObjectUrl(current => {
      if (current) {
        URL.revokeObjectURL(current)
      }

      return objectUrl
    })
    setCropFile(null)
  }

  const [hasSecondProfessor, setHasSecondProfessor] = useState(
    selectedProfessors.length > 1,
  )

  useEffect(() => {
    setHasSecondProfessor(selectedProfessors.length > 1)
  }, [selectedProfessors.length])

  useEffect(() => {
    if (watchedBannerUrl) {
      setBannerUrl(watchedBannerUrl)
      return
    }

    if (draftData?.bannerUrl) {
      setBannerUrl(draftData.bannerUrl)
    }
  }, [draftData?.bannerUrl, watchedBannerUrl])

  useEffect(() => {
    return () => {
      if (localBannerObjectUrl) {
        URL.revokeObjectURL(localBannerObjectUrl)
      }
    }
  }, [localBannerObjectUrl])

  function toggleProfessorField() {
    const currentProfessors = getValues('professorsIds') || []

    if (currentProfessors.length === 1) {
      setHasSecondProfessor(true)
    }

    if (hasSecondProfessor) {
      setHasSecondProfessor(false)
      setValue('professorsIds', [currentProfessors[0]])
    }
  }

  async function validateStep() {
    const isValid = await trigger([
      'title',
      'trailsIds',
      'semester',
      'publishedYear',
      'description',
    ])

    return !isValid
  }

  async function handleNextStep() {
    const hasError = await validateStep()

    if (hasError) {
      return
    }

    onNextStep()
  }

  function handleSaveDraft() {
    const hasTitle = getValues('title')

    if (!hasTitle) {
      trigger('title').catch(() => undefined)
      return
    }

    onSaveDraft()
  }

  return (
    <main className="flex w-full max-w-[860px] flex-col items-center justify-center gap-6 px-2 pb-6 lg:px-0 lg:pb-0">
      <div className="relative h-[220px] w-full overflow-hidden rounded-md lg:h-[300px] lg:rounded-none">
        <div
          className="flex h-[220px] w-full bg-slate-200 lg:h-[300px]"
          style={{
            backgroundImage: bannerUrl ? `url(${bannerUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <Button
          asChild
          className="absolute right-4 bottom-4 cursor-pointer bg-deck-bg"
          size="sm"
        >
          <Label htmlFor="banner" className="text-deck-darkest">
            Editar Capa
          </Label>
        </Button>
      </div>

      <input
        onChange={handleImageChange}
        className="invisible size-0"
        id="banner"
        accept="image/*"
        draggable
        multiple={false}
        type="file"
      />

      <ImageCropDialog
        file={cropFile}
        variant="banner"
        outputWidth={CROP_OUTPUT_WIDTH}
        outputHeight={CROP_OUTPUT_HEIGHT}
        title="Recortar banner"
        description="Arraste para reposicionar e use o zoom para ajustar a imagem antes do upload."
        areaLabel="Área de recorte do banner. Arraste para mover e use as setas do teclado para ajuste fino."
        onCancel={() => setCropFile(null)}
        onApply={applyBannerCrop}
      />

      <div className="flex w-full flex-col items-start gap-2">
        <Label
          htmlFor="title"
          className={`flex items-center gap-2.5 text-xs ${errors.title ? 'text-red-800' : 'text-deck-secondary-text'}`}
        >
          TÍTULO (MAX. 29 CARACTERES) *
          {errors.title && <AlertCircle className="size-4 text-red-800" />}
        </Label>

        <input
          className={`w-full border-b-2 bg-transparent pb-1 font-semibold text-3xl placeholder-deck-darkest focus:outline-hidden ${
            errors.title ? 'border-red-800' : 'border-slate-700'
          }`}
          type="text"
          placeholder="Digite um Título"
          {...register('title')}
        />
        {errors.title?.message && (
          <p className="text-red-800 text-xs">{errors.title.message}</p>
        )}
      </div>

      <div className="w-full">
        <Label
          htmlFor="trailsIds"
          className={`flex items-center gap-2.5 text-xs ${
            errors.trailsIds ? 'text-red-800' : 'text-deck-secondary-text'
          }`}
        >
          TRILHAS *{' '}
          {errors.trailsIds && <AlertCircle className="size-4 text-red-800" />}
        </Label>

        <div className="mt-2 flex items-start gap-4 overflow-x-auto pb-1">
          {trails ? (
            <ToggleGroup
              value={selectedTrails}
              onValueChange={value => {
                setValue('trailsIds', value)
                trigger('trailsIds')
              }}
              className="flex min-w-max gap-4"
              type="multiple"
            >
              {/* biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Isso é seguro */}
              {trails?.map(option => {
                const trailConfig = getTrailConfig(option.name, option)
                const { icon: Icon, color, textColor, bgColor } = trailConfig

                return (
                  <ToggleGroupItem
                    key={option.id}
                    value={option.id}
                    className={cn(
                      'rounded-[18px] border-2 border-deck-border bg-deck-clear-tone',
                      selectedTrails?.includes(option.id)
                        ? selectedTrails.length > 1
                          ? trailTheme[1]
                          : bgColor
                        : '#F1F3F9',
                    )}
                    variant={
                      selectedTrails?.includes(option.id) ? 'addedTo' : 'toAdd'
                    }
                    size="tag"
                  >
                    <div className="flex flex-row items-center gap-2">
                      <Icon
                        innerColor={
                          selectedTrails?.includes(option.id)
                            ? selectedTrails.length > 1
                              ? trailTheme[2]
                              : color
                            : '#70677B'
                        }
                        foregroundColor="transparent"
                        className="size-6"
                      />

                      <p
                        className={cn(
                          'text-sm',
                          selectedTrails?.includes(option.id)
                            ? selectedTrails.length > 1
                              ? trailTheme[0]
                              : textColor
                            : 'text-deck-placeholder',
                        )}
                      >
                        {option.name}
                      </p>

                      {selectedTrails?.includes(option.id) ? (
                        <X
                          className={cn(
                            'size-[18px]',
                            selectedTrails?.includes(option.id)
                              ? selectedTrails.length > 1
                                ? trailTheme[0]
                                : textColor
                              : 'text-deck-placeholder',
                          )}
                        />
                      ) : (
                        <Plus className="size-[18px]" />
                      )}
                    </div>
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          ) : (
            <>
              <Skeleton className="h-8 w-[120px] rounded-[18px]" />
              <Skeleton className="h-8 w-[120px] rounded-[18px]" />
              <Skeleton className="h-8 w-[120px] rounded-[18px]" />
              <Skeleton className="h-8 w-[120px] rounded-[18px]" />
            </>
          )}
        </div>
        {errors.trailsIds?.message && (
          <p className="mt-1 text-red-800 text-xs">
            {errors.trailsIds.message}
          </p>
        )}
      </div>

      <div className="grid w-full grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:flex lg:flex-row">
        <div className="flex w-full flex-col gap-2 lg:w-[165px]">
          <Label htmlFor="subject" className="text-deck-secondary-text text-xs">
            DISCIPLINA
          </Label>

          <Popover open={subjectOpen} onOpenChange={setSubjectOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="transparent"
                role="combobox"
                aria-expanded={subjectOpen}
                className={cn(
                  'w-full justify-between gap-2 rounded-[18px] px-3 py-2 text-left font-medium text-sm lg:w-[165px]',
                  trailTheme[0],
                  trailTheme[1],
                )}
              >
                <span className="min-w-0 flex-1 truncate">
                  {selectedSubjectName || 'Insira a disciplina'}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              className={cn(
                'w-[min(560px,90vw)] border-deck-border p-0',
                trailTheme[1],
              )}
              align="start"
            >
              <Command
                className={cn('rounded-md bg-transparent', trailTheme[0])}
              >
                <CommandInput
                  placeholder="Buscar disciplina..."
                  className="placeholder:text-deck-placeholder"
                />
                <CommandList className="max-h-64">
                  <CommandEmpty>Nenhuma disciplina encontrada.</CommandEmpty>
                  <CommandGroup>
                    {sortedSubjects.map(subject => (
                      <CommandItem
                        key={subject.id}
                        value={`${subject.name} ${subject.id}`}
                        onSelect={() => {
                          setValue('subjectId', subject.id, {
                            shouldDirty: true,
                            shouldTouch: true,
                          })
                          setSubjectOpen(false)
                        }}
                        className="w-full items-start py-2 data-[selected=true]:bg-deck-bg"
                      >
                        <Check
                          className={cn(
                            'mt-0.5 mr-2 size-4 shrink-0',
                            selectedSubjectId === subject.id
                              ? 'opacity-100'
                              : 'opacity-0',
                          )}
                        />
                        <span className="line-clamp-2 break-words text-sm">
                          {subject.name}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex w-full flex-col gap-2 lg:w-[164px]">
          <Label
            htmlFor="semester"
            className={`flex items-center gap-2.5 text-xs ${
              errors.semester ? 'text-red-800' : 'text-deck-secondary-text'
            }`}
          >
            SEMESTRE *
            {errors.semester && <AlertCircle className="size-4 text-red-800" />}
          </Label>

          <Select
            value={watch('semester') ? String(watch('semester')) : ''}
            onValueChange={value => setValue('semester', Number(value))}
          >
            <SelectTrigger className={cn(trailTheme[0], trailTheme[1])}>
              <SelectValue placeholder="Insira o semestre" />
            </SelectTrigger>

            <SelectContent className={cn(trailTheme[1])}>
              {Array.from({
                length: 12,
              })
                .map((_, index) => ({
                  value: index + 1,
                  label: `${index + 1}º Semestre`,
                }))
                .map(semester => (
                  <SelectItem
                    key={semester.value}
                    value={String(semester.value)}
                    className="focus:bg-deck-bg"
                  >
                    {semester.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {errors.semester?.message && (
            <p className="text-red-800 text-xs">{errors.semester.message}</p>
          )}
        </div>

        <div className="flex w-full flex-col gap-2 sm:col-span-2 lg:w-[128px]">
          <Label
            htmlFor="publishedYear"
            className={`flex items-center gap-2.5 text-xs ${
              errors.publishedYear ? 'text-red-800' : 'text-deck-secondary-text'
            }`}
          >
            ANO *
            {errors.publishedYear && (
              <AlertCircle className="size-4 text-red-800" />
            )}
          </Label>

          <Select
            value={watch('publishedYear') ? String(watch('publishedYear')) : ''}
            onValueChange={value => setValue('publishedYear', Number(value))}
          >
            <SelectTrigger className={cn(trailTheme[0], trailTheme[1])}>
              <SelectValue placeholder="Insira o ano" />
            </SelectTrigger>

            <SelectContent className={cn(trailTheme[1])}>
              {Array.from({
                length: new Date().getFullYear() - 2013,
              })
                .map((_, index) => ({
                  value: new Date().getFullYear() - index,
                  label: `${new Date().getFullYear() - index}`,
                }))
                .map(year => (
                  <SelectItem
                    className="focus:bg-deck-bg"
                    key={year.value}
                    value={String(year.value)}
                  >
                    {year.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {errors.publishedYear?.message && (
            <p className="text-red-800 text-xs">
              {errors.publishedYear.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex w-full flex-col gap-2">
        <Label
          className={`flex items-center gap-2.5 text-xs ${
            errors.description ? 'text-red-800' : 'text-deck-secondary-text'
          }`}
        >
          DESCRIÇÃO *
          {errors.description && (
            <AlertCircle className="size-4 text-red-800" />
          )}
        </Label>

        <Textarea
          className={`h-20 resize-none ${
            errors.description ? 'border-red-800' : 'border-slate-200'
          }`}
          maxLength={300}
          placeholder="Digite a descrição"
          {...register('description')}
        />
        {errors.description?.message && (
          <p className="text-red-800 text-xs">{errors.description.message}</p>
        )}
      </div>

      <div className="flex w-full flex-col gap-2">
        <Label
          htmlFor="professors"
          className="text-deck-secondary-text text-xs"
        >
          PROFESSORES (MÁX. 2)
        </Label>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={selectedProfessors[0] || ''}
            onValueChange={value => {
              const currentProfessors = [...(getValues('professorsIds') || [])]
              currentProfessors[0] = value
              setValue('professorsIds', currentProfessors)
            }}
          >
            <SelectTrigger
              className={cn(
                'w-full sm:w-[220px] lg:w-[140px]',
                trailTheme[1],
                trailTheme[0],
              )}
            >
              <SelectValue placeholder="Insira o nome" />
            </SelectTrigger>

            <SelectContent className={trailTheme[1]}>
              {professors?.map(professor => (
                <SelectItem
                  className="focus:bg-deck-bg"
                  key={professor.id}
                  value={professor.id}
                >
                  {professor.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasSecondProfessor && (
            <Select
              value={selectedProfessors[1] || ''}
              onValueChange={value => {
                const currentProfessors = [
                  ...(getValues('professorsIds') || []),
                ]
                currentProfessors[1] = value
                setValue('professorsIds', currentProfessors)
              }}
            >
              <SelectTrigger
                className={cn(
                  'w-full sm:w-[220px] lg:w-[140px]',
                  trailTheme[1],
                  trailTheme[0],
                )}
              >
                <SelectValue placeholder="Insira o nome" />
              </SelectTrigger>

              <SelectContent className={trailTheme[1]}>
                {professors?.map(professor => (
                  <SelectItem
                    className="focus:bg-deck-bg"
                    key={professor.id}
                    value={professor.id}
                  >
                    {professor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Button
            onClick={toggleProfessorField}
            className="rounded-full bg-slate-100 p-2"
            type="button"
          >
            {hasSecondProfessor ? (
              <Minus className="size-4 text-deck-secondary-text" />
            ) : (
              <Plus className="size-4 text-deck-secondary-text" />
            )}
          </Button>
        </div>
      </div>

      <div className="mb-6 flex w-full flex-col-reverse justify-end gap-2 sm:flex-row">
        {requestError && (
          <InlineErrorNotice
            message={requestError}
            onDismiss={onDismissRequestError}
            className="mr-auto"
          />
        )}

        <Button
          onClick={handleSaveDraft}
          type="button"
          size="sm"
          disabled={isSavingDraft}
        >
          {isSavingDraft ? 'Salvando...' : 'Salvar Rascunho'}
        </Button>

        <Button
          onClick={handleNextStep}
          type="button"
          variant="dark"
          size="sm"
          disabled={isAdvancing}
        >
          Avançar
        </Button>
      </div>
    </main>
  )
}
