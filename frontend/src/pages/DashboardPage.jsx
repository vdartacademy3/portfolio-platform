import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award, BarChart3, BriefcaseBusiness, CheckCircle2, Code2,
  GraduationCap, BookOpen, Trophy, Save, Plus, Pencil, Trash2,
  X, Sparkles, UserRound, Eye, Link2, KeyRound, Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, appendFormValue, mediaUrl } from '../lib/api';
import { resourceConfigs } from '../lib/resourceConfigs';
import { Avatar } from '../components/Avatar';
import { FileControl, DynamicFields } from '../components/FormFields';
import { ConfirmModal } from '../components/ConfirmModal';
import { UnsavedChangesGuard } from '../components/UnsavedChangesGuard';
import { DashboardSkeleton } from '../components/Skeletons';

const RESOURCE_ICONS = {
  projects: BriefcaseBusiness,
  skills: Code2,
  education: GraduationCap,
  certifications: Award,
  internships: BookOpen,
  achievements: Trophy,
};

function emptyProfile() {
  return {
    full_name: '', email: '', headline: '', bio: '', profile_picture: null,
    phone_number: '', date_of_birth: '', gender: '', address: '', city: '',
    state: '', country: '', linkedin_url: '', github_url: '', portfolio_url: '',
    resume: null,
  };
}

function toProfileForm(p) {
  return {
    ...emptyProfile(),
    full_name: p.display_name || p.username || '',
    email: p.email || '',
    headline: p.headline || '',
    bio: p.bio || '',
    phone_number: p.phone_number || '',
    date_of_birth: p.date_of_birth || '',
    gender: p.gender || '',
    address: p.address || '',
    city: p.city || '',
    state: p.state || '',
    country: p.country || '',
    linkedin_url: p.linkedin_url || '',
    github_url: p.github_url || '',
    portfolio_url: p.portfolio_url || '',
  };
}

function createEmptyForms() {
  return Object.fromEntries(
    Object.entries(resourceConfigs).map(([k, c]) => [k, { ...c.empty }])
  );
}

