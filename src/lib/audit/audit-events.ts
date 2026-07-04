export const AUDIT_EVENTS = {
  AUTH: {
    LOGIN_SUCCESS: 'User logged in successfully',
    LOGIN_FAILED: 'User login failed',
    LOGOUT: 'User logged out',
  },
  CRUD: {
    CREATED: 'Resource created',
    READ: 'Resource read',
    UPDATED: 'Resource updated',
    DELETED: 'Resource deleted',
  },
  FINANCE: {
    PAYMENT_RECEIVED: 'Payment received',
    INVOICE_GENERATED: 'Invoice generated',
    REFUND_ISSUED: 'Refund issued',
  },
  ASSESSMENT: {
    GRADE_SUBMITTED: 'Grade submitted',
    ASSESSMENT_CREATED: 'Assessment created',
    REPORT_CARD_GENERATED: 'Report card generated',
  },
  MYEXAM: {
    EXAM_CREATED: 'Exam created',
    QUESTION_ADDED: 'Question added',
    EXAM_PUBLISHED: 'Exam published',
    SUBMISSION_GRADED: 'Submission graded',
  },
  AI: {
    PROMPT_PROCESSED: 'AI prompt processed',
    CONTENT_GENERATED: 'AI content generated',
  },
  SETTINGS: {
    SYSTEM_UPDATED: 'System settings updated',
    PREFERENCE_CHANGED: 'User preference changed',
  },
  PERMISSIONS: {
    ROLE_ASSIGNED: 'Role assigned to user',
    PERMISSION_GRANTED: 'Permission granted',
    PERMISSION_REVOKED: 'Permission revoked',
  },
} as const;
