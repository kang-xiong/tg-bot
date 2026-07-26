import type { IrisTransaction, PrismaClient } from "@prisma/client"
import { BaseRepository } from "./base.repository.js"
import type { Cache } from "../cache/cache.js"

export class IrisEventsRepository extends BaseRepository {
  constructor(prisma: PrismaClient, cache: Cache) {
    super(prisma, cache)
  }

  saveNewEvents(events: IrisTransaction[]) {
    return this.prisma.irisTransaction.createMany({
      data: (events || []).map((event) => ({
        id: event.id,
        date: event.date,
        type: event.type,
        object: event.object!,
      })),
      skipDuplicates: true,
    })
  }

  findLast(): Promise<IrisTransaction | null> {
    return this.prisma.irisTransaction.findFirst({
      orderBy: {
        date: "desc",
      },
    })
  }
}
