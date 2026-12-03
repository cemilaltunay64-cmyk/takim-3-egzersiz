# Karar Tablosu

| # | Memnun olunmayan yanıt | Teşhis (bilgi / biçim / davranış / maliyet) | Çözüm (veri / Skill / kod) | Sonuç |
| --- | --- | --- | --- | --- |
| 1 | Egzersizin nasıl yapılacağını anlatırken bazı önemli adımları eksik verdi. | Bilgi | Veri ekle: Egzersiz kartlarına uygulama adımları, tekrar sayısı ve süre bilgileri eklenmeli. | Yanıt daha eksiksiz ve doğru olur. |
| 2 | Yanıt gereğinden fazla uzun ve kullanıcının kolay anlayamayacağı şekilde ayrıntılı. | Biçim | Skill kuralı ekle: Yanıtları kısa, sade ve maddeler halinde ver. | Kullanıcı bilgiyi daha hızlı anlayabilir. |
| 3 | Kullanıcı uygulamada olmayan bir egzersizi sorduğunda doğrudan başka bir egzersiz önerdi. | Davranış | Skill kuralı ekle: Uygulamada bulunmayan bilgiler için bunu açıkça belirt ve uygulama verisi dışına çıkma. | Uygulamanın kapsamına daha iyi uyulur. |
| 4 | Bazı sorulara yanıt vermesi beklenenden uzun sürdü. | Maliyet ve hız | Kod değiştir: Gereksiz veri gönderimini azalt ve API isteğini sadeleştir. | Yanıt süresi ve kullanım maliyeti azaltılabilir. |
| 5 | Kullanıcı egzersizle ilgili basit bir soru sorduğunda cevap fazla teknik ifadeler içerdi. | Davranış | Skill kuralı ekle: Teknik terimleri mümkün olduğunca kullanma; kullanıcıya sade Türkçeyle cevap ver. | Yanıtlar hedef kullanıcı için daha anlaşılır olur. |

## İnce ayar gerekli mi?

Hayır.

Gerekçe: Tespit edilen sorunların temel nedeni modelin yeniden eğitilmesini gerektiren bir durum değildir. Sorunlar uygulamadaki verilerin geliştirilmesi, Skill kurallarının netleştirilmesi ve gerektiğinde kodun iyileştirilmesiyle çözülebilir. Bu nedenle ince ayar yerine veri, Skill ve kod üzerinde düzenleme yapmak yeterlidir.
