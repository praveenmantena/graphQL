import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';

const users: Map<string, User> = new Map();

// Pre-seed 3 users with hashed passwords
async function seedUsers() {
  const seedData = [
    { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123' },
    { name: 'Bob Smith', email: 'bob@example.com', password: 'password456' },
    { name: 'Carol White', email: 'carol@example.com', password: 'password789' },
  ];

  for (const data of seedData) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user: User = {
      id: uuidv4(),
      name: data.name,
      email: data.email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    users.set(user.id, user);
  }
}

// Seed immediately (top-level await not available in CommonJS, use IIFE)
let seedPromise: Promise<void> = seedUsers();

export async function waitForSeed(): Promise<void> {
  return seedPromise;
}

export function findById(id: string): User | undefined {
  return users.get(id);
}

export function findByEmail(email: string): User | undefined {
  for (const user of users.values()) {
    if (user.email === email) return user;
  }
  return undefined;
}

export function findAll(): User[] {
  return Array.from(users.values());
}

export async function create(name: string, email: string, password: string): Promise<User> {
  const existing = findByEmail(email);
  if (existing) {
    throw new Error(`User with email ${email} already exists`);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: uuidv4(),
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  users.set(user.id, user);
  return user;
}

export const UserAPI = { findById, findByEmail, findAll, create, waitForSeed };
