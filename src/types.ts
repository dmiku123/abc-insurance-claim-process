export type UserRole = 'SUBMITTER' | 'APPROVER' | 'SYS_ADMIN';

export type ClaimStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SENT_BACK';

export interface ClaimRecord {
  id: string;
  claimNumber: string;
  policyHolder: string;
  claimAmount: number;
  status: ClaimStatus;
  dateCreated: string;
  documentSize: string; // e.g., "450 MB"
  pageCount: number;
  assignedTo: string;
}

export interface DocumentAnnotation {
  id: string;
  pageIndex: number;
  type: 'COMMENT' | 'HIGHLIGHT';
  text: string;
  author: string;
  timestamp: string;
  x: number; // percentage coordinate
  y: number; // percentage coordinate
}

export interface OfflineMutation {
  idempotencyKey: string;
  type: 'EDIT' | 'DECISION' | 'ANNOTATION' | 'DELETE';
  payload: any;
  timestamp: number;
}