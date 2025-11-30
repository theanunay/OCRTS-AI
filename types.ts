export enum UserRole {
  CITIZEN = 'citizen',
  POLICE = 'police',
  ADMIN = 'admin'
}

export enum ComplaintStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  RESOLVED = 'Resolved',
  DISMISSED = 'Dismissed'
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
}

export interface AIAnalysis {
  category: string;
  entities: string[];
  nextSteps: string[];
  summary: string;
  analyzedAt: string; // ISO date string
}

export interface ComplaintHistory {
  status: ComplaintStatus;
  notes: string;
  updatedAt: any; // Firestore Timestamp
  updatedBy: string; // Name of the user who made the update
}

export interface Complaint {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  location: string;
  createdAt: any; // Firestore Timestamp
  updatedAt?: any;
  aiAnalysis?: AIAnalysis;
  policeNotes?: string;
  reporterEmail?: string;
  history?: ComplaintHistory[];
}

export interface StatData {
  name: string;
  value: number;
}