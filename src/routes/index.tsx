import { createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

function AssetListPage() {
	return (
		<>
			<h1 className="text-3xl font-bold text-emerald-600">nestegg</h1>
			<Button>Add asset</Button>
		</>
	)
}

export const Route = createFileRoute('/')({
	component: AssetListPage,
})
