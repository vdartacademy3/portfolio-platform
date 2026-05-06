import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Award,
  BriefcaseBusiness,
  Code2,
  ExternalLink,
  Github,
  ImagePlus,
  LayoutDashboard,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:8000`;

function mediaUrl(value) {
  if (!value) return '';
  if (value.startsWith('http')) return value;
  return `${API_BASE}${value}`;
}

async function apiRequest(path, { method = 'GET', token, body, isForm = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const message = data ? Object.entries(data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`).join(' | ') : 'Request failed';
    throw new Error(message);
  }
  return data;
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('accessToken') || '');
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refreshToken') || '');
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [view, setView] = useState('portfolio');
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [profileForm, setProfileForm] = useState({ email: '', bio: '', profile_picture: null });
  const [projectForm, setProjectForm] = useState(emptyProject());
  const [editingProject, setEditingProject] = useState(null);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const isAuthed = Boolean(token);

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem('accessToken', token);
      loadProfile(token);
    } else {
      localStorage.removeItem('accessToken');
      setProfile(null);
    }
  }, [token]);

  useEffect(() => {
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    else localStorage.removeItem('refreshToken');
  }, [refreshToken]);

  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return projects;
    return projects.filter((project) =>
      [project.title, project.description, project.tech_stack, project.owner]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(needle)),
    );
  }, [projects, query]);

  const displayName = profile?.username || 'Student Developer';
  const allTech = useMemo(() => {
    const names = projects
      .flatMap((project) => (project.tech_stack || '').split(','))
      .map((item) => item.trim())
      .filter(Boolean);
    return [...new Set(names)].slice(0, 6);
  }, [projects]);

  async function loadProjects() {
    setLoading(true);
    try {
      setProjects(await apiRequest('/api/projects/'));
    } catch (error) {
      showNotice(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadProfile(activeToken = token) {
    try {
      const data = await apiRequest('/api/auth/profile/', { token: activeToken });
      setProfile(data);
      setProfileForm({ email: data.email || '', bio: data.bio || '', profile_picture: null });
    } catch (error) {
      showNotice(error.message);
    }
  }

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4200);
  }

  async function handleAuth(event) {
    event.preventDefault();
    try {
      if (authMode === 'register') {
        await apiRequest('/api/auth/register/', { method: 'POST', body: authForm });
        showNotice('Account created. You can log in now.');
        setAuthMode('login');
        return;
      }
      const data = await apiRequest('/api/auth/login/', {
        method: 'POST',
        body: { username: authForm.username, password: authForm.password },
      });
      setToken(data.access);
      setRefreshToken(data.refresh);
      setView('dashboard');
      showNotice('Signed in.');
    } catch (error) {
      showNotice(error.message);
    }
  }

  function logout() {
    setToken('');
    setRefreshToken('');
    setView('portfolio');
    showNotice('Signed out.');
  }

  async function saveProfile(event) {
    event.preventDefault();
    const form = new FormData();
    form.append('email', profileForm.email);
    form.append('bio', profileForm.bio);
    if (profileForm.profile_picture) form.append('profile_picture', profileForm.profile_picture);

    try {
      const data = await apiRequest('/api/auth/profile/', {
        method: 'PATCH',
        token,
        body: form,
        isForm: true,
      });
      setProfile(data);
      showNotice('Profile saved.');
    } catch (error) {
      showNotice(error.message);
    }
  }

  async function saveProject(event) {
    event.preventDefault();
    const form = new FormData();
    Object.entries(projectForm).forEach(([key, value]) => {
      if (value) form.append(key, value);
    });

    try {
      const path = editingProject ? `/api/projects/${editingProject.id}/` : '/api/projects/';
      await apiRequest(path, {
        method: editingProject ? 'PATCH' : 'POST',
        token,
        body: form,
        isForm: true,
      });
      setProjectForm(emptyProject());
      setEditingProject(null);
      await loadProjects();
      showNotice(editingProject ? 'Project updated.' : 'Project added.');
    } catch (error) {
      showNotice(error.message);
    }
  }

  function startEdit(project) {
    setEditingProject(project);
    setProjectForm({
      title: project.title || '',
      description: project.description || '',
      tech_stack: project.tech_stack || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      image: null,
    });
    setView('dashboard');
  }

  async function deleteProject(project) {
    try {
      await apiRequest(`/api/projects/${project.id}/`, { method: 'DELETE', token });
      await loadProjects();
      showNotice('Project deleted.');
    } catch (error) {
      showNotice(error.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView('portfolio')} aria-label="Portfolio home">
          <BriefcaseBusiness size={22} />
          <span>Student Portfolio</span>
        </button>
        <nav className="nav-actions" aria-label="Main navigation">
          <button className={view === 'portfolio' ? 'active' : ''} onClick={() => setView('portfolio')}>
            <Search size={17} />
            Explore
          </button>
          {isAuthed && (
            <button className={view === 'dashboard' ? 'active' : ''} onClick={() => setView('dashboard')}>
              <LayoutDashboard size={17} />
              Dashboard
            </button>
          )}
          {isAuthed ? (
            <button onClick={logout}>
              <LogOut size={17} />
              Logout
            </button>
          ) : (
            <button className={view === 'auth' ? 'active' : ''} onClick={() => setView('auth')}>
              <LogIn size={17} />
              Login
            </button>
          )}
        </nav>
      </header>

      {notice && <div className="notice">{notice}</div>}

      {view === 'portfolio' && (
        <section className="page-grid portfolio-view">
          <div className="intro-panel">
            <div className="hero-copy">
              <p className="eyebrow">Official portfolio</p>
              <h1>{profile?.username ? `${profile.username}'s project portfolio` : 'Build, present, and manage a standout student portfolio.'}</h1>
              <p className="intro-copy">
                Present academic work, personal builds, internships, and experiments in a polished portfolio with live demos, source links, project images, and a connected dashboard.
              </p>
              <div className="hero-actions">
                <button className="primary-action" onClick={() => setView(isAuthed ? 'dashboard' : 'auth')}>
                  <Sparkles size={18} />
                  {isAuthed ? 'Manage Portfolio' : 'Create Portfolio'}
                </button>
                <button className="secondary-action" onClick={() => document.getElementById('projects-section')?.scrollIntoView({ behavior: 'smooth' })}>
                  <BriefcaseBusiness size={18} />
                  View Projects
                </button>
              </div>
              <div className="hero-stats" aria-label="Portfolio summary">
                <span><strong>{projects.length}</strong> Projects</span>
                <span><strong>{new Set(projects.map((project) => project.owner)).size}</strong> Creators</span>
                <span><strong>{projects.filter((project) => project.github_url).length}</strong> Repositories</span>
              </div>
            </div>

            <aside className="hero-profile" aria-label="Portfolio profile summary">
              <div className="hero-avatar">
                {profile?.profile_picture ? <img src={mediaUrl(profile.profile_picture)} alt="" /> : <UserRound size={42} />}
              </div>
              <p className="profile-label">Featured creator</p>
              <h2>{displayName}</h2>
              <p>{profile?.bio || 'A focused student portfolio built to highlight practical skills, clean presentation, and project outcomes.'}</p>
              <div className="profile-tags">
                {(allTech.length ? allTech : ['React', 'Django', 'REST API']).map((tech) => <span key={tech}>{tech}</span>)}
              </div>
            </aside>
          </div>

          <div className="portfolio-toolbar">
            <div>
              <p className="eyebrow dark">Portfolio library</p>
              <h2>Selected Work</h2>
            </div>
            <div className="search-box">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects, owners, or tech" />
            </div>
          </div>

          <div className="capability-grid">
            <div className="capability-card">
              <Code2 size={22} />
              <h3>Project Evidence</h3>
              <p>Each project can include a full description, stack, preview image, live link, and source repository.</p>
            </div>
            <div className="capability-card">
              <Award size={22} />
              <h3>Personal Branding</h3>
              <p>Profile bio and image support a more official portfolio identity for interviews and reviews.</p>
            </div>
            <div className="capability-card">
              <LayoutDashboard size={22} />
              <h3>Creator Dashboard</h3>
              <p>Authenticated users can publish, update, and remove only their own portfolio entries.</p>
            </div>
          </div>

          <section id="projects-section" className="projects-section">
            <ProjectList
              projects={visibleProjects}
              loading={loading}
              profile={profile}
              isAuthed={isAuthed}
              onEdit={startEdit}
              onDelete={deleteProject}
            />
          </section>
        </section>
      )}

      {view === 'auth' && (
        <section className="auth-layout">
          <form className="form-surface auth-card" onSubmit={handleAuth}>
            <div className="form-heading">
              <UserRound size={22} />
              <h2>{authMode === 'login' ? 'Login' : 'Create Account'}</h2>
            </div>
            <label>
              Username
              <input value={authForm.username} onChange={(event) => setAuthForm({ ...authForm, username: event.target.value })} required />
            </label>
            {authMode === 'register' && (
              <label>
                Email
                <input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} required />
              </label>
            )}
            <label>
              Password
              <input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} required />
            </label>
            <button className="primary-action" type="submit">
              <LogIn size={18} />
              {authMode === 'login' ? 'Login' : 'Register'}
            </button>
            <button className="text-action" type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? 'Need an account?' : 'Already have an account?'}
            </button>
          </form>
        </section>
      )}

      {view === 'dashboard' && isAuthed && (
        <section className="dashboard-grid">
          <form className="form-surface" onSubmit={saveProfile}>
            <div className="form-heading">
              <UserRound size={22} />
              <h2>Profile</h2>
            </div>
            <ProfilePreview profile={profile} />
            <label>
              Email
              <input type="email" value={profileForm.email} onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })} required />
            </label>
            <label>
              Bio
              <textarea value={profileForm.bio} onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })} rows="5" />
            </label>
            <label className="file-control">
              <ImagePlus size={18} />
              <span>{profileForm.profile_picture?.name || 'Choose profile image'}</span>
              <input type="file" accept="image/*" onChange={(event) => setProfileForm({ ...profileForm, profile_picture: event.target.files[0] })} />
            </label>
            <button className="primary-action" type="submit">
              <Save size={18} />
              Save Profile
            </button>
          </form>

          <form className="form-surface" onSubmit={saveProject}>
            <div className="form-heading split-heading">
              <div>
                <Plus size={22} />
                <h2>{editingProject ? 'Edit Project' : 'Add Project'}</h2>
              </div>
              {editingProject && (
                <button className="icon-button" type="button" onClick={() => { setEditingProject(null); setProjectForm(emptyProject()); }} aria-label="Cancel edit">
                  <X size={18} />
                </button>
              )}
            </div>
            <label>
              Title
              <input value={projectForm.title} onChange={(event) => setProjectForm({ ...projectForm, title: event.target.value })} required />
            </label>
            <label>
              Description
              <textarea value={projectForm.description} onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })} rows="5" required />
            </label>
            <label>
              Tech Stack
              <input value={projectForm.tech_stack} onChange={(event) => setProjectForm({ ...projectForm, tech_stack: event.target.value })} placeholder="React, Django, SQLite" />
            </label>
            <div className="two-columns">
              <label>
                Live URL
                <input type="url" value={projectForm.live_url} onChange={(event) => setProjectForm({ ...projectForm, live_url: event.target.value })} />
              </label>
              <label>
                GitHub URL
                <input type="url" value={projectForm.github_url} onChange={(event) => setProjectForm({ ...projectForm, github_url: event.target.value })} />
              </label>
            </div>
            <label className="file-control">
              <ImagePlus size={18} />
              <span>{projectForm.image?.name || 'Choose project image'}</span>
              <input type="file" accept="image/*" onChange={(event) => setProjectForm({ ...projectForm, image: event.target.files[0] })} />
            </label>
            <button className="primary-action" type="submit">
              <Save size={18} />
              {editingProject ? 'Update Project' : 'Publish Project'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}

