import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  handleUpload as handleBlobUpload,
  type HandleUploadBody,
} from '@vercel/blob/client';
import {
  createBusiness,
  createEnquiry,
  createSpace,
  deleteBusiness,
  deleteEnquiry,
  deleteSpace,
  getAdminStats,
  getBusinesses,
  getBusinessById,
  getEnquiries,
  getSpaceById,
  getSpaces,
  getStats,
  updateBusiness,
  updateEnquiryStatus,
  updateSpace,
  type Business,
  type Space,
} from '../src/lib/data.js';

const FORMSPREE_ENDPOINT = process.env.FORMSPREE_ENDPOINT || 'https://formspree.io/f/xrpqkwzl';

function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, { status, headers });
}

function isAdminAuthenticated(request: Request): boolean {
  const cookie = request.headers.get('cookie') || '';
  return cookie.split(';').some((part) => {
    const [name, ...value] = part.trim().split('=');
    return name === 'admin_token' && value.join('=') === 'authenticated';
  });
}

async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const value: unknown = await request.json();
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Expected a JSON object');
  }
  return value as Record<string, unknown>;
}

function authenticationRequired(): Response {
  return json({ error: 'Authentication required' }, 401);
}

function isBlobUploadBody(value: unknown): value is HandleUploadBody {
  return Boolean(
    value &&
    typeof value === 'object' &&
    'type' in value &&
    (value.type === 'blob.generate-client-token' || value.type === 'blob.upload-completed')
  );
}

