const en = {
  app: "Nadeef", tag: "Laundry orders, made simple.", skip: "Skip to content", board: "Orders", add: "New order", track: "Track",
  name: "Customer name", phone: "Phone", service: "Service", wash: "Wash", iron: "Iron", dry: "Dry clean",
  qty: "Items", note: "Notes (stains, fabric)", due: "Promised date", save: "Save order", total: "Total",
  received: "Received", cleaning: "Cleaning", ready: "Ready", picked: "Picked up", next: "Move to next stage",
  orderNo: "Order number", find: "Find", notFound: "No order with that number.",
  open: "Open orders", revenue: "Picked-up revenue", overdue: "Overdue",
  empty: "No orders yet. Create your first order.", required: "Please fill in name, phone and date correctly.",
  wa: "Share on WhatsApp", lang: "العربية", cur: "$", due2: "Due", footer: "© Nadeef. Laundry order management.",
  loading: "Loading…", loadFail: "Could not reach the server. Check your connection and try again.",
  email: "Email", password: "Password", signIn: "Sign in", signOut: "Sign out", loginFail: "Wrong email or password.",
};
export type Dict = typeof en;
const ar: Dict = {
  app: "نظيف", tag: "طلبات المغسلة ببساطة.", skip: "تخطَّ إلى المحتوى", board: "الطلبات", add: "طلب جديد", track: "تتبّع",
  name: "اسم الزبون", phone: "الهاتف", service: "الخدمة", wash: "غسيل", iron: "كوي", dry: "تنظيف جاف",
  qty: "عدد القطع", note: "ملاحظات (بقع، قماش)", due: "موعد التسليم", save: "حفظ الطلب", total: "المجموع",
  received: "تم الاستلام", cleaning: "قيد التنظيف", ready: "جاهز", picked: "تم التسليم", next: "الانتقال للمرحلة التالية",
  orderNo: "رقم الطلب", find: "بحث", notFound: "لا يوجد طلب بهذا الرقم.",
  open: "طلبات مفتوحة", revenue: "إيراد الطلبات المسلّمة", overdue: "متأخرة",
  empty: "لا توجد طلبات بعد. أنشئ أول طلب.", required: "يرجى تعبئة الاسم والهاتف والتاريخ بشكل صحيح.",
  wa: "مشاركة عبر واتساب", lang: "English", cur: "$", due2: "الموعد", footer: "© نظيف. إدارة طلبات المغسلة.",
  loading: "جارٍ التحميل…", loadFail: "تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.",
  email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "تسجيل الدخول", signOut: "تسجيل الخروج", loginFail: "البريد أو كلمة المرور غير صحيحة.",
};
export type Lang = "ar" | "en";
export const T: Record<Lang, Dict> = { ar, en };
