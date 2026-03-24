import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  await prisma.featureFlag.upsert({
    where: { key: "ai" },
    create: { key: "ai", enabled: true },
    update: {}
  });

  const passwordHash = await bcrypt.hash("password12345", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { email: "demo@example.com", passwordHash, name: "Demo" }
  });

  let org = await prisma.organization.findFirst({
    where: { members: { some: { userId: user.id } } }
  });
  if (!org) {
    org = await prisma.organization.create({
      data: {
        name: "Organização Demo",
        timezone: "America/Sao_Paulo",
        currencyDefault: "BRL",
        members: { create: { userId: user.id, role: "ADMIN" } }
      }
    });
  }

  const accChecking = await prisma.account.upsert({
    where: { id: "00000000-0000-4000-8000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000001",
      organizationId: org.id,
      name: "Conta corrente",
      type: "CHECKING",
      currencyCode: "BRL",
      openingBalanceCents: 5_000_00,
      openingBalanceAt: new Date("2024-01-01T03:00:00.000Z")
    }
  });

  const accSavings = await prisma.account.upsert({
    where: { id: "00000000-0000-4000-8000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000002",
      organizationId: org.id,
      name: "Poupança",
      type: "SAVINGS",
      currencyCode: "BRL",
      openingBalanceCents: 10_000_00,
      openingBalanceAt: new Date("2024-01-01T03:00:00.000Z")
    }
  });

  const catSalary = await prisma.category.upsert({
    where: { id: "00000000-0000-4000-8000-000000000011" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000011",
      organizationId: org.id,
      name: "Salário",
      type: "INCOME",
      color: "#22c55e"
    }
  });

  const catFood = await prisma.category.upsert({
    where: { id: "00000000-0000-4000-8000-000000000012" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000012",
      organizationId: org.id,
      name: "Alimentação",
      type: "EXPENSE",
      color: "#f97316"
    }
  });

  const catSoftware = await prisma.category.upsert({
    where: { id: "00000000-0000-4000-8000-000000000013" },
    update: {},
    create: {
      id: "00000000-0000-4000-8000-000000000013",
      organizationId: org.id,
      name: "Software",
      type: "EXPENSE",
      color: "#6366f1"
    }
  });

  const existingCount = await prisma.transaction.count({ where: { organizationId: org.id } });
  if (existingCount > 0) {
    // eslint-disable-next-line no-console
    console.log("Seed: dados já existem, a ignorar inserções repetidas.");
    return;
  }

  const start = new Date("2024-03-01T12:00:00.000Z");
  for (let m = 0; m < 12; m++) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + m);
    await prisma.transaction.create({
      data: {
        organizationId: org.id,
        accountId: accChecking.id,
        categoryId: catSalary.id,
        amountCents: 8_000_00 + (m % 3) * 50_00,
        currencyCode: "BRL",
        occurredAt: d,
        description: `Salário ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        reconciliationStatus: "CLEARED"
      }
    });
    await prisma.transaction.create({
      data: {
        organizationId: org.id,
        accountId: accChecking.id,
        categoryId: catFood.id,
        amountCents: -(1_200_00 + (m % 4) * 25_00),
        currencyCode: "BRL",
        occurredAt: new Date(d.getTime() + 86400000),
        description: "Supermercado",
        reconciliationStatus: "CLEARED"
      }
    });
    await prisma.transaction.create({
      data: {
        organizationId: org.id,
        accountId: accChecking.id,
        categoryId: catSoftware.id,
        amountCents: -(199_90 + (m % 2) * 10_00),
        currencyCode: "BRL",
        occurredAt: new Date(d.getTime() + 2 * 86400000),
        description: "Subscrição SaaS",
        reconciliationStatus: "PENDING"
      }
    });
  }

  const tid = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
  await prisma.transaction.deleteMany({ where: { transferId: tid } });
  await prisma.$transaction([
    prisma.transaction.create({
      data: {
        organizationId: org.id,
        accountId: accChecking.id,
        categoryId: null,
        amountCents: -500_00,
        currencyCode: "BRL",
        occurredAt: new Date(),
        description: "Transferência para poupança",
        transferId: tid,
        reconciliationStatus: "CLEARED"
      }
    }),
    prisma.transaction.create({
      data: {
        organizationId: org.id,
        accountId: accSavings.id,
        categoryId: null,
        amountCents: 500_00,
        currencyCode: "BRL",
        occurredAt: new Date(),
        description: "Transferência da conta corrente",
        transferId: tid,
        reconciliationStatus: "CLEARED"
      }
    })
  ]);

  // eslint-disable-next-line no-console
  console.log("Seed OK", { user: user.email, org: org.id });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
