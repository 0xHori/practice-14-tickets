import { useState } from 'react'

export default function TicketForm({ categories, disabled, onCreate }) {
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return

    const normalizedTitle = title.trim()
    const length = [...normalizedTitle].length

    if (length < 3 || length > 100) {
      setError('Введите название от 3 до 100 символов.')
      return
    }

    const selectedId = Number(categoryId)
    if (!categories.some((category) => category.id === selectedId)) {
      setError('Выберите категорию.')
      return
    }

    setError('')
    if (await onCreate({ title: normalizedTitle, categoryId: selectedId })) {
      setTitle('')
    }
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit}>
      <label>
        Название
        <input
          value={title}
          disabled={disabled}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>

      <label>
        Категория
        <select
          value={categoryId}
          disabled={disabled}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Выберите категорию</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" disabled={disabled}>Добавить</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  )
}
