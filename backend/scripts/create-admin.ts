import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const phone = process.env.ADMIN_PHONE;
  const displayName = process.env.ADMIN_NAME ?? "Smart Nurse Admin";
  if (!phone || !/^\+?[0-9]{8,15}$/.test(phone)) {
    throw new Error("Set ADMIN_PHONE to a valid phone number before running this script.");
  }
  const user = await prisma.user.upsert({
    where: { phone },
    update: { role: "ADMIN", status: "ACTIVE", displayName },
    create: { phone, role: "ADMIN", status: "ACTIVE", displayName }
  });
  console.log(`Admin account prepared: ${user.id} (${user.phone}). OTP login still requires a configured SMS provider in production.`);
}
main().finally(() => prisma.$disconnect());
