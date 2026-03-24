import { Body, Controller, Headers, HttpCode, Post } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";

@Public()
@Controller("webhooks")
export class WebhooksController {
  /** Stub: validar `Stripe-Signature` com secret em produção. */
  @Post("stripe")
  @HttpCode(200)
  stripe(
    @Headers("stripe-signature") signature: string | undefined,
    @Body() body: unknown
  ) {
    return {
      received: true,
      hasSignature: !!signature,
      eventType: typeof body === "object" && body && "type" in body ? (body as { type: string }).type : null,
      devNote: "Idempotência por event.id e atualização de plano — implementar com raw body + webhook secret."
    };
  }
}
