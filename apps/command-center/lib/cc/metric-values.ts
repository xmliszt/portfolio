import type { MetricField } from "@/lib/cc/platforms";

export type MetricValues = { [field in MetricField]?: number | undefined };
