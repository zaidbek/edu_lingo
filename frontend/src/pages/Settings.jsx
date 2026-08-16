import { useState } from 'react';
import { Moon, Sun, User, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

export default function Settings() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="animate-fadeIn">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Manage your account and preferences</p>
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-5">
          <User size={18} className="text-gray-400" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Profile</h2>
        </div>
        <div className="space-y-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Email" value={user?.email || ''} disabled className="opacity-60" />
          <Button>Save Changes</Button>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-5">
          <Shield size={18} className="text-gray-400" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Account</h2>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Role</span>
          <span className="font-medium text-gray-800 dark:text-gray-100 capitalize">{user?.role}</span>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {dark ? <Moon size={18} className="text-gray-400" /> : <Sun size={18} className="text-gray-400" />}
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">Appearance</h2>
              <p className="text-xs text-gray-400 mt-0.5">Toggle between light and dark mode</p>
            </div>
          </div>
          <button
            onClick={toggle}
            className={`w-12 h-7 rounded-full transition-colors relative ${dark ? 'bg-primary-600' : 'bg-gray-200'}`}
          >
            <span
              className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform shadow ${
                dark ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </Card>
    </div>
  );
}