function emptyProject() {
  return {
    title: '',
    description: '',
    tech_stack: '',
    live_url: '',
    github_url: '',
    image: null,
  };
}

function ProfilePreview({ profile }) {
  return (
    <div className="profile-preview">
      <div className="avatar">
        {profile?.profile_picture ? <img src={mediaUrl(profile.profile_picture)} alt="" /> : <UserRound size={26} />}
      </div>
      <div>
        <strong>{profile?.username || 'Your name'}</strong>
        <span>{profile?.bio || 'Add a short bio for your portfolio.'}</span>
      </div>
    </div>
  );
}

function ProjectList({ projects, loading, profile, isAuthed, onEdit, onDelete }) {
  if (loading) return <div className="empty-state">Loading projects...</div>;
  if (!projects.length) {
    return (
      <div className="empty-state">
        <Code2 size={34} />
        <h2>No projects published yet</h2>
        <p>Login, open Dashboard, and publish your first portfolio project with a description, stack, image, and links.</p>
      </div>
    );
  }

  return (
    <div className="project-grid">
      {projects.map((project) => {
        const canManage = isAuthed && profile?.username === project.owner;
        return (
          <article className="project-card" key={project.id}>
            <div className="project-image">
              {project.image ? <img src={mediaUrl(project.image)} alt={project.title} /> : <BriefcaseBusiness size={36} />}
            </div>
            <div className="project-body">
              <div className="project-title-row">
                <div>
                  <h2>{project.title}</h2>
                  <p>by {project.owner}</p>
                </div>
                {canManage && (
                  <div className="card-actions">
                    <button className="icon-button" onClick={() => onEdit(project)} aria-label={`Edit ${project.title}`}>
                      <Pencil size={17} />
                    </button>
                    <button className="icon-button danger" onClick={() => onDelete(project)} aria-label={`Delete ${project.title}`}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                )}
              </div>
              <p className="project-description">{project.description}</p>
              {project.tech_stack && <div className="tech-line">{project.tech_stack}</div>}
              <div className="link-row">
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noreferrer">
                    <ExternalLink size={16} />
                    Live
                  </a>
                )}
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noreferrer">
                    <Github size={16} />
                    Source
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
