import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { type AssetType, assetTypeLabels } from '@/lib/format'
import { Textarea } from '@/components/ui/textarea'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { $api } from '@/api/client'
import { toFormErrors } from '@/lib/form-errors'

const assetFormSchema = z.object({
	name: z.string().trim().min(1, 'Required').max(200, 'At most 200 characters'),
	type: z.enum([
		'SECURITY',
		'CRYPTO',
		'COLLECTIBLE',
		'REAL_ESTATE',
		'CASH',
		'OTHER',
	]),
	currency: z.string().regex(/^[A-Z]{3}$/, 'Three uppercase letters, e.g. EUR'),
	notes: z.string().max(2000, 'At most 2000 characters'),
})

function NewAssetPage() {
	const createAsset = $api.useMutation('post', '/api/v1/assets')
	const queryClient = useQueryClient()
	const navigate = useNavigate()
	const form = useForm({
		defaultValues: {
			name: '',
			type: 'COLLECTIBLE' as AssetType,
			currency: 'EUR',
			notes: '',
		},
		validators: {
			onChange: assetFormSchema,
		},
		onSubmit: async ({ value, formApi }) => {
			try {
				const asset = await createAsset.mutateAsync({
					body: {
						...value,
						name: value.name.trim(),
						notes: value.notes || null,
					},
				})
				await queryClient.invalidateQueries({
					queryKey: ['get', '/api/v1/assets'],
				})
				await navigate({
					to: '/assets/$assetId',
					params: { assetId: asset.id },
				})
			} catch (error) {
				formApi.setErrorMap({ onSubmit: toFormErrors(error) })
			}
		},
	})

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-semibold">New asset</h1>
			<form
				className="space-y-4"
				onSubmit={(e) => {
					e.preventDefault()
					void form.handleSubmit()
				}}
			>
				<form.Field name="name">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Name</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									aria-invalid={isInvalid}
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						)
					}}
				</form.Field>
				<form.Field name="type">
					{(field) => (
						<Field>
							<FieldLabel htmlFor={field.name}>Type</FieldLabel>
							<Select
								items={assetTypeLabels}
								value={field.state.value}
								onValueChange={(value) => {
									if (value) field.handleChange(value)
								}}
							>
								<SelectTrigger id={field.name} className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{Object.entries(assetTypeLabels).map(([value, label]) => (
										<SelectItem key={value} value={value}>
											{label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</Field>
					)}
				</form.Field>
				<form.Field name="currency">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Currency</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									placeholder="EUR"
									maxLength={3}
									onBlur={field.handleBlur}
									onChange={(e) =>
										field.handleChange(e.target.value.toUpperCase())
									}
									aria-invalid={isInvalid}
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						)
					}}
				</form.Field>
				<form.Field name="notes">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Notes (optional)</FieldLabel>
								<Textarea
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									aria-invalid={isInvalid}
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						)
					}}
				</form.Field>
				<form.Subscribe
					selector={(state) =>
						[state.errorMap.onSubmit, state.isSubmitting] as const
					}
				>
					{([submitError, isSubmitting]) => (
						<>
							{typeof submitError === 'string' && (
								<FieldError>{submitError}</FieldError>
							)}
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? 'Creating…' : 'Create'}
							</Button>
						</>
					)}
				</form.Subscribe>
			</form>
		</div>
	)
}

export const Route = createFileRoute('/assets/new')({
	component: NewAssetPage,
})
