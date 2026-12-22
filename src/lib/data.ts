import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { ObjectId } from 'mongodb';
import { getDb } from './mongodb.js';

function buildIdFilter(id: string) {
  if (ObjectId.isValid(id) && id.length === 24) {
    return { $or: [{ id }, { _id: new ObjectId(id) }] };
  }
  return { id };
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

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

async function readFallbackJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

async function writeFallbackJson<T>(filePath: string, data: T): Promise<void> {
  if (process.env.VERCEL) return;

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Failed to write fallback json to ${filePath}:`, err);
  }
}

// ---------------------------------------------------------------------------
// Businesses
// ---------------------------------------------------------------------------

export async function getBusinesses(options?: { includeHidden?: boolean }): Promise<Business[]> {
  const filter = options?.includeHidden ? {} : { isHidden: { $ne: true } };
  try {
    const db = await getDb();
    const docs = await db
      .collection('businesses')
      .find(filter)
      .sort({ name: 1 })
      .toArray();

    if (docs.length > 0) {
      return docs.map((doc) => ({
        id: (doc.id || doc._id.toString()) as string,
        name: doc.name as string,
        category: doc.category as string,
        floor: doc.floor as string,
        unit: (doc.unit ?? null) as string | null,
        logoUrl: (doc.logoUrl ?? null) as string | null,
        description: (doc.description ?? null) as string | null,
        contactInfo: (doc.contactInfo ?? null) as string | null,
        isHidden: Boolean(doc.isHidden),
        createdAt: doc.createdAt as string | undefined,
        updatedAt: doc.updatedAt as string | undefined,
      }));
    }
  } catch (error) {
    console.warn(`[MongoDB] Businesses query failed (${formatError(error)}), using fallback data.`);
  }

  // Fallback to local data
  const businesses = await readFallbackJson<Business[]>(BUSINESSES_FILE, []);
  return businesses
    .filter((b) => (options?.includeHidden ? true : !b.isHidden))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getBusinessById(id: string): Promise<Business | null> {
  try {
    const db = await getDb();
    const doc = await db.collection('businesses').findOne(buildIdFilter(id));
    if (doc) {
      return {
        id: (doc.id || doc._id.toString()) as string,
        name: doc.name as string,
        category: doc.category as string,
        floor: doc.floor as string,
        unit: (doc.unit ?? null) as string | null,
        logoUrl: (doc.logoUrl ?? null) as string | null,
        description: (doc.description ?? null) as string | null,
        contactInfo: (doc.contactInfo ?? null) as string | null,
        isHidden: Boolean(doc.isHidden),
        createdAt: doc.createdAt as string | undefined,
        updatedAt: doc.updatedAt as string | undefined,
      };
    }
  } catch (err) {
    console.warn('MongoDB getBusinessById failed, checking fallback:', err);
  }

  const businesses = await readFallbackJson<Business[]>(BUSINESSES_FILE, []);
  return businesses.find((b) => b.id === id) || null;
}

export async function createBusiness(data: {
  name: string;
  category: string;
  floor: string;
  unit?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  contactInfo?: string | null;
  isHidden?: boolean;
}): Promise<Business> {
  const newBusiness: Business = {
    id: crypto.randomUUID(),
    name: data.name,
    category: data.category,
    floor: data.floor,
    unit: data.unit || null,
    logoUrl: data.logoUrl || null,
    description: data.description || null,
    contactInfo: data.contactInfo || null,
    isHidden: Boolean(data.isHidden),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = await getDb();
    await db.collection('businesses').insertOne({ ...newBusiness });
  } catch (err) {
    console.error('Failed to create business in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Business[]>(BUSINESSES_FILE, []);
  list.push(newBusiness);
  await writeFallbackJson(BUSINESSES_FILE, list);

  return newBusiness;
}

export async function updateBusiness(id: string, data: Partial<Business>): Promise<Business | null> {
  const now = new Date().toISOString();
  const updateData: Record<string, unknown> = { ...data, updatedAt: now };
  delete updateData._id;
  delete updateData.id;

  try {
    const db = await getDb();
    const result = await db.collection('businesses').updateOne(
      buildIdFilter(id),
      { $set: updateData }
    );
    if (process.env.VERCEL) {
      return result.matchedCount > 0 ? getBusinessById(id) : null;
    }
  } catch (err) {
    console.error('Failed to update business in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Business[]>(BUSINESSES_FILE, []);
  const idx = list.findIndex((b) => b.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updateData };
    await writeFallbackJson(BUSINESSES_FILE, list);
    return list[idx];
  }

  return null;
}

export async function deleteBusiness(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    await db.collection('businesses').deleteOne(buildIdFilter(id));
  } catch (err) {
    console.error('Failed to delete business in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Business[]>(BUSINESSES_FILE, []);
  const filtered = list.filter((b) => b.id !== id);
  await writeFallbackJson(BUSINESSES_FILE, filtered);
  return true;
}

// ---------------------------------------------------------------------------
// Spaces
// ---------------------------------------------------------------------------

export async function getSpaces(options?: { all?: boolean }): Promise<Space[]> {
  const filter = options?.all ? {} : { status: 'AVAILABLE' };
  try {
    const db = await getDb();
    const docs = await db
      .collection('spaces')
      .find(filter)
      .toArray();

    if (docs.length > 0) {
      const spaces: Space[] = docs.map((doc) => ({
        id: (doc.id || doc._id.toString()) as string,
        unitNumber: doc.unitNumber as string,
        floor: doc.floor as string,
        area: (doc.area ?? null) as string | null,
        monthlyRent: (doc.monthlyRent ?? null) as number | null,
        status: doc.status as 'AVAILABLE' | 'OCCUPIED',
        basicFacilities: (doc.basicFacilities ?? null) as string | null,
        photoUrl: (doc.photoUrl ?? null) as string | null,
        createdAt: doc.createdAt as string | undefined,
        updatedAt: doc.updatedAt as string | undefined,
      }));

      return spaces.sort((a, b) => {
        const floorDiff = a.floor.localeCompare(b.floor);
        if (floorDiff !== 0) return floorDiff;
        return a.unitNumber.localeCompare(b.unitNumber);
      });
    }
  } catch (error) {
    console.warn(`[MongoDB] Spaces query failed (${formatError(error)}), using fallback data.`);
  }

  // Fallback to local data
  const spaces = await readFallbackJson<Space[]>(SPACES_FILE, []);
  return spaces
    .filter((s) => (options?.all ? true : s.status === 'AVAILABLE'))
    .sort((a, b) => {
      const floorDiff = a.floor.localeCompare(b.floor);
      if (floorDiff !== 0) return floorDiff;
      return a.unitNumber.localeCompare(b.unitNumber);
    });
}

export async function getSpaceById(id: string): Promise<Space | null> {
  try {
    const db = await getDb();
    const doc = await db.collection('spaces').findOne(buildIdFilter(id));
    if (doc) {
      return {
        id: (doc.id || doc._id.toString()) as string,
        unitNumber: doc.unitNumber as string,
        floor: doc.floor as string,
        area: (doc.area ?? null) as string | null,
        monthlyRent: (doc.monthlyRent ?? null) as number | null,
        status: doc.status as 'AVAILABLE' | 'OCCUPIED',
        basicFacilities: (doc.basicFacilities ?? null) as string | null,
        photoUrl: (doc.photoUrl ?? null) as string | null,
        createdAt: doc.createdAt as string | undefined,
        updatedAt: doc.updatedAt as string | undefined,
      };
    }
  } catch (err) {
    console.warn('MongoDB getSpaceById failed, checking fallback:', err);
  }

  const spaces = await readFallbackJson<Space[]>(SPACES_FILE, []);
  return spaces.find((s) => s.id === id) || null;
}

export async function createSpace(data: {
  unitNumber: string;
  floor: string;
  area?: string | null;
  monthlyRent?: number | string | null;
  status?: 'AVAILABLE' | 'OCCUPIED';
  basicFacilities?: string | null;
  photoUrl?: string | null;
}): Promise<Space> {
  const newSpace: Space = {
    id: crypto.randomUUID(),
    unitNumber: data.unitNumber,
    floor: data.floor,
    area: data.area || null,
    monthlyRent:
      data.monthlyRent !== undefined && data.monthlyRent !== null && data.monthlyRent !== '' && !isNaN(Number(data.monthlyRent))
        ? Number(data.monthlyRent)
        : null,
    status: data.status || 'AVAILABLE',
    basicFacilities: data.basicFacilities || null,
    photoUrl: data.photoUrl || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = await getDb();
    await db.collection('spaces').insertOne({ ...newSpace });
  } catch (err) {
    console.error('Failed to create space in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Space[]>(SPACES_FILE, []);
  list.push(newSpace);
  await writeFallbackJson(SPACES_FILE, list);

  return newSpace;
}

export async function updateSpace(id: string, data: Partial<Space>): Promise<Space | null> {
  const now = new Date().toISOString();
  const updateData: Record<string, unknown> = { ...data, updatedAt: now };
  if ('monthlyRent' in updateData) {
    const rent = updateData.monthlyRent;
    updateData.monthlyRent =
      rent !== null && rent !== '' && rent !== undefined && !isNaN(Number(rent)) ? Number(rent) : null;
  }
  delete updateData._id;
  delete updateData.id;

  try {
    const db = await getDb();
    const result = await db.collection('spaces').updateOne(
      buildIdFilter(id),
      { $set: updateData }
    );
    if (process.env.VERCEL) {
      return result.matchedCount > 0 ? getSpaceById(id) : null;
    }
  } catch (err) {
    console.error('Failed to update space in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Space[]>(SPACES_FILE, []);
  const idx = list.findIndex((s) => s.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updateData };
    await writeFallbackJson(SPACES_FILE, list);
    return list[idx];
  }

  return null;
}

export async function deleteSpace(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    await db.collection('spaces').deleteOne(buildIdFilter(id));
  } catch (err) {
    console.error('Failed to delete space in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Space[]>(SPACES_FILE, []);
  const filtered = list.filter((s) => s.id !== id);
  await writeFallbackJson(SPACES_FILE, filtered);
  return true;
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export async function getStats(): Promise<{ businesses: number; availableSpaces: number }> {
  try {
    const db = await getDb();
    const [businessesCount, spacesCount] = await Promise.all([
      db.collection('businesses').countDocuments({ isHidden: { $ne: true } }),
      db.collection('spaces').countDocuments({ status: 'AVAILABLE' }),
    ]);
    return {
      businesses: businessesCount,
      availableSpaces: spacesCount,
    };
  } catch (error) {
    console.warn(`[MongoDB] Stats query failed (${formatError(error)}), using fallback data.`);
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
}

export async function getAdminStats() {
  try {
    const db = await getDb();
    const [totalBiz, hiddenBiz, availSpaces, occupiedSpaces, newEnquiries] = await Promise.all([
      db.collection('businesses').countDocuments(),
      db.collection('businesses').countDocuments({ isHidden: true }),
      db.collection('spaces').countDocuments({ status: 'AVAILABLE' }),
      db.collection('spaces').countDocuments({ status: 'OCCUPIED' }),
      db.collection('enquiries').countDocuments({ status: 'NEW' }),
    ]);
    return {
      totalBiz,
      hiddenBiz,
      availSpaces,
      occupiedSpaces,
      enquiries: newEnquiries,
    };
  } catch (err) {
    console.warn('getAdminStats MongoDB failed, using fallback:', err);
    const [biz, spaces, enquiries] = await Promise.all([
      readFallbackJson<Business[]>(BUSINESSES_FILE, []),
      readFallbackJson<Space[]>(SPACES_FILE, []),
      readFallbackJson<Enquiry[]>(ENQUIRIES_FILE, []),
    ]);
    return {
      totalBiz: biz.length,
      hiddenBiz: biz.filter((b) => b.isHidden).length,
      availSpaces: spaces.filter((s) => s.status === 'AVAILABLE').length,
      occupiedSpaces: spaces.filter((s) => s.status === 'OCCUPIED').length,
      enquiries: enquiries.filter((e) => e.status === 'NEW').length,
    };
  }
}

// ---------------------------------------------------------------------------
// Enquiries
// ---------------------------------------------------------------------------

export async function getEnquiries(): Promise<Enquiry[]> {
  try {
    const db = await getDb();
    const docs = await db
      .collection('enquiries')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return docs.map((doc) => ({
      id: (doc.id || doc._id.toString()) as string,
      name: doc.name as string,
      email: (doc.email ?? null) as string | null,
      phone: (doc.phone ?? null) as string | null,
      message: doc.message as string,
      status: (doc.status || 'NEW') as 'NEW' | 'READ' | 'ARCHIVED',
      createdAt: doc.createdAt as string,
    }));
  } catch (error) {
    console.warn(`[MongoDB] Enquiries query failed (${formatError(error)}), using fallback data.`);
    const enquiries = await readFallbackJson<Enquiry[]>(ENQUIRIES_FILE, []);
    return enquiries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export async function createEnquiry(data: {
  name: string;
  email?: string | null;
  phone?: string | null;
  message: string;
}): Promise<Enquiry> {
  const newEnquiry: Enquiry = {
    id: crypto.randomUUID(),
    name: data.name,
    email: data.email || null,
    phone: data.phone || null,
    message: data.message,
    status: 'NEW',
    createdAt: new Date().toISOString(),
  };

  try {
    const db = await getDb();
    await db.collection('enquiries').insertOne({ ...newEnquiry });
  } catch (error) {
    console.error('Failed to save enquiry in MongoDB:', error);
    if (process.env.VERCEL) throw error;
  }

  const enquiries = await readFallbackJson<Enquiry[]>(ENQUIRIES_FILE, []);
  enquiries.unshift(newEnquiry);
  await writeFallbackJson(ENQUIRIES_FILE, enquiries);

  return newEnquiry;
}

export async function updateEnquiryStatus(id: string, status: 'NEW' | 'READ' | 'ARCHIVED'): Promise<boolean> {
  try {
    const db = await getDb();
    await db.collection('enquiries').updateOne(
      buildIdFilter(id),
      { $set: { status } }
    );
  } catch (err) {
    console.error('Failed to update enquiry in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Enquiry[]>(ENQUIRIES_FILE, []);
  const idx = list.findIndex((e) => e.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    await writeFallbackJson(ENQUIRIES_FILE, list);
  }

  return true;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  try {
    const db = await getDb();
    await db.collection('enquiries').deleteOne(buildIdFilter(id));
  } catch (err) {
    console.error('Failed to delete enquiry in MongoDB:', err);
    if (process.env.VERCEL) throw err;
  }

  const list = await readFallbackJson<Enquiry[]>(ENQUIRIES_FILE, []);
  const filtered = list.filter((e) => e.id !== id);
  await writeFallbackJson(ENQUIRIES_FILE, filtered);
  return true;
}
