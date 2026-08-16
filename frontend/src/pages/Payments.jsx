import { useEffect, useState } from 'react';
import { Plus, Wallet } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Select from '../components/Select';
import Input from '../components/Input';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const emptyForm = { student: '', amount: 500000, status: 'pending', period: '', method: 'cash' };

export default function Payments() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'admin' || user?.role === 'manager';

  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const [pRes, sRes] = await Promise.all([
        api.get('/payments', { params }),
        api.get('/students'),
      ]);
      setPayments(pRes.data);
      setStudents(sRes.data);
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/payments', form);
      showToast('Payment recorded successfully');
      setModalOpen(false);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (p) => {
    try {
      await api.put(`/payments/${p._id}`, { status: 'paid', paidAt: new Date() });
      showToast('Marked as paid');
      fetchData();
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{payments.length} records</p>
        </div>
        {canEdit && (
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            Record Payment
          </Button>
        )}
      </div>

      <Card>
        <div className="mb-5 sm:w-56">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All statuses"
            options={[
              { value: 'paid', label: 'Paid' },
              { value: 'pending', label: 'Pending' },
              { value: 'overdue', label: 'Overdue' },
            ]}
          />
        </div>

        {loading ? (
          <Loading rows={6} />
        ) : payments.length === 0 ? (
          <EmptyState icon={Wallet} title="No payments found." />
        ) : (
          <Table columns={['Student', 'Amount', 'Period', 'Status', 'Next Payment', 'Actions']}>
            {payments.map((p) => (
              <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="py-3 px-3 font-medium text-gray-800 dark:text-gray-100">{p.student?.fullName || '—'}</td>
                <td className="py-3 px-3 text-gray-600 dark:text-gray-300">{p.amount.toLocaleString()} UZS</td>
                <td className="py-3 px-3 text-gray-500 dark:text-gray-400">{p.period || '—'}</td>
                <td className="py-3 px-3">
                  <Badge status={p.status} />
                </td>
                <td className="py-3 px-3 text-gray-500 dark:text-gray-400">
                  {p.nextPaymentDate ? new Date(p.nextPaymentDate).toLocaleDateString() : '—'}
                </td>
                <td className="py-3 px-3">
                  {canEdit && p.status !== 'paid' && (
                    <Button size="sm" variant="secondary" onClick={() => markPaid(p)}>
                      Mark Paid
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Student"
            required
            placeholder="Select student"
            value={form.student}
            onChange={(e) => setForm({ ...form, student: e.target.value })}
            options={students.map((s) => ({ value: s._id, label: s.fullName }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Amount (UZS)"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'paid', label: 'Paid' },
                { value: 'pending', label: 'Pending' },
                { value: 'overdue', label: 'Overdue' },
              ]}
            />
          </div>
          <Input label="Period" placeholder="e.g. August 2026" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Record Payment'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
