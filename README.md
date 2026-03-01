# Antigravity Dynamic Face AI

> AI destekli medikal estetik klinik karar destek platformu — Dr. Müjde Ocak

## 🎯 Genel Bakış

Antigravity Dynamic Face AI, medikal estetik klinikleri için geliştirilmiş bir klinik karar destek sistemidir. MediaPipe yüz landmark tespiti, mimik analizi, estetik uyum skoru ve tahlil risk değerlendirmesini tek bir platformda birleştirir.

## 🏗 Mimari

```
antigravity-face-ai/
├── app/                    # Next.js 16 App Router
│   ├── page.tsx            # Dashboard
│   ├── analysis/           # Yüz analizi sayfası
│   ├── patients/           # Hasta yönetimi
│   ├── reminders/          # Hatırlatma sistemi
│   └── api/                # API routes
│       ├── metrics/        # Analiz metrikleri
│       ├── patients/       # Hasta CRUD
│       ├── labs/           # Tahlil kayıt
│       ├── analysis/       # Claude AI klinik not
│       └── reminders/      # Hatırlatma CRUD
├── components/
│   ├── face/               # Yüz analizi bileşenleri
│   ├── clinical/           # Klinik bileşenler
│   ├── reminders/          # Hatırlatma bileşenleri
│   └── shared/             # Ortak UI
├── lib/                    # İş mantığı
│   ├── face-landmarker.ts  # MediaPipe entegrasyonu
│   ├── quality.ts          # Kalite kontrolü
│   ├── mimic-analysis.ts   # Mimik analiz motoru
│   ├── harmony-calculator.ts # Estetik uyum skoru
│   ├── lab-risk-engine.ts  # Tahlil risk değerlendirme
│   ├── age-gender-norms.ts # Yaş-cinsiyet normları
│   ├── reminder-engine.ts  # Hatırlatma motoru
│   └── whatsapp-templates.ts # WhatsApp mesajları
└── data/                   # Referans verileri
    ├── lab-reference-ranges.json
    ├── normative-references.json
    └── reminder-templates.json
```

## 🚀 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusu
npm run dev

# Production build
npm run build
```

Uygulama `http://localhost:3000` adresinde çalışır.

## 📦 Fazlar

### Phase 1: Foundation ✅

- Next.js 16 + TypeScript + Tailwind CSS
- MediaPipe 468 nokta yüz landmark tespiti
- Dark glassmorphism UI tasarım sistemi
- Kalite kontrolü (yüz sayısı, çözünürlük, parlaklık)

### Phase 2: Intelligence ✅

- 5-poz dinamik mimik yakalama (nötr, gülümseme, kaş kaldırma, kaş çatma, dudak büzme)
- Bölgesel delta hesaplama ve asimetri analizi
- 4-bileşenli Estetik Uyum Skoru (simetri %30 + oranlar %30 + denge %20 + kontur %20)
- Poz karşılaştırma görünümü

### Phase 3: Clinical Decision Support ✅

- Hasta kayıt ve yönetim sistemi
- 14 tahlil testi referans aralığı (TSH, D vitamini, Ferritin, INR, CRP...)
- Risk değerlendirme motoru (⛔ Kritik / ⚠ Dikkat / ✓ Normal)
- Yaş-cinsiyet normları ile percentil karşılaştırma
- Claude AI destekli klinik not oluşturma

### Phase 4: Communication ✅

- 6 hatırlatma şablonu (kontrol, tahlil, seans, özel)
- WhatsApp mesaj oluşturucu ve link jeneratörü
- Hatırlatma takip sistemi (bekleyen / gönderildi / tamamlandı / iptal)

### Phase 5: Polish ✅

- Error boundary ile hata yönetimi
- KVKK aydınlatma metni ve onam banner'ı
- Tıbbi disclaimer yerleşim doğrulaması

## ⚕ Güvenlik & Gizlilik

- **Client-side inference**: MediaPipe yüz analizi tamamen tarayıcıda çalışır
- **KVKK uyumu**: 6698 sayılı kanun kapsamında aydınlatma metni
- **Veri izolasyonu**: Hasta verileri `data/` klasöründe yerel dosya olarak saklanır
- **Disclaimer**: Her analiz sayfasında tıbbi sorumluluk reddi

## 🔧 Teknolojiler

| Teknoloji | Versiyon | Kullanım |
|-----------|----------|----------|
| Next.js | 16.1.6 | Framework |
| TypeScript | 5.x | Tip güvenliği |
| MediaPipe | 0.10.x | Yüz landmark tespiti |
| Claude AI | Sonnet 4 | Klinik not oluşturma (opsiyonel) |

## 📝 Lisans

Bu proje Dr. Müjde Ocak Estetik Kliniği için özel olarak geliştirilmiştir.

---

> ⚕️ Bu sistem klinik karar destek amaçlıdır. Tıbbi teşhis, tedavi önerisi veya ürün/doz tavsiyesi içermez. Tüm kararlar hekim sorumluluğundadır.
