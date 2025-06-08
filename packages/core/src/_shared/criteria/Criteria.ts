export type OrderDirection = "asc" | "desc";

export class Criteria {
  // biome-ignore lint/suspicious/noExplicitAny: Required by specification to accept any filter type
  readonly filters: Record<string, any>;
  readonly order?: { field: string; direction: OrderDirection };
  readonly pagination?: { offset: number; limit: number };

  constructor(params: {
    // biome-ignore lint/suspicious/noExplicitAny: Required by specification to accept any filter type
    filters?: Record<string, any>;
    order?: { field: string; direction?: string };
    pagination?: { offset?: number; limit?: number };
  }) {
    this.filters = params.filters ?? {};

    if (params.order) {
      const direction = params.order.direction?.toLowerCase();
      if (direction && direction !== "asc" && direction !== "desc") {
        throw new Error(`Invalid order direction: ${direction}`);
      }
      this.order = {
        field: params.order.field,
        direction: (direction as OrderDirection) ?? "asc",
      };
    }

    if (params.pagination) {
      const offset = params.pagination.offset ?? 0;
      const limit = params.pagination.limit ?? 20;
      if (limit < 1 || limit > 100) {
        throw new Error("Limit must be between 1 and 100");
      }
      this.pagination = { offset, limit };
    }
  }

  hasFilters(): boolean {
    return Object.keys(this.filters).length > 0;
  }

  getLimit(): number {
    return this.pagination?.limit ?? 20;
  }

  getOffset(): number {
    return this.pagination?.offset ?? 0;
  }
}
