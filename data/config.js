/* ============================================================
   إعدادات الموقع — كل حاجة بتتغير من هنا وبس
   ============================================================ */
window.SITE_CONFIG = {

  // ١) اسم البراند (الاسم المؤقت) — غيّره هنا وهيتغير في كل الموقع
  brand: "مسار ماركت",
  tagline: "بقالة ومنظفات ومستلزمات البيت",

  // ٢) رقم واتساب صاحب المتجر (بصيغة دولية من غير + ومن غير مسافات)
  whatsapp: "201000000000",
  phone: "+20 100 000 0000",

  // ٣) بيانات المتجر
  area: "بني سويف، مصر",
  address: "شارع أحمد عرابي، بني سويف — قدام مسجد النور",
  hours: "يوميًا من ٩ صباحًا لـ ١١ مساءً — الجمعة من ٢ العصر",
  hoursShort: "يوميًا ٩ ص – ١١ م",
  currency: "ج.م",

  // ٤) جوجل شيت المنتجات (للقراءة بس)
  sheetCsvUrl: "",

  // ٤ب) تبويبات جوجل شيت المنتجات (كل تبويب رابط CSV لوحده)
  sheets: {
    settings: "https://docs.google.com/spreadsheets/d/1c-XkQAYlsA-cRctrUj9enP4e-TRUbksUMi4OicJqGxQ/export?format=csv&gid=948832187",
    books: "https://docs.google.com/spreadsheets/d/1c-XkQAYlsA-cRctrUj9enP4e-TRUbksUMi4OicJqGxQ/export?format=csv&gid=2117883235",
    offers: "https://docs.google.com/spreadsheets/d/1c-XkQAYlsA-cRctrUj9enP4e-TRUbksUMi4OicJqGxQ/export?format=csv&gid=1179816764",
    coupons: "https://docs.google.com/spreadsheets/d/1c-XkQAYlsA-cRctrUj9enP4e-TRUbksUMi4OicJqGxQ/export?format=csv&gid=888421911",
    shipping: "https://docs.google.com/spreadsheets/d/1c-XkQAYlsA-cRctrUj9enP4e-TRUbksUMi4OicJqGxQ/export?format=csv&gid=1153320777"
  },

  // ٤ج) خدمة الطلبات (Apps Script) — رابط الـ /exec بعد النشر.
  //     لو فاضي: الطلبات بتتسجل على الجهاز بس والتتبع بيشتغل محليًا.
  apiUrl: "https://script.google.com/macros/s/AKfycbwPcuQc3w2JMp-MRYE60ZCtbIgfW2KU1tsaaME452ak58LHvRF845KRRAn7HdYabtDGoA/exec",

  // ٤د) كود صفحة الإدارة (بيتأكد في السكربت نفسه كمان: ADMIN_CODE في Script Properties)
  adminCode: "MASAR2027",

  // بادئة رقم الأوردر
  orderPrefix: "MKM-",

  // الفلاش سيل شغال ولا لأ (بيتقرا كمان من تبويب settings: flash_sale_enabled)
  flashSaleEnabled: true,

  // ٥) البانر
  hero: {
    eyebrow: "ماركت أونلاين",
    title: "بقالة البيت لحد بابك",
    text: "بقالة ومنظفات وعناية وألبان ومشروبات ومعلبات. اختار طلبك، والشحن بيتحسب حسب محافظتك، والتأكيد على واتساب.",
    cta: "اتفرج على المنتجات",
    chip: "شحن لكل محافظات مصر"
  },

  // ٥ب) بطاقات الأقسام (تظهر تحت البانر). cat = القسم اللي يفتح عند الضغط
  offers: [
    { tag: "الأكثر طلبًا", title: "البقالة الأساسية", sub: "زيت وأرز وسكر وشاي", cat: "بقالة" },
    { tag: "كل أسبوع", title: "منظفات البيت", sub: "غسيل وأطباق وأرضيات", cat: "منظفات" },
    { tag: "الفطار", title: "ألبان وأجبان", sub: "لبن وزبادي وجبنة", cat: "ألبان وأجبان" }
  ],

  // ٥ج) باكدجات (عروض الكمية): عدد القطع + سعر الباكدج
  bundles: [],

  // ٦) الشريط الصغير تحت البانر
  features: [
    { icon: "cash", title: "الدفع عند الاستلام", sub: "تدفع لما الطلب يوصلك" },
    { icon: "truck", title: "شحن لكل المحافظات", sub: "سعر الشحن ظاهر قبل الطلب" },
    { icon: "chat", title: "اطلب في دقيقة", sub: "الأوردر بيوصلنا جاهز على واتساب" }
  ],

  // ٧) سياسة التوصيل (السطر اللي تحت في الفوتر)
  deliveryNote: "التوصيل لكل محافظات مصر. مصاريف الشحن بتتحسب حسب المحافظة وبتتأكد معاك على واتساب قبل الشحن."
};
