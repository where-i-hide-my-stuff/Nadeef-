const en = {
  app: "Nadeef", tag: "Laundry orders, made simple.", board: "Orders", add: "New order", track: "Track",
  name: "Customer name", phone: "Phone", service: "Service", wash: "Wash", iron: "Iron", dry: "Dry clean",
  qty: "Items", note: "Notes (stains, fabric)", due: "Promised date", save: "Save order", total: "Total",
  received: "Received", cleaning: "Cleaning", ready: "Ready", picked: "Picked up", next: "Move to next stage",
  orderNo: "Order number", find: "Find", notFound: "No order with that number.",
  demo: "DEMO CONTENT: data is stored only in this browser.", open: "Open orders", revenue: "Picked-up revenue",
  overdue: "Overdue", empty: "No orders yet.", required: "Please fill in name, phone and date.",
  wa: "Share on WhatsApp", lang: "العربية", cur: "$", due2: "Due",
};
export type Dict = typeof en;
const ar: Dict = {
  app: "نظيف", tag: "طلبات المغسلة ببساطة.", board: "الطلبات", add: "طلب جديد", track: "تتبّع",
  name: "اسم الزبون", phone: "الهاتف", service: "الخدمة", wash: "غسيل", iron: "كوي", dry: "تنظيف جاف",
  qty: "عدد القطع", note: "ملاحظات (بقع، قماش)", due: "موعد التسليم", save: "حفظ الطلب", total: "المجموع",
  received: "تم الاستلام", cleaning: "قيد التنظيف", ready: "جاهز", picked: "تم التسليم", next: "الانتقال للمرحلة التالية",
  orderNo: "رقم الطلب", find: "بحث", notFound: "لا يوجد طلب بهذا الرقم.",
  demo: "محتوى تجريبي: تُحفظ البيانات في هذا المتصفح فقط.", open: "طلبات مفتوحة", revenue: "إيراد الطلبات المسلّمة",
  overdue: "متأخرة", empty: "لا توجد طلبات بعد.", required: "يرجى تعبئة الاسم والهاتف والتاريخ.",
  wa: "مشاركة عبر واتساب", lang: "English", cur: "$", due2: "الموعد",
};
export type Lang = "ar" | "en";
export const T: Record<Lang, Dict> = { ar, en };
