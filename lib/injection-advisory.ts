// ═══════════════════════════════════════════
// Advanced Clinical Injection Advisory Engine
// ═══════════════════════════════════════════
// Restricted to Dr. Müjde — Clinical Decision Support Only

export interface InjectionInput {
    region: FacialRegion;
    severity: "mild" | "moderate" | "severe";
    muscleStrength: "weak" | "moderate" | "strong";
    volumeLoss: "low" | "moderate" | "high";
    asymmetry: "none" | "mild" | "moderate" | "significant";
    gender: "female" | "male";
    age: number;
    previousTreatment?: string;
}

export type FacialRegion =
    | "forehead"
    | "glabella"
    | "periorbital"
    | "temple"
    | "midface"
    | "nasolabial"
    | "perioral"
    | "jawline"
    | "chin"
    | "neck";

export interface InjectionAdvisory {
    input: InjectionInput;
    regionalAssessment: RegionalAssessment;
    conservativePlan: ConservativePlan;
    alternativePlan: string[];
    ageModulation: string;
    genderModulation: string;
    riskConsiderations: string[];
    confidenceScore: ConfidenceScore;
    disclaimer: string;
}

export interface RegionalAssessment {
    anatomicalInterpretation: string;
    muscleDominance: string;
    volumeDeficiency: string;
    skinElasticity: string;
    genderStructural: string;
    asymmetryAnalysis: string;
    rightLeftSeparate?: { right: string; left: string };
}

export interface ConservativePlan {
    category: "botulinum_toxin" | "ha_filler" | "combination";
    categoryTR: string;
    botoxRange?: { mild: string; moderate: string; strong: string; adjustment: string };
    fillerRange?: { mild: string; moderate: string; severe: string; adjustment: string };
    asymmetryNote?: string;
    finalNote: string;
}

export interface ConfidenceScore {
    level: "low" | "moderate" | "high";
    levelTR: string;
    factors: string[];
}

// ═══════════════════════════════════════════
// Region-specific clinical data
// ═══════════════════════════════════════════

