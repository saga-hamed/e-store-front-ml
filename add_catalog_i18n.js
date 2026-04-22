const fs = require('fs');
['en.json', 'ar.json'].forEach(file => {
  const path = 'src/assets/i18n/' + file;
  let data = JSON.parse(fs.readFileSync(path, 'utf8'));
  
  if (!data['CATALOG']) {
     const isAr = file === 'ar.json';
     data['CATALOG'] = {
        "COLLECTIONS": isAr ? "المجموعات" : "Collections",
        "MODERN_HERITAGE": isAr ? "تراث عصري" : "Modern Heritage",
        "REFINED_LIVING": isAr ? "حياة راقية" : "Refined Living",
        "TIMELESS_DESIGN": isAr ? "تصميم خالد" : "Timeless Design",
        "CATALOG_SUB": isAr ? "استكشف مجموعتنا المنسقة بعناية من التصميمات التقنية المتميزة للمنزل الحديث." : "Explore our curated collection of premium tech designs for the modern home.",
        "PIECES": isAr ? "قطعة" : "Pieces",
        "CATEGORIES": isAr ? "تصنيفات" : "Categories",
        "SEARCH_PLACEHOLDER": isAr ? "ابحث عن منتج..." : "Search for a product...",
        "ALL_CLASSES": isAr ? "كل الفئات" : "All Classes",
        "BUDGET_SET": isAr ? "تم تحديد الميزانية" : "Budget Set",
        "ANY_BUDGET": isAr ? "أي ميزانية" : "Any Budget",
        "UNDER_5K": isAr ? "أقل من 5 آلاف" : "Under 5k",
        "PRICE_5K_15K": isAr ? "بين 5 و 15 ألف" : "5k to 15k",
        "OVER_15K": isAr ? "أكثر من 15 ألف" : "Over 15k",
        "MIN": isAr ? "الحد الأدنى" : "Min",
        "TO": isAr ? "إلى" : "To",
        "MAX": isAr ? "الحد الأقصى" : "Max",
        "SORT": isAr ? "الترتيب" : "Sort",
        "SORT_DEFAULT": isAr ? "مميز" : "Featured",
        "SORT_PRICE_ASC": isAr ? "السعر: من الأقل للأعلى" : "Price: Low to High",
        "SORT_PRICE_DESC": isAr ? "السعر: من الأعلى للأقل" : "Price: High to Low",
        "SORT_RATING": isAr ? "الأعلى تقييماً" : "Highest Rated",
        "REFINE": isAr ? "تصفية النتائج" : "Refine",
        "STARS": isAr ? "نجوم" : "Stars",
        "IN_STOCK_ONLY": isAr ? "متوفر في المخزون فقط" : "In Stock Only",
        "ON_SALE": isAr ? "عليه خصم" : "On Sale",
        "FEATURED_ITEMS": isAr ? "منتجات مميزة" : "Featured Items",
        "ITEMS": isAr ? "عناصر" : "Items",
        "BOOK_EYEBROW": isAr ? "كتاب المظهر الفاخر" : "PREMIUM LOOKBOOK",
        "BOOK_TITLE": isAr ? "إصدار حصري" : "Exclusive Edition",
        "BOOK_DESC": isAr ? "تصفح الكتالوج التفاعلي واكتشف أحدث المجموعات الراقية لدينا." : "Flip through our interactive catalog to discover the latest premium collections.",
        "EXPLORE_COLLECTION": isAr ? "استكشف المجموعة" : "Explore Collection",
        "LOOKBOOK": isAr ? "كتاب المظهر" : "Lookbook",
        "SEASONAL_SPECIAL": isAr ? "عروض موسمية" : "Seasonal Special",
        "NO_PIECES_FOUND": isAr ? "لم يتم العثور على قطع." : "No Pieces Found.",
        "NO_PRODUCTS_MATCH": isAr ? "لا توجد منتجات تطابق طلبك." : "No products match your query.",
        "CLEAR_ALL": isAr ? "مسح الكل" : "Clear All",
        "EXPRESS_DELIVERY": isAr ? "توصيل سريع" : "Express Delivery",
        "PREMIUM_WARRANTY": isAr ? "ضمان ممتاز" : "Premium Warranty",
        "FILTERS": isAr ? "الفلاتر" : "Filters",
        "REFINE_OPTIONS": isAr ? "خيارات التصفية" : "Refine Options",
        "PRICE_RANGE": isAr ? "نطاق السعر" : "Price Range",
        "MIN_RATING": isAr ? "الحد الأدنى للتقييم" : "Min Rating",
        "ANY_RATING": isAr ? "أي تقييم" : "Any Rating",
        "4_STARS_UP": isAr ? "4 نجوم فأكثر" : "4 Stars & Up",
        "3_STARS_UP": isAr ? "3 نجوم فأكثر" : "3 Stars & Up",
        "VIEW_RESULTS": isAr ? "عرض النتائج" : "View Results"
     };
     fs.writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
     console.log('Added CATALOG to ' + file);
  }
});
