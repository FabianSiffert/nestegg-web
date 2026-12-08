import { notFound } from '@tanstack/react-router'

function getStatus(error: unknown) {
	if (
		typeof error === 'object' &&
		error !== null &&
		'status' in error &&
		typeof error.status === 'number'
	) {
		return error.status
	}
	return undefined
}

export function isClientError(error: unknown) {
	const status = getStatus(error)
	return status !== undefined && status >= 400 && status < 500
}

export function getRequestId(error: unknown) {
	if (
		typeof error === 'object' &&
		error !== null &&
		'requestId' in error &&
		typeof error.requestId === 'string'
	) {
		return error.requestId
	}
	return undefined
}

export function rethrowNotFound(error: unknown): never {
	if (getStatus(error) === 404) {
		throw notFound()
	}
	throw error
}
