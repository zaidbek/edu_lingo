import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Users2, GraduationCap, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import api from '../services/api';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Loading from '../components/Loading';

const COLORS = ['#22c55e', '#ef4444'];

export default function StudentProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/students/${id}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading rows={8} />;
  if (!data) return <p className="text-gray-400">Student not found.</p>;

  const { student, attendance } = data;
  const pieData = [
    { name: 'Present', value: attendance.present },
    { name: 'Absent', value: attendance.absent },
  ];

  return (
    <div className="space-y-6">
      <Link to="/students" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors">
        <ArrowLeft size={15} /> Back to Students
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-600 text-white flex items-center justify-center text-2xl font-bold shrink-0">
              {student.fullName[0]}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{student.fullName}</h1>
              <Badge status={student.status} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="flex items-center gap-3">
              <Phone size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{student.phone || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users2 size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Group</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{student.group?.name || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <GraduationCap size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Teacher</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{student.group?.teacher?.name || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Joined</p>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {student.joinedAt ? new Date(student.joinedAt).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
          </div>

          {student.notes && (
            <div className="mt-6 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-300">
              {student.notes}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Attendance</h2>
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-green-600 dark:text-green-400 font-medium">Present: {attendance.present}</span>
            <span className="text-red-600 dark:text-red-400 font-medium">Absent: {attendance.absent}</span>
          </div>
          <div className="h-40">
            {attendance.total === 0 ? (
              <p className="text-sm text-gray-400 text-center pt-14">No attendance records yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={40} outerRadius={60} paddingAngle={3}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <p className="text-center text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {attendance.rate}%
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Attendance History</h2>
        {attendance.history.length === 0 ? (
          <p className="text-sm text-gray-400">No records yet.</p>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {attendance.history.slice(0, 15).map((r) => (
              <div key={r._id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-gray-500 dark:text-gray-400">
                  {new Date(r.date).toLocaleDateString()}
                </span>
                <Badge status={r.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
