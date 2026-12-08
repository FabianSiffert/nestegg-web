import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeletePrice, useUpdatePrice } from '@/api/assets'
import type { components } from '@/api/schema'
import { PriceForm } from '@/components/assets/price-form'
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
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import { formatDateTime, formatPrice } from '@/lib/format'

type PricePoint = components['schemas']['PricePointResponse']

type PriceTableProps = {
	assetId: string
	currency: string
	prices: PricePoint[]
}

export function PriceTable({ assetId, currency, prices }: PriceTableProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Recorded at</TableHead>
					<TableHead className="text-right">Unit price</TableHead>
					<TableHead>Note</TableHead>
					<TableHead>
						<span className="sr-only">Actions</span>
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{prices.toReversed().map((price) => (
					<TableRow key={price.id}>
						<TableCell>{formatDateTime(price.recordedAt)}</TableCell>
						<TableCell className="text-right tabular-nums">
							{formatPrice(price.unitPrice, currency)}
						</TableCell>
						<TableCell className="text-muted-foreground">
							{price.note}
						</TableCell>
						<TableCell className="text-right">
							<EditPriceDialog
								assetId={assetId}
								currency={currency}
								price={price}
							/>
							<DeletePriceDialog
								assetId={assetId}
								currency={currency}
								price={price}
							/>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}

type PriceActionProps = {
	assetId: string
	currency: string
	price: PricePoint
}

function EditPriceDialog({ assetId, currency, price }: PriceActionProps) {
	const [open, setOpen] = useState(false)
	const updatePrice = useUpdatePrice(assetId)

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button variant="ghost" size="icon-sm" aria-label="Edit price" />
				}
			>
				<Pencil />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Edit price</DialogTitle>
				</DialogHeader>
				<PriceForm
					currency={currency}
					initialValues={price}
					submitLabel="Save"
					onSubmit={async (body) => {
						await updatePrice.mutateAsync({
							params: { path: { assetId, priceId: price.id } },
							body,
						})
						setOpen(false)
					}}
				/>
			</DialogContent>
		</Dialog>
	)
}

function DeletePriceDialog({ assetId, currency, price }: PriceActionProps) {
	const deletePrice = useDeletePrice(assetId)

	return (
		<AlertDialog>
			<AlertDialogTrigger
				render={
					<Button variant="ghost" size="icon-sm" aria-label="Delete price" />
				}
			>
				<Trash2 />
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete this price?</AlertDialogTitle>
					<AlertDialogDescription>
						{formatPrice(price.unitPrice, currency)} recorded{' '}
						{formatDateTime(price.recordedAt)}.
					</AlertDialogDescription>
				</AlertDialogHeader>
				{deletePrice.error && (
					<p className="text-sm text-destructive">Failed to delete price</p>
				)}
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction
						variant="destructive"
						disabled={deletePrice.isPending}
						onClick={() =>
							deletePrice.mutate({
								params: { path: { assetId, priceId: price.id } },
							})
						}
					>
						{deletePrice.isPending ? 'Deleting…' : 'Delete'}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	)
}
