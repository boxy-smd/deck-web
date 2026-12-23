import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useUsersControllerResetPassword } from '@/http/api'

const resetPasswordFormSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, 'A senha precisa ter pelo menos 6 caracteres'),
    confirmPassword: z.string(),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

export function useResetPassword(token: string) {
  const form = useForm({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  const { mutate, isPending, isSuccess, error } =
    useUsersControllerResetPassword<{ statusCode?: number }>()

  return {
    register: form.register,
    errors: form.formState.errors,
    // Before React takes over, submitting would put the fields in the address.
    isReady: form.formState.isReady,
    onSubmit: form.handleSubmit(({ newPassword }) =>
      mutate({ data: { token, newPassword } }),
    ),
    isPending,
    isSuccess,
    isLinkRefused: error?.statusCode === 400,
    isRequestFailed: Boolean(error) && error?.statusCode !== 400,
  }
}
