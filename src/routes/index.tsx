import { createFileRoute, Link } from '@tanstack/react-router'
import { $api } from '@/api/client'
import type { components } from '@/api/schema'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'

type AssetType = components['schemas']['AssetResponse']['type']

const assetTypeLabels: Record<AssetType, string> = {
	SECURITY: 'Security',
	CRYPTO: 'Crypto',
	COLLECTIBLE: 'Collectible',
	REAL_ESTATE: 'Real estate',
	CASH: 'Cash',
	OTHER: 'Other',
}

function formatPrice(unitPrice: string, currency: string) {
	return new Intl.NumberFormat(undefined, {
		style: 'currency',
		currency,
	}).format(Number(unitPrice))
}

function AssetListPage() {
	const { data, isPending, error } = $api.useQuery('get', '/api/v1/assets')

	if (isPending) return <p>Loading…</p>
	if (error) return <p>Failed to load assets</p>
	if (data.length === 0) return <p>No assets yet</p>

	return (
		<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{data.map((asset) => (
				<Link
					key={asset.id}
					to="/assets/$assetId"
					params={{ assetId: asset.id }}
				>
					<Card className="h-full transition-colors hover:bg-muted">
						<CardHeader>
							<CardTitle>{asset.name}</CardTitle>
							<CardDescription>{assetTypeLabels[asset.type]}</CardDescription>
						</CardHeader>
						<CardContent>
							{asset.latestPrice
								? formatPrice(asset.latestPrice.unitPrice, asset.currency)
								: 'No price yet'}
						</CardContent>
					</Card>
				</Link>
			))}
		</div>
	)
}

export const Route = createFileRoute('/')({
	component: AssetListPage,
})
