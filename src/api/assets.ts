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
