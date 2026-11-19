'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';

type Space = {
  id: string;
  unitNumber: string;
  floor: string;
  area?: string | null;
  monthlyRent?: number | null;
  status: 'AVAILABLE' | 'OCCUPIED';
  basicFacilities?: string | null;
  photoUrl?: string | null;
};

const EMPTY_FORM = {
  unitNumber: '',
  floor: 'Ground',
  area: '',
  monthlyRent: '',
  status: 'AVAILABLE' as 'AVAILABLE' | 'OCCUPIED',
  basicFacilities: '',
  photoUrl: '',
};

export default function AdminSpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Space | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [inputMode, setInputMode] = useState<'upload' | 'url'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/spaces?all=true');
      if (res.ok) {
        const data = await res.json();
        setSpaces(data);
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to load spaces.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function fetchInitial() {
      try {
        const res = await fetch('/api/spaces?all=true');
        if (res.ok) {
          const data = await res.json();
          if (!ignore) setSpaces(data);
        }
      } catch {
        if (!ignore) setMsg({ type: 'error', text: 'Failed to load spaces.' });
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
        setForm((f) => ({ ...f, photoUrl: url }));
        setMsg({ type: 'success', text: 'Photo uploaded successfully!' });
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

  function openEdit(s: Space) {
    setEditing(s);
    setForm({
      unitNumber: s.unitNumber,
      floor: s.floor,
      area: s.area || '',
      monthlyRent: s.monthlyRent !== null && s.monthlyRent !== undefined ? String(s.monthlyRent) : '',
      status: s.status,
      basicFacilities: s.basicFacilities || '',
      photoUrl: s.photoUrl || '',
    });
    setInputMode(s.photoUrl?.startsWith('/uploads') ? 'upload' : 'url');
    setShowModal(true);
    setMsg(null);
  }

  async function save() {
    if (!form.unitNumber || !form.floor) {
      setMsg({ type: 'error', text: 'Unit number and floor are required.' });
      return;
    }

    setSaving(true);
    const url = editing ? `/api/spaces/${editing.id}` : '/api/spaces';
    const method = editing ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowModal(false);
        setMsg({
          type: 'success',
          text: editing ? 'Space updated successfully!' : 'Space added successfully!',
        });
        load();
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.error || 'Failed to save space.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(s: Space) {
    const newStatus = s.status === 'AVAILABLE' ? 'OCCUPIED' : 'AVAILABLE';
    try {
      const res = await fetch(`/api/spaces/${s.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setMsg({
          type: 'success',
          text: `Unit ${s.unitNumber} marked as ${newStatus.toLowerCase()}.`,
        });
        load();
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to update status.' });
    }
  }

  async function remove(s: Space) {
    if (!confirm(`Are you sure you want to delete Unit "${s.unitNumber}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/spaces/${s.id}`, { method: 'DELETE' });
      if (res.ok) {
        setMsg({ type: 'success', text: `Unit ${s.unitNumber} deleted successfully.` });
        load();
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to delete space.' });
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Available Spaces</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', margin: '4px 0 0' }}>
            Manage commercial units, pricing, and leasing status
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          + Add Space
        </button>
      </div>

      {msg && (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <p>Loading spaces…</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '48px' }}>Photo</th>
                <th>Unit</th>
                <th>Floor</th>
                <th>Area</th>
                <th>Rent/Month</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {spaces.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No spaces listed yet. Click &quot;Add Space&quot; to create one.
                  </td>
                </tr>
              )}
              {spaces.map((s) => (
                <tr key={s.id}>
                  <td>
                    {s.photoUrl ? (
                      <Image
                        src={s.photoUrl}
                        alt={`Unit ${s.unitNumber}`}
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
                    <strong>Unit {s.unitNumber}</strong>
                  </td>
                  <td>{s.floor} Floor</td>
                  <td>{s.area ? `${s.area} sqft` : '—'}</td>
                  <td>{s.monthlyRent ? `₹${s.monthlyRent.toLocaleString('en-IN')}` : '—'}</td>
                  <td>
                    {s.status === 'AVAILABLE' ? (
                      <span className="chip chip-green">Available</span>
                    ) : (
                      <span className="chip chip-red">Occupied</span>
                    )}
                  </td>
                  <td>
                    <div className="actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => toggleStatus(s)}
                        title={s.status === 'AVAILABLE' ? 'Mark Occupied' : 'Mark Available'}
                      >
                        {s.status === 'AVAILABLE' ? 'Mark Occupied' : 'Mark Available'}
                      </button>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline"
                        style={{ color: 'var(--red)', borderColor: 'var(--red)' }}
                        onClick={() => remove(s)}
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
              <h2>{editing ? `Edit Unit ${editing.unitNumber}` : 'Add New Commercial Space'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Unit Number *</label>
                <input
                  className="form-input"
                  value={form.unitNumber}
                  onChange={(e) => setForm({ ...form, unitNumber: e.target.value })}
                  placeholder="e.g. G-15 or F-3"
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
                <label className="form-label">Area (sq ft)</label>
                <input
                  className="form-input"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  placeholder="e.g. 2350"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Rent (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.monthlyRent}
                  onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                  placeholder="e.g. 60000"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'AVAILABLE' | 'OCCUPIED' })}
              >
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
              </select>
            </div>

            {/* Photo Upload / URL */}
            <div className="form-group">
              <label className="form-label">Unit Photo</label>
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
                    {form.photoUrl ? (
                      <div>
                        <Image
                          src={form.photoUrl}
                          alt="Preview"
                          unoptimized
                          width={140}
                          height={90}
                          style={{ maxHeight: '90px', width: 'auto', borderRadius: '4px', objectFit: 'cover' }}
                        />
                        <div style={{ marginTop: '.5rem', fontSize: '.85rem', color: 'var(--text-muted)' }}>
                          {uploading ? 'Uploading…' : 'Uploaded — click to replace'}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontWeight: 600, marginBottom: '.25rem' }}>
                          {uploading ? 'Uploading…' : 'Drop unit image here or click to browse'}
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
                    value={form.photoUrl || ''}
                    onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                    placeholder="/uploads/... or https://..."
                  />
                  {form.photoUrl && (
                    <div style={{ marginTop: '.5rem' }}>
                      <Image
                        src={form.photoUrl}
                        alt="Preview"
                        unoptimized
                        width={140}
                        height={90}
                        style={{ maxHeight: '90px', width: 'auto', borderRadius: '4px', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Basic Facilities</label>
              <textarea
                className="form-textarea"
                value={form.basicFacilities}
                onChange={(e) => setForm({ ...form, basicFacilities: e.target.value })}
                placeholder="e.g. Main road-facing, generator facility available on rental basis, parking, electricity connection, water supply."
                style={{ minHeight: '80px' }}
              />
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '8px' }}
              onClick={save}
              disabled={saving || !form.unitNumber}
            >
              {saving ? 'Saving…' : editing ? 'Update Space' : 'Add Space'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
