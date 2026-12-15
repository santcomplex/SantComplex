'use client';

import { useEffect, useState, useCallback } from 'react';

type Enquiry = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  status: 'NEW' | 'READ' | 'ARCHIVED';
  createdAt: string;
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/enquiries');
      if (res.ok) {
        const data = await res.json();
        setEnquiries(data);
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to load enquiries.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function fetchInitial() {
      try {
        const res = await fetch('/api/enquiries');
        if (res.ok) {
          const data = await res.json();
          if (!ignore) setEnquiries(data);
        }
      } catch {
        if (!ignore) setMsg({ type: 'error', text: 'Failed to load enquiries.' });
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    fetchInitial();
    return () => {
      ignore = true;
    };
  }, []);

  async function toggleStatus(e: Enquiry) {
    const nextStatus = e.status === 'NEW' ? 'READ' : 'NEW';
    try {
      const res = await fetch(`/api/enquiries/${e.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === e.id ? { ...item, status: nextStatus } : item))
        );
        setMsg({ type: 'success', text: `Enquiry marked as ${nextStatus.toLowerCase()}.` });
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to update enquiry status.' });
    }
  }

  async function remove(e: Enquiry) {
    if (!confirm(`Delete enquiry from "${e.name}"?`)) return;
    try {
      const res = await fetch(`/api/enquiries/${e.id}`, { method: 'DELETE' });
      if (res.ok) {
        setEnquiries((prev) => prev.filter((item) => item.id !== e.id));
        setMsg({ type: 'success', text: 'Enquiry deleted successfully.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Failed to delete enquiry.' });
    }
  }

  const newCount = enquiries.filter((e) => e.status === 'NEW').length;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Customer Enquiries</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', margin: '4px 0 0' }}>
            Messages received through the contact form and routed to FormSpree
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="btn btn-sm btn-outline" onClick={load} title="Refresh enquiries">
            ↻ Refresh
          </button>
          <span className="chip chip-red" style={{ fontSize: '12px', padding: '6px 14px' }}>
            {newCount} New
          </span>
        </div>
      </div>

      {msg && (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <p>Loading enquiries…</p>
      ) : enquiries.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
            />
          </svg>
          <h3>No enquiries yet</h3>
          <p>Enquiries submitted via the website contact form will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {enquiries.map((e) => (
            <div key={e.id} className="card" style={{ transition: 'none' }}>
              <div className="card-body">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '.75rem',
                  }}
                >
                  <div>
                    <h3 className="card-title" style={{ marginBottom: '.25rem' }}>
                      {e.name}
                    </h3>
                    <div className="card-meta">
                      {e.phone && <span>Phone: {e.phone}</span>}
                      {e.email && <span>Email: {e.email}</span>}
                      <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                        {new Date(e.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <span className={`chip ${e.status === 'NEW' ? 'chip-red' : 'chip-gray'}`}>
                    {e.status}
                  </span>
                </div>

                <p
                  style={{
                    color: 'var(--text)',
                    lineHeight: 1.7,
                    background: 'var(--bg)',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    margin: '12px 0',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {e.message}
                </p>

                <div
                  style={{
                    marginTop: '1rem',
                    display: 'flex',
                    gap: '.75rem',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  {e.phone && (
                    <>
                      <a
                        href={`https://wa.me/${e.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-success"
                        style={{ textDecoration: 'none' }}
                      >
                        WhatsApp
                      </a>
                      <a
                        href={`tel:${e.phone}`}
                        className="btn btn-sm btn-outline"
                        style={{ textDecoration: 'none' }}
                      >
                        Call
                      </a>
                    </>
                  )}
                  {e.email && (
                    <a
                      href={`mailto:${e.email}?subject=Re: Sant Complex Enquiry`}
                      className="btn btn-sm btn-outline"
                      style={{ textDecoration: 'none' }}
                    >
                      Email
                    </a>
                  )}
                  <div style={{ flex: 1 }}></div>
                  <button className="btn btn-sm btn-outline" onClick={() => toggleStatus(e)}>
                    {e.status === 'NEW' ? 'Mark as Read' : 'Mark as New'}
                  </button>
                  <button
                    className="btn btn-sm btn-outline"
                    style={{ borderColor: 'var(--red)', color: 'var(--red)' }}
                    onClick={() => remove(e)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