export function DashboardPage({ showNotice }) {
  const { token, isAuthed } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [profileForm, setProfileForm] = useState(emptyProfile());
  const [activeResource, setActiveResource] = useState('projects');
  const [resourceData, setResourceData] = useState({});
  const [resourceForms, setResourceForms] = useState(createEmptyForms);
  const [editing, setEditing] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [confirmModal, setConfirmModal] = useState({ open: false, key: null, item: null });
  const [profileDirty, setProfileDirty] = useState(false);
  const [liveAvatar, setLiveAvatar] = useState(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingResource, setSavingResource] = useState(false);

  useEffect(() => {
    if (!isAuthed) { navigate('/auth'); return; }
    loadWorkspace();
  }, [isAuthed]);

  async function loadWorkspace() {
    setWorkspaceLoading(true);
    try {
      const [profileData, dashboardData, ...lists] = await Promise.all([
        apiRequest('/api/auth/profile/', { token }),
        apiRequest('/api/dashboard/', { token }),
        ...Object.values(resourceConfigs).map((c) =>
          apiRequest(`${c.endpoint}${c.endpoint === '/api/projects/' ? '?mine=true' : ''}`, { token })
        ),
      ]);
      setProfile(profileData);
      setProfileForm(toProfileForm(profileData));
      setDashboard(dashboardData);
      setResourceData(
        Object.fromEntries(Object.keys(resourceConfigs).map((k, i) => [k, lists[i]]))
      );
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setWorkspaceLoading(false);
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    const form = new FormData();
    Object.entries(profileForm).forEach(([k, v]) => appendFormValue(form, k, v));
    setSavingProfile(true);
    try {
      const data = await apiRequest('/api/auth/profile/', { method: 'PATCH', token, body: form, isForm: true });
      setProfile(data);
      setProfileForm(toProfileForm(data));
      setProfileDirty(false);
      setLiveAvatar(null);
      showNotice('Profile saved successfully!');
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  function updateProfileForm(updates) {
    setProfileForm((prev) => ({ ...prev, ...updates }));
    setProfileDirty(true);
    // Live avatar preview
    if (updates.profile_picture instanceof File) {
      setLiveAvatar(URL.createObjectURL(updates.profile_picture));
    }
  }

  async function saveResource(key, e) {
    e.preventDefault();
    const config = resourceConfigs[key];
    const form = new FormData();
    Object.entries(resourceForms[key]).forEach(([k, v]) => appendFormValue(form, k, v));
    const item = editing[key];
    setSavingResource(true);
    try {
      await apiRequest(item ? `${config.endpoint}${item.id}/` : config.endpoint, {
        method: item ? 'PATCH' : 'POST',
        token,
        body: form,
        isForm: true,
      });
      setResourceForms((f) => ({ ...f, [key]: { ...config.empty } }));
      setEditing((ed) => ({ ...ed, [key]: null }));
      showNotice(item ? `${config.label} updated!` : `${config.label} added!`);
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setSavingResource(false);
    }
  }

  async function deleteResource(key, item) {
    setConfirmModal({ open: true, key, item });
  }

  async function confirmDelete() {
    const { key, item } = confirmModal;
    setConfirmModal({ open: false, key: null, item: null });
    try {
      await apiRequest(`${resourceConfigs[key].endpoint}${item.id}/`, { method: 'DELETE', token });
      showNotice(`${resourceConfigs[key].label} deleted.`);
      await loadWorkspace();
    } catch (err) {
      showNotice(err.message, 'error');
    }
  }

  function startEdit(key, item) {
    const next = { ...resourceConfigs[key].empty };
    Object.keys(next).forEach((f) => {
      next[f] = ['image', 'certificate_file', 'offer_letter'].includes(f) ? null : (item[f] ?? '');
    });
    setResourceForms((f) => ({ ...f, [key]: next }));
    setEditing((ed) => ({ ...ed, [key]: item }));
    setActiveResource(key);
    setActiveTab('resources');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const counts = dashboard?.counts || {};
  const completion = dashboard?.profile_completion || profile?.profile_completion || 0;

  if (workspaceLoading && !profile) return <DashboardSkeleton />;

  const OVERVIEW_STATS = [
    { icon: CheckCircle2, label: 'Profile', value: `${completion}%`, color: 'text-[#00d4aa]' },
    { icon: BriefcaseBusiness, label: 'Projects', value: counts.projects || 0, color: 'text-blue-400' },
    { icon: Code2, label: 'Skills', value: counts.skills || 0, color: 'text-purple-400' },
    { icon: Award, label: 'Certifications', value: counts.certifications || 0, color: 'text-amber-400' },
    { icon: BarChart3, label: 'Visitors', value: counts.visitors || profile?.visitor_count || 0, color: 'text-pink-400' },
  ];

  return (
    <div className="min-h-screen pt-16" style={{ backgroundColor: 'var(--bg)' }}>
      <UnsavedChangesGuard isDirty={profileDirty} />
      <ConfirmModal
        open={confirmModal.open}
        title={`Delete ${confirmModal.key ? resourceConfigs[confirmModal.key]?.label : ''}`}
        message="This action cannot be undone. The item will be permanently removed."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmModal({ open: false, key: null, item: null })}
      />
      <div className="section-container py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col gap-2 w-56 shrink-0 sticky top-24 self-start">
            <div className="card p-4 flex items-center gap-3 mb-2">
              {liveAvatar ? (
                <img src={liveAvatar} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-[#00d4aa]/30" />
              ) : (
                <Avatar profile={profile} size="md" />
              )}
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white text-sm truncate">
                  {profile?.display_name || profile?.username || 'Student'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {profile?.headline || 'Portfolio owner'}
                </p>
              </div>
            </div>

            {/* Completion bar */}
            <div className="card p-3 mb-2">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-500 dark:text-slate-400">Profile completion</span>
                <span className="font-bold text-[#00d4aa]">{completion}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completion}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#00d4aa] to-cyan-400"
                />
              </div>
            </div>

            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'profile', label: 'Profile', icon: UserRound },
              { id: 'resources', label: 'Manage Content', icon: Plus },
              { id: 'password', label: 'Change Password', icon: KeyRound },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === id
                    ? 'bg-[#00d4aa] text-white shadow-glow'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}

            <div className="border-t border-slate-200 dark:border-white/10 pt-2 mt-1">
              <a
                href={`/u/${profile?.username}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-all"
              >
                <Eye size={16} /> View Portfolio
              </a>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 min-w-0 flex flex-col gap-6">
            {/* Mobile tab bar */}
            <div className="flex lg:hidden gap-2 overflow-x-auto no-scrollbar">
              {['overview', 'profile', 'resources', 'password'].map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all capitalize ${
                    activeTab === t
                      ? 'bg-[#00d4aa] text-white'
                      : 'bg-white dark:bg-[#161b22] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#21262d]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-6">
                  {/* Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    {OVERVIEW_STATS.map(({ icon: Icon, label, value, color }) => (
                      <div key={label} className="card p-4 flex flex-col gap-2">
                        <Icon size={20} className={color} />
                        <div className="text-2xl font-black text-slate-900 dark:text-white">{value}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Recent activity */}
                  <div className="card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles size={18} className="text-[#00d4aa]" />
                      <h2 className="font-bold text-slate-900 dark:text-white">Recent Activity</h2>
                    </div>
                    {dashboard?.recent_activities?.length ? (
                      <div className="flex flex-col gap-2">
                        {dashboard.recent_activities.map((a) => (
                          <div key={a.id} className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-white/5 last:border-0">
                            <p className="text-sm text-slate-700 dark:text-slate-300">{a.message}</p>
                            <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0 ml-4">
                              {new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(a.created_at))}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400 dark:text-slate-500">No recent activity yet. Start adding content!</p>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'profile' && (
                <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <form onSubmit={saveProfile} className="card p-6 flex flex-col gap-5">
                    <div className="flex items-center gap-2 mb-2">
                      <UserRound size={20} className="text-[#00d4aa]" />
                      <h2 className="font-bold text-slate-900 dark:text-white text-lg">Edit Profile</h2>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Full Name" required>
                        <input className="input-base" value={profileForm.full_name} onChange={(e) => updateProfileForm({ full_name: e.target.value })} required />
                      </Field>
                      <Field label="Headline / Role">
                        <input className="input-base" placeholder="e.g. Full Stack Developer" value={profileForm.headline} onChange={(e) => updateProfileForm({ headline: e.target.value })} />
                      </Field>
                    </div>

                    <Field label="About Me">
                      <textarea className="input-base resize-none" rows={4} placeholder="Tell recruiters about yourself..." value={profileForm.bio} onChange={(e) => updateProfileForm({ bio: e.target.value })} />
                    </Field>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Email" required>
                        <input type="email" className="input-base" value={profileForm.email} onChange={(e) => updateProfileForm({ email: e.target.value })} required />
                      </Field>
                      <Field label="Phone">
                        <input className="input-base" value={profileForm.phone_number} onChange={(e) => updateProfileForm({ phone_number: e.target.value })} />
                      </Field>
                      <Field label="Date of Birth">
                        <input type="date" className="input-base" value={profileForm.date_of_birth || ''} onChange={(e) => updateProfileForm({ date_of_birth: e.target.value })} />
                      </Field>
                      <Field label="Gender">
                        <select className="input-base" value={profileForm.gender} onChange={(e) => updateProfileForm({ gender: e.target.value })}>
                          <option value="">Select</option>
                          <option value="female">Female</option>
                          <option value="male">Male</option>
                          <option value="non_binary">Non-binary</option>
                          <option value="prefer_not_to_say">Prefer not to say</option>
                        </select>
                      </Field>
                      <Field label="City">
                        <input className="input-base" value={profileForm.city} onChange={(e) => updateProfileForm({ city: e.target.value })} />
                      </Field>
                      <Field label="State">
                        <input className="input-base" value={profileForm.state} onChange={(e) => updateProfileForm({ state: e.target.value })} />
                      </Field>
                      <Field label="Country">
                        <input className="input-base" value={profileForm.country} onChange={(e) => updateProfileForm({ country: e.target.value })} />
                      </Field>
                    </div>

                    <Field label="Address">
                      <input className="input-base" value={profileForm.address} onChange={(e) => updateProfileForm({ address: e.target.value })} />
                    </Field>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <Field label="LinkedIn URL">
                        <input type="url" className="input-base" placeholder="https://linkedin.com/in/..." value={profileForm.linkedin_url} onChange={(e) => updateProfileForm({ linkedin_url: e.target.value })} />
                      </Field>
                      <Field label="GitHub URL">
                        <input type="url" className="input-base" placeholder="https://github.com/..." value={profileForm.github_url} onChange={(e) => updateProfileForm({ github_url: e.target.value })} />
                      </Field>
                      <Field label="Portfolio Website">
                        <input type="url" className="input-base" placeholder="https://yoursite.com" value={profileForm.portfolio_url} onChange={(e) => updateProfileForm({ portfolio_url: e.target.value })} />
                      </Field>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FileControl label="Profile Photo" accept="image/*" value={profileForm.profile_picture} onChange={(f) => updateProfileForm({ profile_picture: f })} />
                      <FileControl label="Resume (PDF)" accept="application/pdf" value={profileForm.resume} onChange={(f) => updateProfileForm({ resume: f })} />
                    </div>

                    <button type="submit" disabled={savingProfile} className="btn-primary self-start">
                      {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                      {savingProfile ? 'Saving...' : 'Save Profile'}
                    </button>
                  </form>
                </motion.div>
              )}

              {activeTab === 'resources' && (
                <motion.div key="resources" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-6">
                  {/* Resource tabs */}
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(resourceConfigs).map(([key, config]) => {
                      const Icon = RESOURCE_ICONS[key];
                      return (
                        <button
                          key={key}
                          onClick={() => setActiveResource(key)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                            activeResource === key
                              ? 'bg-[#00d4aa] text-white shadow-glow'
                              : 'card text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Icon size={15} /> {config.label}
                          {resourceData[key]?.length > 0 && (
                            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeResource === key ? 'bg-white/20' : 'bg-[#00d4aa]/10 text-[#00d4aa]'}`}>
                              {resourceData[key].length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid lg:grid-cols-2 gap-6 items-start">
                    {/* Add/Edit form */}
                    <form onSubmit={(e) => saveResource(activeResource, e)} className="card p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {(() => { const Icon = RESOURCE_ICONS[activeResource]; return <Icon size={18} className="text-[#00d4aa]" />; })()}
                          <h3 className="font-bold text-slate-900 dark:text-white">
                            {editing[activeResource] ? `Edit ${resourceConfigs[activeResource].label}` : `Add ${resourceConfigs[activeResource].label}`}
                          </h3>
                        </div>
                        {editing[activeResource] && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditing((ed) => ({ ...ed, [activeResource]: null }));
                              setResourceForms((f) => ({ ...f, [activeResource]: { ...resourceConfigs[activeResource].empty } }));
                            }}
                            className="btn-ghost p-1.5 h-auto"
                          >
                            <X size={15} />
                          </button>
                        )}
                      </div>
                      <DynamicFields
                        config={resourceConfigs[activeResource]}
                        value={resourceForms[activeResource]}
                        onChange={(next) => setResourceForms((f) => ({ ...f, [activeResource]: next }))}
                      />
                      <button type="submit" disabled={savingResource} className="btn-primary self-start">
                        {savingResource ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                        {savingResource ? 'Saving...' : editing[activeResource] ? 'Update' : 'Save'}
                      </button>
                    </form>

                    {/* List */}
                    <div className="card p-6 flex flex-col gap-3">
                      <div className="flex items-center gap-2 mb-1">
                        {(() => { const Icon = RESOURCE_ICONS[activeResource]; return <Icon size={18} className="text-[#00d4aa]" />; })()}
                        <h3 className="font-bold text-slate-900 dark:text-white">{resourceConfigs[activeResource].label}</h3>
                        <span className="ml-auto badge">{resourceData[activeResource]?.length || 0}</span>
                      </div>
                      {resourceData[activeResource]?.length ? (
                        resourceData[activeResource].map((item) => (
                          <ResourceItem
                            key={item.id}
                            item={item}
                            config={resourceConfigs[activeResource]}
                            onEdit={() => startEdit(activeResource, item)}
                            onDelete={() => deleteResource(activeResource, item)}
                          />
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">
                          No {resourceConfigs[activeResource].label.toLowerCase()} added yet.
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
              {activeTab === 'password' && (
                <motion.div key="password" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <ChangePasswordForm token={token} showNotice={showNotice} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function ResourceItem({ item, config, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/3 border border-slate-100 dark:border-white/5 hover:border-[#00d4aa]/30 transition-colors">
      <div className="min-w-0">
        <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item[config.titleKey]}</p>
        {item[config.subtitleKey] && (
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item[config.subtitleKey]}</p>
        )}
      </div>
      <div className="flex gap-1.5 shrink-0">
        <button onClick={onEdit} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-[#00d4aa] hover:bg-[#00d4aa]/10 transition-all">
          <Pencil size={13} />
        </button>
        <button onClick={onDelete} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function ChangePasswordForm({ token, showNotice }) {
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!form.current_password) e.current_password = 'Required';
    if (!form.new_password) e.new_password = 'Required';
    else if (form.new_password.length < 8) e.new_password = 'Minimum 8 characters';
    if (form.new_password !== form.confirm_password) e.confirm_password = 'Passwords do not match';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSaving(true);
    try {
      await apiRequest('/api/auth/change-password/', {
        method: 'POST',
        token,
        body: { current_password: form.current_password, new_password: form.new_password },
      });
      showNotice('Password changed successfully!');
      setForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 flex flex-col gap-5 max-w-md">
      <div className="flex items-center gap-2 mb-2">
        <KeyRound size={20} className="text-[#00d4aa]" />
        <h2 className="font-bold text-slate-900 dark:text-white text-lg">Change Password</h2>
      </div>

      {[
        ['current_password', 'Current Password'],
        ['new_password', 'New Password'],
        ['confirm_password', 'Confirm New Password'],
      ].map(([key, label]) => (
        <div key={key}>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
          <input
            type="password"
            className={`input-base ${errors[key] ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            autoComplete={key === 'current_password' ? 'current-password' : 'new-password'}
          />
          {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
        </div>
      ))}

      <button type="submit" disabled={saving} className="btn-primary self-start">
        {saving ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
        {saving ? 'Changing...' : 'Change Password'}
      </button>
    </form>
  );
}
