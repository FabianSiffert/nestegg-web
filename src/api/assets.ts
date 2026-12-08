import { useQueryClient } from '@tanstack/react-query'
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

export function useCreatePrice(assetId: string) {
	const queryClient = useQueryClient()
	return $api.useMutation('post', '/api/v1/assets/{assetId}/prices', {
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({
					queryKey: assetQueries.prices(assetId).queryKey,
				}),
				queryClient.invalidateQueries({
					queryKey: assetQueries.detail(assetId).queryKey,
				}),
				queryClient.invalidateQueries({
					queryKey: assetQueries.list().queryKey,
				}),
			]),
	})
}

export function useDeleteAsset() {
	const queryClient = useQueryClient()
	return $api.useMutation('delete', '/api/v1/assets/{assetId}', {
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: assetQueries.list().queryKey }),
	})
}
