import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Users } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const emptyForm = {
  fullName: '',
  phone: '',
  email: '',
  group: '',
  birthDate: '',
  parentPhone: '',
  notes: '',
};

export default function Students() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (groupFilter) params.group = groupFilter;
      const [sRes, gRes] = await Promise.all([
        api.get('/students', { params }),
        api.get('/groups'),
      ]);
      setStudents(sRes.data);
      setGroups(gRes.data);
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, groupFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      fullName: s.fullName || '',
      phone: s.phone || '',
      email: s.email || '',
      group: s.group?._id || '',
      birthDate: s.birthDate ? s.birthDate.slice(0, 10) : '',
      parentPhone: s.parentPhone || '',
      notes: s.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/students/${editing._id}`, form);
        showToast('Student updated successfully');
      } else {
        await api.post('/students', form);
        showToast('Student successfully added');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/students/${deleteTarget._id}`);
      showToast('Student deleted');
      setDeleteTarget(null);
      fetchData();
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Students</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {students.length} total students
          </p>
        </div>
        {canEdit && (
          <Button icon={Plus} onClick={openAdd}>
            Add Student
          </Button>
        )}
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="input-field pl-10"
            />
          </div>
          <Select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            placeholder="All groups"
            options={groups.map((g) => ({ value: g._id, label: g.name }))}
            className="sm:w-56"
          />
        </div>

        {loading ? (
          <Loading rows={6} />
        ) : students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found."
            action={
              canEdit && (
                <Button icon={Plus} onClick={openAdd}>
                  Add Student
                </Button>
              )
            }
          />
        ) : (
          <Table columns={['Student', 'Phone', 'Group', 'Teacher', 'Attendance', 'Status', 'Actions']}>
            {students.map((s) => (
              <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="py-3 px-3">
                  <Link to={`/students/${s._id}`} className="font-medium text-gray-800 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400">
                    {s.fullName}
                  </Link>
                </td>
                <td className="py-3 px-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{s.phone || '—'}</td>
                <td className="py-3 px-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{s.group?.name || '—'}</td>
                <td className="py-3 px-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{s.group?.teacher?.name || '—'}</td>
                <td className="py-3 px-3">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">{s.attendanceRate}%</span>
                </td>
                <td className="py-3 px-3">
                  <Badge status={s.status} />
                </td>
                <td className="py-3 px-3">
                  {canEdit && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(s)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary-600 transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(s)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add Student'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 XX XXX XX XX"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <Select
            label="Group"
            placeholder="Select a group"
            value={form.group}
            onChange={(e) => setForm({ ...form, group: e.target.value })}
            options={groups.map((g) => ({ value: g._id, label: g.name }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Birth Date"
              type="date"
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            />
            <Input
              label="Parent Phone"
              value={form.parentPhone}
              onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
              placeholder="+998 XX XXX XX XX"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Student'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Are you sure you want to delete ${deleteTarget?.fullName}? This action cannot be undone.`}
      />
    </div>
  );
}
