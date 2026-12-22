import { MongoClient, Db } from 'mongodb';

const defaultDb = process.env.MONGODB_DB || 'santcomplex';

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 2500, // Fast 2.5s timeout for seamless fallback when network access is restricted
  connectTimeoutMS: 2500,
  socketTimeoutMS: 30000,
  retryWrites: true,
  retryReads: true,
};

declare global {
  var _santMongoClient: MongoClient | undefined;
  var _santMongoLastFailure: number | undefined;
}

const RETRY_COOLDOWN_MS = 30000; // 30-second cooldown before retrying after a connection failure

export async function getDb(name?: string): Promise<Db> {
  const uri = process.env.MONGODB_URI || '';
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable');
  }

  const now = Date.now();
  const lastFailure = global._santMongoLastFailure || 0;

  // If a recent connection failure occurred, fail fast to fallback without blocking the request
  if (lastFailure && now - lastFailure < RETRY_COOLDOWN_MS && !global._santMongoClient) {
    throw new Error('MongoDB connection cooling down after recent failure');
  }

  try {
    let client = global._santMongoClient;
    if (!client) {
      client = new MongoClient(uri, options);
      await client.connect();
      global._santMongoClient = client;
      global._santMongoLastFailure = 0;
    }
    return client.db(name || defaultDb);
  } catch (error) {
    global._santMongoLastFailure = Date.now();
    global._santMongoClient = undefined;
    throw error;
  }
}

export default getDb;
