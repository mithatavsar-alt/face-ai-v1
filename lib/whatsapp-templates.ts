// ═══════════════════════════════════════════
// WhatsApp Message Templates
// ═══════════════════════════════════════════

export function generateWhatsAppLink(phone: string, message: string): string {
    // Normalize phone number (remove spaces, dashes; ensure country code)
    let normalized = phone.replace(/[\s\-\(\)]/g, "");
    if (normalized.startsWith("0")) {
        normalized = "90" + normalized.slice(1); // Turkey country code
    }
    if (!normalized.startsWith("+")) {
        normalized = "+" + normalized;
    }

    const encoded = encodeURIComponent(message);
    return `https://wa.me/${normalized.replace("+", "")}?text=${encoded}`;
}

export function generateWhatsAppMessage(
    patientName: string,
    messageBody: string
): string {
    return messageBody;
}

// Quick message templates
export const QUICK_MESSAGES = {
    appointment_confirm: (name: string, date: string, time: string) =>
        `Sayın ${name}, ${date} tarihli saat ${time} randevunuz onaylanmıştır. Sağlıklı günler dileriz. — Dr. Müjde Ocak Estetik`,

    appointment_cancel: (name: string, date: string) =>
        `Sayın ${name}, ${date} tarihli randevunuz iptal edilmiştir. Yeni randevu için bizimle iletişime geçebilirsiniz. — Dr. Müjde Ocak Estetik`,

    lab_reminder: (name: string, tests: string[]) =>
        `Sayın ${name}, aşağıdaki tahlilleri yaptırmanız gerekmektedir:\n${tests.map((t) => `• ${t}`).join("\n")}\nSonuçlarınızı bize iletmeyi unutmayınız. — Dr. Müjde Ocak Estetik`,

    post_procedure: (name: string, procedure: string) =>
        `Sayın ${name}, bugün yapılan ${procedure} işleminiz başarıyla tamamlanmıştır.\n\n📋 İşlem sonrası talimatlar:\n• İlk 24 saat bölgeye dokunmayın\n• 48 saat yoğun egzersizden kaçının\n• Bol su tüketin\n• Güneş koruyucu kullanın\n\nHerhangi bir sorunuz olursa bize ulaşın. — Dr. Müjde Ocak Estetik`,

    pre_procedure: (name: string, date: string) =>
        `Sayın ${name}, ${date} tarihli işleminiz için hazırlık bilgileri:\n\n📋 İşlem öncesi:\n• 1 hafta önce aspirin/kan sulandırıcı kullanmayın\n• İşlem günü makyajsız gelin\n• Bol su tüketin\n• Aç karnına gelmenize gerek yoktur\n\nSorularınız için bize ulaşın. — Dr. Müjde Ocak Estetik`,

    thank_you: (name: string) =>
        `Sayın ${name}, kliniğimizi tercih ettiğiniz için teşekkür ederiz. Memnuniyetiniz bizim için çok değerli. İyi günler dileriz. 🙏 — Dr. Müjde Ocak Estetik`,
};
