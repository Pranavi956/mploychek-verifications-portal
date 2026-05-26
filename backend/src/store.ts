import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { User, PublicUser, BgvRecord } from './types';

const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const RECORDS_FILE = path.join(DATA_DIR, 'records.json');

// -------- Helpers --------

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson<T>(file: string, fallback: T): T {
  ensureDataDir();
  if (!fs.existsSync(file)) return fallback;
  const raw = fs.readFileSync(file, 'utf-8').trim();
  if (!raw) return fallback;
  return JSON.parse(raw) as T;
}

function writeJson<T>(file: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}

export function toPublicUser(u: User): PublicUser {
  const { passwordHash: _ignored, ...rest } = u;
  return rest;
}

// -------- Seeding --------

export function seedIfEmpty(): void {
  const users = readJson<User[]>(USERS_FILE, []);
  if (users.length === 0) {
    const now = new Date().toISOString();
    const seeded: User[] = [
      {
        id: uuid(),
        userId: 'admin',
        passwordHash: bcrypt.hashSync('admin123', 8),
        fullName: 'System Administrator',
        email: 'admin@mploychek.local',
        role: 'Admin',
        department: 'Operations',
        createdAt: now,
      },
      {
        id: uuid(),
        userId: 'pranavi',
        passwordHash: bcrypt.hashSync('pass123', 8),
        fullName: 'Pranavi Sridhar',
        email: 'pranavi@mploychek.local',
        role: 'General User',
        department: 'Verifications',
        createdAt: now,
      },
      {
        id: uuid(),
        userId: 'rohan',
        passwordHash: bcrypt.hashSync('pass123', 8),
        fullName: 'Rohan Mehta',
        email: 'rohan@mploychek.local',
        role: 'General User',
        department: 'Verifications',
        createdAt: now,
      },
    ];
    writeJson(USERS_FILE, seeded);
  }

  const records = readJson<BgvRecord[]>(RECORDS_FILE, []);
  if (records.length === 0) {
    const baseDate = new Date();
    const sample: BgvRecord[] = [
      { id: uuid(), candidateName: 'Aarav Sharma',  checkType: 'Education Verification', status: 'Verified',    submittedAt: new Date(baseDate.getTime() - 86400000 * 1).toISOString(), assignedTo: 'pranavi' },
      { id: uuid(), candidateName: 'Diya Patel',    checkType: 'Employment History',     status: 'In Progress', submittedAt: new Date(baseDate.getTime() - 86400000 * 2).toISOString(), assignedTo: 'pranavi' },
      { id: uuid(), candidateName: 'Kabir Singh',   checkType: 'Address Verification',   status: 'Pending',     submittedAt: new Date(baseDate.getTime() - 86400000 * 3).toISOString(), assignedTo: 'pranavi' },
      { id: uuid(), candidateName: 'Ananya Iyer',   checkType: 'Criminal Record Check',  status: 'Discrepant',  submittedAt: new Date(baseDate.getTime() - 86400000 * 4).toISOString(), assignedTo: 'rohan' },
      { id: uuid(), candidateName: 'Vihaan Gupta',  checkType: 'Education Verification', status: 'Verified',    submittedAt: new Date(baseDate.getTime() - 86400000 * 5).toISOString(), assignedTo: 'rohan' },
      { id: uuid(), candidateName: 'Ishaan Roy',    checkType: 'Reference Check',        status: 'Pending',     submittedAt: new Date(baseDate.getTime() - 86400000 * 6).toISOString(), assignedTo: 'admin' },
    ];
    writeJson(RECORDS_FILE, sample);
  }
}

// -------- Users --------

export function getAllUsers(): User[] {
  return readJson<User[]>(USERS_FILE, []);
}

export function findUserByLogin(userId: string): User | undefined {
  return getAllUsers().find((u) => u.userId.toLowerCase() === userId.toLowerCase());
}

export function findUserById(id: string): User | undefined {
  return getAllUsers().find((u) => u.id === id);
}

export function createUser(input: Omit<User, 'id' | 'createdAt' | 'passwordHash'> & { password: string }): User {
  const all = getAllUsers();
  if (all.some((u) => u.userId.toLowerCase() === input.userId.toLowerCase())) {
    throw new Error('User ID already exists');
  }
  const newUser: User = {
    id: uuid(),
    userId: input.userId,
    passwordHash: bcrypt.hashSync(input.password, 8),
    fullName: input.fullName,
    email: input.email,
    role: input.role,
    department: input.department,
    createdAt: new Date().toISOString(),
  };
  all.push(newUser);
  writeJson(USERS_FILE, all);
  return newUser;
}

export function updateUser(id: string, patch: Partial<Omit<User, 'id' | 'passwordHash'>> & { password?: string }): User {
  const all = getAllUsers();
  const idx = all.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error('User not found');
  const current = all[idx];
  const updated: User = {
    ...current,
    fullName: patch.fullName ?? current.fullName,
    email: patch.email ?? current.email,
    role: patch.role ?? current.role,
    department: patch.department ?? current.department,
    userId: patch.userId ?? current.userId,
    passwordHash: patch.password ? bcrypt.hashSync(patch.password, 8) : current.passwordHash,
  };
  all[idx] = updated;
  writeJson(USERS_FILE, all);
  return updated;
}

export function deleteUser(id: string): void {
  const all = getAllUsers();
  const next = all.filter((u) => u.id !== id);
  if (next.length === all.length) throw new Error('User not found');
  writeJson(USERS_FILE, next);
}

// -------- Records --------

export function getRecordsForUser(loginId: string, role: 'Admin' | 'General User'): BgvRecord[] {
  const all = readJson<BgvRecord[]>(RECORDS_FILE, []);
  if (role === 'Admin') return all;
  return all.filter((r) => r.assignedTo.toLowerCase() === loginId.toLowerCase());
}
