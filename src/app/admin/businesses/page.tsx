'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';

type Business = {
  id: string;
  name: string;
  category: string;
  floor: string;
  unit?: string | null;
  logoUrl?: string | null;
  description?: string | null;
  contactInfo?: string | null;
  isHidden: boolean;
};

const EMPTY_FORM: Omit<Business, 'id' | 'isHidden'> = {
  name: '',
  category: '',
  floor: 'Ground',
  unit: '',
  logoUrl: '',
  description: '',
  contactInfo: '',
};

export default function AdminBusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Business | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [inputMode, setInputMode] = useState<'upload' | 'url'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/businesses?all=true');
      if (res.ok) {
        const data = await res.json();
        setBusinesses(data);
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to load businesses.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function fetchInitial() {
      try {
        const res = await fetch('/api/businesses?all=true');
        if (res.ok) {
          const data = await res.json();
          if (!ignore) setBusinesses(data);
        }
      } catch {
        if (!ignore) setMsg({ type: 'error', text: 'Failed to load businesses.' });
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    fetchInitial();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith('image/')) {
      setMsg({ type: 'error', text: 'Only image files are allowed.' });
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const { url } = await res.json();
        setForm((f) => ({ ...f, logoUrl: url }));
        setMsg({ type: 'success', text: 'Image uploaded successfully!' });
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.error || 'Upload failed.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Upload failed. Please check network.' });
    } finally {
      setUploading(false);
    }
  }

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setInputMode('url');
    setShowModal(true);
    setMsg(null);
  }

  function openEdit(b: Business) {
    setEditing(b);
    setForm({
      name: b.name,
      category: b.category,
      floor: b.floor,
      unit: b.unit || '',
      logoUrl: b.logoUrl || '',
      description: b.description || '',
      contactInfo: b.contactInfo || '',
    });
    setInputMode(b.logoUrl?.startsWith('/uploads') ? 'upload' : 'url');
    setShowModal(true);
    setMsg(null);
  }

  async function save() {
    if (!form.name || !form.category || !form.floor) {
      setMsg({ type: 'error', text: 'Name, Category, and Floor are required.' });
      return;
    }

    setSaving(true);
    const url = editing ? `/api/businesses/${editing.id}` : '/api/businesses';
    const method = editing ? 'PATCH' : 'POST';
    const body = { ...form, isHidden: editing?.isHidden ?? false };

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setShowModal(false);
        setMsg({
          type: 'success',
          text: editing ? 'Business updated successfully!' : 'Business added successfully!',
        });
        load();
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.error || 'Failed to save business.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setSaving(false);
    }
  }

  async function toggleHide(b: Business) {
    try {
      const res = await fetch(`/api/businesses/${b.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !b.isHidden }),
      });
      if (res.ok) {
        setMsg({
          type: 'success',
          text: `"${b.name}" is now ${b.isHidden ? 'visible in directory' : 'hidden from directory'}.`,
        });
        load();
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to update visibility.' });
    }
  }

  async function remove(b: Business) {
    if (!confirm(`Are you sure you want to delete "${b.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/businesses/${b.id}`, { method: 'DELETE' });
      if (res.ok) {
        setMsg({ type: 'success', text: `"${b.name}" deleted successfully.` });
        load();
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to delete business.' });
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Businesses</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', margin: '4px 0 0' }}>
            Manage directory listings and shops in Sant Complex
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Add Business
        </button>
      </div>

      {msg && (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <p>Loading businesses…</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '48px' }}>Logo</th>
                <th>Name</th>
                <th>Category</th>
                <th>Floor / Unit</th>
                <th>Contact</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {businesses.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No businesses found. Click &quot;Add Business&quot; to create one.
                  </td>
                </tr>
              )}
              {businesses.map((b) => (
                <tr key={b.id}>
                  <td>
                    {b.logoUrl ? (
                      <Image
                        src={b.logoUrl}
                        alt={b.name}
                        width={36}
                        height={36}
                        unoptimized
                        style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '4px',
                          background: 'var(--border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                        }}
                      >
                        SC
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>{b.name}</strong>
                  </td>
                  <td>
                    <span className="chip chip-blue">{b.category}</span>
                  </td>
                  <td>
                    {b.floor}
                    {b.unit ? ` / Unit ${b.unit}` : ''}
                  </td>
                  <td>{b.contactInfo || '—'}</td>
                  <td>
                    {b.isHidden ? (
                      <span className="chip chip-gray">Hidden</span>
                    ) : (
                      <span className="chip chip-green">Visible</span>
                    )}
                  </td>
                  <td>
                    <div className="actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => toggleHide(b)}
                        title={b.isHidden ? 'Show in directory' : 'Hide from directory'}
                      >
                        {b.isHidden ? 'Unhide' : 'Hide'}
                      </button>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(b)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline"
                        style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
                        onClick={() => remove(b)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Business' : 'Add New Business'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Business Name *</label>
              <input
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Basra Tattoo Studio"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <input
                  className="form-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Shop, Services, Vendor"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Floor *</label>
                <select
                  className="form-select"
                  value={form.floor}
                  onChange={(e) => setForm({ ...form, floor: e.target.value })}
                >
                  <option value="Ground">Ground</option>
                  <option value="First">First</option>
                  <option value="Second">Second</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Unit Number</label>
                <input
                  className="form-input"
                  value={form.unit || ''}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="e.g. G-5"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number / Info</label>
                <input
                  className="form-input"
                  value={form.contactInfo || ''}
                  onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>

            {/* Logo / Photo */}
            <div className="form-group">
              <label className="form-label">Logo / Photo</label>
              <div style={{ display: 'flex', gap: '.5rem', marginBottom: '.5rem' }}>
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  style={{
                    padding: '.4rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: inputMode === 'upload' ? 'var(--blue)' : 'transparent',
                    color: inputMode === 'upload' ? '#fff' : 'var(--text)',
                    cursor: 'pointer',
                    fontSize: '.875rem',
                    fontWeight: 600,
                  }}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('url')}
                  style={{
                    padding: '.4rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: inputMode === 'url' ? 'var(--blue)' : 'transparent',
                    color: inputMode === 'url' ? '#fff' : 'var(--text)',
                    cursor: 'pointer',
                    fontSize: '.875rem',
                    fontWeight: 600,
                  }}
                >
                  Image URL
                </button>
              </div>

              {inputMode === 'upload' ? (
                <div>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) await handleFileUpload(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border: `2px dashed ${dragOver ? 'var(--blue)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius)',
                      padding: '1.5rem 1rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      background: dragOver ? '#EEF2FF' : 'var(--bg)',
                    }}
                  >
                    {form.logoUrl ? (
                      <div>
                        <Image
                          src={form.logoUrl}
                          alt="Preview"
                          unoptimized
                          width={120}
                          height={80}
                          style={{ maxHeight: '80px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }}
                        />
                        <div style={{ marginTop: '.5rem', fontSize: '.85rem', color: 'var(--text-muted)' }}>
                          {uploading ? 'Uploading…' : 'Uploaded — click to replace'}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontWeight: 600, marginBottom: '.25rem' }}>
                          {uploading ? 'Uploading…' : 'Drop image here or click to browse'}
                        </div>
                        <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>PNG, JPG, WebP — max 10MB</div>
                      </>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) await handleFileUpload(file);
                    }}
                  />
                </div>
              ) : (
                <div>
                  <input
                    className="form-input"
                    value={form.logoUrl || ''}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                    placeholder="/uploads/... or https://..."
                  />
                  {form.logoUrl && (
                    <div style={{ marginTop: '.5rem' }}>
                      <Image
                        src={form.logoUrl}
                        alt="Preview"
                        unoptimized
                        width={120}
                        height={80}
                        style={{ maxHeight: '80px', width: 'auto', borderRadius: '4px', objectFit: 'contain' }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short description of products or services offered…"
                style={{ minHeight: '80px' }}
              />
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '8px' }}
              onClick={save}
              disabled={saving || !form.name || !form.category}
            >
              {saving ? 'Saving…' : editing ? 'Update Business' : 'Add Business'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
