export const en = {
  app: "Nadeef", tag: "Laundry orders, made simple.", skip: "Skip to content", nav: "Main navigation",
  board: "Orders", add: "New Order", track: "Track", admin: "Admin",
  name: "Customer name", phone: "Phone", phonePh: "+961 70 123 456…", service: "Service", wash: "Wash", iron: "Iron", dry: "Dry clean",
  qty: "Items", note: "Notes (stains, fabric)", due: "Promised date", save: "Save Order", saving: "Saving…", update: "Update Order", total: "Total",
  received: "Received", cleaning: "Cleaning", ready: "Ready", picked: "Picked up", cancelled: "Cancelled", next: "Move to Next Stage", progress: "Order progress",
  orderNo: "Order number", orderPh: "N-4QR6TV…", find: "Find Order",
  notFound: "No order with that number. Check the code and try again.", cancelledMsg: "This order was cancelled.",
  open: "Open orders", revenue: "Picked-up revenue", overdue: "Overdue", empty: "No orders yet. Create your first order.",
  errName: "Enter the customer's name.", errPhone: "Enter a phone number with at least 6 digits, like +961 70 123 456.",
  errQty: "Enter at least 1 item.", errDue: "Choose the promised date.",
  wa: "Share on WhatsApp", lang: "العربية", due2: "Due", footer: "© Nadeef. Laundry order management.",
  loading: "Loading…", loadFail: "Could not reach the server. Check your connection and try again.",
  email: "Email", password: "Password", signIn: "Sign In", signingIn: "Signing in…", signOut: "Sign Out", loginFail: "Wrong email or password.",
  prices: "Price List", perItem: "Price per item", savePrices: "Save Prices", saved: "Saved.",
  staff: "Staff", role: "Role", owner: "Owner", staffRole: "Staff",
  staffHint: "Add or remove people in Supabase (Authentication → Users). Here you set their role.",
  reports: "Reports", last14: "Revenue, last 14 days", ordersCount: "Orders", avgOrder: "Average order", byService: "Orders by service",
  exportCsv: "Download Orders (CSV)", noRevenue: "No picked-up orders yet.",
  edit: "Edit", cancelOrder: "Cancel Order", confirmCancel: "Cancel this order?",
  crashTitle: "Something went wrong", crashBody: "The page hit an unexpected error. Try again, or reload the page.", retry: "Try Again",
};
export type Dict = typeof en;

export const ar: Dict = {
  app: "نظيف", tag: "طلبات المغسلة ببساطة.", skip: "تخطَّ إلى المحتوى", nav: "التنقل الرئيسي",
  board: "الطلبات", add: "طلب جديد", track: "تتبّع", admin: "الإدارة",
  name: "اسم الزبون", phone: "الهاتف", phonePh: "+961 70 123 456…", service: "الخدمة", wash: "غسيل", iron: "كوي", dry: "تنظيف جاف",
  qty: "عدد القطع", note: "ملاحظات (بقع، قماش)", due: "موعد التسليم", save: "حفظ الطلب", saving: "جارٍ الحفظ…", update: "تحديث الطلب", total: "المجموع",
  received: "تم الاستلام", cleaning: "قيد التنظيف", ready: "جاهز", picked: "تم التسليم", cancelled: "ملغى", next: "الانتقال للمرحلة التالية", progress: "تقدّم الطلب",
  orderNo: "رقم الطلب", orderPh: "N-4QR6TV…", find: "بحث عن الطلب",
  notFound: "لا يوجد طلب بهذا الرقم. تحقق من الرمز وحاول مرة أخرى.", cancelledMsg: "تم إلغاء هذا الطلب.",
  open: "طلبات مفتوحة", revenue: "إيراد الطلبات المسلّمة", overdue: "متأخرة", empty: "لا توجد طلبات بعد. أنشئ أول طلب.",
  errName: "أدخل اسم الزبون.", errPhone: "أدخل رقم هاتف من 6 أرقام على الأقل، مثل \u200E+961 70 123 456\u200E.",
  errQty: "أدخل قطعة واحدة على الأقل.", errDue: "اختر موعد التسليم.",
  wa: "مشاركة عبر واتساب", lang: "English", due2: "الموعد", footer: "© نظيف. إدارة طلبات المغسلة.",
  loading: "جارٍ التحميل…", loadFail: "تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.",
  email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "تسجيل الدخول", signingIn: "جارٍ تسجيل الدخول…", signOut: "تسجيل الخروج", loginFail: "البريد أو كلمة المرور غير صحيحة.",
  prices: "قائمة الأسعار", perItem: "السعر لكل قطعة", savePrices: "حفظ الأسعار", saved: "تم الحفظ.",
  staff: "الموظفون", role: "الدور", owner: "مالك", staffRole: "موظف",
  staffHint: "أضف الأشخاص أو احذفهم من Supabase (Authentication ← Users). هنا تحدّد دور كل شخص.",
  reports: "التقارير", last14: "الإيراد خلال آخر 14 يومًا", ordersCount: "الطلبات", avgOrder: "متوسط الطلب", byService: "الطلبات حسب الخدمة",
  exportCsv: "تنزيل الطلبات (CSV)", noRevenue: "لا توجد طلبات مسلّمة بعد.",
  edit: "تعديل", cancelOrder: "إلغاء الطلب", confirmCancel: "هل تريد إلغاء هذا الطلب؟",
  crashTitle: "حدث خطأ ما", crashBody: "واجهت الصفحة خطأً غير متوقع. حاول مرة أخرى أو أعد تحميل الصفحة.", retry: "حاول مرة أخرى",
};

export type Lang = "en" | "ar";
export const T: Record<Lang, Dict> = { en, ar };

/** Zod schemas report message KEYS; this turns a key into text in the current language. */
export const errText = (t: Dict, key: string | undefined): string | undefined =>
  key !== undefined && key in t ? t[key as keyof Dict] : undefined;
