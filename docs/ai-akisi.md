# AI akışı

Tetikleyici: Kullanıcı Sor ekranında soru yazıp Gönder'e basar

AI işlemi: API route (/api/sor) soruyu talimat (SKILL) ve uygulamanın verisiyle (30 egzersiz kartı) Gemini'ye gönderir

Koşul: Soru boşsa veya 2000 karakterden uzunsa istek reddedilir; hata veya limit varsa kullanıcıya hata mesajı gösterilir. Tanı isteği, ağrı artışı veya acil belirti varsa yanıt kullanıcıyı fizyoterapistine / doktora yönlendirir

Çıktı: Yanıt ekranda gösterilir; her ekranda "Bu uygulama tanı koymaz, tedavi önermez" uyarısı vardır

İnsan onayı: Programa egzersiz ekleme veya kayıt silme gibi işlemlerden önce kullanıcıdan onay istenir (onay penceresi). Egzersiz kartlarının içeriğini ürün sahibi (fizyoterapi) kontrol eder

Kayıt: AI kullanım günlüğü (docs/ai-log.md) ve ölçüm dosyaları (docs/test-seti.csv vb.) docs/ altında

## İş akışı mı, ajan mı?

| Soru | Cevap |
|---|---|
| Adımlar önceden bilinir mi? | Evet |
| Adım sayısı sabit mi? | Evet |
| Hata olunca kod mu karar verir? | Evet |
| Her adım ayrı test edilebilir mi? | Evet |
| Maliyet öngörülebilir mi? | Evet |
| Hata ayıklama kolay mı? | Evet |

Karar: İş akışı. Gerekçe: Her soru aynı sabit yoldan geçer (soru → API route → Gemini → yanıt); AI kendi başına araç seçmez veya adım eklemez, kararları kod verir.
