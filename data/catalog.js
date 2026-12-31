/* ============================================================
   كتالوج مسار ماركت — الأقسام والمنتجات
   لتغيير منتج: عدّل السطر بتاعه. price = السعر، old = السعر قبل الخصم (اختياري).
   img = مسار الصورة جوه assets/img. stock = الكمية المتاحة (0 = خلص).
   ============================================================ */
window.CATS = [
  { id: "grocery", name: "بقالة",        sub: "أساسيات المطبخ", img: "assets/img/cat-grocery.jpg" },
  { id: "clean",   name: "منظفات",       sub: "غسيل وتنضيف",    img: "assets/img/cat-clean.jpg" },
  { id: "care",    name: "عناية",        sub: "عناية شخصية",    img: "assets/img/cat-care.jpg" },
  { id: "dairy",   name: "ألبان وأجبان", sub: "طازج كل يوم",    img: "assets/img/cat-dairy.jpg" },
  { id: "drinks",  name: "مشروبات",      sub: "ساقع وسخن",      img: "assets/img/cat-drinks.jpg" },
  { id: "cans",    name: "معلبات",       sub: "جاهز للأكل",     img: "assets/img/cat-cans.jpg" }
];

window.PRODUCTS = [
  /* ---------- بقالة ---------- */
  { id:"g1", name:"زيت عباد الشمس ١ لتر", brand:"كريستال", cat:"grocery", price:95, unit:"عبوة ١ لتر",
    desc:"زيت نقي للطبخ والقلي، طعم خفيف من غير ريحة، عبوة ١ لتر.", img:"assets/img/p-oil.jpg", stock:40 },
  { id:"g2", name:"أرز مصري ١ كجم", brand:"الدوحة", cat:"grocery", price:55, unit:"كيس ١ كجم",
    desc:"أرز حبة قصيرة مصري، بيتسوي مفلفل ومش بيلزق.", img:"assets/img/p-rice.jpg", stock:35 },
  { id:"g3", name:"سكر أبيض ١ كجم", brand:"السكر المصري", cat:"grocery", price:45, unit:"كيس ١ كجم",
    desc:"سكر ناعم معبأ، مناسب للشاي والحلويات.", img:"assets/img/p-sugar.jpg", stock:50 },
  { id:"g4", name:"مكرونة اسباجتي ٤٠٠ جم", brand:"ريجينا", cat:"grocery", price:18, old:22, unit:"كيس ٤٠٠ جم",
    desc:"مكرونة سريعة السلق، بتستوي في ٨ دقايق.", img:"assets/img/p-pasta.jpg", stock:60 },
  { id:"g5", name:"شاي العروسة ٢٥٠ جم", brand:"العروسة", cat:"grocery", price:75, unit:"علبة ٢٥٠ جم",
    desc:"شاي ناعم غامق، العبوة الاقتصادية للبيت.", img:"assets/img/p-tea.jpg", stock:30 },
  { id:"g6", name:"عسل نحل ٥٠٠ جم", brand:"النحلة", cat:"grocery", price:180, unit:"برطمان ٥٠٠ جم",
    desc:"عسل طبيعي ١٠٠٪، برطمان محكم الغلق.", img:"assets/img/p-honey.jpg", stock:14 },

  /* ---------- منظفات ---------- */
  { id:"m1", name:"مسحوق غسيل أوتوماتيك ٤ كجم", brand:"أريال", cat:"clean", price:320, old:350, unit:"كيس ٤ كجم",
    desc:"مسحوق أوتوماتيك برايحة تدوم، مناسب للغسالات الفوق أوتوماتيك.", img:"assets/img/p-detergent.jpg", stock:16 },
  { id:"m2", name:"سائل غسيل أطباق ١ لتر", brand:"فيري", cat:"clean", price:95, unit:"عبوة ١ لتر",
    desc:"بيشيل الدهون من غير ما يجفف الإيد، برايحة الليمون.", img:"assets/img/p-dishsoap.jpg", stock:22 },
  { id:"m3", name:"منظف أرضيات ٢ لتر", brand:"فلاش", cat:"clean", price:110, unit:"عبوة ٢ لتر",
    desc:"برايحة الليمون، بيلمع البلاط والسيراميك.", img:"assets/img/cat-clean.jpg", stock:18 },
  { id:"m4", name:"منظف زجاج بخّاخ ٥٠٠ مل", brand:"ويندكس", cat:"clean", price:65, unit:"بخّاخ ٥٠٠ مل",
    desc:"بيمسح الشباب والمرايا من غير خطوط.", img:"assets/img/p-glass.jpg", stock:20 },
  { id:"m5", name:"أكياس قمامة كبيرة ٣٠ كيس", brand:"كلين هوم", cat:"clean", price:45, unit:"رول ٣٠ كيس",
    desc:"بلاستيك سميك، مقاس ٧٠×٩٠ سم.", img:"assets/img/p-trash.jpg", stock:40 },
  { id:"m6", name:"مناديل مطبخ ٢ لفة", brand:"فاين", cat:"clean", price:55, unit:"٢ لفة",
    desc:"ورق ماص للتنشيف وتنضيف المطبخ.", img:"assets/img/p-tissue.jpg", stock:32 },

  /* ---------- عناية ---------- */
  { id:"p1", name:"شامبو للشعر العادي ٤٠٠ مل", brand:"هيد آند شولدرز", cat:"care", price:145, unit:"عبوة ٤٠٠ مل",
    desc:"ضد القشرة، مناسب للاستخدام اليومي.", img:"assets/img/p-shampoo.jpg", stock:20 },
  { id:"p2", name:"معجون أسنان ١٠٠ مل", brand:"سيجنال", cat:"care", price:45, unit:"أنبوب ١٠٠ مل",
    desc:"حماية من التسوس ونفس منعش يدوم.", img:"assets/img/p-toothpaste.jpg", stock:35 },
  { id:"p3", name:"صابون استحمام ٣ قطع", brand:"لوكس", cat:"care", price:60, unit:"٣ قطع",
    desc:"صابون مرطب برايحة زهور، مناسب لكل أنواع البشرة.", img:"assets/img/p-soap.jpg", stock:28 },
  { id:"p4", name:"مناديل ورقية ٢٠٠ منديل", brand:"فاين", cat:"care", price:40, unit:"علبة سحب",
    desc:"علبة سحب، ناعمة على البشرة.", img:"assets/img/p-tissuebox.jpg", stock:38 },
  { id:"p5", name:"كريم مرطب للجسم ٢٠٠ مل", brand:"نيفيا", cat:"care", price:130, unit:"عبوة ٢٠٠ مل",
    desc:"ترطيب طويل للبشرة الجافة، بيمتص بسرعة.", img:"assets/img/cat-care.jpg", stock:16 },

  /* ---------- ألبان وأجبان ---------- */
  { id:"d1", name:"لبن كامل الدسم ١ لتر", brand:"جهينة", cat:"dairy", price:42, unit:"كرتونة ١ لتر",
    desc:"لبن معقم طويل الأمد، مبرد.", img:"assets/img/p-milk.jpg", stock:30 },
  { id:"d2", name:"زبادي طبيعي ١٠٥ جم", brand:"دومتي", cat:"dairy", price:12, unit:"علبة ١٠٥ جم",
    desc:"زبادي طبيعي بدون إضافات.", img:"assets/img/p-yogurt.jpg", stock:48 },
  { id:"d3", name:"جبنة بيضاء ٥٠٠ جم", brand:"دومتي", cat:"dairy", price:95, unit:"علبة ٥٠٠ جم",
    desc:"جبنة بيضاء مالحة، مضمونة ومبردة.", img:"assets/img/p-cheese.jpg", stock:22 },
  { id:"d4", name:"بيض أبيض ٣٠ بيضة", brand:"مزارع الدلتا", cat:"dairy", price:150, old:165, unit:"كرتونة ٣٠",
    desc:"بيض طازج معبأ، كرتونة ٣٠ بيضة.", img:"assets/img/p-eggs.jpg", stock:15 },
  { id:"d5", name:"زبدة طبيعية ٢٥٠ جم", brand:"لاكتاليس", cat:"dairy", price:145, unit:"قالب ٢٥٠ جم",
    desc:"زبدة طبيعية للخبز والطبخ.", img:"assets/img/cat-dairy.jpg", stock:12 },

  /* ---------- مشروبات ---------- */
  { id:"b1", name:"عصير برتقال ١ لتر", brand:"جهينة", cat:"drinks", price:38, unit:"كرتونة ١ لتر",
    desc:"عصير برتقال طبيعي، مبرد.", img:"assets/img/p-juice.jpg", stock:26 },
  { id:"b2", name:"مياه معدنية ١.٥ لتر", brand:"نستله", cat:"drinks", price:10, unit:"زجاجة ١.٥ لتر",
    desc:"مياه معدنية طبيعية، عبوة كبيرة للبيت.", img:"assets/img/p-water.jpg", stock:80 },
  { id:"b3", name:"مياه غازية ٢ لتر", brand:"سبرايت", cat:"drinks", price:32, unit:"زجاجة ٢ لتر",
    desc:"مياه غازية بالليمون، ساقعة.", img:"assets/img/p-soda.jpg", stock:30 },
  { id:"b4", name:"نسكافيه جولد ١٠٠ جم", brand:"نسكافيه", cat:"drinks", price:185, old:200, unit:"برطمان ١٠٠ جم",
    desc:"قهوة سريعة الذوبان، برطمان زجاج.", img:"assets/img/p-coffee.jpg", stock:18 },
  { id:"b5", name:"كركديه ١٠٠ جم", brand:"حورس", cat:"drinks", price:35, unit:"كيس ١٠٠ جم",
    desc:"كركديه مجفف، يتحضر سخن أو بارد.", img:"assets/img/p-hibiscus.jpg", stock:26 },

  /* ---------- معلبات ---------- */
  { id:"k1", name:"تونة قطع ١٨٠ جم", brand:"هاينز", cat:"cans", price:65, unit:"علبة ١٨٠ جم",
    desc:"تونة في زيت الزيتون، قطع كاملة.", img:"assets/img/p-tuna.jpg", stock:30 },
  { id:"k2", name:"فول مدمس بالزيت ٤٠٠ جم", brand:"الوادي", cat:"cans", price:24, unit:"علبة ٤٠٠ جم",
    desc:"فول بالزيت والليمون، جاهز للتسخين.", img:"assets/img/p-beans.jpg", stock:40 },
  { id:"k3", name:"ذرة حلوة معلبة ٣٤٠ جم", brand:"هاينز", cat:"cans", price:32, unit:"علبة ٣٤٠ جم",
    desc:"ذرة حلوة للسلطة والطبخ.", img:"assets/img/p-corn.jpg", stock:25 },
  { id:"k4", name:"صلصة طماطم ٣٢٠ جم", brand:"هاينز", cat:"cans", price:24, unit:"برطمان ٣٢٠ جم",
    desc:"صلصة مركزة للطبخ والمعكرونة.", img:"assets/img/p-sauce.jpg", stock:38 },
  { id:"k5", name:"زيتون أخضر ٥٠٠ جم", brand:"الوادي", cat:"cans", price:38, unit:"برطمان ٥٠٠ جم",
    desc:"زيتون أخضر مخلل، برطمان محكم.", img:"assets/img/p-olives.jpg", stock:22 },
  { id:"k6", name:"مخلل خيار ٦٨٠ جم", brand:"هاينز", cat:"cans", price:42, unit:"برطمان ٦٨٠ جم",
    desc:"مخلل خيار مقرمش، طعم البيت.", img:"assets/img/cat-cans.jpg", stock:0 }
];
