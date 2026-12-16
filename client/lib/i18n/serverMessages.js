// The API answers in English; these are the Arabic versions of its messages.
const AR = {
  'Sign in to continue.': 'سجّل الدخول للمتابعة.',
  'Account not found.': 'الحساب غير موجود.',
  'Your session expired. Sign in again.': 'انتهت جلستك. سجّل الدخول مجددًا.',
  'Admins only.': 'هذه الصفحة للمسؤول فقط.',
  'Check the highlighted fields.': 'راجع الحقول المحدّدة.',
  'An account with this email already exists. Sign in instead.': 'يوجد حساب بهذا البريد. سجّل الدخول بدلًا من ذلك.',
  'Email or password is incorrect.': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'That time is no longer available. Pick another slot.': 'هذا الوقت لم يعد متاحًا. اختر وقتًا آخر.',
  'Someone booked that time a moment ago. Pick another slot.': 'حجز أحدهم هذا الوقت قبل لحظات. اختر وقتًا آخر.',
  'Booking not found.': 'الحجز غير موجود.',
  'This booking is already closed.': 'هذا الحجز مغلق بالفعل.',
  'Bookings can be cancelled up to 1 hour before. Call the shop instead.': 'يمكن الإلغاء حتى قبل الموعد بساعة. اتصل بالمحل بدلًا من ذلك.',
  'Route not found.': 'الصفحة غير موجودة.',
  'Something went wrong on our side. Try again.': 'حدث خطأ من جهتنا. حاول مجددًا.',
  'Enter your name.': 'أدخل اسمك.',
  'Keep it under 80 characters.': 'لا تتجاوز 80 حرفًا.',
  'Enter an email like name@example.com.': 'أدخل بريدًا مثل name@example.com.',
  'Enter a phone number with digits only.': 'أدخل رقم هاتف بالأرقام فقط.',
  'Use at least 8 characters.': 'استخدم 8 أحرف على الأقل.',
  'Enter your password.': 'أدخل كلمة المرور.',
  'Each shift must end after it starts': 'يجب أن تنتهي الفترة بعد بدايتها.',
  'Can\u2019t reach BarberFlow right now. Check your connection and try again.': 'تعذّر الاتصال بباربر فلو الآن. تحقّق من اتصالك وحاول مجددًا.',
  'Something went wrong. Try again.': 'حدث خطأ ما. حاول مجددًا.',
};

export function translateServerMessage(msg, locale) {
  if (locale !== 'ar' || !msg) return msg;
  if (AR[msg]) return AR[msg];
  const m = msg.match(/^You already have (\d+) upcoming bookings/);
  if (m) return `لديك ${m[1]} مواعيد قادمة. ألغِ واحدًا لتحجز آخر.`;
  return msg;
}
