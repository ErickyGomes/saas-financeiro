import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import {
  callOllamaJson,
  ollamaPrecheck,
  ollamaBaseUrl,
  sanitizeUserText,
  truncateAggregatesTopN
} from "@saas-financeiro/llm";
import type { Response } from "express";
import { z } from "zod";
import { PrismaService } from "../prisma/prisma.service";
import { TransactionsService } from "../transactions/transactions.service";
import { FeatureFlagsService } from "./feature-flags.service";

const suggestSchema = z.object({
  categoryName: z.string(),
  confidence: z.number().min(0).max(1).optional()
});

const narrativeSchema = z.object({
  answer: z.string().min(1)
});

const MAX_CATEGORIES_LLM = 24;
const MAX_QUESTION = 4000;
const MAX_DESCR = 2000;

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactions: TransactionsService,
    private readonly flags: FeatureFlagsService
  ) {}

  listFlags(organizationId: string) {
    return this.flags.listForOrganization(organizationId);
  }

  async health() {
    const base = ollamaBaseUrl();
    const model = process.env.OLLAMA_MODEL_STRUCTURE ?? "llama3.2:3b";
    try {
      await ollamaPrecheck(base, model);
      return { ok: true, ollama: base, model };
    } catch (e) {
      return { ok: false, ollama: base, model, error: e instanceof Error ? e.message : String(e) };
    }
  }

  async suggestCategory(organizationId: string, description: string) {
    if (!(await this.flags.isEnabled("ai", organizationId))) {
      throw new ServiceUnavailableException("IA desativada");
    }
    const clean = sanitizeUserText(description, MAX_DESCR);
    const categories = await this.prisma.category.findMany({
      where: { organizationId, deletedAt: null },
      select: { id: true, name: true, type: true }
    });
    const userPayload = JSON.stringify({
      description: clean,
      categories: categories.map((c) => ({ id: c.id, name: c.name, type: c.type }))
    });
    const system = `És um assistente de categorização financeira. Escolhe UMA categoria da lista fornecida (JSON) cujo nome seja o mais próximo da descrição. Responde só JSON: {"categoryName":"..."} com o nome EXACTO de uma categoria da lista ou a mais próxima.`;
    const parsed = await callOllamaJson(suggestSchema, system, userPayload);
    const match = categories.find((c) => c.name.toLowerCase() === parsed.categoryName.toLowerCase());
    return {
      suggestedCategoryId: match?.id ?? null,
      suggestedName: parsed.categoryName,
      confidence: parsed.confidence ?? null
    };
  }

  async ask(organizationId: string, question: string, from?: string, to?: string) {
    if (!(await this.flags.isEnabled("ai", organizationId))) {
      throw new ServiceUnavailableException("IA desativada");
    }
    const end = to ? new Date(to) : new Date();
    const start = from
      ? new Date(from)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fromIso = start.toISOString();
    const toIso = end.toISOString();
    const summary = await this.transactions.summary(organizationId, fromIso, toIso);
    const hasData =
      summary.byCategory.length > 0 ||
      summary.totalIncomeCents !== 0 ||
      summary.totalExpenseCents !== 0;
    if (!hasData) {
      return {
        answer:
          "Não há lançamentos neste período (ou só transferências internas). Ajuste as datas ou registe movimentos.",
        usedOllama: false,
        summary
      };
    }
    const q = sanitizeUserText(question, MAX_QUESTION);
    const aggregates = truncateAggregatesTopN(summary, MAX_CATEGORIES_LLM);
    const userPayload = JSON.stringify({
      question: q,
      period: { from: fromIso, to: toIso },
      aggregates
    });
    const system = `És um analista financeiro. Usa APENAS os números em "aggregates" para responder à pergunta do utilizador. Não inventes valores. Escreve em português, claro e curto. Responde só JSON: {"answer":"..."}.`;
    const narrativeModel =
      process.env.OLLAMA_MODEL_NARRATIVE ?? process.env.OLLAMA_MODEL_STRUCTURE ?? "llama3.2:3b";
    const parsed = await callOllamaJson(narrativeSchema, system, userPayload, {
      model: narrativeModel,
      numPredict: 2048
    });
    return { answer: parsed.answer, usedOllama: true, summary: aggregates };
  }

  /** SSE simples: eventos `summary` (agregados truncados) e `done` com resposta. */
  async askStream(
    organizationId: string,
    question: string,
    from: string | undefined,
    to: string | undefined,
    res: Response
  ): Promise<void> {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    const write = (obj: unknown) => {
      res.write(`data: ${JSON.stringify(obj)}\n\n`);
    };
    try {
      if (!(await this.flags.isEnabled("ai", organizationId))) {
        write({ type: "error", message: "IA desativada" });
        res.end();
        return;
      }
      const end = to ? new Date(to) : new Date();
      const start = from
        ? new Date(from)
        : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
      const fromIso = start.toISOString();
      const toIso = end.toISOString();
      const summary = await this.transactions.summary(organizationId, fromIso, toIso);
      const hasData =
        summary.byCategory.length > 0 ||
        summary.totalIncomeCents !== 0 ||
        summary.totalExpenseCents !== 0;
      if (!hasData) {
        write({
          type: "done",
          usedOllama: false,
          answer:
            "Não há lançamentos neste período (ou só transferências internas). Ajuste as datas ou registe movimentos.",
          summary
        });
        res.end();
        return;
      }
      const q = sanitizeUserText(question, MAX_QUESTION);
      const aggregates = truncateAggregatesTopN(summary, MAX_CATEGORIES_LLM);
      write({ type: "summary", summary: aggregates });
      const userPayload = JSON.stringify({
        question: q,
        period: { from: fromIso, to: toIso },
        aggregates
      });
      const system = `És um analista financeiro. Usa APENAS os números em "aggregates". Responde só JSON: {"answer":"..."}.`;
      const narrativeModel =
        process.env.OLLAMA_MODEL_NARRATIVE ?? process.env.OLLAMA_MODEL_STRUCTURE ?? "llama3.2:3b";
      const parsed = await callOllamaJson(narrativeSchema, system, userPayload, {
        model: narrativeModel,
        numPredict: 2048
      });
      write({ type: "done", usedOllama: true, answer: parsed.answer, summary: aggregates });
    } catch (e) {
      write({
        type: "error",
        message: e instanceof Error ? e.message : String(e)
      });
    }
    res.end();
  }
}
