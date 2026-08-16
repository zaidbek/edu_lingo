import { useEffect, useState } from 'react';
import { Users, UsersRound, GraduationCap, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Loading, { Skeleton } from '../components/Loading';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

function Bar({ label, value, total, color }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-sm text-gray-500 dark:text-gray-400 shrink-0">{label}</span>
      <div className="flex-1 h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-sm font-semibold text-gray-700 dark:text-gray-200 text-right">
        {value}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  const totalToday = stats
    ? stats.today.present + stats.today.absent + stats.today.late + stats.today.notMarked
    : 0;

  return (
    <div className="space-y-6">
      <div className="animate-fadeIn">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Here's what's happening with your academy today.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Students" value={stats.studentsCount} accent="primary" />
          <StatCard icon={UsersRound} label="Groups" value={stats.groupsCount} accent="green" />
          <StatCard icon={GraduationCap} label="Teachers" value={stats.teachersCount} accent="amber" />
          <StatCard icon={BarChart3} label="Attendance" value={stats.overallRate} suffix="%" accent="primary" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-5">Today's Attendance</h2>
          {loading || !stats ? (
            <Loading rows={4} />
          ) : (
            <div className="space-y-4">
              <Bar label="Present" value={stats.today.present} total={totalToday} color="bg-green-500" />
              <Bar label="Absent" value={stats.today.absent} total={totalToday} color="bg-red-500" />
              <Bar label="Late" value={stats.today.late} total={totalToday} color="bg-amber-500" />
              <Bar
                label="Not marked"
                value={stats.today.notMarked}
                total={totalToday}
                color="bg-gray-300 dark:bg-gray-700"
              />
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Groups</h2>
          {loading || !stats ? (
            <Loading rows={3} />
          ) : stats.recentGroups.length === 0 ? (
            <p className="text-sm text-gray-400">No groups yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentGroups.map((g) => (
                <Link
                  key={g._id}
                  to={`/groups/${g._id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{g.name}</p>
                    <p className="text-xs text-gray-400">{g.studentsCount} students</p>
                  </div>
                  <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {g.attendanceRate}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
