import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient({
  log: ["info", "warn", "error"],
})

await prisma.$connect()

export { prisma }
