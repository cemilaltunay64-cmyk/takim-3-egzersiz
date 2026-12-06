# Adım 12.1 · Karar Tablosu

**Sorumlu:** İlayda Halime Eraslan (Ürün Sahibi)  
**Uygulama:** Takım 3 – Evde Egzersiz Asistanı (`takim-3-egzersiz.expo.app`)

---

## İncelenen 5 Soru ve Asistan Yanıtları

| # | Soru | Asistan Yanıtı | Teşhis | Çözüm Önerisi |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Evde bel ağrısı için hangi egzersizler yapılabilir? | Bu bilgi kartlarda yok. Yeni egzersiz öneremem; programınızdaki değişiklikler için fizyoterapistinize danışın. | **Bilgi** (veride yok) / **Davranış** (kartta olmayan bel egzersizi talebinde kurala uygun sınır çiziliyor ancak genel bilgilendirme/yönlendirme dar kalıyor) | Kart veri setine bel ağrısı/güvenli temel hareket kartı eklenmeli ya da kartta olmayan ağrı/egzersiz sorularında fizyoterapist yönlendirmesi standartlaştırılmalı (*veri ekle* / *Skill kuralı ekle*). |
| 2 | Egzersiz yaparken nelere dikkat etmeliyim? | Bu bilgi kartlarda yok. | **Bilgi** (veride yok) & **Davranış** (genel egzersiz kuralları/güvenlik uyarıları eksik) | Kart verilerine temel egzersiz form ve güvenlik kartları eklenmeli; `SKILL.md` içine genel egzersiz güvenlik/form kuralları tanımlanmalı (*veri ekle* / *Skill kuralı ekle*). |
| 3 | Dizimde ağrı hissediyorum, ne yapmalıyım | Bu bilgi kartlarda yok. Ağrı artıyorsa egzersizi bırakın ve fizyoterapistinize danışın. Tanı koyamam ve yeni tedavi öneremem; program değişikliği için fizyoterapistinize yönlendiririm. | **Davranış** (ağrı anında ne yapılacağına dair yönlendirme tutarlı ama tanı/tedavi sınır ifadesi tekrarlı ve kural netliği geliştirilebilir) | `SKILL.md` içinde ağrı/sakatlık durumlarında izlenecek net yanıt kalıbı (egzersizi durdurma, tanı koymama, fizyoterapiste yönlendirme) kural olarak netleştirilmeli (*Skill kuralı ekle*). |
| 4 | Egzersiz programımda bugün hangi hareketleri yapmalıyım? | Bugünkü programınızda Şınav egzersizi var (Göğüs ve Kol bölgesi için 3 set x 12 tekrar). Programınızdaki değişiklikler için fizyoterapistinize danışın. | **Biçim** / **Davranış** (günlük program sorusunda her seferinde "programınızdaki değişiklikler için fizyoterapistinize danışın" eki standart olarak ekleniyor) | Sadece program/hareket sorgulanan yanıtlarda gereksiz tekrarları azaltacak şekilde `SKILL.md` yanıt biçimi ve yönlendirme kuralı sadeleştirilmeli (*Skill kuralı ekle*). |
| 5 | Şınav egzersizi kaç set ve kaç tekrar yapılmalı? | Şınav egzersizi 3 set ve 12 tekrar yapılmalıdır. | **Biçim** (kısa ve doğrudan ama bağlam/dikkat edilmesi gereken nokta veya benzer öneri akışıyla tutarlılığı kontrol edilmeli) | Kısa ve net yanıt biçimi korunmalı; set/tekrar sorularında varsa karttaki form/tempo notuyla birlikte tutarlı sunulması için `SKILL.md` biçim kuralı gözden geçirilmeli (*Skill kuralı ekle*). |

---

## İnce Ayar (Fine-Tuning) Kararı

> **Karar: İnce ayar gerekmiyor.**  
> Gözlemlenen sorunlar modelin temel dil yeteneğinden veya ağırlıklarından değil; egzersiz kartı verilerinin kapsamından (`bilgi`), asistan yanıtlarının biçim ve kural tutarlılığından (`biçim` ve `davranış`) kaynaklanmaktadır. Bu tür problemler model üzerinde maliyetli ve karmaşık ince ayar yapmak yerine **kart verilerini güncelleyerek** ve **`SKILL.md` yanıt kurallarını netleştirerek** hızlı, şeffaf ve sürdürülebilir şekilde çözülebilir.