import { z } from 'zod';

export const InteractiveManualSchema = z.object({
  id: z.string().min(1).regex(/^[a-z0-9-]+__[a-z0-9-]+$/),
  brand: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(''),
  fileName: z.string().min(1),
  fileSize: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
  pdfFileName: z.string().nullable(),
});

export type InteractiveManual = z.infer<typeof InteractiveManualSchema>;

export const InteractiveCatalogSchema = z.object({
  manuals: z.array(InteractiveManualSchema),
  brands: z.array(z.string()),
});

export type InteractiveCatalog = z.infer<typeof InteractiveCatalogSchema>;
