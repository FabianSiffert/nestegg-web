import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { $api } from '@/api/client'

export const assetQueries = {
	list: () => $api.queryOptions('get', '/api/v1/assets'),
	detail: (assetId: string) =>
		$api.queryOptions('get', '/api/v1/assets/{assetId}', {
			params: { path: { assetId } },
		}),
	prices: (assetId: string) =>
		$api.queryOptions('get', '/api/v1/assets/{assetId}/prices', {
			params: { path: { assetId } },
		}),
}

export function useCreateAsset() {
	const queryClient = useQueryClient()
	return $api.useMutation('post', '/api/v1/assets', {
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: assetQueries.list().queryKey }),
	})
}

export function useUpdateAsset(assetId: string) {
	const queryClient = useQueryClient()
	return $api.useMutation('put', '/api/v1/assets/{assetId}', {
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({
					queryKey: assetQueries.list().queryKey,
				}),
				queryClient.invalidateQueries({
					queryKey: assetQueries.detail(assetId).queryKey,
				}),
			]),
	})
}

function invalidatePriceChange(queryClient: QueryClient, assetId: string) {
	return Promise.all([
		queryClient.invalidateQueries({
			queryKey: assetQueries.prices(assetId).queryKey,
		}),
		queryClient.invalidateQueries({
			queryKey: assetQueries.detail(assetId).queryKey,
		}),
		queryClient.invalidateQueries({
			queryKey: assetQueries.list().queryKey,
		}),
	])
}

export function useCreatePrice(assetId: string) {
	const queryClient = useQueryClient()
	return $api.useMutation('post', '/api/v1/assets/{assetId}/prices', {
		onSuccess: () => invalidatePriceChange(queryClient, assetId),
	})
}

export function useUpdatePrice(assetId: string) {
	const queryClient = useQueryClient()
	return $api.useMutation('put', '/api/v1/assets/{assetId}/prices/{priceId}', {
		onSuccess: () => invalidatePriceChange(queryClient, assetId),
	})
}

export function useDeletePrice(assetId: string) {
	const queryClient = useQueryClient()
	return $api.useMutation(
		'delete',
		'/api/v1/assets/{assetId}/prices/{priceId}',
		{
			onSuccess: () => invalidatePriceChange(queryClient, assetId),
		},
	)
}

export function useDeleteAsset(assetId: string) {
	const queryClient = useQueryClient()
	const mutation = $api.useMutation('delete', '/api/v1/assets/{assetId}', {
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: assetQueries.list().queryKey }),
	})
	const removeCachedAsset = () => {
		queryClient.removeQueries({
			queryKey: assetQueries.detail(assetId).queryKey,
		})
		queryClient.removeQueries({
			queryKey: assetQueries.prices(assetId).queryKey,
		})
	}
	return { ...mutation, removeCachedAsset }
}