const REGION_DATA: Record<FacialRegion, {
    nameTR: string;
    anatomy: string;
    muscles: string;
    botoxMild: string;
    botoxModerate: string;
    botoxStrong: string;
    fillerMild: string;
    fillerModerate: string;
    fillerSevere: string;
    risks: string[];
    primaryTx: "botulinum_toxin" | "ha_filler" | "combination";
}> = {
    forehead: {
        nameTR: "Alın",
        anatomy: "Frontalis kası — yatay çizgi oluşumundan sorumlu geniş yüzeyel kas",
        muscles: "Frontalis dominant. Kaş kaldırma ve yatay çizgiler.",
        botoxMild: "8–12 Ü",
        botoxModerate: "12–20 Ü",
        botoxStrong: "20–30 Ü",
        fillerMild: "0.3–0.5 ml",
        fillerModerate: "0.5–1.0 ml",
        fillerSevere: "1.0–1.5 ml",
        risks: [
            "Kaş düşmesi (ptoz) — özellikle düşük frontalis tonus varlığında",
            "Brow heaviness — aşırı doz ile kaş ağırlığı",
            "Mephistopheles kaşı — lateral doz yetersizliği",
        ],
        primaryTx: "botulinum_toxin",
    },
    glabella: {
        nameTR: "Glabella (Kaş Arası)",
        anatomy: "Corrugator supercilii ve procerus kasları — dikey ve yatay kaş arası çizgiler",
        muscles: "Corrugator supercilii (dikey çizgiler) + Procerus (yatay çizgi).",
        botoxMild: "10–15 Ü",
        botoxModerate: "15–25 Ü",
        botoxStrong: "25–35 Ü",
        fillerMild: "0.2–0.3 ml",
        fillerModerate: "0.3–0.5 ml",
        fillerSevere: "0.5–0.8 ml",
        risks: [
            "Ptoz riski — levator palpebrae etkilenmesi",
            "Supratrochlear arter — damar embolisi riski",
            "Aşırı düzleşme — ifade kaybı",
        ],
        primaryTx: "botulinum_toxin",
    },
    periorbital: {
        nameTR: "Göz Çevresi (Periorbital)",
        anatomy: "Orbicularis oculi kası — kaz ayağı çizgileri ve göz altı dinamiği",
        muscles: "Orbicularis oculi — lateral pars orbicularis dominant.",
        botoxMild: "6–10 Ü (her taraf)",
        botoxModerate: "10–15 Ü (her taraf)",
        botoxStrong: "15–20 Ü (her taraf)",
        fillerMild: "0.3–0.5 ml",
        fillerModerate: "0.5–1.0 ml",
        fillerSevere: "1.0–1.5 ml",
        risks: [
            "Diplopi — lateral rektus etkilenmesi",
            "Alt göz kapağı zayıflığı",
            "Gözyaşı drenaj bozulması",
            "Tyndall efekti (yüzeyel dolgu)",
        ],
        primaryTx: "combination",
    },
    temple: {
        nameTR: "Şakak (Temporal)",
        anatomy: "Temporalis kası ve yüzeyel temporal yağ doku kaybı",
        muscles: "Temporalis — çiğneme ile ilgili, hacim kaybı yaşlanma belirtisi.",
        botoxMild: "0 Ü",
        botoxModerate: "0 Ü",
        botoxStrong: "0 Ü",
        fillerMild: "0.5–1.0 ml (her taraf)",
        fillerModerate: "1.0–1.5 ml (her taraf)",
        fillerSevere: "1.5–2.5 ml (her taraf)",
        risks: [
            "Temporal arter — intraluminal enjeksiyon riski",
            "Derin temporal fasya perforasyonu",
            "Asimetrik hacim doldurma",
        ],
        primaryTx: "ha_filler",
    },
    midface: {
        nameTR: "Orta Yüz (Malar / Zigomatik)",
        anatomy: "Zigomatik kemik ve malar yağ doku — yüz hacminin ana destekçisi",
        muscles: "Zygomaticus major/minor — gülümseme. SMAS ve malar fat pad.",
        botoxMild: "0 Ü",
        botoxModerate: "0 Ü",
        botoxStrong: "0 Ü",
        fillerMild: "0.5–1.0 ml (her taraf)",
        fillerModerate: "1.0–2.0 ml (her taraf)",
        fillerSevere: "2.0–3.0 ml (her taraf)",
        risks: [
            "İnfraorbital arter — en ciddi vasküler risk",
            "Malar ödem (geç komplikasyon)",
            "Aşırı projeksiyon — doğal olmayan görünüm",
        ],
        primaryTx: "ha_filler",
    },
    nasolabial: {
        nameTR: "Nasolabial Oluk",
        anatomy: "Nazolabial kıvrım — derin dermis ve subkutan yağ doku kaybı ile derinleşir",
        muscles: "Levator labii superioris, zygomaticus — oluk derinleşmesi.",
        botoxMild: "0 Ü",
        botoxModerate: "0 Ü",
        botoxStrong: "0 Ü",
        fillerMild: "0.5–0.8 ml (her taraf)",
        fillerModerate: "0.8–1.2 ml (her taraf)",
        fillerSevere: "1.2–2.0 ml (her taraf)",
        risks: [
            "Fasiyal arter — en yüksek vasküler risk zonlarından biri",
            "Angüler arter dallara yakınlık",
            "Tyndall efekti (yüzeyel yerleşim)",
        ],
        primaryTx: "ha_filler",
    },
    perioral: {
        nameTR: "Dudak Çevresi (Perioral)",
        anatomy: "Orbicularis oris ve dudak vermillion — ince dermatom, yüksek hassasiyet",
        muscles: "Orbicularis oris — dudak büzme. Sigara çizgileri ve dudak kenarı çökmesi.",
        botoxMild: "2–4 Ü",
        botoxModerate: "4–6 Ü",
        botoxStrong: "6–8 Ü",
        fillerMild: "0.5–1.0 ml",
        fillerModerate: "1.0–1.5 ml",
        fillerSevere: "1.5–2.0 ml",
        risks: [
            "Labial arter — intraluminal enjeksiyon",
            "Konuşma ve yeme fonksiyon bozukluğu (aşırı botox)",
            "Dudak asimetrisi",
            "Düdük çalma zorluğu (orbicularis oris parezi)",
        ],
        primaryTx: "combination",
    },
    jawline: {
        nameTR: "Çene Hattı (Jawline)",
        anatomy: "Masseter kası ve mandibular kenar — yüz alt 1/3 konturu",
        muscles: "Masseter dominant — geniş çene, bruksizm. Platizsma etkisi.",
        botoxMild: "15–25 Ü (her taraf)",
        botoxModerate: "25–40 Ü (her taraf)",
        botoxStrong: "40–60 Ü (her taraf)",
        fillerMild: "1.0–1.5 ml (her taraf)",
        fillerModerate: "1.5–2.5 ml (her taraf)",
        fillerSevere: "2.5–4.0 ml (her taraf)",
        risks: [
            "Fasiyal sinir marjinal mandibular dal",
            "Çiğneme fonksiyon bozukluğu (aşırı masseter BTX)",
            "Filler migrasyon riski — jawline boyunca",
        ],
        primaryTx: "combination",
    },
    chin: {
        nameTR: "Çene Ucu (Mentum)",
        anatomy: "Mentalis kası ve mandibula anterior — çene projeksiyonu ve portakal kabuğu",
        muscles: "Mentalis — çene büzüşmesi, portakal kabuğu (peau d'orange).",
        botoxMild: "4–6 Ü",
        botoxModerate: "6–10 Ü",
        botoxStrong: "10–14 Ü",
        fillerMild: "0.5–1.0 ml",
        fillerModerate: "1.0–1.5 ml",
        fillerSevere: "1.5–2.5 ml",
        risks: [
            "Mental sinir hasarı",
            "Labiomental sulkus deformasyonu",
            "Alt dudak his kaybı",
        ],
        primaryTx: "combination",
    },
    neck: {
        nameTR: "Boyun (Platysma)",
        anatomy: "Platysma kası — vertikal bantlar ve boyun konturü",
        muscles: "Platysma — boyun bantları, Nefertiti lift kandidatı.",
        botoxMild: "15–25 Ü (toplam)",
        botoxModerate: "25–40 Ü (toplam)",
        botoxStrong: "40–60 Ü (toplam)",
        fillerMild: "0 ml",
        fillerModerate: "0 ml",
        fillerSevere: "0 ml",
        risks: [
            "Disfaji (yutma güçlüğü) — derin enjeksiyon riski",
            "Disartri — konuşma zorluğu",
            "Boyun fleksör zayıflığı",
        ],
        primaryTx: "botulinum_toxin",
    },
};

