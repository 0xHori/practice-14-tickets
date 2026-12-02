export default function TicketList({ tickets }) {
  if (tickets.length === 0) {
    return <p>Обращения не найдены.</p>
  }

  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Название</th>
          <th scope="col">Категория</th>
          <th scope="col">Статус</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((ticket) => (
          <tr key={ticket.id}>
            <td>{ticket.title}</td>
            <td>{ticket.categoryName}</td>
            <td>{ticket.status === 'open' ? 'Открыто' : 'Закрыто'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
