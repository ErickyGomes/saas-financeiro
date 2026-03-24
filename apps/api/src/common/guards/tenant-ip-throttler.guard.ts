import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { Request } from "express";

/** Limite composto: IP + cabeçalho `X-Organization-Id` quando presente. */
@Injectable()
export class TenantIpThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const r = req as unknown as Request;
    const ip = r.ip ?? r.socket?.remoteAddress ?? "unknown";
    const raw = r.headers["x-organization-id"];
    const org = Array.isArray(raw) ? raw[0] : raw;
    return typeof org === "string" && org.length > 0 ? `${ip}:${org}` : String(ip);
  }
}
