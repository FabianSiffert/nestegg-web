import type { components } from '@/api/schema'

type ProblemDetail = components['schemas']['ProblemDetail']

const errorMessages: Record<string, string> = {
	NotBlank: 'Required',
	Size: 'Too long',
	Pattern: 'Invalid format',
	PositiveOrZero: 'Must not be negative',
	Digits: 'Too many digits',
	PastOrPresent: 'Must not be in the future',
	InvalidValue: 'Invalid value',
}

function isProblemDetail(error: unknown): error is ProblemDetail {
	return typeof error === 'object' && error !== null && 'requestId' in error
}

export function toFormErrors(error: unknown) {
	if (isProblemDetail(error) && error.errors?.length) {
		const fields: Record<string, { message: string }> = {}
		let form: string | undefined

		for (const item of error.errors) {
			const message = errorMessages[item.code] ?? 'Invalid value'
			if (item.field) {
				fields[item.field] = { message }
			} else {
				form = message
			}
		}

		return { form, fields }
	}

	const requestId = isProblemDetail(error)
		? ` (request ID ${error.requestId})`
		: ''
	return { form: `Something went wrong${requestId}`, fields: {} }
}
