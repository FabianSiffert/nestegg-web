import {
	type ErrorComponentProps,
	Link,
	useRouter,
} from '@tanstack/react-router'
import { getRequestId } from '@/api/errors'
import { Button, buttonVariants } from '@/components/ui/button'

export function PendingState() {
	return <p className="text-muted-foreground">Loading…</p>
}

export function ErrorState({ error, reset }: ErrorComponentProps) {
	const router = useRouter()
	const requestId = getRequestId(error)

	return (
		<div className="space-y-4">
			<p>
				Something went wrong
				{requestId && (
					<span className="text-muted-foreground">
						{' '}
						(request ID {requestId})
					</span>
				)}
			</p>
			<Button
				variant="secondary"
				onClick={() => {
					reset()
					void router.invalidate()
				}}
			>
				Try again
			</Button>
		</div>
	)
}

export function NotFoundState() {
	return (
		<div className="space-y-4">
			<p>This page or asset doesn't exist.</p>
			<Link to="/" className={buttonVariants({ variant: 'secondary' })}>
				All assets
			</Link>
		</div>
	)
}
