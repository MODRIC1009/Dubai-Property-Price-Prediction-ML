import { z } from "zod";
import { communities, emirates } from "./atlas";
export const valuationSchema = z
  .object({
    emirate: z.string().refine((v) => emirates.some((e) => e.id === v)),
    community: z.string(),
    propertyType: z.enum(["Apartment", "Villa", "Townhouse", "Penthouse"]),
    bedrooms: z.number().int().min(0).max(12),
    bathrooms: z.number().int().min(1).max(15),
    areaSqft: z.number().finite().min(100).max(50000),
    purpose: z.enum(["sale", "rent"]),
    askingPrice: z.number().finite().positive().max(1e9).optional(),
  })
  .refine(
    (v) =>
      communities.some((c) => c.id === v.community && c.emirate === v.emirate),
    {
      message: "Choose a community in the selected emirate",
      path: ["community"],
    },
  );
export type ValuationInput = z.infer<typeof valuationSchema>;
export type ValuationResult = {
  status: "available" | "unavailable";
  message: string;
  estimate?: number;
  lower?: number;
  upper?: number;
  modelVersion?: string;
  dataThrough?: string;
  coverage?: number;
  target?: string;
  comparables?: {
    id: string;
    date: string;
    price: number;
    areaSqft: number;
    bedrooms: number;
    community: string;
  }[];
};
export const valuationResultSchema = z
  .object({
    status: z.enum(["available", "unavailable"]),
    message: z.string(),
    estimate: z.number().positive().optional(),
    lower: z.number().nonnegative().optional(),
    upper: z.number().positive().optional(),
    modelVersion: z.string().optional(),
    dataThrough: z.string().optional(),
    coverage: z.number().min(0).max(1).optional(),
    target: z.string().optional(),
    comparables: z
      .array(
        z.object({
          id: z.string(),
          date: z.string(),
          price: z.number(),
          areaSqft: z.number(),
          bedrooms: z.number(),
          community: z.string(),
        }),
      )
      .optional(),
  })
  .superRefine((v, ctx) => {
    if (
      v.status === "available" &&
      (!v.estimate ||
        v.lower === undefined ||
        !v.upper ||
        v.lower > v.estimate ||
        v.estimate > v.upper ||
        !v.modelVersion ||
        !v.dataThrough ||
        v.coverage === undefined)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Incomplete valuation evidence",
      });
    }
  });
