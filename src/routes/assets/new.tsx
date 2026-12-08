import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useCreateAsset } from '@/api/assets'
import { AssetForm } from '@/components/assets/asset-form'

function NewAssetPage() {
	const createAsset = useCreateAsset()
	const navigate = useNavigate()

	return (
		<div className="space-y-6">
			<Link
				to="/"
				className="text-sm text-muted-foreground hover:text-foreground"
			>
				← All assets
			</Link>
			<h1 className="text-2xl font-semibold">Add asset</h1>
			<AssetForm
				defaultValues={{
					name: '',
					type: 'COLLECTIBLE',
					currency: 'EUR',
					notes: '',
				}}
				submitLabel="Create"
				onSubmit={async (body) => {
					const asset = await createAsset.mutateAsync({ body })
					await navigate({
						to: '/assets/$assetId',
						params: { assetId: asset.id },
					})
				}}
			/>
		</div>
	)
}

export const Route = createFileRoute('/assets/new')({
	component: NewAssetPage,
})
