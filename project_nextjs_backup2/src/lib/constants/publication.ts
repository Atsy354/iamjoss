// Publication status constants
export const PUBLICATION_STATUS = {
    QUEUED: 1,
    PUBLISHED: 3,
    DECLINED: 4,
    SCHEDULED: 5,
} as const

// Submission status constants
export const SUBMISSION_STATUS = {
    INCOMPLETE: 1,
    QUEUED: 2,
    PUBLISHED: 3,
    DECLINED: 4,
    SCHEDULED: 5,
} as const

// Stage IDs
export const WORKFLOW_STAGE = {
    SUBMISSION: 1,
    REVIEW: 3,
    COPYEDITING: 4,
    PRODUCTION: 5,
} as const

// File stage constants
export const FILE_STAGE = {
    SUBMISSION: 2,
    REVIEW_FILE: 4,
    REVIEW_ATTACHMENT: 5,
    FINAL: 6,
    COPYEDIT: 9,
    PRODUCTION_READY: 10,
    PROOF: 11,
} as const

export type PublicationStatus = typeof PUBLICATION_STATUS[keyof typeof PUBLICATION_STATUS]
export type SubmissionStatus = typeof SUBMISSION_STATUS[keyof typeof SUBMISSION_STATUS]
export type WorkflowStage = typeof WORKFLOW_STAGE[keyof typeof WORKFLOW_STAGE]
export type FileStage = typeof FILE_STAGE[keyof typeof FILE_STAGE]
