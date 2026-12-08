import { createFileRoute, Link } from '@tanstack/react-router'

function EditAssetPage() {
	const { assetId } = Route.useParams()

	return (
		<>
			<h1 className="text-2xl font-semibold">Edit {assetId}</h1>
			<Link
				to="/"
				className="text-sm text-muted-foreground hover:text-foreground"
			>
				← All assets
			</Link>
		</>
	)
}

export const Route = createFileRoute('/assets/$assetId/edit')({
	component: EditAssetPage,
})
