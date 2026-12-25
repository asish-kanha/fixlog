const { z } = require('zod');

const createSolutionSchema = z.object({
  cause: z
    .string()
    .trim()
    .min(3, 'Cause must be at least 3 characters')
    .max(2000, 'Cause cannot exceed 2000 characters'),
  steps: z
    .string()
    .trim()
    .min(3, 'Fix steps must be at least 3 characters')
    .max(5000, 'Fix steps cannot exceed 5000 characters'),
});

const updateSolutionSchema = z
  .object({
    cause: z.string().trim().min(3).max(2000).optional(),
    steps: z.string().trim().min(3).max(5000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

const voteSolutionSchema = z.object({
  worked: z.boolean({ required_error: 'worked must be true or false' }),
});

module.exports = {
  createSolutionSchema,
  updateSolutionSchema,
  voteSolutionSchema,
};
