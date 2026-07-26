import type { User } from "@prisma/client"
import type { User as TGUser } from "@effect-ak/tg-bot-api"
import type { UserRepository } from "../repositories/user.repository.js"
import type { EventBus } from "../types/events.js"
import { ArgValidator } from "../modules/checkers/validation.js"

export default class UserService {
  constructor(
    private repo: UserRepository,
    private events: EventBus,
  ) {}

  findById(id: bigint) {
    return this.repo.findById(id)
  }

  async createOrGetUser(user: TGUser): Promise<User> {
    const data = await this.repo.findOrCreate({
      id: BigInt(user.id),
      first_name: user.first_name,
      last_name: user.last_name ?? null,
      username: user.username?.toLowerCase() ?? null,
    })
    if (data.new) {
      this.events.emit("user.created", data.user)
    }
    return data.user
  }

  async getUserFromMention(
    arged: string | undefined,
    repliedToUser: TGUser | null,
  ) {
    if (!arged && !repliedToUser) return null
    const parsed = new ArgValidator().parseUsername(arged || "")
    let user: User | null = null
    if (parsed) {
      user = !isNaN(+parsed)
        ? await this.repo.findById(BigInt(+parsed))
        : await this.repo.findByUsername(parsed?.toLowerCase())
    } else {
      user = await this.repo.findById(BigInt(repliedToUser!.id))
    }
    return user
  }
}
