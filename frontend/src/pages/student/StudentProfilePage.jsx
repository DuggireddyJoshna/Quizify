import { useState } from 'react';
import { Save, User, Building2, Lock, Mail } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const StudentProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [institution, setInstitution] = useState(user?.institution || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name, institution, bio };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      refreshUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Account Profile" subtitle="Manage your personal information and password.">
      <div className="mx-auto max-w-2xl">
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name || 'Profile'}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl object-cover shadow-lg ring-2 ring-indigo-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-2xl font-extrabold text-white shadow-lg">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <Badge variant={user?.role} className="capitalize">
                  {user?.role}
                </Badge>
                <Badge variant={user?.status || 'active'} className="capitalize">
                  {user?.status || 'active'}
                </Badge>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Email (Read-Only)</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label-text">Institution</label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="University / College / Organization"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us a bit about your learning or teaching interests..."
                className="input-field resize-none"
              />
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lock className="h-4 w-4 text-indigo-600" /> Change Password (Optional)
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">New Password</label>
                  <input
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfilePage;
