import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { assetQueries } from '@/api/assets'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { formatAssetType, formatPrice } from '@/lib/format'
import { buttonVariants } from '@/components/ui/button'

function AssetListPage() {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Assets</h1>
				<Link to="/assets/new" className={buttonVariants()}>
					Add Asset
				</Link>
			</div>
			<AssetList />
		</div>
	)
}

function AssetList() {
	const { data } = useSuspenseQuery(assetQueries.list())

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
							<CardDescription>{formatAssetType(asset.type)}</CardDescription>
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
	loader: ({ context: { queryClient } }) =>
		queryClient.ensureQueryData(assetQueries.list()),
	component: AssetListPage,
})
