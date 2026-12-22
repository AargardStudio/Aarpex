import type { EmailFrequency } from "../types";

export const FREQUENCY_DAYS: Record<EmailFrequency, number> = {
  Daily: 1,
  Weekly: 7,
  Biweekly: 14,
  Monthly: 30,
  Custom: 7,
};
