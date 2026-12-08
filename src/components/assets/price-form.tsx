import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import type { components } from '@/api/schema'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { toFormErrors } from '@/lib/form-errors'
import { formatPrice } from '@/lib/format'

type PricePointRequest = components['schemas']['PricePointRequest']

function toLocalDateTime(date: Date) {
	const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
	return local.toISOString().slice(0, 16)
}

function toFormValues(price?: PricePointRequest) {
	return {
		unitPrice: price?.unitPrice ?? '',
		recordedAt: toLocalDateTime(
			price ? new Date(price.recordedAt) : new Date(),
		),
		note: price?.note ?? '',
	}
}

const priceFormSchema = z.object({
	unitPrice: z
		.string()
		.regex(/^\d{1,16}([.,]\d{1,8})?$/, 'A number ≥ 0 with at most 8 decimals'),
	recordedAt: z
		.string()
		.min(1, 'Required')
		.refine(
			(value) => new Date(value) <= new Date(),
			'Must not be in the future',
		),
	note: z.string().max(2000, 'At most 2000 characters'),
})

type PriceFormProps = {
	currency: string
	initialValues?: PricePointRequest
	submitLabel?: string
	onSubmit: (body: PricePointRequest) => Promise<unknown>
}

export function PriceForm({
	currency,
	initialValues,
	submitLabel = 'Add',
	onSubmit,
}: PriceFormProps) {
	const form = useForm({
		defaultValues: toFormValues(initialValues),
		validators: { onChange: priceFormSchema },
		onSubmit: async ({ value, formApi }) => {
			try {
				await onSubmit({
					unitPrice: value.unitPrice.replace(',', '.'),
					recordedAt: new Date(value.recordedAt).toISOString(),
					note: value.note || null,
				})
				if (!initialValues) {
					formApi.reset(toFormValues())
				}
			} catch (error) {
				formApi.setErrorMap({ onSubmit: toFormErrors(error) })
			}
		},
	})

	return (
		<form
			className="space-y-4"
			onSubmit={(e) => {
				e.preventDefault()
				void form.handleSubmit()
			}}
		>
			<div className="grid gap-4 sm:grid-cols-2">
				<form.Field name="unitPrice">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>
									Unit price ({currency})
								</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									inputMode="decimal"
									placeholder={formatPrice(0, currency)}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									aria-invalid={isInvalid}
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						)
					}}
				</form.Field>
				<form.Field name="recordedAt">
					{(field) => {
						const isInvalid =
							field.state.meta.isTouched && !field.state.meta.isValid
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Recorded at</FieldLabel>
								<div className="flex gap-2">
									<Input
										id={field.name}
										name={field.name}
										type="datetime-local"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										aria-invalid={isInvalid}
									/>
									<Button
										type="button"
										variant="secondary"
										onClick={() =>
											field.handleChange(toLocalDateTime(new Date()))
										}
									>
										Now
									</Button>
								</div>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						)
					}}
				</form.Field>
			</div>
			<form.Field name="note">
				{(field) => {
					const isInvalid =
						field.state.meta.isTouched && !field.state.meta.isValid
					return (
						<Field data-invalid={isInvalid}>
							<FieldLabel htmlFor={field.name}>Note (optional)</FieldLabel>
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
							{isSubmitting ? 'Saving…' : submitLabel}
						</Button>
					</>
				)}
			</form.Subscribe>
		</form>
	)
}
