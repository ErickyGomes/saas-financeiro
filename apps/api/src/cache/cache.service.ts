import { Injectable, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class CacheService implements OnModuleDestroy {
  private client: Redis | null = null;

  constructor() {
    const url = process.env.REDIS_URL?.trim() || process.env.CACHE_REDIS_URL?.trim();
    if (url) {
      this.client = new Redis(url, { maxRetriesPerRequest: 1, lazyConnect: true });
    }
  }

  isEnabled(): boolean {
    return !!this.client;
  }

  async onModuleDestroy() {
    await this.client?.quit();
  }

  async getReportVersion(organizationId: string): Promise<string> {
    if (!this.client) {
      return "0";
    }
    const v = await this.client.get(`reports:ver:${organizationId}`);
    return v ?? "0";
  }

  async bumpReportVersion(organizationId: string): Promise<void> {
    if (!this.client) {
      return;
    }
    await this.client.incr(`reports:ver:${organizationId}`);
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (!this.client) {
      return null;
    }
    const raw = await this.client.get(key);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setJson(key: string, value: unknown, ttlSec: number): Promise<void> {
    if (!this.client) {
      return;
    }
    await this.client.set(key, JSON.stringify(value), "EX", ttlSec);
  }
}
