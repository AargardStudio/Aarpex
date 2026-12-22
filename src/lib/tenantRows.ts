export type TenantTable =
  | "leads"
  | "deals"
  | "pipelines"
  | "invoices"
  | "payments"
  | "activities"
  | "tasks"
  | "comments"
  | "email_campaigns"
  | "products"
  | "knowledge_base"
  | "industry_agents"
  | "agent_actions"
  | "stored_files"
  | "lead_groups";

// camelCase -> snake_case, applied to every key of every object.
function toSnakeCase(key: string): string {
  return key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function toCamelCase(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
}

// Per-table field-name exceptions where the DB column doesn't match the
// mechanical camelCase<->snake_case conversion of the app's field name.
const FIELD_OVERRIDES: Partial<Record<TenantTable, Record<string, string>>> = {
  leads: { createdDate: "created_at" },
  deals: { createdDate: "created_at" },
  comments: { timestamp: "created_at" },
  email_campaigns: { createdDate: "created_at" },
  lead_groups: { createdDate: "created_at" },
};

// Fields that exist on the app object but are purely derived/computed and
// should never be written to or read from the database.
const OMIT_FIELDS: Partial<Record<TenantTable, string[]>> = {
  deals: ["weightedValue"],
};

export function toRow(table: TenantTable, tenantId: string, obj: Record<string, any>): Record<string, any> {
  const overrides = FIELD_OVERRIDES[table] || {};
  const omit = new Set(OMIT_FIELDS[table] || []);
  const row: Record<string, any> = { tenant_id: tenantId };
  for (const [key, value] of Object.entries(obj)) {
    if (omit.has(key)) continue;
    if (value === undefined) continue;
    const column = overrides[key] || toSnakeCase(key);
    if (column !== "tenant_id") row[column] = value;
  }
  return row;
}

export function fromRow(table: TenantTable, row: Record<string, any>): Record<string, any> {
  const overrides = FIELD_OVERRIDES[table] || {};
  const reverseOverrides: Record<string, string> = {};
  for (const [camel, column] of Object.entries(overrides)) {
    reverseOverrides[column] = camel;
  }
  const obj: Record<string, any> = {};
  for (const [column, value] of Object.entries(row)) {
    if (column === "tenant_id") continue;
    const key = reverseOverrides[column] || toCamelCase(column);
    obj[key] = value;
  }
  if (table === "deals" && typeof obj.dealValue === "number" && typeof obj.probability === "number") {
    obj.weightedValue = (obj.dealValue * obj.probability) / 100;
  }
  return obj;
}
