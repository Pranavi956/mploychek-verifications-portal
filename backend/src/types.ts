export type Role = 'Admin' | 'General User';

export interface User {
  id: string;
  userId: string;          // login id (e.g., "pranavi")
  passwordHash: string;    // bcrypt hash, never sent to the client
  fullName: string;
  email: string;
  role: Role;
  department?: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: Role;
  department?: string;
  createdAt: string;
}

export interface AuthRequestBody {
  userId: string;
  password: string;
  role: Role;
}

export interface JwtPayload {
  sub: string;     // user id
  userId: string;  // login id
  role: Role;
}

export interface BgvRecord {
  id: string;
  candidateName: string;
  checkType: string;
  status: 'Pending' | 'In Progress' | 'Verified' | 'Discrepant';
  submittedAt: string;
  assignedTo: string;     // userId who owns / can see the record
}
