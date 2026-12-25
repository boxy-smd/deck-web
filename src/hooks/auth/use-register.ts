'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  usersControllerLogin,
  usersControllerUploadProfileImage,
  useUsersControllerRegister,
} from '@/http/api'

const registerFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Insira seu e-mail institucional')
    .regex(/^[^\s@]+@alu\.ufc\.br$/, 'Insira um e-mail institucional'),
  password: z.string().min(6, 'Pelo menos 6 caracteres'),
  confirmPassword: z.string().min(1, 'Confirme sua senha'),
  profileImage: z.instanceof(File).optional(),
  firstName: z
    .string()
    .trim()
    .min(1, 'Insira seu nome')
    .refine(value => !/\s/.test(value), 'Insira apenas o primeiro nome')
    .regex(/^[\p{L}'-]+$/u, 'O nome deve conter apenas letras'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Insira seu sobrenome')
    .regex(/^[\p{L}' -]+$/u, 'O sobrenome deve conter apenas letras'),
  username: z
    .string()
    .min(3, 'O username deve ter pelo menos 3 caracteres')
    .max(20, 'O username deve ter no máximo 20 caracteres')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Use apenas letras, números, pontos, hífens ou underscores',
    ),
  semester: z.coerce.number().int().min(1, 'Selecione o seu semestre'),
  trails: z
    .array(z.string())
    .min(1, 'Selecione pelo menos uma trilha de interesse'),
  about: z.string().max(200, 'Máximo de 200 caracteres').optional(),
})

export type RegisterFormSchema = z.infer<typeof registerFormSchema>

export const PASSWORD_MISMATCH_MESSAGE = 'As senhas precisam ser iguais.'

// A API responde { message: string | string[] }; o interceptor do axios rejeita
// com esse corpo (objeto simples). Falhas de rede chegam como Error.
function getRegisterErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return 'Não foi possível conectar ao servidor. Tente novamente.'
  }

  const message = (error as { message?: string | string[] } | null)?.message
  const text = Array.isArray(message) ? message.join(' ') : message

  return text || 'Não foi possível criar a conta. Tente novamente.'
}

/** Only the profile owner can upload the photo, so it needs their token. */
async function uploadProfileImage(
  { email, password, username }: RegisterFormSchema,
  file: File,
) {
  const { token } = await usersControllerLogin({ email, password })

  await usersControllerUploadProfileImage(
    username,
    { file },
    {
      // These replace the default headers of the request, so both are needed
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    },
  )
}

export function useRegister() {
  const router = useRouter()

  const methods = useForm({
    resolver: zodResolver(registerFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  const [currentStep, setCurrentStep] = useState(1)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function goToNextStep() {
    setCurrentStep(prevStep => prevStep + 1)
  }

  function goToPreviousStep() {
    setSubmitError(null)
    setCurrentStep(prevStep => (prevStep > 1 ? prevStep - 1 : prevStep))
  }

  const { mutateAsync: registerStudent } = useUsersControllerRegister()

  const registerMutation = useMutation({
    mutationFn: handleRegister,
    onMutate: () => setSubmitError(null),
    onError: error => {
      const message = getRegisterErrorMessage(error)

      // Conflitos de cadastro voltam para o passo do campo, como no protótipo.
      if (/e-mail/i.test(message) && /uso|cadastrad/i.test(message)) {
        setCurrentStep(1)
        methods.setError('email', {
          type: 'server',
          message: 'Esse e-mail já está cadastrado.',
        })
        return
      }

      if (/usu[aá]rio/i.test(message) && /uso/i.test(message)) {
        setCurrentStep(2)
        methods.setError('username', {
          type: 'server',
          message: 'Esse username já está em uso.',
        })
        return
      }

      setSubmitError(message)
    },
  })

  async function handleRegister(data: RegisterFormSchema) {
    // 1. Register student (failures surface through registerMutation)
    await registerStudent({
      data: {
        name: `${data.firstName} ${data.lastName}`,
        username: data.username,
        email: data.email,
        password: data.password,
        semester: data.semester,
        trailsIds: data.trails,
        about: data.about?.trim() || undefined,
      },
    })

    // 2. Upload Profile Image if exists
    if (data.profileImage) {
      try {
        await uploadProfileImage(data, data.profileImage)
      } catch (error) {
        // A conta já foi criada; a foto pode ser enviada depois no perfil.
        console.error('Failed to upload profile image:', error)
      }
    }

    router.push('/login')
  }

  return {
    methods,
    currentStep,
    goToNextStep,
    goToPreviousStep,
    registerMutation,
    registerErrorMessage: submitError,
  }
}
