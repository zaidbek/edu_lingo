import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import api from '../services/api';
import Card from '../components/Card';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

export default function Attendance() {
  const [groups, setGroups] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/groups'), api.get('/attendance/today-summary')])
      .then(([gRes, sRes]) => {
        setGroups(gRes.data);
        setSummary(sRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="animate-fadeIn">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
          Select a group to mark or review today's attendance
        </p>
      </div>

      {loading ? (
        <Loading rows={4} />
      ) : (
        <>
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{summary.present}</p>
                <p className="text-xs text-gray-400 mt-1">Present</p>
              </Card>
              <Card className="text-center">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{summary.absent}</p>
                <p className="text-xs text-gray-400 mt-1">Absent</p>
              </Card>
              <Card className="text-center">
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{summary.late}</p>
                <p className="text-xs text-gray-400 mt-1">Late</p>
              </Card>
              <Card className="text-center">
                <p className="text-2xl font-bold text-gray-500 dark:text-gray-400">{summary.notMarked}</p>
                <p className="text-xs text-gray-400 mt-1">Not marked</p>
              </Card>
            </div>
          )}

          <Card>
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Groups</h2>
            {groups.length === 0 ? (
              <EmptyState icon={ClipboardCheck} title="No groups found." />
            ) : (
              <div className="space-y-2">
                {groups.map((g) => (
                  <Link
                    key={g._id}
                    to={`/groups/${g._id}`}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{g.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {g.studentsCount} students · Teacher: {g.teacher?.name || '—'}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                      {g.attendanceRate}%
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
