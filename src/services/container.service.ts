import type { NotificationService } from "./notification.service.js"

export class ServiceContainer<T extends { [key: string]: any }> {
  private _services: T = {} as T

  register<K extends keyof T>(name: K, service: T[K]): void {
    // @ts-ignore
    this._services[name] = service
  }

  getServices(): T {
    return { ...this._services }
  }
}
