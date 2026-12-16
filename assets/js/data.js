/* بريق — بيانات البداية (Seed)
   المنتجات والأقسام والأوردرات التجريبية.
   الأسعار والبيانات تجريبية للعرض فقط — تتعدل كلها من لوحة التحكم. */
(function () {
  const day = 24 * 60 * 60 * 1000;
  const iso = (offsetDays) => new Date(Date.now() - offsetDays * day).toISOString();

  window.BAREEQ_SEED = {
    settings: {
      storeName: 'بريق',
      latin: 'BAREEQ',
      tagline: 'عطور ومستحضرات فاخرة',
      whatsapp: '201000000000',
      shipping: 60,
      freeOver: 2500,
      currency: 'ج.م'
    },

    categories: [
      {
        id: 'perfumes',
        name: 'العطور',
        image: 'images/products/p05.jpg',
        desc: 'شرقية وفرنسية، ثبات يدوم اليوم كله.'
      },
      {
        id: 'makeup',
        name: 'المكياج',
        image: 'images/products/p01.jpg',
        desc: 'أطقم كاملة وألوان تليق بكل مناسبة.'
      },
      {
        id: 'care',
        name: 'العناية والهدايا',
        image: 'images/products/p11.jpg',
        desc: 'روتين عناية وهدايا جاهزة بتغليف فاخر.'
      }
    ],

    products: [
      {
        id: 'p03',
        kw: 'bareeq signature perfume بريق سيغنتشر عطر عود مسك',
        name: 'عطر بريق سيغنتشر',
        brand: 'بريق',
        cat: 'perfumes',
        price: 2200,
        oldPrice: 0,
        sizes: [{ label: '50 مل', price: 2200 }, { label: '100 مل', price: 3400 }],
        stock: 14,
        image: 'images/products/p03.jpg',
        desc: 'عطرنا الخاص: برغموت مشمس يفتح البداية، قلب من العود والياسمين، وقاعدة مسك وعنبر تدوم على الملابس لأكثر من يوم. مناسب للسهرات وللاستخدام اليومي.',
        notes: { top: 'برغموت، فلفل وردي', heart: 'عود، ياسمين', base: 'مسك أبيض، عنبر' },
        featured: true,
        active: true
      },
      {
        id: 'p05',
        kw: 'bareeq night flower perfume نايت فلاور عطر فانيلا',
        name: 'عطر بريق نايت فلاور',
        brand: 'بريق',
        cat: 'perfumes',
        price: 2400,
        oldPrice: 0,
        sizes: [{ label: '50 مل', price: 2400 }, { label: '100 مل', price: 3600 }],
        stock: 9,
        image: 'images/products/p05.jpg',
        desc: 'زهرة الليل في زجاجة: فانيلا دافئة مع مسك ناعم وخشب الصندل. عطر شتوي هادي وثابت، بيتعلق في الشال والجاكيت.',
        notes: { top: 'كمثرى، برغموت', heart: 'زهرة الليل، ياسمين', base: 'فانيلا، خشب الصندل' },
        featured: true,
        active: true
      },
      {
        id: 'p06',
        kw: 'armaf club de nuit intense man أرماف كلوب دي نوي عطر رجالي',
        name: 'عطر أرماف كلوب دي نوي انتنس مان',
        brand: 'أرماف',
        cat: 'perfumes',
        price: 1850,
        oldPrice: 2100,
        sizes: [{ label: '105 مل', price: 1850 }],
        stock: 22,
        image: 'images/products/p06.jpg',
        desc: 'من أشهر عطور الرجال في مصر: أناناس ولمون في البداية، قلب من البتولا والتوابل، وقاعدة عود ومسك. ثباته عالي وسعره ممتاز.',
        notes: { top: 'أناناس، ليمون، برغموت', heart: 'بتولا، ياسمين', base: 'عود، مسك، عنبر' },
        featured: true,
        active: true
      },
      {
        id: 'p08',
        kw: 'chanel no5 n5 perfume شانيل نمبر ٥ عطر نسائي',
        name: 'عطر شانيل N°5 أو دو بارفان',
        brand: 'شانيل',
        cat: 'perfumes',
        price: 4200,
        oldPrice: 0,
        sizes: [{ label: '35 مل', price: 4200 }, { label: '100 مل', price: 8900 }],
        stock: 4,
        image: 'images/products/p08.jpg',
        desc: 'الكلاسيكية الفرنسية: ألدهيدات ناعمة مع ياسمين وورد، وقاعدة ساندا ل وخشب. هدية آمنة لأي مناسبة رسمية.',
        notes: { top: 'ألدهيدات، نيرولي', heart: 'ياسمين، ورد', base: 'ساندا ل، فيتيفر' },
        featured: true,
        active: true
      },
      {
        id: 'p10',
        kw: 'jacques bogart one man show جاك بوجارت ون مان شو عطر رجالي',
        name: 'عطر جاك بوجارت ون مان شو',
        brand: 'جاك بوجارت',
        cat: 'perfumes',
        price: 950,
        oldPrice: 0,
        sizes: [{ label: '100 مل', price: 950 }],
        stock: 18,
        image: 'images/products/p10.jpg',
        desc: 'عطر رجالي كلاسيكي بحجم كبير وسعر اقتصادي. خشبي حار، مناسب للشغل وللاستخدام اليومي.',
        notes: { top: 'لافندر، برغموت', heart: 'قرفة، قرنفل', base: 'خشب، مسك' },
        featured: false,
        active: true
      },
      {
        id: 'p01',
        kw: 'bareeq makeup kit مجموعة مكياج طقم فرش',
        name: 'مجموعة مكياج بريق اليومية',
        brand: 'بريق',
        cat: 'makeup',
        price: 1450,
        oldPrice: 1750,
        sizes: [],
        stock: 11,
        image: 'images/products/p01.jpg',
        desc: 'طقم كامل في علبة واحدة: فرش، أحمر شفاه، كريم أساس، هايلايتر وبودرة. كل اللي محتاجاه في الشنطة.',
        notes: {},
        featured: true,
        active: true
      },
      {
        id: 'p02',
        kw: 'lipstick set أحمر شفاه طقم درجات',
        name: 'طقم أحمر شفاه مخملي — ٦ درجات',
        brand: 'بريق',
        cat: 'makeup',
        price: 890,
        oldPrice: 0,
        sizes: [],
        stock: 25,
        image: 'images/products/p02.jpg',
        desc: 'ست درجات من النود للدرة: تغطية كاملة وملمس مخملي مش بيجفف الشفايف، وثبات لساعات.',
        notes: {},
        featured: false,
        active: true
      },
      {
        id: 'p04',
        kw: 'skindinavia setting spray مثبت مكياج سبراي',
        name: 'مثبت مكياج سكيندينافيا 120 مل',
        brand: 'سكيندينافيا',
        cat: 'makeup',
        price: 1200,
        oldPrice: 0,
        sizes: [],
        stock: 8,
        image: 'images/products/p04.jpg',
        desc: 'سبراي تثبيت يخلي المكياج مكانه طول اليوم، خصوصاً في الجو الحر. رشة واحدة بعد المكياج كفاية.',
        notes: {},
        featured: false,
        active: true
      },
      {
        id: 'p07',
        kw: 'eyeshadow palette باليت ظلال عيون',
        name: 'باليت ظلال عيون دافئ — ١٢ لون',
        brand: 'بريق',
        cat: 'makeup',
        price: 650,
        oldPrice: 0,
        sizes: [],
        stock: 17,
        image: 'images/products/p07.jpg',
        desc: 'درجات ترابية ودافئة تناسب كل يوم، من المات لللامع. الباليت معاه مرايا وفرشة.',
        notes: {},
        featured: true,
        active: true
      },
      {
        id: 'p09',
        kw: 'body oil زيت جسم فانيلا مرطب',
        name: 'زيت جسم مرطب برائحة الفانيلا 250 مل',
        brand: 'بريق',
        cat: 'care',
        price: 480,
        oldPrice: 0,
        sizes: [],
        stock: 30,
        image: 'images/products/p09.jpg',
        desc: 'زيت خفيف يمتص بسرعة ويسيب الجسم ناعم برائحة فانيلا خفيفة. مناسب بعد الحمام.',
        notes: {},
        featured: true,
        active: true
      },
      {
        id: 'p11',
        kw: 'gift set هدية طقم عطر خاتم',
        name: 'طقم هدايا بريق: عطر + خاتم',
        brand: 'بريق',
        cat: 'care',
        price: 2900,
        oldPrice: 3400,
        sizes: [{ label: '50 مل', price: 2900 }],
        stock: 6,
        image: 'images/products/p11.jpg',
        desc: 'علبة هدية فاخرة فيها عطر بريق سيغنتشر ٥٠ مل وخاتم مطلي بالذهب، بتغليف جاهز للإهداء.',
        notes: { top: 'برغموت', heart: 'ورد', base: 'مسك' },
        featured: false,
        active: true
      }
    ],

    seasons: [
      {
        id: 's1',
        name: 'موسم الشتاء',
        percent: 15,
        from: '2026-12-01',
        to: '2027-01-31',
        type: 'season',
        code: '',
        excluded: ['p08'],
        active: true
      },
      {
        id: 's2',
        name: 'عروض الجمعة البيضاء',
        percent: 25,
        from: '2026-11-20',
        to: '2026-11-30',
        type: 'season',
        code: '',
        excluded: [],
        active: true
      },
      {
        id: 's3',
        name: 'كوبون الترحيب',
        percent: 10,
        from: '2026-12-01',
        to: '2026-12-31',
        type: 'coupon',
        code: 'WELCOME10',
        excluded: [],
        active: true
      }
    ],

    orders: [
      {
        id: 'o1', code: 'BRQ-1001', createdAt: iso(1), source: 'website', status: 'new',
        customer: { name: 'منة الله سامي', phone: '01012345678', city: 'القاهرة', address: '٦ شارع مصدق، الدقي، الدور الثالث', notes: '' },
        items: [
          { pid: 'p03', name: 'عطر بريق سيغنتشر', size: '50 مل', qty: 1, price: 2200, image: 'images/products/p03.jpg' },
          { pid: 'p02', name: 'طقم أحمر شفاه مخملي — ٦ درجات', size: '', qty: 1, price: 890, image: 'images/products/p02.jpg' }
        ],
        subtotal: 3090, shipping: 0, discount: 0, coupon: '', total: 3090, payment: 'cod'
      },
      {
        id: 'o2', code: 'BRQ-1002', createdAt: iso(2), source: 'whatsapp', status: 'confirmed',
        customer: { name: 'أحمد فتحي', phone: '01123456789', city: 'الجيزة', address: '١٢ شارع الهرم، الطالبية', notes: 'يتصل قبل التوصيل' },
        items: [
          { pid: 'p06', name: 'عطر أرماف كلوب دي نوي انتنس مان', size: '105 مل', qty: 2, price: 1850, image: 'images/products/p06.jpg' }
        ],
        subtotal: 3700, shipping: 0, discount: 0, coupon: '', total: 3700, payment: 'cod'
      },
      {
        id: 'o3', code: 'BRQ-1003', createdAt: iso(4), source: 'website', status: 'shipped',
        customer: { name: 'سلمى عبد العال', phone: '01234567890', city: 'الإسكندرية', address: '٧ شارع سوريا، سموحة', notes: '' },
        items: [
          { pid: 'p07', name: 'باليت ظلال عيون دافئ — ١٢ لون', size: '', qty: 1, price: 650, image: 'images/products/p07.jpg' },
          { pid: 'p04', name: 'مثبت مكياج سكيندينافيا 120 مل', size: '', qty: 1, price: 1200, image: 'images/products/p04.jpg' }
        ],
        subtotal: 1850, shipping: 60, discount: 0, coupon: '', total: 1910, payment: 'cod'
      },
      {
        id: 'o4', code: 'BRQ-1004', createdAt: iso(6), source: 'website', status: 'delivered',
        customer: { name: 'كريم منصور', phone: '01555667788', city: 'القاهرة', address: '٢٢ شارع التسعين، التجمع الخامس', notes: '' },
        items: [
          { pid: 'p08', name: 'عطر شانيل N°5 أو دو بارفان', size: '35 مل', qty: 1, price: 4200, image: 'images/products/p08.jpg' }
        ],
        subtotal: 4200, shipping: 0, discount: 0, coupon: '', total: 4200, payment: 'instapay'
      },
      {
        id: 'o5', code: 'BRQ-1005', createdAt: iso(8), source: 'whatsapp', status: 'delivered',
        customer: { name: 'هدى الشربيني', phone: '01099887766', city: 'المنصورة', address: 'شارع الجيش، أمام المستشفى الدولي', notes: 'هدية — اكتبوا كارت' },
        items: [
          { pid: 'p11', name: 'طقم هدايا بريق: عطر + خاتم', size: '50 مل', qty: 1, price: 2900, image: 'images/products/p11.jpg' },
          { pid: 'p09', name: 'زيت جسم مرطب برائحة الفانيلا 250 مل', size: '', qty: 2, price: 480, image: 'images/products/p09.jpg' }
        ],
        subtotal: 3860, shipping: 0, discount: 386, coupon: 'WELCOME10', total: 3474, payment: 'cod'
      },
      {
        id: 'o6', code: 'BRQ-1006', createdAt: iso(11), source: 'website', status: 'cancelled',
        customer: { name: 'يوسف علي', phone: '01277889900', city: 'طنطا', address: 'شارع البحر، بجوار المسجد', notes: '' },
        items: [
          { pid: 'p10', name: 'عطر جاك بوجارت ون مان شو', size: '100 مل', qty: 1, price: 950, image: 'images/products/p10.jpg' }
        ],
        subtotal: 950, shipping: 60, discount: 0, coupon: '', total: 1010, payment: 'cod'
      }
    ],

    trash: []
  };
})();
