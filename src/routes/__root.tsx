import type { QueryClient } from '@tanstack/react-query'
import {
	Outlet,
	createRootRouteWithContext,
	Link,
} from '@tanstack/react-router'

export const Route = createRootRouteWithContext<{
	queryClient: QueryClient
}>()({
	component: RootComponent,
})

function RootComponent() {
	return (
		<>
			<header className="border-b">
				<div className="mx-auto max-w-5xl px-6 py-4">
					<Link
						to="/"
						className="flex items-center gap-2 text-lg font-semibold"
					>
						<img src="/favicon.svg" alt="" className="size-8" />
						nestegg
					</Link>
				</div>
			</header>
			<main className="mx-auto max-w-5xl p-6">
				<Outlet />
			</main>
		</>
	)
}
