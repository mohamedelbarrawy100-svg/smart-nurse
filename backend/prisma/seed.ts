import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const services = [
    ["رعاية مسنين ومرافقة", "رعاية منزلية ومساعدة يومية", "رعاية منزلية", 350],
    ["قياس الضغط والسكر", "قياسات ومتابعة منزلية", "قياسات", 120],
    ["إعطاء حقن", "إعطاء الحقن وفق وصفة طبية", "تمريض", 150],
    ["تركيب كانيولا", "تركيب كانيولا بواسطة مختص مؤهل", "تمريض", 180],
    ["تغيير على الجروح", "تغيير غيار الجروح", "تمريض", 220],
    ["جلسة بخار", "جلسة استنشاق حسب إرشادات الطبيب", "جلسات", 150],
    ["سحب عينات", "سحب عينات منزلية", "تحاليل", 180]
  ] as const;
  for (const [name, description, category, price] of services) {
    await prisma.service.upsert({
      where: { name },
      update: { description, category },
      create: { name, description, category, basePrice: price, commissionRate: 20 }
    });
  }
  const supplies = [
    ["سرنجة 5 مل", 5], ["سرنجة 10 مل", 7], ["كانيولا", 18],
    ["شاش معقم", 12], ["قطن طبي", 10], ["بلاستر طبي", 8], ["محلول ملح", 25]
  ] as const;
  for (const [name, unitPrice] of supplies) {
    await prisma.supply.upsert({
      where: { name }, update: { unitPrice }, create: { name, unitPrice }
    });
  }
}
main().finally(() => prisma.$disconnect());
