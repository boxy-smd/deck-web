import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useUsersControllerForgotPassword } from '@/http/api'

const forgotPasswordFormSchema = z.object({
  email: z
    .email('E-mail inválido')
    .regex(/@alu\.ufc\.br$/, 'Use o seu e-mail institucional (@alu.ufc.br)'),
})

export function useForgotPassword() {
  const form = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  })

  const { mutate, isPending, isSuccess, isError } =
    useUsersControllerForgotPassword()

  return {
    register: form.register,
    errors: form.formState.errors,
    // Before React takes over, submitting would put the fields in the address.
    isReady: form.formState.isReady,
    onSubmit: form.handleSubmit(data => mutate({ data })),
    isPending,
    isSuccess,
    isError,
  }
}
