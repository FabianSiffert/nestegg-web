import { createFileRoute } from '@tanstack/react-router'

function AssetDetailPage() {
	const { assetId } = Route.useParams()

	return <p>{assetId}</p>
}

export const Route = createFileRoute('/assets/$assetId')({
	component: AssetDetailPage,
})
