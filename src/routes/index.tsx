import { createFileRoute } from '@tanstack/react-router'
import { $api } from '@/api/client'

function AssetListPage() {
	const { data, isPending, error } = $api.useQuery('get', '/api/v1/assets')

	if (isPending) return <p>Loading…</p>
	if (error) return <p>Failed to load assets</p>

	return (
		<ul>
			{data.map((asset) => (
				<li key={asset.id}>{asset.name}</li>
			))}
		</ul>
	)
}

export const Route = createFileRoute('/')({
	component: AssetListPage,
})
