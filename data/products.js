// بيانات المنتجات المحلية (خطة بديلة لو جوجل شيت مش متاح).
// كل منتج: title, author (الماركة), category, price, desc, available, icon, qty, discount
// تضيف منتج؟ انسخ سطر وعدّل فيه، وخلي الفاصلة بينهم. أو عدّل من جوجل شيت (شوف README).
window.BOOKS = [
  // ===== بقالة =====
  {id:"g1", title:"زيت عباد الشمس ١ لتر", author:"كريستال", category:"بقالة", price:95, desc:"زيت نقي للطبخ والقلي، عبوة ١ لتر.", available:true, icon:"🫙", qty:40},
  {id:"g2", title:"أرز مصري ١ كجم", author:"الدوحة", category:"بقالة", price:55, desc:"أرز حبة قصيرة، بيتسوي مفلفل.", available:true, icon:"🍚", qty:35},
  {id:"g3", title:"سكر أبيض ١ كجم", author:"السكر المصري", category:"بقالة", price:45, desc:"سكر ناعم معبأ، مناسب للشاي والحلويات.", available:true, icon:"🧂", qty:50},
  {id:"g4", title:"مكرونة اسباجتي ٤٠٠ جم", author:"ريجينا", category:"بقالة", price:18, desc:"مكرونة سريعة السلق، معبأة.", available:true, icon:"🍝", qty:60},
  {id:"g5", title:"شاي العروسة ٢٥٠ جم", author:"العروسة", category:"بقالة", price:75, desc:"شاي ناعم غامق، العبوة الاقتصادية.", available:true, icon:"🍵", qty:30},
  {id:"g6", title:"دقيق فاخر ١ كجم", author:"خمس نجوم", category:"بقالة", price:32, desc:"دقيق منخول للمخبوزات والكيك.", available:true, icon:"🌾", qty:28},
  {id:"g7", title:"عدس أصفر ٥٠٠ جم", author:"الوادي", category:"بقالة", price:38, desc:"عدس مغسول ومجهز للطبخ.", available:true, icon:"🫘", qty:26},
  {id:"g8", title:"فول مدمس ٤٠٠ جم", author:"الوادي", category:"بقالة", price:22, desc:"فول معلب جاهز للتسخين.", available:true, icon:"🥘", qty:44},
  {id:"g9", title:"نسكافيه جولد ١٠٠ جم", author:"نسكافيه", category:"بقالة", price:185, desc:"قهوة سريعة الذوبان، برطمان زجاج.", available:true, icon:"☕", qty:18, discount:10},
  {id:"g10", title:"صلصة طماطم ٣٢٠ جم", author:"هاينز", category:"بقالة", price:24, desc:"صلصة مركزة للطبخ والمعكرونة.", available:true, icon:"🍅", qty:38},
  {id:"g11", title:"عسل نحل ٥٠٠ جم", author:"النحلة", category:"بقالة", price:180, desc:"عسل طبيعي ١٠٠٪، برطمان محكم.", available:true, icon:"🍯", qty:14},
  {id:"g12", title:"زيت زيتون بكر ٥٠٠ مل", author:"الجبل", category:"بقالة", price:230, desc:"زيت زيتون بكر ممتاز للسلطة.", available:true, icon:"🫒", qty:12},

  // ===== منظفات =====
  {id:"m1", title:"مسحوق غسيل ٤ كجم", author:"أريال", category:"منظفات", price:320, desc:"مسحوق أوتوماتيك برايحة تدوم.", available:true, icon:"🧴", qty:16},
  {id:"m2", title:"سائل غسيل أطباق ١ لتر", author:"فيري", category:"منظفات", price:95, desc:"بيشيل الدهون من غير ما يجفف الإيد.", available:true, icon:"🧽", qty:22},
  {id:"m3", title:"كلور ١ لتر", author:"كلوركس", category:"منظفات", price:38, desc:"مطهر ومعقم للأسطح والحمام.", available:true, icon:"🧪", qty:30},
  {id:"m4", title:"منظف أرضيات ٢ لتر", author:"فلاش", category:"منظفات", price:110, desc:"برايحة الليمون، بيلمع البلاط.", available:true, icon:"🪣", qty:18},
  {id:"m5", title:"منظف زجاج بخّاخ ٥٠٠ مل", author:"ويندكس", category:"منظفات", price:65, desc:"بيمسح الشباب والمرايا من غير خطوط.", available:true, icon:"🪟", qty:20},
  {id:"m6", title:"معطر أرضيات ١ لتر", author:"برفكت", category:"منظفات", price:55, desc:"ريحة تفضل في البيت لساعات.", available:true, icon:"🌸", qty:24},
  {id:"m7", title:"ملمع خشب ٥٠٠ مل", author:"برفكت", category:"منظفات", price:70, desc:"بيمسح الأتربة ويحمي الأثاث.", available:true, icon:"🪑", qty:15},
  {id:"m8", title:"صابون سائل للأيدي ٥٠٠ مل", author:"ديتول", category:"منظفات", price:80, desc:"مطهر لطيف على البشرة.", available:true, icon:"🧼", qty:26},
  {id:"m9", title:"منظف حمام بخّاخ ٧٥٠ مل", author:"هاربيك", category:"منظفات", price:75, desc:"بيشيل الجير والصدأ من السيراميك.", available:true, icon:"🚿", qty:19},
  {id:"m10", title:"أكياس قمامة كبيرة ٣٠ كيس", author:"كلين هوم", category:"منظفات", price:45, desc:"بلاستيك سميك، مقاس ٧٠×٩٠ سم.", available:true, icon:"🗑️", qty:40},
  {id:"m11", title:"مناديل مطبخ ٢ لفة", author:"فاين", category:"منظفات", price:55, desc:"ورق ماص للتنشيف وتنضيف المطبخ.", available:true, icon:"🧻", qty:32},
  {id:"m12", title:"مزيل دهون للمطبخ ٥٠٠ مل", author:"هاربيك", category:"منظفات", price:85, desc:"بيفك الدهون المتكتلة على البوتاجاز.", available:true, icon:"🔥", qty:17, discount:15},

  // ===== عناية =====
  {id:"p1", title:"شامبو للشعر العادي ٤٠٠ مل", author:"هيد آند شولدرز", category:"عناية", price:145, desc:"ضد القشرة، مناسب للاستخدام اليومي.", available:true, icon:"🧴", qty:20},
  {id:"p2", title:"معجون أسنان ١٠٠ مل", author:"سيجنال", category:"عناية", price:45, desc:"حماية من التسوس ونفس منعش.", available:true, icon:"🪥", qty:35},
  {id:"p3", title:"صابون استحمام ٣ قطع", author:"لوكس", category:"عناية", price:60, desc:"صابون مرطب برايحة زهور.", available:true, icon:"🧼", qty:28},
  {id:"p4", title:"كريم مرطب للجسم ٢٠٠ مل", author:"نيفيا", category:"عناية", price:130, desc:"ترطيب طويل للبشرة الجافة.", available:true, icon:"🫧", qty:16},
  {id:"p5", title:"مزيل عرق ٥٠ مل", author:"ريكسونا", category:"عناية", price:95, desc:"حماية ٤٨ ساعة، برايحة خفيفة.", available:true, icon:"💧", qty:22},
  {id:"p6", title:"فوط صحية ١٠ قطع", author:"فام", category:"عناية", price:35, desc:"قطن ناعم وامتصاص عالي.", available:true, icon:"🩹", qty:30},
  {id:"p7", title:"مناديل ورقية ٢٠٠ منديل", author:"فاين", category:"عناية", price:40, desc:"علبة سحب، ناعمة على البشرة.", available:true, icon:"🧻", qty:38},
  {id:"p8", title:"كريم حلاقة ٢٠٠ مل", author:"جليت", category:"عناية", price:85, desc:"رغوة كثيفة لتقليل التهيج.", available:true, icon:"🪒", qty:14},
  {id:"p9", title:"زيت شعر جوز الهند ٢٠٠ مل", author:"باراشوت", category:"عناية", price:75, desc:"ترطيب وتقوية للشعر الجاف.", available:true, icon:"🥥", qty:18},
  {id:"p10", title:"غسول وجه يومي ١٥٠ مل", author:"جارنييه", category:"عناية", price:120, desc:"بينضف البشرة الدهنية من غير جفاف.", available:true, icon:"🧖", qty:12},
  {id:"p11", title:"فرشاة أسنان متوسطة", author:"سيجنال", category:"عناية", price:25, desc:"شعيرات متوسطة بتنضف بين السنين.", available:true, icon:"🪥", qty:40},
  {id:"p12", title:"عطر جيب ٢٠ مل", author:"أمير العود", category:"عناية", price:110, desc:"ريحة شرقية ثابتة، حجم صغير.", available:true, icon:"🌸", qty:13},

  // ===== ألبان وأجبان =====
  {id:"d1", title:"لبن كامل الدسم ١ لتر", author:"جهينة", category:"ألبان وأجبان", price:42, desc:"لبن معقم طويل الأمد.", available:true, icon:"🥛", qty:30},
  {id:"d2", title:"زبادي طبيعي ١٠٥ جم", author:"دومتي", category:"ألبان وأجبان", price:12, desc:"زبادي طبيعي بدون إضافات.", available:true, icon:"🥣", qty:48},
  {id:"d3", title:"جبنة بيضاء ٥٠٠ جم", author:"دومتي", category:"ألبان وأجبان", price:95, desc:"جبنة بيضاء مالحة، مضمونة.", available:true, icon:"🧀", qty:22},
  {id:"d4", title:"جبنة رومي ٢٥٠ جم", author:"الروابي", category:"ألبان وأجبان", price:120, desc:"رومي قديم، طعم قوي.", available:true, icon:"🧀", qty:14},
  {id:"d5", title:"جبنة شيدر شرائح ٢٠٠ جم", author:"لاكتاليس", category:"ألبان وأجبان", price:110, desc:"شرائح للتوست والبرجر.", available:true, icon:"🧀", qty:18},
  {id:"d6", title:"قشطة بلدي ١٧٠ جم", author:"جهينة", category:"ألبان وأجبان", price:65, desc:"قشطة كريمية للحلويات.", available:true, icon:"🍶", qty:16},
  {id:"d7", title:"زبدة ٢٥٠ جم", author:"لاكتاليس", category:"ألبان وأجبان", price:145, desc:"زبدة طبيعية للخبز والطبخ.", available:true, icon:"🧈", qty:12},
  {id:"d8", title:"لبن رايب ١ لتر", author:"جهينة", category:"ألبان وأجبان", price:38, desc:"لبن رايب طبيعي مبرد.", available:true, icon:"🥛", qty:24},
  {id:"d9", title:"جبنة كريمي ٢٠٠ جم", author:"بوك", category:"ألبان وأجبان", price:75, desc:"جبنة كريمي سهلة الفرد.", available:true, icon:"🧀", qty:20},
  {id:"d10", title:"بيض أبيض ٣٠ بيضة", author:"مزارع الدلتا", category:"ألبان وأجبان", price:150, desc:"بيض طازج معبأ، كرتونة ٣٠.", available:true, icon:"🥚", qty:15},
  {id:"d11", title:"زبادي بالفواكه ١٠٥ جم", author:"دومتي", category:"ألبان وأجبان", price:14, desc:"زبادي بقطع الفراولة.", available:true, icon:"🍓", qty:36},
  {id:"d12", title:"حليب بودرة ٤٠٠ جم", author:"نستله", category:"ألبان وأجبان", price:190, desc:"حليب بودرة كامل الدسم.", available:false, icon:"🥛", qty:0},

  // ===== مشروبات =====
  {id:"b1", title:"مياه معدنية ١.٥ لتر", author:"بركة", category:"مشروبات", price:8, desc:"مياه طبيعية، عبوة كبيرة.", available:true, icon:"💧", qty:80},
  {id:"b2", title:"بيبسي ١.٥ لتر", author:"بيبسي", category:"مشروبات", price:30, desc:"مشروب غازي مبرد.", available:true, icon:"🥤", qty:36},
  {id:"b3", title:"عصير برتقال ١ لتر", author:"جهينة", category:"مشروبات", price:45, desc:"عصير برتقال بدون سكر مضاف.", available:true, icon:"🍊", qty:28},
  {id:"b4", title:"شاي مثلج ليمون ٣٣٠ مل", author:"ليبتون", category:"مشروبات", price:18, desc:"شاي مثلج جاهز للشرب.", available:true, icon:"🧊", qty:40},
  {id:"b5", title:"قهوة تركي ٢٠٠ جم", author:"أبو عوف", category:"مشروبات", price:120, desc:"بن محمص ومطحون للتركي.", available:true, icon:"☕", qty:18, discount:10},
  {id:"b6", title:"كابتشينو ١٠ أكياس", author:"نسكافيه", category:"مشروبات", price:95, desc:"أكياس كابتشينو سريعة التحضير.", available:true, icon:"☕", qty:22},
  {id:"b7", title:"عصير مانجا ١ لتر", author:"بيتي", category:"مشروبات", price:42, desc:"عصير مانجا مركز، يخفف بالماء.", available:true, icon:"🥭", qty:24},
  {id:"b8", title:"مشروب شعير ٣٣٠ مل", author:"شويبس", category:"مشروبات", price:15, desc:"مشروب شعير منعش.", available:true, icon:"🍺", qty:45},
  {id:"b9", title:"مياه غازية ٢ لتر", author:"سبرايت", category:"مشروبات", price:32, desc:"مياه غازية بالليمون.", available:true, icon:"🥤", qty:30},
  {id:"b10", title:"نسكافيه ٣×١ عبوة ١٠", author:"نسكافيه", category:"مشروبات", price:110, desc:"أكياس قهوة باللبن والسكر.", available:true, icon:"☕", qty:20},
  {id:"b11", title:"كركديه ١٠٠ جم", author:"حورس", category:"مشروبات", price:35, desc:"كركديه مجفف للتحضير الساخن أو البارد.", available:true, icon:"🌺", qty:26},
  {id:"b12", title:"عصير قصب معلب ١ لتر", author:"جازي", category:"مشروبات", price:28, desc:"عصير قصب طبيعي معلب.", available:true, icon:"🌾", qty:18},

  // ===== معلبات =====
  {id:"k1", title:"تونة قطع ١٨٠ جم", author:"هاينز", category:"معلبات", price:65, desc:"تونة في زيت الزيتون، قطع كاملة.", available:true, icon:"🐟", qty:30},
  {id:"k2", title:"سردين بالزيت ١٢٥ جم", author:"الوادي", category:"معلبات", price:28, desc:"سردين معلب جاهز للأكل.", available:true, icon:"🐠", qty:34},
  {id:"k3", title:"فول مدمس بالزيت ٤٠٠ جم", author:"الوادي", category:"معلبات", price:24, desc:"فول بالزيت والليمون، جاهز.", available:true, icon:"🥘", qty:40},
  {id:"k4", title:"بسلة معلبة ٤٠٠ جم", author:"الوادي", category:"معلبات", price:26, desc:"بسلة خضراء معبأة، جاهزة للطبخ.", available:true, icon:"🫛", qty:28},
  {id:"k5", title:"ذرة حلوة معلبة ٣٤٠ جم", author:"هاينز", category:"معلبات", price:32, desc:"ذرة حلوة للسلطة والطبخ.", available:true, icon:"🌽", qty:25},
  {id:"k6", title:"مشروم معلبة ٤٠٠ جم", author:"جرين لاند", category:"معلبات", price:45, desc:"مشروم مقطع جاهز للاستخدام.", available:true, icon:"🍄", qty:18},
  {id:"k7", title:"زيتون أخضر ٥٠٠ جم", author:"الوادي", category:"معلبات", price:38, desc:"زيتون أخضر مخلل، برطمان.", available:true, icon:"🫒", qty:22},
  {id:"k8", title:"مخلل خيار ٦٨٠ جم", author:"هاينز", category:"معلبات", price:42, desc:"مخلل خيار مقرمش.", available:true, icon:"🥒", qty:20},
  {id:"k9", title:"أناناس معلبة ٥٦٥ جم", author:"دول", category:"معلبات", price:55, desc:"شرائح أناناس في عصيرها.", available:true, icon:"🍍", qty:14},
  {id:"k10", title:"لانشون بقري ٢٥٠ جم", author:"حلواني", category:"معلبات", price:60, desc:"لانشون بقري مبرد، جاهز للأكل.", available:true, icon:"🥓", qty:16},
  {id:"k11", title:"كاتشب ٣٤٠ جم", author:"هاينز", category:"معلبات", price:35, desc:"كاتشب طماطم طبيعي.", available:true, icon:"🍅", qty:26},
  {id:"k12", title:"مايونيز ٥٠٠ جم", author:"هاينز", category:"معلبات", price:48, desc:"مايونيز كريمي للساندوتشات.", available:true, icon:"🥫", qty:19}
];
