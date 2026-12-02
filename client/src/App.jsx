import { useEffect, useState } from 'react'
import { requestJson } from './api.js'
import TicketList from './components/TicketList.jsx'
import './App.css'

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    async function load() {
      try {
        const [categories, result] = await Promise.all([
          requestJson('/api/categories', options),
          requestJson('/api/tickets', options),
        ])

        if (!controller.signal.aborted) {
          setData({ categories, tickets: result.items })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(`Не удалось загрузить данные. ${requestError.message}`)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setError('')
    setAttempt((previous) => previous + 1)
  }

  return (
    <main>
      <h1>Система регистрации обращений</h1>

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={retry}>Повторить загрузку</button>
        </div>
      )}

      {!data && !error && <p role="status">Загрузка обращений…</p>}

      {data && (
        <>
          <p>Категории: {data.categories.map((category) => category.name).join(', ')}</p>
          <h2>Обращения</h2>
          <TicketList tickets={data.tickets} />
        </>
      )}
    </main>
  )
}
