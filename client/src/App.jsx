import { useEffect, useRef, useState } from 'react'
import { requestJson } from './api.js'
import TicketForm from './components/TicketForm.jsx'
import TicketList from './components/TicketList.jsx'
import './App.css'

export default function App() {
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [queryInput, setQueryInput] = useState('')
  const [statusInput, setStatusInput] = useState('')
  const [filters, setFilters] = useState({ query: '', status: '' })
  const actionInProgress = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }

    async function load() {
      try {
        const params = new URLSearchParams()
        if (filters.query) params.set('q', filters.query)
        if (filters.status) params.set('status', filters.status)

        const search = params.toString()
        const ticketsUrl = search ? `/api/tickets?${search}` : '/api/tickets'
        const [categories, result] = await Promise.all([
          requestJson('/api/categories', options),
          requestJson(ticketsUrl, options),
        ])

        if (!controller.signal.aborted) {
          setData({ categories, tickets: result.items })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setLoadError(`Не удалось загрузить данные. ${requestError.message}`)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [attempt, filters])

  function reload() {
    setLoadError('')
    setLoading(true)
    setAttempt((previous) => previous + 1)
  }

  function applyFilters(event) {
    event.preventDefault()
    if (loading || saving) return

    setLoadError('')
    setLoading(true)
    setFilters({ query: queryInput.trim(), status: statusInput })
  }

  async function changeTicket(path, method, body, errorMessage) {
    if (loading || actionInProgress.current) return false

    actionInProgress.current = true
    setSaving(true)
    setActionError('')

    try {
      const options = { method }
      if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' }
        options.body = JSON.stringify(body)
      }

      await requestJson(path, options)
      reload()
      return true
    } catch (requestError) {
      setActionError(`${errorMessage} ${requestError.message}`)
      return false
    } finally {
      actionInProgress.current = false
      setSaving(false)
    }
  }

  function createTicket(fields) {
    return changeTicket('/api/tickets', 'POST', fields, 'Не удалось добавить обращение.')
  }

  function toggleTicket(ticket) {
    const status = ticket.status === 'open' ? 'closed' : 'open'
    return changeTicket(
      `/api/tickets/${ticket.id}`, 'PATCH', { status }, 'Не удалось изменить статус.',
    )
  }

  function deleteTicket(ticket) {
    if (window.confirm(`Удалить обращение «${ticket.title}»?`)) {
      return changeTicket(
        `/api/tickets/${ticket.id}`, 'DELETE', undefined, 'Не удалось удалить обращение.',
      )
    }
  }

  const disabled = loading || saving

  return (
    <main>
      <h1>Система регистрации обращений</h1>

      {data && (
        <TicketForm categories={data.categories} disabled={disabled} onCreate={createTicket} />
      )}

      {saving && <p role="status">Выполняется запрос…</p>}
      {loading && <p role="status">Загрузка обращений…</p>}
      {actionError && <p role="alert">{actionError}</p>}

      {loadError && (
        <div role="alert">
          <p>{loadError}</p>
          <button type="button" onClick={reload}>Повторить загрузку</button>
        </div>
      )}

      {data && (
        <>
          <h2>Обращения</h2>
          <form className="ticket-form" onSubmit={applyFilters}>
            <label>
              Поиск по названию
              <input
                type="search"
                maxLength={100}
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
              />
            </label>

            <label>
              Статус
              <select value={statusInput} onChange={(event) => setStatusInput(event.target.value)}>
                <option value="">Все</option>
                <option value="open">Открытые</option>
                <option value="closed">Закрытые</option>
              </select>
            </label>

            <button type="submit" disabled={disabled}>Применить</button>
          </form>

          <p>
            Обращений в выборке: {data.tickets.length}.
            {' '}Открытых: {data.tickets.filter((ticket) => ticket.status === 'open').length}.
            {' '}Закрытых: {data.tickets.filter((ticket) => ticket.status === 'closed').length}.
          </p>
          <TicketList
            tickets={data.tickets}
            disabled={disabled}
            onToggle={toggleTicket}
            onDelete={deleteTicket}
          />
        </>
      )}
    </main>
  )
}
