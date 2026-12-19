import { createApiClient } from './api'
import { createEndpoints } from './endpoints'

// VITE_API_URL = alamat dasar API (tanpa path endpoint), mis. https://api.example.com
export const client = createApiClient({ baseUrl: import.meta.env.VITE_API_URL })
export const api = createEndpoints(client)
export { ApiError } from './api'
