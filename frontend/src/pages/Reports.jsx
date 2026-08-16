import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../services/api';
import Card from '../components/Card';
import Loading from '../components/Loading';

export default function Reports() {
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/groups'), api.get('/teachers'), api.get('/payments')])
      .then(([gRes, tRes, pRes]) => {
        setGroups(gRes.data);
        setTeachers(tRes.data);
        setPayments(pRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const groupChartData = groups.map((g) => ({ name: g.name, Attendance: g.attendanceRate }));
  const teacherChartData = teachers.map((t) => ({ name: t.name.split(' ')[0], Attendance: t.attendanceRate }));

  const paymentStats = ['paid', 'pending', 'overdue'].map((status) => ({
    name: status[0].toUpperCase() + status.slice(1),
    count: payments.filter((p) => p.status === status).length,
  }));

  if (loading) return <Loading rows={8} />;

  return (
    <div className="space-y-6">
      <div className="animate-fadeIn">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
          Attendance and payment statistics across your academy
        </p>
      </div>

      <Card>
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Group Attendance</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groupChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="Attendance" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Teacher Statistics</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teacherChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="Attendance" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Payment Statistics</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentStats}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Payments" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