async function handleUpload(request: Request): Promise<Response> {
  if (request.headers.get('content-type')?.includes('application/json')) {
    try {
      const body: unknown = await request.json();
      if (!isBlobUploadBody(body)) {
        return json({ error: 'Invalid Blob upload request' }, 400);
      }
      if (
        body.type !== 'blob.upload-completed' &&
        !isAdminAuthenticated(request)
      ) {
        return authenticationRequired();
      }

      const result = await handleBlobUpload({
        body,
        request,
        onBeforeGenerateToken: async () => {
          if (!isAdminAuthenticated(request)) {
            throw new Error('Authentication required');
          }
          return {
            allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
            maximumSizeInBytes: 10 * 1024 * 1024,
            addRandomSuffix: true,
          };
        },
      });
      return json(result);
    } catch (error) {
      console.error('Blob upload authorization failed:', error);
      return json({ error: 'Upload could not be completed' }, 500);
    }
  }

  if (!isAdminAuthenticated(request)) return authenticationRequired();

  if (process.env.VERCEL) {
    return json({ error: 'Use a direct Blob upload for deployed files.' }, 400);
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return json({ error: 'No file provided' }, 400);
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      return json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' }, 400);
    }
    if (file.size > 10 * 1024 * 1024) {
      return json({ error: 'File size must be under 10MB' }, 400);
    }

    const extension = path.extname(file.name).toLowerCase();
    const safeExtension = /^\.[a-z0-9]{1,8}$/.test(extension) ? extension : '.jpg';
    const fileName = `${Date.now()}-${randomUUID()}${safeExtension}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, fileName), Buffer.from(await file.arrayBuffer()));
    return json({ url: `/uploads/${fileName}` });
  } catch (error) {
    console.error('Local upload failed:', error);
    return json({ error: 'Upload failed' }, 500);
  }
}

async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const route = (url.searchParams.get('path') || '').replace(/^\/+|\/+$/g, '');
  const [resource, id, extra] = route.split('/');
  const method = request.method.toUpperCase();

  if (extra) return json({ error: 'Not found' }, 404);

  if (resource === 'businesses') {
    if (!id && method === 'GET') {
      const includeHidden = url.searchParams.get('all') === 'true';
      if (includeHidden && !isAdminAuthenticated(request)) return authenticationRequired();
      try {
        return json(await getBusinesses({ includeHidden }));
      } catch (error) {
        console.error('Failed to fetch businesses:', error);
        return json({ error: 'Failed to fetch businesses' }, 500);
      }
    }
    if (!id && method === 'POST') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const body = await readJsonObject(request);
        if (typeof body.name !== 'string' || !body.name ||
            typeof body.category !== 'string' || !body.category ||
            typeof body.floor !== 'string' || !body.floor) {
          return json({ error: 'Name, category, and floor are required.' }, 400);
        }
        const business = await createBusiness({
          name: body.name,
          category: body.category,
          floor: body.floor,
          unit: typeof body.unit === 'string' ? body.unit : null,
          logoUrl: typeof body.logoUrl === 'string' ? body.logoUrl : null,
          description: typeof body.description === 'string' ? body.description : null,
          contactInfo: typeof body.contactInfo === 'string' ? body.contactInfo : null,
          isHidden: body.isHidden === true,
        });
        return json(business, 201);
      } catch (error) {
        console.error('Failed to create business:', error);
        return json({ error: 'Failed to create business' }, 500);
      }
    }
    if (id && method === 'GET') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const business = await getBusinessById(id);
        return business ? json(business) : json({ error: 'Business not found' }, 404);
      } catch (error) {
        console.error('Failed to get business:', error);
        return json({ error: 'Failed to get business' }, 500);
      }
    }
    if (id && method === 'PATCH') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const body = await readJsonObject(request);
        const updated = await updateBusiness(id, body as Partial<Business>);
        return updated ? json(updated) : json({ error: 'Business not found' }, 404);
      } catch (error) {
        console.error('Failed to update business:', error);
        return json({ error: 'Failed to update business' }, 500);
      }
    }
    if (id && method === 'DELETE') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        await deleteBusiness(id);
        return json({ success: true });
      } catch (error) {
        console.error('Failed to delete business:', error);
        return json({ error: 'Failed to delete business' }, 500);
      }
    }
  }

  if (resource === 'spaces') {
    if (!id && method === 'GET') {
      const all = url.searchParams.get('all') === 'true';
      if (all && !isAdminAuthenticated(request)) return authenticationRequired();
      try {
        return json(await getSpaces({ all }));
      } catch (error) {
        console.error('Failed to fetch spaces:', error);
        return json({ error: 'Failed to fetch spaces' }, 500);
      }
    }
    if (!id && method === 'POST') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const body = await readJsonObject(request);
        if (typeof body.unitNumber !== 'string' || !body.unitNumber ||
            typeof body.floor !== 'string' || !body.floor) {
          return json({ error: 'Unit number and floor are required.' }, 400);
        }
        const space = await createSpace({
          unitNumber: body.unitNumber,
          floor: body.floor,
          area: typeof body.area === 'string' ? body.area : null,
          monthlyRent: typeof body.monthlyRent === 'string' || typeof body.monthlyRent === 'number'
            ? body.monthlyRent
            : null,
          status: body.status === 'OCCUPIED' ? 'OCCUPIED' : 'AVAILABLE',
          basicFacilities: typeof body.basicFacilities === 'string' ? body.basicFacilities : null,
          photoUrl: typeof body.photoUrl === 'string' ? body.photoUrl : null,
        });
        return json(space, 201);
      } catch (error) {
        console.error('Failed to create space:', error);
        return json({ error: 'Failed to create space' }, 500);
      }
    }
    if (id && method === 'GET') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const space = await getSpaceById(id);
        return space ? json(space) : json({ error: 'Space not found' }, 404);
      } catch (error) {
        console.error('Failed to get space:', error);
        return json({ error: 'Failed to get space' }, 500);
      }
    }
    if (id && method === 'PATCH') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const body = await readJsonObject(request);
        const updated = await updateSpace(id, body as Partial<Space>);
        return updated ? json(updated) : json({ error: 'Space not found' }, 404);
      } catch (error) {
        console.error('Failed to update space:', error);
        return json({ error: 'Failed to update space' }, 500);
      }
    }
    if (id && method === 'DELETE') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        await deleteSpace(id);
        return json({ success: true });
      } catch (error) {
        console.error('Failed to delete space:', error);
        return json({ error: 'Failed to delete space' }, 500);
      }
    }
  }

  if (resource === 'enquiries') {
    if (!id && method === 'GET') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        return json(await getEnquiries());
      } catch (error) {
        console.error('Failed to fetch enquiries:', error);
        return json({ error: 'Failed to fetch enquiries' }, 500);
      }
    }
    if (!id && method === 'POST') {
      try {
        const body = await readJsonObject(request);
        if (typeof body.name !== 'string' || !body.name ||
            typeof body.message !== 'string' || !body.message) {
          return json({ error: 'Name and message are required' }, 400);
        }

        try {
          const formspreeResponse = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: body.name,
              email: body.email || undefined,
              phone: body.phone || undefined,
              message: body.message,
              _subject: `New Enquiry from ${body.name} (Sant Complex)`,
            }),
          });
          if (!formspreeResponse.ok) {
            console.warn('FormSpree returned non-200 response:', formspreeResponse.status);
          }
        } catch (error) {
          console.error('Failed to send enquiry to FormSpree:', error);
        }

        const enquiry = await createEnquiry({
          name: body.name,
          email: typeof body.email === 'string' ? body.email : null,
          phone: typeof body.phone === 'string' ? body.phone : null,
          message: body.message,
        });
        return json(enquiry, 201);
      } catch (error) {
        console.error('Failed to process enquiry:', error);
        return json({ error: 'Failed to create enquiry' }, 500);
      }
    }
    if (id && method === 'PATCH') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        const body = await readJsonObject(request);
        if (body.status !== 'NEW' && body.status !== 'READ' && body.status !== 'ARCHIVED') {
          return json({ error: 'Status is required' }, 400);
        }
        await updateEnquiryStatus(id, body.status);
        return json({ success: true, status: body.status });
      } catch (error) {
        console.error('Failed to update enquiry status:', error);
        return json({ error: 'Failed to update enquiry' }, 500);
      }
    }
    if (id && method === 'DELETE') {
      if (!isAdminAuthenticated(request)) return authenticationRequired();
      try {
        await deleteEnquiry(id);
        return json({ success: true });
      } catch (error) {
        console.error('Failed to delete enquiry:', error);
        return json({ error: 'Failed to delete enquiry' }, 500);
      }
    }
  }

  if (resource === 'stats' && !id && method === 'GET') {
    try {
      return json(await getStats());
    } catch (error) {
      console.error('Failed to fetch public stats:', error);
      return json({ error: 'Failed to fetch public stats' }, 500);
    }
  }

  if (resource === 'admin' && id === 'session' && method === 'GET') {
    return isAdminAuthenticated(request)
      ? json({ authenticated: true })
      : authenticationRequired();
  }

  if (resource === 'admin' && id === 'stats' && method === 'GET') {
    if (!isAdminAuthenticated(request)) return authenticationRequired();
    try {
      return json(await getAdminStats());
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
      return json({ error: 'Failed to fetch admin stats' }, 500);
    }
  }

  if (resource === 'auth' && id === 'login' && method === 'POST') {
    try {
      const body = await readJsonObject(request);
      const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
      const expectedPassword = process.env.ADMIN_PASSWORD || 'santcomplex2026';
      if (body.username !== expectedUsername || body.password !== expectedPassword) {
        return json({ error: 'Invalid username or password. Please try again.' }, 401);
      }
      const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
      return json({ success: true }, 200, {
        'Set-Cookie': `admin_token=authenticated; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`,
      });
    } catch (error) {
      console.error('Failed to authenticate admin:', error);
      return json({ error: 'Failed to sign in' }, 500);
    }
  }

  if (resource === 'auth' && id === 'logout' && method === 'POST') {
    if (!isAdminAuthenticated(request)) return authenticationRequired();
    return json({ success: true }, 200, {
      'Set-Cookie': 'admin_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
    });
  }

  if (resource === 'upload' && !id && method === 'POST') {
    return handleUpload(request);
  }

  return json({ error: 'Not found' }, 404);
}

export default {
  async fetch(request: Request): Promise<Response> {
    try {
      return await handleRequest(request);
    } catch (error) {
      console.error('Unhandled API request error:', error);
      return json({ error: 'Internal server error' }, 500);
    }
  },
};
