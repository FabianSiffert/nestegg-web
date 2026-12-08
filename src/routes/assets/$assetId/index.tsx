import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { assetQueries, useCreatePrice } from '@/api/assets'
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
import { buttonVariants } from '@/components/ui/button'
import { PriceForm } from '@/components/assets/price-form'

const chartConfig = {
	price: { label: 'Price', color: 'var(--chart-2)' },
} satisfies ChartConfig

function AssetDetailPage() {
	const { assetId } = Route.useParams()
	const asset = useQuery(assetQueries.detail(assetId))
	const prices = useQuery(assetQueries.prices(assetId))
	const createPrice = useCreatePrice(assetId)

	if (asset.isPending || prices.isPending) return <p>Loading…</p>
	if (asset.error?.status === 404) return <p>Asset not found</p>
	if (asset.error || prices.error) return <p>Failed to load asset</p>

	const { name, type, currency } = asset.data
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
				</div>
				<Link
					to="/assets/$assetId/edit"
					params={{ assetId }}
					className={buttonVariants({ variant: 'secondary' })}
				>
					Edit
				</Link>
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
			<PriceForm
				onSubmit={(body) =>
					createPrice.mutateAsync({ params: { path: { assetId } }, body })
				}
			/>
		</div>
	)
}

export const Route = createFileRoute('/assets/$assetId/')({
	component: AssetDetailPage,
})
