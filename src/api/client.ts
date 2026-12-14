
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export { API_BASE_URL }

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)

  const token = sessionStorage.getItem('skillbridge-token')

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') || ''

  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'detail' in payload
        ? String(payload.detail)
        : typeof payload === 'string' && payload
          ? payload
          : 'The request could not be completed.'

    throw new ApiError(message, response.status)
  }

  return payload as T
}

export async function apiBlob(path: string): Promise<Blob> {
  const token = sessionStorage.getItem('skillbridge-token')

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  })

  if (!response.ok) {
    throw new ApiError(
      'Could not open the requested file.',
      response.status,
    )
  }

  return response.blob()
}
