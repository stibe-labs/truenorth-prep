import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120).transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
  locale: z.enum(['en', 'fr']).default('en'),
  acceptTosPrivacy: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service and Privacy Policy' }),
  }),
  marketingOptIn: z.boolean().default(false),
  turnstileToken: z.string().max(2048).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
  turnstileToken: z.string().max(2048).optional(),
});

export const startAttemptSchema = z.object({
  examSlug: z.string().trim().min(2).max(64),
  mode: z.enum(['exam', 'practice', 'weak_drill']).default('exam'),
  sessionSize: z.enum(['official', 'sprint']).optional(),
  sectionId: z.string().trim().min(2).max(80).nullable().optional(),
  autoAdvanceSeconds: z.number().int().min(10).max(180).nullable().optional(),
  negativeMarkingEnabled: z.boolean().optional(),
});

export const checkpointSchema = z.object({
  sectionIndex: z.number().int().min(0).max(50),
  questionIndex: z.number().int().min(0).max(500),
  answers: z.record(z.string(), z.string().nullable()),
  flaggedIds: z.array(z.string()).max(500),
  timeByQuestionMs: z.record(z.string(), z.number().int().min(0).max(7_200_000)),
});

export const practiceCheckSchema = z.object({
  questionId: z.string().trim().min(2).max(80),
  selectedAnswer: z.string().trim().min(1).max(32),
});

export const submitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(2).max(80),
        selectedAnswer: z.string().max(32).nullable(),
        timeSpentMs: z.number().int().min(0).max(7_200_000),
        isFlagged: z.boolean().default(false),
      })
    )
    .max(300),
  totalElapsedSeconds: z.number().int().min(0).max(18_000).optional(),
});

export const demoSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(2).max(80),
        selectedAnswer: z.string().max(32).nullable(),
        timeSpentMs: z.number().int().min(0).max(600_000),
        isFlagged: z.boolean().default(false),
      })
    )
    .max(20),
});

export const createCheckoutSchema = z.object({
  packageType: z.enum(['single', 'bundle_all']),
  examSlug: z.string().trim().min(2).max(64).optional(),
  province: z.enum(['ON', 'BC', 'AB', 'QC', 'SK', 'MB', 'NS', 'NB', 'NL', 'PE', 'NT', 'NU', 'YT']).default('ON'),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export const adminCreateQuestionSchema = z.object({
  examId: z.string().trim().min(2).max(80),
  sectionId: z.string().trim().min(2).max(80),
  questionType: z.enum(['mcq', 'yes_no', 'map_mcq', 'memory_recall', 'sjt', 'sjt_most_least', 'likert', 'editing_mcq']),
  competencyTag: z.string().trim().min(2).max(80),
  subSkillTag: z.string().trim().min(2).max(80),
  prompt: z.string().trim().min(5).max(4000),
  options: z
    .array(z.object({ id: z.string().trim().min(1).max(16), label: z.string().trim().min(1).max(600) }))
    .min(2)
    .max(6),
  correctAnswer: z.string().trim().min(1).max(32),
  explanation: z.string().trim().min(5).max(3000),
  distractorRationales: z.record(z.string(), z.string().max(600)).default({}),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
  targetSeconds: z.number().int().min(10).max(300).default(45),
});

export const adminBulkQuestionsSchema = z.object({
  examId: z.string().trim().min(2).max(80),
  sectionId: z.string().trim().min(2).max(80),
  questions: z
    .array(
      z.object({
        questionType: z
          .enum(['mcq', 'yes_no', 'map_mcq', 'memory_recall', 'sjt', 'sjt_most_least', 'likert', 'editing_mcq'])
          .default('mcq'),
        competencyTag: z.string().trim().min(2).max(80),
        subSkillTag: z.string().trim().min(2).max(80).default('Imported'),
        prompt: z.string().trim().min(5).max(4000),
        options: z
          .array(z.object({ id: z.string().trim().min(1).max(16), label: z.string().trim().min(1).max(600) }))
          .min(2)
          .max(6),
        correctAnswer: z.string().trim().min(1).max(32),
        explanation: z.string().trim().min(5).max(3000),
        distractorRationales: z.record(z.string(), z.string().max(600)).default({}),
        difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
        targetSeconds: z.number().int().min(10).max(300).default(45),
      })
    )
    .min(1)
    .max(100),
});

export const adminUpdateExamSchema = z.object({
  title: z.string().trim().min(3).max(140).optional(),
  priceCents: z.number().int().min(0).max(500_000).optional(),
  accessDays: z.number().int().min(7).max(1825).optional(),
  passThresholdPct: z.number().min(0).max(100).optional(),
  negativeMarkingPenalty: z.number().min(0).max(1).optional(),
  isPublished: z.boolean().optional(),
});

export const dsarDeleteSchema = z.object({
  confirmEmail: z.string().trim().email(),
  reason: z.string().trim().max(500).optional(),
});
