import createClient from 'openapi-fetch'
import type { paths } from './schema'
import createQueryHooks from 'openapi-react-query'

export const api = createClient<paths>({
	baseUrl: import.meta.env.VITE_API_BASE_URL,
})

export const $api = createQueryHooks(api)
