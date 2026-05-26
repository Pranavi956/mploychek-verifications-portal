export type Role = 'Admin' | 'General User';

export interface User {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  role: Role;
  department?: string;
  createdAt: string;
}

export interface LoginRequest {
  userId: string;
  password: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface BgvRecord {
  id: string;
  candidateName: string;
  checkType: string;
  status: 'Pending' | 'In Progress' | 'Verified' | 'Discrepant';
  submittedAt: string;
  assignedTo: string;
}

export interface CreateUserRequest {
  userId: string;
  password: string;
  fullName: string;
  email: string;
  role: Role;
  department?: string;
}