// ═══════════════════════════════════════════
// Age-based modulation
// ═══════════════════════════════════════════

function getAgeModulation(age: number): string {
    if (age < 30) return "20–30 yaş: Preventif minimal dozlama. Aşırı düzeltmeden kaçının. Dinamik çizgi önleme odaklı.";
    if (age < 45) return "30–45 yaş: Dengeli dinamik kontrol + hacim desteği. Doğal ifade korunmalı.";
    if (age < 60) return "45–60 yaş: Yapısal destek öncelikli + konservatif toksin. Volumetrik restorasyona odaklanın.";
    return "60+ yaş: Destek ve kaldırma odaklı. Agresif kas paralizi yerine konservatif yaklaşım. Deri elastikiyeti düşük — overcorrection riski yüksek.";
}

// ═══════════════════════════════════════════
// Gender-based modulation
// ═══════════════════════════════════════════

function getGenderModulation(gender: "female" | "male"): string {
    if (gender === "female") {
        return "Kadın: Kaş arkını koruyun, kaş düzleşmesinden kaçının. Daha yumuşak çene hattı konturu. İnce kas paternlerinde konservatif dağılım.";
    }
    return "Erkek: Düz kaş korunmalı, feminizasyondan kaçının. Güçlü mandibular tanım. Kas kütlesi fazla — standart dozlar %10–20 artırılabilir.";
}

