export interface AdminUser {
  id: string;
  email: string;
  role: string;
  status: string;
}

export interface DashboardStats {
  totalUsers: number;
  approvedUsers: number;
  pendingUsers: number;
  rejectedUsers: number;
  pendingManualReview: number;
}

export type VerificationStage =
  | 'card_uploaded'
  | 'ocr_done'
  | 'email_verified'
  | 'title_checked'
  | 'peer_pending'
  | 'peer_done'
  | 'admin_review'
  | 'approved'
  | 'rejected';

export interface VerificationSummary {
  id: string;
  userId: string;
  fullNameOcr: string | null;
  emailOcr: string | null;
  positionTitleOcr: string | null;
  positionClassification: string | null;
  verificationStage: VerificationStage;
  rejectionReason: string | null;
  selfiePhotoKey: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; email: string; status: string };
  company: { id: string; name: string } | null;
  documents: { id: string; storageKey: string; ocrConfidence: number | null }[];
}

export interface PeerRequestSummary {
  id: string;
  response: 'yes' | 'no' | 'dont_know' | 'pending';
  respondedAt: string | null;
  verifier: { id: string; email: string };
}

export interface VerificationDetail extends VerificationSummary {
  peerRequests: PeerRequestSummary[];
}

export interface JobTitle {
  id: string;
  titleText: string;
  language: string;
  classification: 'allowed' | 'restricted' | 'needs_review';
  isActive: boolean;
}

export interface Company {
  id: string;
  name: string;
  verifiedEmployeeCount: number;
  domains: { id: string; domain: string; isActive: boolean }[];
}

export interface Report {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  createdAt: string;
  reporter: { id: string; email: string };
}
