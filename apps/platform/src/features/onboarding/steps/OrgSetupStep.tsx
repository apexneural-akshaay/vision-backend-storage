import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight } from 'lucide-react'
import { Button, Input, Select } from '@/components/user-shared'
import { INDUSTRY_LABELS, type Industry } from '@/types'

const INDUSTRIES: Industry[] = ['retail', 'manufacturing', 'warehouse', 'other']

const schema = z.object({
  orgName: z.string().min(2, 'Organization name is required'),
  industry: z.enum(['retail', 'manufacturing', 'warehouse', 'other']),
  regionName: z.string().min(2, 'Region name is required'),
})

type FormValues = z.infer<typeof schema>

interface OrgSetupStepProps {
  onNext: (orgName: string, industry: Industry, regionName: string) => void
}

export const OrgSetupStep = ({ onNext }: OrgSetupStepProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { orgName: '', industry: 'retail', regionName: '' },
  })

  const onSubmit = (values: FormValues) => {
    onNext(values.orgName, values.industry, values.regionName)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          Set up your organization
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Tell us your organization name, industry, and primary region.
        </p>
      </div>

      <Input
        label="Organization name"
        placeholder="Acme Retail Group"
        error={errors.orgName?.message}
        {...register('orgName')}
      />

      <Select
        label="Industry"
        options={INDUSTRIES.map(i => ({ value: i, label: INDUSTRY_LABELS[i] }))}
        error={errors.industry?.message}
        {...register('industry')}
      />

      <Input
        label="Primary region"
        placeholder="Hyderabad"
        helperText="You can add more regions later."
        error={errors.regionName?.message}
        {...register('regionName')}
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
