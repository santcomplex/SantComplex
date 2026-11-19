import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';

dotenv.config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'santcomplex';

if (!uri) {
  console.error('Missing MONGODB_URI in environment.');
  process.exit(1);
}

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  retryWrites: true,
  retryReads: true,
};

async function migrate() {
  console.log(`Connecting to MongoDB Atlas (${dbName})...`);
  const client = new MongoClient(uri, options);

  try {
    await client.connect();
    const db = client.db(dbName);
    console.log('Connected to MongoDB Atlas successfully.');

    // 1. Migrate Businesses
    const businessesPath = path.join(process.cwd(), 'src', 'data', 'businesses.json');
    const businesses = JSON.parse(await fs.readFile(businessesPath, 'utf-8'));
    const businessesCol = db.collection('businesses');

    console.log(`Found ${businesses.length} businesses in local JSON.`);
    for (const biz of businesses) {
      await businessesCol.updateOne(
        { id: biz.id },
        { $set: biz },
        { upsert: true }
      );
    }
    await businessesCol.createIndex({ id: 1 }, { unique: true });
    await businessesCol.createIndex({ isHidden: 1, name: 1 });
    console.log(`Businesses collection updated. Total in DB: ${await businessesCol.countDocuments()}`);

    // 2. Migrate Spaces
    const spacesPath = path.join(process.cwd(), 'src', 'data', 'spaces.json');
    const spaces = JSON.parse(await fs.readFile(spacesPath, 'utf-8'));
    const spacesCol = db.collection('spaces');

    console.log(`Found ${spaces.length} spaces in local JSON.`);
    for (const space of spaces) {
      await spacesCol.updateOne(
        { id: space.id },
        { $set: space },
        { upsert: true }
      );
    }
    await spacesCol.createIndex({ id: 1 }, { unique: true });
    await spacesCol.createIndex({ status: 1 });
    console.log(`Spaces collection updated. Total in DB: ${await spacesCol.countDocuments()}`);

    // 3. Setup Enquiries Collection & Indexes
    const enquiriesCol = db.collection('enquiries');
    await enquiriesCol.createIndex({ id: 1 }, { unique: true });
    await enquiriesCol.createIndex({ createdAt: -1 });
    console.log(`Enquiries collection ready. Total in DB: ${await enquiriesCol.countDocuments()}`);

    console.log('\nMigration to MongoDB Atlas completed successfully!');
  } finally {
    await client.close();
  }
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
