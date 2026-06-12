import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { X, Tag, Plus, Trash2, Edit2 } from 'lucide-react';

interface Label {
  id: string;
  name: string;
  color: string;
  description?: string;
}

export const GlobalLabelsModal = ({ onClose }: { onClose: () => void }) => {
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Edit/Create form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#4f46e5');
  const [description, setDescription] = useState('');

  const fetchLabels = async () => {
    try {
      setLoading(true);
      const { data } = await api.fetch('/v1/admin/labels');
      setLabels((data as Label[]) || []);
    } catch {
      alert('Failed to fetch labels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLabels();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      if (editingId === 'new') {
        await api.fetch('/v1/admin/labels', {
          method: 'POST',
          body: JSON.stringify({ name, color, description })
        });
      } else if (editingId) {
        await api.fetch(`/v1/admin/labels/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({ name, color, description })
        });
      }
      setEditingId(null);
      setName('');
      setColor('#4f46e5');
      setDescription('');
      fetchLabels();
    } catch {
      alert('Failed to save label');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this global label? It will not remove it from users who already have it.')) return;
    try {
      await api.fetch(`/v1/admin/labels/${id}`, { method: 'DELETE' });
      fetchLabels();
    } catch {
      alert('Failed to delete label');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div className="panel" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.6rem' }}>
          <h3 className="panel-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Tag size={20} color="var(--primary)" /> Manage Global Labels
          </h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        {editingId ? (
          <form onSubmit={handleSave} style={{ background: 'var(--surface-ceramic)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
            <h4 style={{ margin: '0 0 1rem 0' }}>{editingId === 'new' ? 'Create New Label' : 'Edit Label'}</h4>
            
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Label Name</label>
              <input type="text" className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. vip, beta_tester" required autoFocus />
            </div>

            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Color</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input 
                  type="color" 
                  value={color} 
                  onChange={e => setColor(e.target.value)} 
                  style={{ width: '40px', height: '40px', padding: 0, border: 'none', borderRadius: '4px', cursor: 'pointer' }} 
                />
                <input 
                  type="text" 
                  className="input-field" 
                  value={color} 
                  onChange={e => setColor(e.target.value)} 
                  placeholder="#4f46e5" 
                  style={{ flex: 1 }}
                />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Description (optional)</label>
              <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} placeholder="What does this label mean?" style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Label</button>
            </div>
          </form>
        ) : (
          <button onClick={() => { setEditingId('new'); setName(''); setColor('#4f46e5'); setDescription(''); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', width: '100%', justifyContent: 'center' }}>
            <Plus size={16} /> Create New Label
          </button>
        )}

        <div>
          {loading ? <div className="text-secondary">Loading labels...</div> : labels.length === 0 ? <div className="text-secondary">No global labels created yet.</div> : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {labels.map(label => (
                <li key={label.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div>
                    <span style={{ background: label.color, color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '1rem', fontWeight: 500 }}>
                      {label.name}
                    </span>
                    {label.description && <div className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>{label.description}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => { setEditingId(label.id); setName(label.name); setColor(label.color || '#4f46e5'); setDescription(label.description || ''); }} className="btn btn-secondary" style={{ padding: '4px 8px' }}>
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(label.id)} className="btn btn-secondary text-danger" style={{ padding: '4px 8px' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
