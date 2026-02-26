const { z } = require('zod');

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200).trim(),
    description: z.string().max(2000).trim().optional(),
    completed: z.boolean().optional().default(false),
    dueDate: z.coerce.date().optional().nullable(),
  }),
});

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).trim().optional(),
    description: z.string().max(2000).trim().optional(),
    completed: z.boolean().optional(),
    dueDate: z.coerce.date().optional().nullable(),
  }),
  params: z.object({
    id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid task ID'),
  }),
});

const getTaskSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid task ID'),
  }),
});

const listTasksSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
    sort: z.enum(['createdAt', 'updatedAt', 'dueDate', 'title']).optional().default('createdAt'),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
    completed: z
      .string()
      .optional()
      .transform((v) => (v === 'true' ? true : v === 'false' ? false : undefined)),
  }),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  getTaskSchema,
  listTasksSchema,
};
