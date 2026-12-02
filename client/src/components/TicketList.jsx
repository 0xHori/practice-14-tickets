export default function TicketList({ tickets, disabled, onToggle, onDelete }) {
  if (tickets.length === 0) {
    return <p>Обращения не найдены.</p>
  }

  return (
    <div className="ticket-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Название</th>
            <th scope="col">Категория</th>
            <th scope="col">Статус</th>
            <th scope="col">Действия</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>{ticket.title}</td>
              <td>{ticket.categoryName}</td>
              <td>{ticket.status === 'open' ? 'Открыто' : 'Закрыто'}</td>
              <td>
                <div className="ticket-actions">
                  <button type="button" disabled={disabled} onClick={() => onToggle(ticket)}>
                    {ticket.status === 'open' ? 'Закрыть' : 'Открыть'}
                  </button>
                  <button type="button" disabled={disabled} onClick={() => onDelete(ticket)}>
                    Удалить
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
