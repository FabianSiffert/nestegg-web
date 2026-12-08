import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { assetQueries, useCreatePrice, useDeleteAsset } from '@/api/assets'
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '@/components/ui/chart'
import {
	formatAssetType,
	formatDate,
	formatDateTime,
	formatPrice,
} from '@/lib/format'
import { Button, buttonVariants } from '@/components/ui/button'
import { PriceForm } from '@/components/assets/price-form'
import { PriceTable } from '@/components/assets/price-table'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

const chartConfig = {
	price: { label: 'Price', color: 'var(--chart-2)' },
} satisfies ChartConfig

function AssetDetailPage() {
	const { assetId } = Route.useParams()
	const asset = useQuery(assetQueries.detail(assetId))
	const prices = useQuery(assetQueries.prices(assetId))
	const createPrice = useCreatePrice(assetId)
	const deleteAsset = useDeleteAsset()
	const navigate = useNavigate()

	if (asset.isPending || prices.isPending) return <p>Loading…</p>
	if (asset.error?.status === 404) return <p>Asset not found</p>
	if (asset.error || prices.error) return <p>Failed to load asset</p>

	const { name, type, currency, notes } = asset.data
	const chartData = prices.data.map((price) => ({
		recordedAt: new Date(price.recordedAt).getTime(),
		price: Number(price.unitPrice),
	}))

	return (
		<div className="space-y-6">
			<Link
				to="/"
				className="text-sm text-muted-foreground hover:text-foreground"
			>
				← All assets
			</Link>
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-2xl font-semibold">{name}</h1>
					<p className="text-muted-foreground">
						{formatAssetType(type)} · {currency}
					</p>
					{notes && (
						<p className="mt-2 max-w-prose whitespace-pre-wrap">{notes}</p>
					)}
				</div>
				<div className="flex gap-2">
					<AlertDialog>
						<AlertDialogTrigger render={<Button variant="destructive" />}>
							Delete
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Delete {name}?</AlertDialogTitle>
								<AlertDialogDescription>
									This also deletes all of its prices. This cannot be undone.
								</AlertDialogDescription>
							</AlertDialogHeader>
							{deleteAsset.error && (
								<p className="text-sm text-destructive">
									Failed to delete asset
								</p>
							)}
							<AlertDialogFooter>
								<AlertDialogCancel>Cancel</AlertDialogCancel>
								<AlertDialogAction
									variant="destructive"
									disabled={deleteAsset.isPending}
									onClick={() =>
										deleteAsset.mutate(
											{ params: { path: { assetId } } },
											{ onSuccess: () => void navigate({ to: '/' }) },
										)
									}
								>
									{deleteAsset.isPending ? 'Deleting…' : 'Delete'}
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
					<Link
						to="/assets/$assetId/edit"
						params={{ assetId }}
						className={buttonVariants({ variant: 'secondary' })}
					>
						Edit
					</Link>
				</div>
			</div>
			{chartData.length === 0 ? (
				<p>No prices yet</p>
			) : (
				<ChartContainer config={chartConfig} className="h-72 w-full">
					<LineChart data={chartData} accessibilityLayer>
						<CartesianGrid vertical={false} />
						<XAxis
							dataKey="recordedAt"
							type="number"
							scale="time"
							domain={['dataMin', 'dataMax']}
							tickFormatter={formatDate}
						/>
						<YAxis
							width={80}
							tickFormatter={(value: number) => formatPrice(value, currency)}
						/>
						<ChartTooltip
							content={
								<ChartTooltipContent
									labelFormatter={(_, payload) =>
										formatDateTime(payload[0]?.payload.recordedAt)
									}
								/>
							}
						/>
						<Line dataKey="price" type="linear" stroke="var(--color-price)" />
					</LineChart>
				</ChartContainer>
			)}
			<section className="space-y-4">
				<h2 className="text-lg font-semibold">Add price</h2>
				<PriceForm
					currency={currency}
					onSubmit={(body) =>
						createPrice.mutateAsync({ params: { path: { assetId } }, body })
					}
				/>
			</section>
			{prices.data.length > 0 && (
				<section className="space-y-4">
					<h2 className="text-lg font-semibold">Price history</h2>
					<PriceTable
						assetId={assetId}
						currency={currency}
						prices={prices.data}
					/>
				</section>
			)}
		</div>
	)
}

export const Route = createFileRoute('/assets/$assetId/')({
	component: AssetDetailPage,
})
