export async function requestJson(path, options) {
  const response = await fetch(path, options)

  if (response.status === 204) return null

  if (!response.ok) {
    throw new Error(`Сервер вернул HTTP ${response.status}`)
  }

  return response.json()
}
