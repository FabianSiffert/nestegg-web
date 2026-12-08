import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { assetQueries, useUpdateAsset } from '@/api/assets'
import { rethrowNotFound } from '@/api/errors'
import { AssetForm } from '@/components/assets/asset-form'

function EditAssetPage() {
	const { assetId } = Route.useParams()
	const { data: asset } = useSuspenseQuery(assetQueries.detail(assetId))
	const updateAsset = useUpdateAsset(assetId)
	const navigate = useNavigate()

	const { name, type, currency, notes } = asset

	return (
		<div className="space-y-6">
			<Link
				to="/assets/$assetId"
				params={{ assetId }}
				className="text-sm text-muted-foreground hover:text-foreground"
			>
				← Back
			</Link>
			<h1 className="text-2xl font-semibold">Edit asset</h1>
			<AssetForm
				defaultValues={{ name, type, currency, notes: notes ?? '' }}
				submitLabel="Save"
				onSubmit={async (body) => {
					await updateAsset.mutateAsync({ params: { path: { assetId } }, body })
					await navigate({ to: '/assets/$assetId', params: { assetId } })
				}}
			/>
		</div>
	)
}

export const Route = createFileRoute('/assets/$assetId/edit')({
	loader: ({ context: { queryClient }, params: { assetId } }) =>
		queryClient
			.ensureQueryData(assetQueries.detail(assetId))
			.catch(rethrowNotFound),
	component: EditAssetPage,
})
