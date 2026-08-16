import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, X, History } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../components/Toast';
import Card from '../components/Card';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

function StatBlock({ label, value, color }) {
  return (
    <div className="text-center">
      <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default function GroupDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [history, setHistory] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const res = await api.get(`/groups/${id}`);
      setData(res.data);
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    api.get(`/attendance/history/${id}`).then((res) => setHistory(res.data.slice(0, 6)));
  }, [id]);

  const mark = async (studentId, status) => {
    setSavingId(studentId);
    try {
      await api.post('/attendance', { studentId, groupId: id, status });
      showToast('✓ Attendance saved');
      await fetchData();
      const h = await api.get(`/attendance/history/${id}`);
      setHistory(h.data.slice(0, 6));
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <Loading rows={8} />;
  if (!data) return <p className="text-gray-400">Group not found.</p>;

  const { group, students, today } = data;

  return (
    <div className="space-y-6">
      <Link to="/groups" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors">
        <ArrowLeft size={15} /> Back to Groups
      </Link>

      <Card className="animate-fadeIn">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{group.name}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Teacher: {group.teacher?.name || '—'} · Students: {students.length}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Today: {new Date(today.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-4 sm:gap-6">
            <StatBlock label="Total" value={today.total} color="text-gray-900 dark:text-white" />
            <StatBlock label="Present" value={today.present} color="text-green-600 dark:text-green-400" />
            <StatBlock label="Absent" value={today.absent} color="text-red-600 dark:text-red-400" />
            <StatBlock label="Attendance" value={`${today.rate}%`} color="text-primary-600 dark:text-primary-400" />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Today's Attendance</h2>
        {students.length === 0 ? (
          <EmptyState title="No students in this group yet." />
        ) : (
          <div className="space-y-2">
            {students.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <Link
                    to={`/students/${s._id}`}
                    className="font-medium text-gray-800 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 truncate block"
                  >
                    {s.fullName}
                  </Link>
                  <p className="text-xs text-gray-400 capitalize mt-0.5">
                    {s.todayStatus === 'not_marked' ? 'Not marked' : s.todayStatus}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    disabled={savingId === s._id}
                    onClick={() => mark(s._id, 'present')}
                    className={`w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl font-bold text-lg transition-all active:scale-95 disabled:opacity-50 ${
                      s.todayStatus === 'present'
                        ? 'bg-green-500 text-white shadow-md shadow-green-500/30'
                        : 'bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900'
                    }`}
                  >
                    <Check size={20} />
                  </button>
                  <button
                    disabled={savingId === s._id}
                    onClick={() => mark(s._id, 'absent')}
                    className={`w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl font-bold text-lg transition-all active:scale-95 disabled:opacity-50 ${
                      s.todayStatus === 'absent'
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/30'
                        : 'bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900'
                    }`}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <History size={16} className="text-gray-400" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Attendance History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-gray-400">No history yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                  <th className="py-2.5 px-3 font-medium">Date</th>
                  <th className="py-2.5 px-3 font-medium">Present</th>
                  <th className="py-2.5 px-3 font-medium">Absent</th>
                  <th className="py-2.5 px-3 font-medium">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {history.map((h) => (
                  <tr key={h.date}>
                    <td className="py-2.5 px-3 text-gray-600 dark:text-gray-300">
                      {new Date(h.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                    </td>
                    <td className="py-2.5 px-3 text-green-600 dark:text-green-400 font-medium">{h.present}</td>
                    <td className="py-2.5 px-3 text-red-600 dark:text-red-400 font-medium">{h.absent}</td>
                    <td className="py-2.5 px-3 font-semibold text-gray-800 dark:text-gray-100">{h.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