// ═══════════════════════════════════════════
// Main advisory generator
// ═══════════════════════════════════════════

export function generateInjectionAdvisory(input: InjectionInput): InjectionAdvisory {
    const region = REGION_DATA[input.region];

    // Regional Assessment
    const elasticity = input.age < 35 ? "İyi — kollajen yoğunluğu yeterli"
        : input.age < 50 ? "Orta — erken elastikiyet kaybı başlamış"
            : "Düşük — belirgin elastikiyet kaybı, ince dermatom";

    const genderStructural = input.gender === "female"
        ? "İnce kemik yapısı, daha az kas kütlesi, ince dermal tabaka"
        : "Belirgin kemik yapısı, yüksek kas kütlesi, kalın dermal tabaka";

    let asymmetryAnalysis = "Asimetri tespit edilmedi. Bilateral simetrik tedavi planlanabilir.";
    let rightLeftSeparate: { right: string; left: string } | undefined;

    if (input.asymmetry !== "none") {
        asymmetryAnalysis = `${input.asymmetry === "mild" ? "Hafif" : input.asymmetry === "moderate" ? "Orta" : "Belirgin"} asimetri tespit edildi. Sağ/sol ayrı değerlendirme önerilir.`;
        rightLeftSeparate = {
            right: "Sağ taraf — standart doz planı uygulanabilir",
            left: `Sol taraf — ${input.asymmetry === "significant" ? "yüksek" : "hafif"} düzeltme gereksinimi, doz ayarlama önerilir`,
        };
    }

    // Conservative Plan
    const botoxAdj = input.gender === "male" && input.muscleStrength === "strong"
        ? "Erkek hastada güçlü kas yapısı — standart dozlara %10–20 ekleme değerlendirilebilir."
        : input.age > 50
            ? "50 yaş üstü — agresif frontalis zayıflatmasından kaçının."
            : input.gender === "female" && input.muscleStrength === "weak"
                ? "İnce kadın kas paterni — konservatif dağılım önerilir."
                : "Standart doz aralığı uygundur.";

    const fillerAdj = input.gender === "male" && input.region === "jawline"
        ? "Erkek çene hattı daha yüksek projeksiyon hacmi gerektirir."
        : input.age > 55
            ? "Yaşlı hastada önce yapısal destek, sonra yüzeyel düzeltme."
            : input.asymmetry !== "none"
                ? "Asimetri düzeltmesi için diferansiyel hacim (R/L) gerekebilir."
                : "Standart hacim aralığı uygundur.";

    const conservativePlan: ConservativePlan = {
        category: region.primaryTx,
        categoryTR: region.primaryTx === "botulinum_toxin" ? "Botulinum Toksin"
            : region.primaryTx === "ha_filler" ? "HA Dolgu"
                : "Kombinasyon (Toksin + Dolgu)",
        botoxRange: {
            mild: region.botoxMild,
            moderate: region.botoxModerate,
            strong: region.botoxStrong,
            adjustment: botoxAdj,
        },
        fillerRange: {
            mild: region.fillerMild,
            moderate: region.fillerModerate,
            severe: region.fillerSevere,
            adjustment: fillerAdj,
        },
        asymmetryNote: input.asymmetry !== "none"
            ? "Asimetri varlığında sağ/sol ayrı doz aralıkları değerlendirilmelidir."
            : undefined,
        finalNote: "Kesin hacim ve ünite dağılımı Dr. Müjde tarafından belirlenmelidir.",
    };

    // Alternative Plan
    const alternativePlan: string[] = [];
    if (region.primaryTx === "botulinum_toxin") {
        alternativePlan.push("Tek modalite yerine toksin + düşük hacim dolgu kombinasyonu değerlendirilmeli");
    } else if (region.primaryTx === "ha_filler") {
        alternativePlan.push("Hacim restorasyonu öncesi yapısal değerlendirme (kemik rezorpsiyon analizi)");
    }
    alternativePlan.push("Çoklu seans ile kademeli düzeltme — ilk seansta düşük doz, 2 hafta sonra ince ayar");
    if (input.asymmetry !== "none") {
        alternativePlan.push("Asimetri düzeltmesi için tek seans yerine kademeli yaklaşım önerilir");
    }
    if (input.severity === "severe") {
        alternativePlan.push("Yapısal düzeltme önce, yüzeyel düzeltme sonra — iki aşamalı tedavi planı");
    }

    // Risk Considerations
    const riskConsiderations = [...region.risks];
    if (input.asymmetry === "significant") {
        riskConsiderations.push("Belirgin asimetri — overcorrection riski yüksek, konservatif başlangıç önerilir");
    }
    if (input.age > 60) {
        riskConsiderations.push("60+ yaş — doku iyileşme kapasitesi azalmış, komplikasyon riski artmış");
    }

    // Confidence Score
    const confidenceFactors: string[] = [];
    let confidenceLevel: "low" | "moderate" | "high" = "high";

    if (input.asymmetry === "significant") {
        confidenceLevel = "low";
        confidenceFactors.push("Belirgin asimetri — karmaşık planlama gerektirir");
    } else if (input.asymmetry === "moderate") {
        confidenceLevel = "moderate";
        confidenceFactors.push("Orta düzey asimetri — dikkatli doz ayarı gerektirir");
    }

    if (input.age > 60) {
        if (confidenceLevel === "high") confidenceLevel = "moderate";
        confidenceFactors.push("İleri yaş — doku kalitesi değişkenliği");
    }

    if (!input.previousTreatment) {
        confidenceFactors.push("Önceki tedavi bilgisi mevcut değil");
    } else {
        confidenceFactors.push("Önceki tedavi geçmişi mevcut — bilgilendirilmiş planlama");
    }

    if (confidenceFactors.length === 0) {
        confidenceFactors.push("Yeterli veri — güvenilir değerlendirme");
    }

    const confidenceLabelTR = confidenceLevel === "high" ? "Yüksek" : confidenceLevel === "moderate" ? "Orta" : "Düşük";

    return {
        input,
        regionalAssessment: {
            anatomicalInterpretation: region.anatomy,
            muscleDominance: region.muscles,
            volumeDeficiency: `Hacim kaybı: ${input.volumeLoss === "low" ? "düşük" : input.volumeLoss === "moderate" ? "orta" : "yüksek"} — ${region.nameTR} bölgesinde ${input.volumeLoss === "high" ? "belirgin restorasyon gereksinimi" : "minimal müdahale yeterli olabilir"}`,
            skinElasticity: elasticity,
            genderStructural: genderStructural,
            asymmetryAnalysis,
            rightLeftSeparate,
        },
        conservativePlan,
        alternativePlan,
        ageModulation: getAgeModulation(input.age),
        genderModulation: getGenderModulation(input.gender),
        riskConsiderations,
        confidenceScore: {
            level: confidenceLevel,
            levelTR: confidenceLabelTR,
            factors: confidenceFactors,
        },
        disclaimer: "Bu sistem yalnızca klinik değerlendirmeyi destekler. Tıbbi teşhis, reçete veya zorunlu dozaj sağlamaz. Tüm tedavi planlama kararları Dr. Müjde'nin mesleki sorumluluğundadır.",
    };
}
