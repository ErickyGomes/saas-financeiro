import { Body, Controller, Get, Post, Query, Res, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { Public } from "../common/decorators/public.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { AiService } from "./ai.service";
import { AskDto } from "./dto/ask.dto";
import { SuggestCategoryDto } from "./dto/suggest-category.dto";

@Controller("ai")
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 30 } })
  @Get("health")
  health() {
    return this.ai.health();
  }

  @Throttle({ default: { ttl: 60_000, limit: 20 } })
  @UseGuards(OrganizationGuard)
  @Post("suggest-category")
  suggestCategory(
    @OrganizationId() organizationId: string,
    @Body() dto: SuggestCategoryDto
  ) {
    return this.ai.suggestCategory(organizationId, dto.description);
  }

  @Throttle({ default: { ttl: 60_000, limit: 15 } })
  @UseGuards(OrganizationGuard)
  @Post("ask")
  ask(@OrganizationId() organizationId: string, @Body() dto: AskDto) {
    return this.ai.ask(organizationId, dto.question, dto.from, dto.to);
  }

  /** Server-Sent Events: `summary` + `done` (ou `error`). */
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @UseGuards(OrganizationGuard)
  @Post("ask-stream")
  async askStream(
    @OrganizationId() organizationId: string,
    @Body() dto: AskDto,
    @Res() res: Response
  ) {
    await this.ai.askStream(organizationId, dto.question, dto.from, dto.to, res);
  }

  @UseGuards(OrganizationGuard)
  @Get("flags")
  flags(@OrganizationId() organizationId: string) {
    return this.ai.listFlags(organizationId);
  }
}
