import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export interface Business {
  id: string;
  name: string;
  category: string;
  floor: string;
  unit: string | null;
  logoUrl: string | null;
  description: string | null;
  contactInfo: string | null;
  isHidden: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Space {
  id: string;
  unitNumber: string;
  floor: string;
  area: string | null;
  monthlyRent: number | null;
  status: 'AVAILABLE' | 'OCCUPIED';
  basicFacilities: string | null;
  photoUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  status: 'NEW' | 'READ' | 'ARCHIVED';
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const BUSINESSES_FILE = path.join(DATA_DIR, 'businesses.json');
const SPACES_FILE = path.join(DATA_DIR, 'spaces.json');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getBusinesses(): Promise<Business[]> {
  const businesses = await readJsonFile<Business[]>(BUSINESSES_FILE, []);
  return businesses
    .filter(b => !b.isHidden)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getSpaces(): Promise<Space[]> {
  const spaces = await readJsonFile<Space[]>(SPACES_FILE, []);
  return spaces
    .filter(s => s.status === 'AVAILABLE')
    .sort((a, b) => {
      const floorDiff = a.floor.localeCompare(b.floor);
      if (floorDiff !== 0) return floorDiff;
      return a.unitNumber.localeCompare(b.unitNumber);
    });
}

export async function getStats(): Promise<{ businesses: number; availableSpaces: number }> {
  try {
    const [businesses, spaces] = await Promise.all([
      getBusinesses(),
      getSpaces(),
    ]);
    return {
      businesses: businesses.length,
      availableSpaces: spaces.length,
    };
  } catch {
    return { businesses: 0, availableSpaces: 0 };
  }
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const enquiries = await readJsonFile<Enquiry[]>(ENQUIRIES_FILE, []);
  return enquiries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createEnquiry(data: {
  name: string;
  email?: string | null;
  phone?: string | null;
  message: string;
}): Promise<Enquiry> {
  const enquiries = await readJsonFile<Enquiry[]>(ENQUIRIES_FILE, []);
  const newEnquiry: Enquiry = {
    id: crypto.randomUUID(),
    name: data.name,
    email: data.email || null,
    phone: data.phone || null,
    message: data.message,
    status: 'NEW',
    createdAt: new Date().toISOString(),
  };

  enquiries.unshift(newEnquiry);
  await writeJsonFile(ENQUIRIES_FILE, enquiries);
  return newEnquiry;
}
