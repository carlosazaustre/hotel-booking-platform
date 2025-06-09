/**
 * Represents a filtering criterion for queries
 */
export interface Filter {
  /** Field name to filter by */
  field: string;
  /** Operator for the filter */
  operator: FilterOperator;
  /** Value to filter by */
  value: unknown;
}

/**
 * Available filter operators
 */
export type FilterOperator = 
  | "equals"
  | "not_equals"
  | "greater_than"
  | "greater_than_or_equal"
  | "less_than"
  | "less_than_or_equal"
  | "contains"
  | "in"
  | "not_in";

/**
 * Represents sorting criteria
 */
export interface Order {
  /** Field to sort by */
  field: string;
  /** Sort direction */
  direction: "asc" | "desc";
}

/**
 * Represents pagination parameters
 */
export interface Pagination {
  /** Page number (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
}

/**
 * Criteria pattern implementation for complex queries
 */
export class Criteria {
  private constructor(
    private readonly filters: Filter[],
    private readonly order?: Order,
    private readonly pagination?: Pagination,
  ) {}

  /**
   * Create a new empty criteria
   */
  static empty(): Criteria {
    return new Criteria([]);
  }

  /**
   * Create criteria with filters
   */
  static withFilters(filters: Filter[]): Criteria {
    return new Criteria(filters);
  }

  /**
   * Create criteria with filters, order and pagination
   */
  static create(
    filters: Filter[] = [],
    order?: Order,
    pagination?: Pagination,
  ): Criteria {
    return new Criteria(filters, order, pagination);
  }

  /**
   * Add a filter to the criteria
   */
  addFilter(field: string, operator: FilterOperator, value: unknown): Criteria {
    const newFilter: Filter = { field, operator, value };
    return new Criteria([...this.filters, newFilter], this.order, this.pagination);
  }

  /**
   * Add sorting to the criteria
   */
  addOrder(field: string, direction: "asc" | "desc"): Criteria {
    const newOrder: Order = { field, direction };
    return new Criteria(this.filters, newOrder, this.pagination);
  }

  /**
   * Add pagination to the criteria
   */
  addPagination(page: number, limit: number): Criteria {
    const newPagination: Pagination = { page, limit };
    return new Criteria(this.filters, this.order, newPagination);
  }

  /**
   * Get all filters
   */
  getFilters(): Filter[] {
    return [...this.filters];
  }

  /**
   * Get order
   */
  getOrder(): Order | undefined {
    return this.order;
  }

  /**
   * Get pagination
   */
  getPagination(): Pagination | undefined {
    return this.pagination;
  }

  /**
   * Check if criteria has filters
   */
  hasFilters(): boolean {
    return this.filters.length > 0;
  }

  /**
   * Check if criteria has order
   */
  hasOrder(): boolean {
    return this.order !== undefined;
  }

  /**
   * Check if criteria has pagination
   */
  hasPagination(): boolean {
    return this.pagination !== undefined;
  }
}

/**
 * Result of a paginated query
 */
export interface PaginatedResult<T> {
  /** Array of items for the current page */
  items: T[];
  /** Total number of items matching the criteria */
  total: number;
  /** Current page number */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Total number of pages */
  totalPages: number;
}