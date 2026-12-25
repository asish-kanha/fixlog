const { z } = require('zod');

const tagSchema = z.string().trim().min(1).max(30).toLowerCase();

const lookupErrorSchema = z.object({
  rawText: z
    .string()
    .trim()
    .min(5, 'Please paste at least 5 characters')
    .max(20000, 'Error text cannot exceed 20,000 characters'),
});

const createErrorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(160, 'Title cannot exceed 160 characters'),
  rawText: z
    .string()
    .trim()
    .min(5, 'Error text must be at least 5 characters')
    .max(20000, 'Error text cannot exceed 20,000 characters'),
  tags: z.array(tagSchema).max(10, 'Maximum 10 tags allowed').optional().default([]),
});

const updateErrorSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    rawText: z.string().trim().min(5).max(20000).optional(),
    tags: z.array(tagSchema).max(10).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

const listErrorsQuerySchema = z.object({
  q: z.string().trim().max(200).optional().default(''),
  tag: z.string().trim().max(30).toLowerCase().optional().default(''),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const topErrorsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

module.exports = {
  lookupErrorSchema,
  createErrorSchema,
  updateErrorSchema,
  listErrorsQuerySchema,
  topErrorsQuerySchema,
};
