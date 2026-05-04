import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight } from 'lucide-react'
import { Button, Input } from '@/components/user-shared'

const schema = z.object({
  branchName: z.string().min(2, 'Branch name is required'),
  address: z.string().min(5, 'Enter a full address'),
})

type FormValues = z.infer<typeof schema>

interface BranchStepProps {
  regionName: string
  onNext: (branchName: string, address: string) => void
}

export const BranchStep = ({ regionName, onNext }: BranchStepProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { branchName: '', address: '' },
  })

  const onSubmit = (values: FormValues) => {
    onNext(values.branchName, values.address)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          Create your first branch
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Add a branch under <span className="font-medium">{regionName}</span>. You can add
          more branches and regions later.
        </p>
      </div>

      <Input
        label="Branch name"
        placeholder="Banjara Hills Store"
        error={errors.branchName?.message}
        {...register('branchName')}
      />

      <Input
        label="Address"
        placeholder="Road No. 12, Banjara Hills, Hyderabad"
        error={errors.address?.message}
        {...register('address')}
      />

      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        rightIcon={<ArrowRight size={16} />}
        fullWidth
      >
        Continue
      </Button>
    </form>
  )
}
