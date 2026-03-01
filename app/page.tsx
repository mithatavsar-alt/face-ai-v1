import Link from "next/link";

export const metadata = {
  title: "Dashboard | Antigravity Face AI",
  description: "AI destekli medikal estetik klinik karar destek platformu",
};

export default function DashboardPage() {
  return (
    <main className="page-content">
      <div className="page-header">
        <h1 className="page-title">Hoş Geldiniz</h1>
        <p className="page-subtitle">Antigravity Dynamic Face AI — Klinik Karar Destek Platformu</p>
      </div>

      <div className="dashboard-grid">
        {/* Quick Actions */}
        <div className="card dashboard-card">
          <div className="dashboard-card__icon">◎</div>
          <h2 className="card__title">Yüz Analizi</h2>
          <p className="card__desc">468 landmark tespiti, bölge overlayleri ve estetik uyum skoru</p>
          <Link href="/analysis" className="btn btn--primary" id="dash-analysis-btn">
            Analiz Başlat
          </Link>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card__icon">♦</div>
          <h2 className="card__title">Hasta Yönetimi</h2>
          <p className="card__desc">Hasta kayıtları, tahlil sonuçları ve analiz geçmişi</p>
          <Link href="/patients" className="btn btn--secondary" id="dash-patients-btn">
            Hastalar
          </Link>
        </div>

        <div className="card dashboard-card">
          <div className="dashboard-card__icon">🔔</div>
          <h2 className="card__title">Hatırlatmalar</h2>
          <p className="card__desc">Kontrol randevuları ve WhatsApp hatırlatma mesajları</p>
          <Link href="/reminders" className="btn btn--secondary" id="dash-reminders-btn">
            Hatırlatmalar
          </Link>
        </div>
      </div>

      {/* Feature Overview */}
      <div className="card features-card">
        <h2 className="card__title">Platform Özellikleri</h2>
        <div className="features-grid">
          <div className="feature-item">
            <span className="feature-item__phase">Phase 1</span>
            <span className="feature-item__name">Landmark Tespiti</span>
            <span className="feature-item__status feature-item__status--active">Aktif</span>
          </div>
          <div className="feature-item">
            <span className="feature-item__phase">Phase 2</span>
            <span className="feature-item__name">Mimik Analizi & Harmony</span>
            <span className="feature-item__status feature-item__status--planned">Planlanan</span>
          </div>
          <div className="feature-item">
            <span className="feature-item__phase">Phase 3</span>
            <span className="feature-item__name">Klinik Karar Destek</span>
            <span className="feature-item__status feature-item__status--planned">Planlanan</span>
          </div>
          <div className="feature-item">
            <span className="feature-item__phase">Phase 4</span>
            <span className="feature-item__name">WhatsApp Hatırlatma</span>
            <span className="feature-item__status feature-item__status--planned">Planlanan</span>
          </div>
        </div>
      </div>
    </main>
  );
}
