import { Bell, Heart, MessageCircle, UserPlus } from 'lucide-react'

export default function NotificationsPage() {
  return (
    <main className="main-content">
      <header className="feed-heading">
        <div>
          <span className="eyebrow">ACOMPANHE SUA REDE</span>
          <h1>Notificações</h1>
        </div>
      </header>

      <section className="empty-suggestions">
        <Bell size={34} />
        <h2>Suas atualizações aparecerão aqui</h2>
        <p>
          Esta área está preparada para receber avisos de curtidas,
          comentários e novos seguidores. A geração e o armazenamento
          dessas notificações ainda precisam ser implementados no backend.
        </p>
        <div className="notification-types">
          <span><Heart size={17} /> Curtidas</span>
          <span><MessageCircle size={17} /> Comentários</span>
          <span><UserPlus size={17} /> Novos seguidores</span>
        </div>
      </section>
    </main>
  )
}
