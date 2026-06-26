export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type IssueStatus = 'Reported' | 'Verified' | 'In Progress' | 'Resolved' | 'Overdue' | 'Escalated';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface TimelineEvent {
  id: string;
  status: IssueStatus;
  title: string;
  description: string;
  timestamp: string;
  actor: string; // 'System', 'AI Agent', 'Admin', 'Department'
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: Severity;
  priority: Priority;
  priorityScore: number;
  status: IssueStatus;
  imageUrl: string;
  location: LatLng;
  address: string;
  reporterId: string;
  reporterName: string;
  department: string;
  createdAt: string;
  updatedAt: string;
  votesCount: number;
  upvotes: string[]; // userIds confirming
  downvotes: string[]; // userIds rejecting
  commentsCount: number;
  timeline: TimelineEvent[];
  confidence: number; // confidence score percentage
}

export interface ActivityLog {
  id: string;
  agentName: 'Vision Agent' | 'Scout Agent' | 'Priority Agent' | 'Resolution Agent' | 'Insight Agent';
  action: string;
  timestamp: string;
  issueId?: string;
  issueTitle?: string;
  details?: string;
  status?: 'success' | 'info' | 'warning' | 'error';
}

export interface CivicUser {
  uid: string;
  displayName: string;
  email: string;
  xp: number;
  level: number;
  rankName: 'Volunteer' | 'Contributor' | 'Community Hero' | 'Guardian' | 'Champion';
  badges: string[];
  joinedAt: string;
  reportsCount: number;
  verificationsCount: number;
  resolvedCount: number;
}

export interface Comment {
  id: string;
  issueId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  issueId?: string;
}

export interface AIInsight {
  weeklySummary: string;
  topCategory: string;
  predictedHotspots: { location: string; reason: string; risk: 'High' | 'Medium' | 'Low' }[];
  departmentWorkload: { department: string; activeCount: number; percentage: number }[];
  lastGenerated: string;
}
