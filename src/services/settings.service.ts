import type { SettingsRepository } from "../repositories/settings.repository.js"
import type { Prisma } from "@prisma/client"
export class SettingsService {
  constructor(private repo: SettingsRepository) {}

  get() {
    return this.repo.get()
  }

  update(data: Prisma.SettingsUpdateInput) {
    return this.repo.update(data)
  }
}
