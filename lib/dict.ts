export type Lang = "tr" | "en";

export const dict = {
  en: {
    title: "ImageSEO",
    subtitle: "Inspect image SEO signals on a page.",
    footer: "by WaweUp",
    backAria: "Back to waweup.com",
    langAria: "Language",
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
    privacyLink: "Privacy",
    privacyTitle: "Privacy",
    privacy1:
      "ImageSEO fetches the page HTML you enter from its own server and analyzes it in your browser. Image files themselves are never downloaded by the server.",
    privacy2:
      "Requests are protected against access to private networks (SSRF), rate-limited and not cached. No accounts, no analytics cookies, no tracking.",
    privacy3: "Results exist only in your browser.",
    // Tool
    urlLabel: "Page URL",
    urlPlaceholder: "https://example.com/page",
    check: "Inspect",
    checking: "Inspecting…",
    errInvalid: "Please enter a valid public http(s) URL.",
    errBlocked: "This address is not allowed (private network or blocked target).",
    errNotHtml: "The URL did not return an HTML page.",
    errRateLimited: "Too many requests — please wait a moment and try again.",
    errNetwork: "The request failed. The site may be down or blocking automated requests.",
    findingsTitle: "Findings",
    imagesTitle: "Images",
    colImage: "Image",
    colAlt: "alt",
    colDims: "Size attrs",
    colFlags: "Flags",
    altMissingBadge: "missing",
    altEmptyBadge: "empty (decorative)",
    genericName: "generic name",
    opaqueName: "opaque name",
    // findings
    no_images: "No <img> elements found in the HTML. Images added purely via CSS or JavaScript are not visible to this analysis.",
    alt_all: "All {total} images have an alt attribute ({emptyAlt} empty/decorative).",
    alt_missing: "{missing} of {total} images have no alt attribute at all.",
    alt_empty: "{count} images use an empty alt (valid for decorative images).",
    no_dimensions: "{count} of {total} images lack width/height attributes — reserving space prevents layout shift (CLS).",
    dimensions_ok: "All {total} images declare width and height.",
    srcset_used: "{count} of {total} images use srcset for responsive sizing.",
    srcset_no_sizes: "{count} images use srcset without a sizes attribute.",
    no_srcset: "No responsive srcset attributes found.",
    lazy_used: "{count} of {total} images use loading=\"lazy\".",
    no_lazy: "None of the {total} images use loading=\"lazy\" — below-the-fold images benefit from it.",
    bad_filenames: "{count} images have generic or opaque filenames (e.g. IMG_1234, long hashes). Descriptive filenames help image search.",
    og_image_ok: "og:image is defined for link previews and image sharing.",
    og_image_missing: "No og:image — shared links will have no preview image.",
    sd_images: "{count} image reference(s) found in structured data (image/logo/thumbnailUrl).",
    scopeNote:
      "Analysis covers the HTML only — image files are not downloaded and no computer vision runs. CSS/JS-injected images are not visible.",
    // FAQ
    faqTitle: "Frequently asked questions",
    faqQ1: "Why does alt text matter?",
    faqA1:
      "Alt text is how screen readers describe images to visually-impaired users and how search engines understand image content. Meaningful images should have descriptive alt text; purely decorative ones should have an empty alt (alt=\"\").",
    faqQ2: "Why are width/height attributes flagged?",
    faqA2:
      "Without declared dimensions the browser cannot reserve space before the image loads, causing layout shift (CLS) — a Core Web Vitals metric. Declaring width and height (or CSS aspect-ratio) fixes it.",
    faqQ3: "What is srcset/sizes for?",
    faqA3:
      "They let the browser pick an appropriately-sized image variant for the device, saving bandwidth and improving loading performance — which also feeds into Core Web Vitals.",
    faqQ4: "Do image filenames really matter?",
    faqA4:
      "They are a small signal for image search: red-running-shoes.jpg says more than IMG_4821.jpg. Not worth mass-renaming an existing library over, but worth doing for new content.",
    faqQ5: "Is ImageSEO free?",
    faqA5:
      "Yes. ImageSEO is a free tool by WaweUp — no sign-up, no limits, and no data collection.",
  },
  tr: {
    title: "ImageSEO",
    subtitle: "Bir sayfadaki görsel SEO sinyallerini inceleyin.",
    footer: "WaweUp tarafından",
    backAria: "waweup.com'a geri dön",
    langAria: "Dil",
    themeToDark: "Koyu temaya geç",
    themeToLight: "Açık temaya geç",
    privacyLink: "Gizlilik",
    privacyTitle: "Gizlilik",
    privacy1:
      "ImageSEO, girdiğiniz sayfanın HTML'ini kendi sunucusundan getirir ve tarayıcınızda analiz eder. Görsel dosyalarının kendisi sunucu tarafından asla indirilmez.",
    privacy2:
      "İstekler özel ağlara erişime (SSRF) karşı korunur, hız sınırına tabidir ve önbelleğe alınmaz. Hesap yok, analitik çerez yok, takip yok.",
    privacy3: "Sonuçlar yalnızca tarayıcınızda bulunur.",
    // Tool
    urlLabel: "Sayfa URL'si",
    urlPlaceholder: "https://example.com/sayfa",
    check: "İncele",
    checking: "İnceleniyor…",
    errInvalid: "Lütfen geçerli, herkese açık bir http(s) URL'si girin.",
    errBlocked: "Bu adrese izin verilmiyor (özel ağ veya engellenen hedef).",
    errNotHtml: "URL bir HTML sayfası döndürmedi.",
    errRateLimited: "Çok fazla istek — lütfen biraz bekleyip tekrar deneyin.",
    errNetwork: "İstek başarısız oldu. Site kapalı olabilir veya otomatik istekleri engelliyor olabilir.",
    findingsTitle: "Bulgular",
    imagesTitle: "Görseller",
    colImage: "Görsel",
    colAlt: "alt",
    colDims: "Boyut öznit.",
    colFlags: "İşaretler",
    altMissingBadge: "eksik",
    altEmptyBadge: "boş (dekoratif)",
    genericName: "genel ad",
    opaqueName: "anlamsız ad",
    // findings
    no_images: "HTML'de <img> öğesi bulunamadı. Yalnızca CSS veya JavaScript ile eklenen görseller bu analizde görünmez.",
    alt_all: "Tüm {total} görselin alt özniteliği var ({emptyAlt} boş/dekoratif).",
    alt_missing: "{total} görselden {missing} tanesinde hiç alt özniteliği yok.",
    alt_empty: "{count} görsel boş alt kullanıyor (dekoratif görseller için geçerlidir).",
    no_dimensions: "{total} görselden {count} tanesinde width/height öznitelikleri yok — alan ayırmak düzen kaymasını (CLS) önler.",
    dimensions_ok: "Tüm {total} görsel width ve height bildiriyor.",
    srcset_used: "{total} görselden {count} tanesi duyarlı boyutlandırma için srcset kullanıyor.",
    srcset_no_sizes: "{count} görsel sizes özniteliği olmadan srcset kullanıyor.",
    no_srcset: "Duyarlı srcset özniteliği bulunamadı.",
    lazy_used: "{total} görselden {count} tanesi loading=\"lazy\" kullanıyor.",
    no_lazy: "{total} görselin hiçbiri loading=\"lazy\" kullanmıyor — ekran altı görseller bundan yararlanır.",
    bad_filenames: "{count} görselin dosya adı genel veya anlamsız (örn. IMG_1234, uzun karmalar). Açıklayıcı dosya adları görsel aramaya yardımcı olur.",
    og_image_ok: "Bağlantı önizlemeleri ve görsel paylaşımı için og:image tanımlı.",
    og_image_missing: "og:image yok — paylaşılan bağlantıların önizleme görseli olmaz.",
    sd_images: "Yapılandırılmış veride {count} görsel referansı bulundu (image/logo/thumbnailUrl).",
    scopeNote:
      "Analiz yalnızca HTML'i kapsar — görsel dosyaları indirilmez ve bilgisayarla görme çalıştırılmaz. CSS/JS ile eklenen görseller görünmez.",
    // FAQ
    faqTitle: "Sıkça sorulan sorular",
    faqQ1: "Alt metni neden önemli?",
    faqA1:
      "Alt metni, ekran okuyucuların görselleri görme engelli kullanıcılara aktarma ve arama motorlarının görsel içeriğini anlama yoludur. Anlamlı görsellerin açıklayıcı alt metni olmalı; tamamen dekoratif olanlar boş alt (alt=\"\") kullanmalıdır.",
    faqQ2: "Width/height öznitelikleri neden işaretleniyor?",
    faqA2:
      "Boyutlar bildirilmediğinde tarayıcı görsel yüklenmeden alan ayıramaz ve düzen kayması (CLS) oluşur — bu bir Core Web Vitals metriğidir. Width ve height (veya CSS aspect-ratio) bildirmek sorunu çözer.",
    faqQ3: "srcset/sizes ne işe yarar?",
    faqA3:
      "Tarayıcının cihaza uygun boyutta görsel varyantı seçmesini sağlar; bant genişliğinden tasarruf ettirir ve yükleme performansını iyileştirir — bu da Core Web Vitals'a yansır.",
    faqQ4: "Görsel dosya adları gerçekten önemli mi?",
    faqA4:
      "Görsel arama için küçük bir sinyaldir: kirmizi-kosu-ayakkabisi.jpg, IMG_4821.jpg'den daha fazlasını söyler. Mevcut bir arşivi toplu yeniden adlandırmaya değmez ama yeni içerikte uygulamaya değer.",
    faqQ5: "ImageSEO ücretsiz mi?",
    faqA5:
      "Evet. ImageSEO, WaweUp tarafından sunulan ücretsiz bir araçtır — kayıt yok, sınır yok, veri toplama yok.",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type DictKey = keyof (typeof dict)["en"];

export const FAQ_ITEMS: { q: DictKey; a: DictKey }[] = [
  { q: "faqQ1", a: "faqA1" },
  { q: "faqQ2", a: "faqA2" },
  { q: "faqQ3", a: "faqA3" },
  { q: "faqQ4", a: "faqA4" },
  { q: "faqQ5", a: "faqA5" },
];

export const PRIVACY_KEYS: DictKey[] = ["privacy1", "privacy2", "privacy3"];
