import { useEffect, useState } from 'react';
import { Plus, GraduationCap } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const emptyForm = { name: '', subject: '', phone: '', email: '' };

export default function Teachers() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data);
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/teachers', form);
      showToast('Teacher added successfully');
      setModalOpen(false);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Teachers</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{teachers.length} teachers</p>
        </div>
        {canEdit && (
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            Add Teacher
          </Button>
        )}
      </div>

      {loading ? (
        <Loading rows={4} />
      ) : teachers.length === 0 ? (
        <Card>
          <EmptyState icon={GraduationCap} title="No teachers found." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachers.map((t) => (
            <Card key={t._id} hover>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {t.name?.[0]}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.subject} Teacher</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center border-t border-gray-100 dark:border-gray-800 pt-4">
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{t.groupsCount}</p>
                  <p className="text-xs text-gray-400">Groups</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{t.studentsCount}</p>
                  <p className="text-xs text-gray-400">Students</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{t.attendanceRate}%</p>
                  <p className="text-xs text-gray-400">Attendance</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Teacher">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Add Teacher'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
