import type { components } from '@/api/schema'

export type AssetType = components['schemas']['AssetResponse']['type']

export const assetTypeLabels: Record<AssetType, string> = {
	SECURITY: 'Security',
	CRYPTO: 'Crypto',
	COLLECTIBLE: 'Collectible',
	REAL_ESTATE: 'Real estate',
	CASH: 'Cash',
	OTHER: 'Other',
}

export function formatAssetType(type: AssetType) {
	return assetTypeLabels[type]
}

export function formatPrice(value: string | number, currency: string) {
	return new Intl.NumberFormat(undefined, {
		style: 'currency',
		currency,
	}).format(Number(value))
}

export function formatDate(value: string | number) {
	return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
		new Date(value),
	)
}

export function formatDateTime(value: string | number) {
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(new Date(value))
}
