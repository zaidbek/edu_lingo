import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, UsersRound, Clock } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const DAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const emptyForm = {
  name: '',
  course: '',
  teacher: '',
  room: '',
  days: [],
  startTime: '',
  endTime: '',
  maxStudents: 15,
};

export default function Groups() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [gRes, tRes] = await Promise.all([api.get('/groups'), api.get('/teachers')]);
      setGroups(gRes.data);
      setTeachers(tRes.data);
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

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      days: f.days.includes(day) ? f.days.filter((d) => d !== day) : [...f.days, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/groups', form);
      showToast('Group created successfully');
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Groups</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{groups.length} active groups</p>
        </div>
        {canEdit && (
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            New Group
          </Button>
        )}
      </div>

      {loading ? (
        <Loading rows={6} />
      ) : groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={UsersRound}
            title="No groups found."
            action={
              canEdit && (
                <Button icon={Plus} onClick={() => setModalOpen(true)}>
                  New Group
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((g) => (
            <Card key={g._id} hover>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">{g.name}</h3>
                <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400">
                  {g.attendanceRate}%
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Teacher: {g.teacher?.name || '—'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{g.studentsCount} Students</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
                <Clock size={13} />
                {g.days?.join(' / ') || '—'} · {g.startTime || '—'}
              </div>
              <Link to={`/groups/${g._id}`}>
                <Button variant="secondary" className="w-full">
                  Open Group
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Group">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Group Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Course" required value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
            <Select
              label="Teacher"
              placeholder="Select teacher"
              value={form.teacher}
              onChange={(e) => setForm({ ...form, teacher: e.target.value })}
              options={teachers.map((t) => ({ value: t._id, label: t.name }))}
            />
          </div>
          <Input label="Room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Days</label>
            <div className="flex flex-wrap gap-2">
              {DAY_OPTIONS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    form.days.includes(d)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            <Input label="End Time" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            <Input
              label="Max Students"
              type="number"
              value={form.maxStudents}
              onChange={(e) => setForm({ ...form, maxStudents: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Creating...' : 'Create Group'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
