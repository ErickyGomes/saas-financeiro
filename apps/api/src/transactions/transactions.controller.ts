import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from "@nestjs/common";
import { toAuditActor } from "../audit/audit-actor.util";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationId } from "../common/decorators/org-id.decorator";
import { OrganizationGuard } from "../common/guards/organization.guard";
import { CreateTransactionDto } from "./dto/create-transaction.dto";
import { CreateTransferDto } from "./dto/create-transfer.dto";
import { ListTransactionsQueryDto } from "./dto/list-transactions-query.dto";
import { SummaryQueryDto } from "./dto/summary-query.dto";
import { UpdateTransactionDto } from "./dto/update-transaction.dto";
import { TransactionsService } from "./transactions.service";

@UseGuards(OrganizationGuard)
@Controller("transactions")
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Get()
  list(@OrganizationId() organizationId: string, @Query() q: ListTransactionsQueryDto) {
    return this.transactions.list(organizationId, {
      from: q.from,
      to: q.to,
      accountId: q.accountId,
      categoryId: q.categoryId,
      direction: q.direction,
      take: q.take,
      skip: q.skip
    });
  }

  @Get("summary")
  summary(@OrganizationId() organizationId: string, @Query() q: SummaryQueryDto) {
    return this.transactions.summary(organizationId, q.from, q.to);
  }

  @Post()
  create(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: CreateTransactionDto
  ) {
    return this.transactions.create(organizationId, dto, toAuditActor(user));
  }

  @Post("transfer")
  transfer(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Body() dto: CreateTransferDto
  ) {
    return this.transactions.createTransfer(organizationId, dto, toAuditActor(user));
  }

  @Patch(":id")
  update(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string,
    @Body() dto: UpdateTransactionDto
  ) {
    return this.transactions.update(organizationId, id, dto, toAuditActor(user));
  }

  @Delete(":id")
  remove(
    @OrganizationId() organizationId: string,
    @CurrentUser() user: Express.User,
    @Param("id") id: string
  ) {
    return this.transactions.remove(organizationId, id, toAuditActor(user));
  }
}
