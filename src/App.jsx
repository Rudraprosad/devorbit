
import PlanetBackground from "./planet";
import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import Lenis from '@studio-freight/lenis';
import { DASHBOARD_DATA } from './mockData';
import LoadingScreen from "./LoadingScreen";

// ─── Icons (inline SVG helpers) ─────────────────────────────────────────────

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  jobs: "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z M16 3H8a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2z",
  tasks: "M9 11l3 3L22 4 M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11",
  clients: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
  messages: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  earnings: "M12 1v22 M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
  search: "M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z",
  close: "M18 6L6 18M6 6l12 12",
  arrow: "M5 12h14M12 5l7 7-7 7",
  alert: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
  check: "M20 6L9 17l-5-5",
  clock: "M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z M12 6v6l4 2",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z M7 7h.01",
  trash: "M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3",
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const navItems = [
  { label: 'Dashboard', icon: icons.dashboard },
  { label: 'Jobs', icon: icons.jobs },
  { label: 'Tasks', icon: icons.tasks },
  { label: 'Clients', icon: icons.clients },
  { label: 'Earnings', icon: icons.earnings },
  { label: 'Settings', icon: icons.settings },
];

const SidebarItem = ({ label, icon, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-4 py-3 rounded-2xl flex items-center gap-3 transition-all duration-300 font-medium text-sm
      ${active
        ? 'sidebar-active'
        : 'text-DarkLava/60 hover:bg-DarkLava/8 hover:text-DarkLava'
      }`}
  >
    <span className={active ? 'text-gold' : 'text-DarkLava/40'}>
      <Icon d={icon} size={16} />
    </span>
    {label}
    {active && (
      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold" />
    )}
  </button>
);

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ title, value, className = "", accent = false }) => (
  <div className={`glass-card rounded-3xl p-6 card-anim flex flex-col gap-3 ${className}`}>
    <p className="text-SageGray text-xs font-semibold uppercase tracking-widest">{title}</p>
    <div
      className="self-start px-5 py-2 rounded-full text-lg font-black text-DarkLava"
      style={{
        background: accent
          ? 'rgba(239,68,68,0.14)'
          : 'rgba(212,175,55,0.18)',
        boxShadow: accent
          ? '0 2px 12px rgba(239,68,68,0.18)'
          : '0 2px 12px rgba(212,175,55,0.2)',
        color: accent ? '#b91c1c' : undefined,
      }}
    >
      {value}
    </div>
  </div>
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    "Active": "bg-amber-100/70 text-amber-700 ring-amber-300",
    "In Progress": "bg-amber-100/70 text-amber-700 ring-amber-300",
    "Open": "bg-SageGray/15 text-SageGray ring-SageGray/40",
    "Completed": "bg-emerald-100/70 text-emerald-700 ring-emerald-300",
    "Overdue": "bg-red-100/70 text-red-700 ring-red-300",
    "Pending": "bg-orange-100/70 text-orange-700 ring-orange-300",
    "Partially Paid": "bg-yellow-100/70 text-yellow-700 ring-yellow-300",
    "Invoiced": "bg-blue-100/70 text-blue-700 ring-blue-300",
    "Paid": "bg-sky-100/70 text-sky-700 ring-sky-300",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ring-1 ${styles[status] ?? 'bg-gray-100 text-gray-600 ring-gray-300'}`}>
      {status}
    </span>
  );
};

// ─── Deadline Badge ───────────────────────────────────────────────────────────
const DeadlineBadge = ({ deadline, status }) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(deadline); due.setHours(0, 0, 0, 0);
  const diffMs = due - today;
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const label = new Date(deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  let dotColor = '#22c55e';  // green
  let textColor = 'text-emerald-700';
  let urgency = '';

  if (status === 'Completed') {
    dotColor = '#22c55e';
  } else if (diffDays < 0) {
    dotColor = '#ef4444'; textColor = 'text-red-600'; urgency = `${Math.abs(diffDays)}d overdue`;
  } else if (diffDays === 0) {
    dotColor = '#ef4444'; textColor = 'text-red-500'; urgency = 'Due today!';
  } else if (diffDays <= 3) {
    dotColor = '#f97316'; textColor = 'text-orange-500'; urgency = `${diffDays}d left`;
  } else if (diffDays <= 7) {
    dotColor = '#eab308'; textColor = 'text-yellow-600'; urgency = `${diffDays}d left`;
  }

  return (
    <span className={`flex items-center gap-1.5 text-xs font-medium ${textColor}`}>
      <span className="w-2 h-2 rounded-full inline-block flex-shrink-0" style={{ background: dotColor, boxShadow: `0 0 5px ${dotColor}` }} />
      {label}
      {urgency && <span className="font-bold">({urgency})</span>}
    </span>
  );
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ pct, compact = false }) => {
  const color = pct === 100 ? '#22c55e' : pct >= 60 ? '#D4AF37' : pct >= 30 ? '#f97316' : '#ef4444';
  return (
    <div className={compact ? '' : 'w-full'}>
      {!compact && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] text-SageGray uppercase tracking-widest font-semibold">Progress</span>
          <span className="text-xs font-bold text-DarkLava">{pct}%</span>
        </div>
      )}
      <div className="w-full rounded-full overflow-hidden" style={{ height: compact ? 5 : 8, background: 'rgba(72,60,50,0.12)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}aa, ${color})`, boxShadow: `0 0 8px ${color}66` }}
        />
      </div>
      {compact && <span className="text-[10px] font-bold text-DarkLava/60">{pct}%</span>}
    </div>
  );
};

// ─── Notification Item ────────────────────────────────────────────────────────
const NotifItem = ({ notif }) => {
  const priorityMap = {
    high: { border: '#ef4444', bg: 'rgba(239,68,68,0.06)' },
    medium: { border: '#D4AF37', bg: 'rgba(212,175,55,0.08)' },
    low: { border: '#94a3b8', bg: 'rgba(255,255,255,0.20)' },
  };
  const typeIcon = {
    deadline: icons.clock,
    payment: icons.earnings,
    message: icons.messages,
    system: icons.settings,
  };
  const p = priorityMap[notif.priority] ?? priorityMap.low;
  const ts = new Date(notif.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="rounded-2xl px-4 py-3 flex items-start gap-3 text-sm text-DarkLava/80 leading-relaxed"
      style={{ background: p.bg, borderLeft: `3px solid ${p.border}`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)' }}>
      <span className="mt-0.5 flex-shrink-0 opacity-60">
        <Icon d={typeIcon[notif.type] ?? icons.bell} size={14} />
      </span>
      <div className="flex-1">
        <p className="leading-snug">{notif.text}</p>
        <p className="text-[10px] text-DarkLava/35 mt-1 font-medium">{ts}</p>
      </div>
    </div>
  );
};

// ─── Category Pill ────────────────────────────────────────────────────────────
const CategoryPill = ({ cat }) => (
  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide"
    style={{ background: 'rgba(212,175,55,0.12)', color: '#8a6d1a', border: '1px solid rgba(212,175,55,0.25)' }}>
    {cat}
  </span>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────
// ─── Search helpers ──────────────────────────────────────────────────────────
function buildSearchResults(query, jobsList, tasksList) {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const results = [];

  // Jobs
  jobsList.forEach(job => {
    if (
      job.title.toLowerCase().includes(q) ||
      job.clientName.toLowerCase().includes(q) ||
      job.category.toLowerCase().includes(q) ||
      job.jobId.toLowerCase().includes(q) ||
      (job.notes && job.notes.toLowerCase().includes(q))
    ) {
      results.push({ type: 'job', label: job.title, sub: `${job.clientName} · ${job.category}`, badge: job.status, data: job });
    }
  });

  // Tasks
  tasksList.forEach(task => {
    if (
      task.text.toLowerCase().includes(q) ||
      task.jobId.toLowerCase().includes(q)
    ) {
      results.push({ type: 'task', label: task.text, sub: `${task.jobId} · Due: ${task.due}`, badge: task.status, data: task });
    }
  });

  // Earnings history
  DASHBOARD_DATA.earnings.history.forEach(item => {
    if (
      item.clientName.toLowerCase().includes(q) ||
      item.jobId.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      String(item.id).toLowerCase().includes(q)
    ) {
      results.push({ type: 'earning', label: `Invoice #${item.id}`, sub: `${item.clientName} · $${item.amount.toLocaleString()}`, badge: item.status, data: item });
    }
  });

  // Notifications
  DASHBOARD_DATA.notifications.forEach(notif => {
    if (notif.text.toLowerCase().includes(q)) {
      results.push({ type: 'notification', label: notif.text, sub: notif.type, badge: notif.priority, data: notif });
    }
  });

  return results.slice(0, 12);
}

const typeConfig = {
  job: { icon: icons.jobs, color: '#D4AF37', tab: 'Jobs' },
  task: { icon: icons.tasks, color: '#22c55e', tab: 'Tasks' },
  earning: { icon: icons.earnings, color: '#3b82f6', tab: 'Earnings' },
  notification: { icon: icons.bell, color: '#f97316', tab: 'Dashboard' },
};

export default function FreelancerDashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [jobs, setJobs] = useState(DASHBOARD_DATA.jobs);
  const [tasks, setTasks] = useState(DASHBOARD_DATA.tasks);
  const [clients, setClients] = useState([
    { id: 1, name: "Brew & Bean", industry: "Food & Beverage", contact: "contact@brewbean.com", specifications: "Earth tones, premium feel", projects: 1 },
    { id: 2, name: "TechFlow", industry: "Software", contact: "hello@techflow.io", specifications: "Modern, minimal, tech-focused", projects: 2 },
    { id: 3, name: "Lumina Studios", industry: "Design", contact: "info@lumina.com", specifications: "Light, airy, elegant", projects: 1 }
  ]);
  const [stats, setStats] = useState(DASHBOARD_DATA.stats);
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [newJobForm, setNewJobForm] = useState({ title: '', clientName: '', category: '', deadline: '', paymentAmount: '', notes: '' });
  const [newTaskForm, setNewTaskForm] = useState({ text: '', jobId: '', due: '' });
  const [newClientForm, setNewClientForm] = useState({ name: '', industry: '', contact: '', specifications: '' });
  const [selectedJob, setSelectedJob] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchHighlight, setSearchHighlight] = useState(-1);
  const [isMuted, setIsMuted] = useState(false);
  const mainRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(".card-anim",
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power4.out" }
    );
  }, [activeTab]);

  useEffect(() => {
    if (!mainRef.current) return;
    const lenis = new Lenis({ wrapper: mainRef.current, content: mainRef.current });
    let rafId;
    const raf = (time) => { lenis.raf(time); rafId = requestAnimationFrame(raf); };
    rafId = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(rafId); lenis.destroy(); };
  }, []);

  // ── Ambient audio: play on first interaction (browser autoplay policy) ──────
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.18;
    audio.loop = true;

    const tryPlay = () => {
      audio.play().catch(() => { });
      window.removeEventListener('click', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
    window.addEventListener('click', tryPlay, { once: true });
    window.addEventListener('keydown', tryPlay, { once: true });
    return () => {
      window.removeEventListener('click', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, []);

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.muted = false;
      audio.play().catch(() => { });
    } else {
      audio.muted = true;
    }
    setIsMuted(m => !m);
  };

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAddJob = (e) => {
    e.preventDefault();
    if (!newJobForm.title || !newJobForm.clientName) return;

    const newJob = {
      jobId: `JOB-${String(jobs.length + 1).padStart(3, '0')}`,
      title: newJobForm.title,
      clientName: newJobForm.clientName,
      category: newJobForm.category || 'Uncategorized',
      deadline: newJobForm.deadline || new Date().toISOString().split('T')[0],
      status: 'Active',
      paymentAmount: Number(newJobForm.paymentAmount) || 0,
      paymentStatus: 'Pending',
      taskCompletionPct: 0,
      notes: newJobForm.notes || ''
    };

    setJobs([newJob, ...jobs]);
    setStats(prev => ({ ...prev, activeJobs: prev.activeJobs + 1 }));
    setNewJobForm({ title: '', clientName: '', category: '', deadline: '', paymentAmount: '', notes: '' });
    setShowAddJobModal(false);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskForm.text) return;

    const newTask = {
      id: Date.now(),
      text: newTaskForm.text,
      jobId: newTaskForm.jobId || 'General',
      due: newTaskForm.due || 'No deadline',
      status: 'Open',
      completionPct: 0
    };

    setTasks([newTask, ...tasks]);
    setStats(prev => ({ ...prev, tasksDue: prev.tasksDue + 1 }));
    setNewTaskForm({ text: '', jobId: '', due: '' });
    setShowAddTaskModal(false);
  };

  const handleDeleteTask = (taskId, status) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this task?");
    if (!confirmDelete) return;

    setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
    if (status !== 'Completed') {
      setStats(prev => ({ ...prev, tasksDue: Math.max(0, prev.tasksDue - 1) }));
    }
  };

  const handleAddClient = (e) => {
    e.preventDefault();
    if (!newClientForm.name) return;
    const newClient = {
      id: Date.now(),
      name: newClientForm.name,
      industry: newClientForm.industry || 'General',
      contact: newClientForm.contact || 'No contact info',
      specifications: newClientForm.specifications || '',
      projects: 0
    };
    setClients([newClient, ...clients]);
    setNewClientForm({ name: '', industry: '', contact: '', specifications: '' });
    setShowAddClientModal(false);
  };

  const handleDeleteClient = (clientId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this client?");
    if (!confirmDelete) return;
    setClients(prev => prev.filter(c => c.id !== clientId));
  };

  const handleUpdatePaymentStatus = (newStatus) => {
    if (!selectedJob) return;
    const updJob = { ...selectedJob, paymentStatus: newStatus };
    setJobs(prevJobs => prevJobs.map(j => j.jobId === selectedJob.jobId ? updJob : j));
    setSelectedJob(updJob);
  };

  const handleDeleteJob = (jobId, status) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this job?");
    if (!confirmDelete) return;

    setJobs(prevJobs => prevJobs.filter(j => j.jobId !== jobId));
    if (status === 'Active') {
      setStats(prev => ({ ...prev, activeJobs: Math.max(0, prev.activeJobs - 1) }));
    } else if (status === 'Overdue') {
      setStats(prev => ({ ...prev, overdueJobs: Math.max(0, prev.overdueJobs - 1) }));
    }
    if (selectedJob && selectedJob.jobId === jobId) {
      setSelectedJob(null);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    const res = buildSearchResults(val, jobs, tasks);
    setSearchResults(res);
    setSearchOpen(res.length > 0 || val.trim().length > 0);
    setSearchHighlight(-1);
  };

  const handleSearchKeyDown = (e) => {
    if (!searchOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSearchHighlight(h => Math.min(h + 1, searchResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSearchHighlight(h => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' && searchHighlight >= 0) {
      handleResultClick(searchResults[searchHighlight]);
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleResultClick = (result) => {
    const cfg = typeConfig[result.type];
    setActiveTab(cfg.tab);
    if (result.type === 'job') {
      setSelectedJob(result.data);
    }
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSearchOpen(false);
    searchInputRef.current?.focus();
  };

  const highPriorityCount = DASHBOARD_DATA.notifications.filter(n => n.priority === 'high').length;

  const statusFilters = ['All', 'Active', 'Overdue', 'Completed'];
  const filteredJobs = filterStatus === 'All'
    ? jobs
    : jobs.filter(j => j.status === filterStatus);

  return (
    <div className="relative">
      {/* ── Ambient Space Audio ── */}
      <audio ref={audioRef} src="/space_rumble.mp3" loop preload="auto" />

      <LoadingScreen />
      <PlanetBackground />

      <div className="flex h-screen bg-transparent font-amiamie text-DarkLava overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-60 p-5 flex flex-col gap-2 glass-dark shrink-0">
          {/* Logo */}
          <div className="mb-8 px-2 pt-4 flex flex-col items-center text-center">
            <svg width="70" height="70" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-3">
              {/* Globe Outline */}
              <circle cx="50" cy="50" r="28" stroke="#eef475" strokeWidth="2.5" />
              {/* Longitude / Latitude */}
              <ellipse cx="50" cy="50" rx="12" ry="28" stroke="#eef475" strokeWidth="2.5" />
              <path d="M50 22 V78 M22 50 H78" stroke="#eef475" strokeWidth="2.5" />
              {/* Abstract Continents (Simplified) */}
              <path d="M40 30 Q 45 40 40 50 Q 35 60 45 68" stroke="#eef475" strokeWidth="2" fill="none" />
              <path d="M60 25 Q 55 35 68 45 Q 60 55 65 65" stroke="#eef475" strokeWidth="2" fill="none" />
              {/* Orbital Ring */}
              <path d="M10 55 Q 50 75 90 50 Q 50 65 10 55" fill="#eef475" />
              <path d="M10 55 Q 50 45 90 50" stroke="#eef475" strokeWidth="1.5" fill="none" strokeDasharray="4 4" opacity="0.5" />
              {/* Arrow */}
              <path d="M36 28 L28 20 L36 20 M28 20 L28 28" stroke="#eef475" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="text-3xl font-black leading-tight tracking-tight" style={{ color: '#eef475' }}>devOrbit</h2>
            <p className="text-[9px] font-serif tracking-[0.18em] mt-2 uppercase" style={{ color: '#c9b871' }}>Your Vision Our Expertise</p>
          </div>

          {navItems.map(item => (
            <SidebarItem
              key={item.label}
              label={item.label}
              icon={item.icon}
              active={activeTab === item.label}
              onClick={() => setActiveTab(item.label)}
            />
          ))}

          <div className="mt-auto px-2 py-3">
            <div className="rounded-2xl p-3" style={{ background: 'rgba(72,60,50,0.06)' }}>
              <p className="text-[10px] text-DarkLava/40 leading-relaxed">
                devOrbit &amp; corporation<br />© 2026 — All rights reserved
              </p>
            </div>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="flex-1 flex flex-col overflow-y-auto" ref={mainRef}>

          {/* Header */}
          <header className="px-8 py-4 flex items-center justify-between sticky top-0 z-20 glass"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.35)' }}>
            <div className="relative w-96" ref={searchRef}>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-DarkLava/40 pointer-events-none z-10">
                <Icon d={icons.search} size={16} />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => searchQuery.trim() && setSearchOpen(true)}
                placeholder="Search jobs, tasks, clients…"
                className="input-glass w-full rounded-full pl-10 pr-10 py-2.5 text-sm text-DarkLava placeholder-DarkLava/40"
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-DarkLava/40 hover:text-DarkLava transition-colors"
                >
                  <Icon d={icons.close} size={14} />
                </button>
              )}

              {/* ── Search Dropdown ── */}
              {searchOpen && (
                <div
                  className="absolute top-full mt-2 left-0 right-0 z-50 rounded-2xl overflow-hidden shadow-2xl"
                  style={{
                    background: 'rgba(255,248,235,0.92)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(212,175,55,0.25)',
                    boxShadow: '0 20px 60px rgba(72,60,50,0.22), inset 0 1px 0 rgba(255,255,255,0.7)',
                  }}
                >
                  {searchResults.length === 0 ? (
                    <div className="px-5 py-6 text-center">
                      <p className="text-DarkLava/40 text-sm font-medium">No results for &ldquo;{searchQuery}&rdquo;</p>
                    </div>
                  ) : (
                    <div className="py-2">
                      {/* Group by type */}
                      {['job', 'task', 'earning', 'notification'].map(type => {
                        const group = searchResults.filter(r => r.type === type);
                        if (!group.length) return null;
                        const cfg = typeConfig[type];
                        const groupLabel = { job: 'Jobs', task: 'Tasks', earning: 'Earnings', notification: 'Notifications' }[type];
                        return (
                          <div key={type}>
                            <p className="px-4 pt-3 pb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-DarkLava/35">{groupLabel}</p>
                            {group.map((result, idx) => {
                              const globalIdx = searchResults.indexOf(result);
                              const isActive = globalIdx === searchHighlight;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => handleResultClick(result)}
                                  onMouseEnter={() => setSearchHighlight(globalIdx)}
                                  className="w-full text-left px-4 py-2.5 flex items-center gap-3 transition-all duration-150"
                                  style={{
                                    background: isActive ? `rgba(212,175,55,0.12)` : 'transparent',
                                    borderLeft: isActive ? `3px solid ${cfg.color}` : '3px solid transparent',
                                  }}
                                >
                                  <span style={{ color: cfg.color }} className="flex-shrink-0 opacity-80">
                                    <Icon d={cfg.icon} size={14} />
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-DarkLava truncate leading-snug">{result.label}</p>
                                    <p className="text-[11px] text-DarkLava/45 truncate leading-snug mt-0.5">{result.sub}</p>
                                  </div>
                                  <StatusBadge status={result.badge} />
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                      <div className="px-4 py-2 border-t mt-1" style={{ borderColor: 'rgba(212,175,55,0.12)' }}>
                        <p className="text-[10px] text-DarkLava/30">{searchResults.length} result{searchResults.length !== 1 ? 's' : ''} · Press ↑↓ to navigate, Enter to select, Esc to close</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* ── Sound toggle button ── */}
              <button
                onClick={toggleMute}
                title={isMuted ? 'Unmute ambient sound' : 'Mute ambient sound'}
                className="relative w-10 h-10 rounded-full glass flex items-center justify-center transition-all hover:scale-110 group"
                style={{ overflow: 'hidden' }}
              >
                {/* Animated waveform bars (hidden when muted) */}
                <span className="flex items-end gap-[2px] h-4" aria-hidden>
                  {[1, 1.6, 0.7, 1.3, 0.5].map((h, i) => (
                    <span
                      key={i}
                      className="w-[3px] rounded-full"
                      style={{
                        height: isMuted ? '4px' : `${h * 10}px`,
                        background: isMuted
                          ? 'rgba(72,60,50,0.28)'
                          : `rgba(212,175,55,${0.5 + i * 0.1})`,
                        boxShadow: isMuted ? 'none' : `0 0 4px rgba(212,175,55,0.5)`,
                        animation: isMuted ? 'none' : `soundBar${i} 0.${7 + i * 2}s ease-in-out infinite alternate`,
                        transition: 'height 0.3s ease, background 0.3s ease',
                      }}
                    />
                  ))}
                </span>
                {/* Glow ring when playing */}
                {!isMuted && (
                  <span className="absolute inset-0 rounded-full pointer-events-none"
                    style={{ boxShadow: '0 0 12px rgba(212,175,55,0.35)', animation: 'soundPulse 2s ease-in-out infinite' }}
                  />
                )}
              </button>

              {/* Bell with high-priority badge */}
              <button className="relative w-10 h-10 rounded-full glass flex items-center justify-center text-DarkLava/70 hover:text-DarkLava transition-all hover:scale-105">
                <Icon d={icons.bell} size={18} />
                {highPriorityCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center text-white"
                    style={{ background: '#ef4444', boxShadow: '0 0 6px rgba(239,68,68,0.7)' }}>
                    {highPriorityCount}
                  </span>
                )}
              </button>
              <button className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-DarkLava transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg,#D4AF37,#b8961e)', boxShadow: '0 4px 14px rgba(212,175,55,0.45)' }}>
                JS
              </button>
            </div>
          </header>

          {/* Page Section */}
          <section className="p-8 flex-1">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-SageGray text-xs font-semibold uppercase tracking-widest mb-1">Overview</p>
                <h1 className="text-4xl font-black text-DarkLava gold-accent">{activeTab}</h1>
              </div>
              <p className="text-SageGray/60 text-sm italic">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>

            {/* ── Dashboard Tab ── */}
            {activeTab === 'Dashboard' && (
              <div className="grid grid-cols-12 gap-5">
                {/* KPI Row */}
                <StatCard title="Active Jobs" value={stats.activeJobs} className="col-span-4" />
                <StatCard title="Tasks Due" value={stats.tasksDue} className="col-span-4" />
                <StatCard title="Pending Payments" value={stats.pendingPayments} className="col-span-4" />
                <StatCard title="Overdue Jobs" value={stats.overdueJobs} className="col-span-4" accent />
                <StatCard title="Completed This Month" value={stats.completedThisMonth} className="col-span-4" />
                <StatCard title="Avg. Completion Rate" value={`${stats.avgCompletionRate}%`} className="col-span-4" />

                {/* Recent Jobs */}
                <div className="col-span-8 glass-card rounded-3xl p-6 card-anim">
                  <h2 className="text-base font-bold mb-5 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    Recent Jobs
                  </h2>
                  <div className="flex flex-col gap-3">
                    {jobs.slice(0, 5).map(job => (
                      <div key={job.jobId} className="glass-row rounded-2xl px-5 py-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-DarkLava">{job.title}</span>
                            <CategoryPill cat={job.category} />
                          </div>
                          <div className="flex items-center gap-3">
                            <StatusBadge status={job.status} />
                            <button
                              onClick={() => setSelectedJob(job)}
                              className="btn-glass text-xs font-semibold px-5 py-1.5 rounded-full"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleDeleteJob(job.jobId, job.status)}
                              className="w-8 h-8 rounded-full btn-glass flex items-center justify-center text-red-500/70 hover:text-red-600 hover:bg-red-50"
                              title="Delete Job"
                            >
                              <Icon d={icons.trash} size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <DeadlineBadge deadline={job.deadline} status={job.status} />
                          <span className="text-xs text-DarkLava/50">·</span>
                          <span className="text-xs text-SageGray font-medium">{job.clientName}</span>
                          <span className="ml-auto" style={{ width: 120 }}>
                            <ProgressBar pct={job.taskCompletionPct} compact />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notifications */}
                <div className="col-span-4 glass-card rounded-3xl p-6 card-anim">
                  <h2 className="text-base font-bold mb-5 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    Notifications
                    {highPriorityCount > 0 && (
                      <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ background: '#ef4444' }}>
                        {highPriorityCount} urgent
                      </span>
                    )}
                  </h2>
                  <div className="flex flex-col gap-3">
                    {DASHBOARD_DATA.notifications.map(notif => (
                      <NotifItem key={notif.id} notif={notif} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Jobs Tab ── */}
            {activeTab === 'Jobs' && (
              <div className="flex flex-col gap-5">
                {/* Filter bar and Add button */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {statusFilters.map(f => (
                      <button
                        key={f}
                        onClick={() => setFilterStatus(f)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200
                          ${filterStatus === f
                            ? 'text-DarkLava shadow-sm'
                            : 'text-DarkLava/50 hover:text-DarkLava'}`}
                        style={filterStatus === f
                          ? { background: 'linear-gradient(135deg,#D4AF37,#b8961e)', boxShadow: '0 3px 12px rgba(212,175,55,0.4)' }
                          : { background: 'rgba(255,255,255,0.25)', border: '1px solid rgba(255,255,255,0.4)' }}
                      >
                        {f}
                        <span className="ml-1.5 opacity-60">
                          ({f === 'All' ? jobs.length : jobs.filter(j => j.status === f).length})
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowAddJobModal(true)}
                    className="btn-glass px-5 py-2 rounded-full text-sm font-bold flex items-center gap-2 text-DarkLava transition-all hover:scale-105"
                    style={{ background: 'linear-gradient(135deg,#D4AF37,#b8961e)', boxShadow: '0 4px 14px rgba(212,175,55,0.45)' }}
                  >
                    + Add Job
                  </button>
                </div>

                <div className="glass-card rounded-3xl p-6 card-anim">
                  {/* Table header */}
                  <div className="grid gap-3" style={{ gridTemplateColumns: '80px 1fr 110px 140px 90px 90px 100px 110px' }}>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Job ID</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Title / Client</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Category</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Deadline</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Status</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Amount</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Payment</span>
                    <span className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">Action</span>
                  </div>
                  <div className="my-3 h-px" style={{ background: 'rgba(212,175,55,0.15)' }} />

                  <div className="flex flex-col gap-2.5">
                    {filteredJobs.map(job => (
                      <div key={job.jobId}
                        className="glass-row rounded-2xl px-4 py-3 grid items-center gap-3"
                        style={{ gridTemplateColumns: '80px 1fr 110px 140px 90px 90px 100px 110px' }}>
                        <span className="font-mono text-[11px] text-DarkLava/50">{job.jobId}</span>
                        <div>
                          <p className="font-semibold text-sm text-DarkLava leading-tight">{job.title}</p>
                          <p className="text-[11px] text-SageGray mt-0.5">{job.clientName}</p>
                          <div className="mt-1.5">
                            <ProgressBar pct={job.taskCompletionPct} compact />
                          </div>
                        </div>
                        <CategoryPill cat={job.category} />
                        <DeadlineBadge deadline={job.deadline} status={job.status} />
                        <StatusBadge status={job.status} />
                        <span className="font-bold text-sm text-DarkLava">${job.paymentAmount.toLocaleString()}</span>
                        <StatusBadge status={job.paymentStatus} />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedJob(job)}
                            className="btn-glass text-xs font-semibold px-4 py-1.5 rounded-full"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDeleteJob(job.jobId, job.status)}
                            className="w-8 h-8 rounded-full btn-glass flex items-center justify-center text-red-500/70 hover:text-red-600 hover:bg-red-50"
                            title="Delete Job"
                          >
                            <Icon d={icons.trash} size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Tasks Tab ── */}
            {activeTab === 'Tasks' && (
              <div className="glass-card rounded-3xl p-6 card-anim">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    Task List
                  </h2>
                  <button
                    onClick={() => setShowAddTaskModal(true)}
                    className="btn-glass px-5 py-2 rounded-full text-sm font-bold flex items-center gap-2 text-DarkLava transition-all hover:scale-105"
                    style={{ background: 'linear-gradient(135deg,#D4AF37,#b8961e)', boxShadow: '0 4px 14px rgba(212,175,55,0.45)' }}
                  >
                    + Add Task
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  {tasks.map(task => (
                    <div key={task.id}
                      className="glass-row rounded-2xl px-5 py-4">
                      {/* Top row */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-DarkLava">{task.text}</span>
                          <span className="font-mono text-[10px] text-DarkLava/35">{task.jobId}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-SageGray font-medium">Due: {task.due}</span>
                          <StatusBadge status={task.status} />
                          <button
                            onClick={() => handleDeleteTask(task.id, task.status)}
                            className="w-8 h-8 rounded-full btn-glass flex items-center justify-center text-red-500/70 hover:text-red-600 hover:bg-red-50"
                            title="Delete Task"
                          >
                            <Icon d={icons.trash} size={14} />
                          </button>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <ProgressBar pct={task.completionPct} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Earnings Tab ── */}
            {activeTab === 'Earnings' && (
              <div className="grid grid-cols-12 gap-5">
                <StatCard title="This Month" value={DASHBOARD_DATA.earnings.thisMonth} className="col-span-4" />
                <StatCard title="Pending" value={DASHBOARD_DATA.earnings.pending} className="col-span-4" />
                <StatCard title="Total Completed" value={DASHBOARD_DATA.earnings.completed} className="col-span-4" />
                <StatCard title="Total Invoiced" value={DASHBOARD_DATA.earnings.totalInvoiced} className="col-span-6" />
                <StatCard title="Avg. Job Value" value={DASHBOARD_DATA.earnings.avgJobValue} className="col-span-6" />

                <div className="col-span-12 glass-card rounded-3xl p-6 card-anim mt-2">
                  <h2 className="text-base font-bold mb-5 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    Payment History
                  </h2>

                  {/* Table header */}
                  <div className="grid gap-3 px-1 mb-2" style={{ gridTemplateColumns: '80px 1fr 100px 120px 90px 90px 80px' }}>
                    {['Invoice', 'Client', 'Category', 'Date', 'Amount', 'Status', ''].map(h => (
                      <span key={h} className="text-[10px] text-SageGray font-semibold uppercase tracking-widest">{h}</span>
                    ))}
                  </div>
                  <div className="mb-3 h-px" style={{ background: 'rgba(212,175,55,0.15)' }} />

                  <div className="flex flex-col gap-2.5">
                    {DASHBOARD_DATA.earnings.history.map(item => (
                      <div key={item.id}
                        className="glass-row rounded-2xl px-4 py-3.5 grid items-center gap-3"
                        style={{ gridTemplateColumns: '80px 1fr 100px 120px 90px 90px 80px' }}>
                        <span className="font-mono text-sm text-DarkLava/60">#{item.id}</span>
                        <div>
                          <p className="font-semibold text-sm text-DarkLava leading-tight">{item.clientName}</p>
                          <p className="text-[11px] text-SageGray">{item.jobId}</p>
                        </div>
                        <CategoryPill cat={item.category} />
                        <span className="text-xs text-DarkLava/60">
                          {new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="font-bold text-sm text-DarkLava">${item.amount.toLocaleString()}</span>
                        <StatusBadge status={item.status} />
                        <button className="text-xs text-SageGray hover:text-gold underline underline-offset-2 transition-colors text-left">
                          View PDF
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Clients Tab ── */}
            {activeTab === 'Clients' && (
              <div className="glass-card rounded-3xl p-6 card-anim">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold inline-block" />
                    Clients List
                  </h2>
                  <button
                    onClick={() => setShowAddClientModal(true)}
                    className="btn-glass px-5 py-2 rounded-full text-sm font-bold flex items-center gap-2 text-DarkLava transition-all hover:scale-105"
                    style={{ background: 'linear-gradient(135deg,#D4AF37,#b8961e)', boxShadow: '0 4px 14px rgba(212,175,55,0.45)' }}
                  >
                    + Add Client
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {clients.map(client => (
                    <div key={client.id} className="glass-row rounded-2xl p-5 flex flex-col relative">
                      <button
                        onClick={() => handleDeleteClient(client.id)}
                        className="absolute top-4 right-4 w-8 h-8 rounded-full btn-glass flex items-center justify-center text-red-500/70 hover:text-red-600 hover:bg-red-50"
                        title="Delete Client"
                      >
                        <Icon d={icons.trash} size={14} />
                      </button>
                      <h3 className="font-bold text-lg text-DarkLava mb-1 pr-8">{client.name}</h3>
                      <p className="text-xs text-SageGray uppercase tracking-widest font-semibold mb-3">{client.industry}</p>

                      <div className="mt-auto flex flex-col gap-2">
                        <div className="flex items-start gap-2">
                          <span className="text-gold mt-0.5"><Icon d={icons.messages} size={12} /></span>
                          <span className="text-sm text-DarkLava">{client.contact}</span>
                        </div>
                        {client.specifications && (
                          <div className="flex items-start gap-2">
                            <span className="text-gold mt-0.5"><Icon d={icons.tag} size={12} /></span>
                            <span className="text-xs text-DarkLava/70 italic">{client.specifications}</span>
                          </div>
                        )}
                        <div className="mt-2 pt-2 border-t" style={{ borderColor: 'rgba(212,175,55,0.15)' }}>
                          <span className="text-[10px] font-bold uppercase tracking-widest text-SageGray">{client.projects} Active Project(s)</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {clients.length === 0 && (
                    <div className="col-span-full py-10 text-center flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-DarkLava/40" style={{ background: 'rgba(255,255,255,0.3)' }}>
                        <Icon d={icons.clients} size={28} />
                      </div>
                      <p className="text-DarkLava/40 font-medium text-sm">No clients yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Settings Tab ── */}
            {activeTab === 'Settings' && (
              <div className="glass-card rounded-3xl p-10 card-anim flex flex-col items-center justify-center gap-4 min-h-[280px]">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-DarkLava/40"
                  style={{ background: 'rgba(255,255,255,0.3)' }}>
                  <Icon d={icons.settings} size={28} />
                </div>
                <p className="text-DarkLava/40 font-medium text-sm">Settings coming soon</p>
              </div>
            )}

          </section>
        </main>
      </div>

      {/* ── Job Detail Modal ── */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(30,24,20,0.55)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card rounded-3xl w-full max-w-2xl p-8 relative overflow-hidden shadow-2xl">
            {/* Subtle gold top-bar */}
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#b8961e)' }} />

            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full btn-glass flex items-center justify-center text-DarkLava/60 hover:text-DarkLava"
            >
              <Icon d={icons.close} size={16} />
            </button>

            <div className="flex items-center gap-3 mb-1">
              <p className="text-xs text-SageGray uppercase tracking-widest">Job Details</p>
              <span className="font-mono text-[11px] text-DarkLava/40">{selectedJob.jobId}</span>
            </div>
            <h2 className="text-2xl font-black mb-2 text-DarkLava">{selectedJob.title}</h2>
            <div className="mb-6"><CategoryPill cat={selectedJob.category} /></div>

            {/* Fields grid */}
            <div className="grid grid-cols-2 gap-4 mb-5">
              {[
                { label: 'Client', value: selectedJob.clientName },
                { label: 'Job Status', value: <StatusBadge status={selectedJob.status} /> },
                { label: 'Deadline', value: <DeadlineBadge deadline={selectedJob.deadline} status={selectedJob.status} /> },
                { label: 'Payment Amount', value: `$${selectedJob.paymentAmount.toLocaleString()}` },
                {
                  label: 'Payment Status',
                  value: (
                    <select
                      value={selectedJob.paymentStatus}
                      onChange={(e) => handleUpdatePaymentStatus(e.target.value)}
                      className="bg-transparent text-sm font-semibold cursor-pointer outline-none w-full border-b"
                      style={{ color: '#D4AF37', borderColor: 'rgba(212,175,55,0.3)' }}
                    >
                      <option value="Pending" className="bg-white text-gray-800">Pending</option>
                      <option value="Partially Paid" className="bg-white text-gray-800">Partially Paid</option>
                      <option value="Invoiced" className="bg-white text-gray-800">Invoiced</option>
                      <option value="Paid" className="bg-white text-gray-800">Paid</option>
                    </select>
                  )
                },
                { label: 'Notes', value: selectedJob.notes },
              ].map(({ label, value }) => (
                <div key={label}
                  className="rounded-2xl p-4"
                  style={{ background: 'rgba(255,255,255,0.28)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
                  <p className="text-SageGray text-[10px] uppercase tracking-widest font-semibold mb-2">{label}</p>
                  <div className="font-semibold text-sm text-DarkLava">{value}</div>
                </div>
              ))}
            </div>

            {/* Task completion progress */}
            <div className="rounded-2xl p-4 mb-5"
              style={{ background: 'rgba(255,255,255,0.28)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
              <ProgressBar pct={selectedJob.taskCompletionPct} />
            </div>

            <button
              className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all hover:gap-4 duration-300"
              style={{
                background: 'linear-gradient(135deg,#483C32,#2e2620)',
                color: '#e5e5e0',
                boxShadow: '0 6px 20px rgba(72,60,50,0.4)',
              }}
            >
              Launch Project Workspace
              <Icon d={icons.arrow} size={16} />
            </button>
          </div>
        </div>
      )}

      {/* ── Add Job Modal ── */}
      {showAddJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(30,24,20,0.55)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card rounded-3xl w-full max-w-lg p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#b8961e)' }} />
            <button
              onClick={() => setShowAddJobModal(false)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full btn-glass flex items-center justify-center text-DarkLava/60 hover:text-DarkLava"
            >
              <Icon d={icons.close} size={16} />
            </button>
            <h2 className="text-2xl font-black mb-6 text-DarkLava">Add New Job</h2>
            <form onSubmit={handleAddJob} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Job Title"
                value={newJobForm.title}
                onChange={e => setNewJobForm({ ...newJobForm, title: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                required
              />
              <input
                type="text"
                placeholder="Client Name"
                value={newJobForm.clientName}
                onChange={e => setNewJobForm({ ...newJobForm, clientName: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Category"
                  value={newJobForm.category}
                  onChange={e => setNewJobForm({ ...newJobForm, category: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                />
                <input
                  type="date"
                  value={newJobForm.deadline}
                  onChange={e => setNewJobForm({ ...newJobForm, deadline: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                  required
                />
              </div>
              <input
                type="number"
                placeholder="Payment Amount ($)"
                value={newJobForm.paymentAmount}
                onChange={e => setNewJobForm({ ...newJobForm, paymentAmount: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
              />
              <textarea
                placeholder="Notes / Specifications"
                value={newJobForm.notes}
                onChange={e => setNewJobForm({ ...newJobForm, notes: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 min-h-[80px] outline-none focus:ring-1 focus:ring-gold"
              />
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.02] duration-300 transform"
                style={{
                  background: 'linear-gradient(135deg,#D4AF37,#b8961e)',
                  color: '#fff',
                  boxShadow: '0 4px 14px rgba(212,175,55,0.45)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                Create Job
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Client Modal ── */}
      {showAddClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(30,24,20,0.55)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card rounded-3xl w-full max-w-lg p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#b8961e)' }} />
            <button
              onClick={() => setShowAddClientModal(false)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full btn-glass flex items-center justify-center text-DarkLava/60 hover:text-DarkLava"
            >
              <Icon d={icons.close} size={16} />
            </button>
            <h2 className="text-2xl font-black mb-6 text-DarkLava">Add New Client</h2>
            <form onSubmit={handleAddClient} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Client/Company Name"
                value={newClientForm.name}
                onChange={e => setNewClientForm({ ...newClientForm, name: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Industry"
                  value={newClientForm.industry}
                  onChange={e => setNewClientForm({ ...newClientForm, industry: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                />
                <input
                  type="text"
                  placeholder="Contact Info (Email/Phone)"
                  value={newClientForm.contact}
                  onChange={e => setNewClientForm({ ...newClientForm, contact: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                />
              </div>
              <textarea
                placeholder="Design Specifications / Brand Preferences"
                value={newClientForm.specifications}
                onChange={e => setNewClientForm({ ...newClientForm, specifications: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 min-h-[80px] outline-none focus:ring-1 focus:ring-gold"
              />
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.02] duration-300 transform"
                style={{
                  background: 'linear-gradient(135deg,#D4AF37,#b8961e)',
                  color: '#fff',
                  boxShadow: '0 4px 14px rgba(212,175,55,0.45)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                Save Client
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Task Modal ── */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(30,24,20,0.55)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card rounded-3xl w-full max-w-lg p-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
              style={{ background: 'linear-gradient(90deg,#D4AF37,#b8961e)' }} />
            <button
              onClick={() => setShowAddTaskModal(false)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full btn-glass flex items-center justify-center text-DarkLava/60 hover:text-DarkLava"
            >
              <Icon d={icons.close} size={16} />
            </button>
            <h2 className="text-2xl font-black mb-6 text-DarkLava">Add New Task</h2>
            <form onSubmit={handleAddTask} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Task Description"
                value={newTaskForm.text}
                onChange={e => setNewTaskForm({ ...newTaskForm, text: e.target.value })}
                className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Associated Job ID (optional)"
                  value={newTaskForm.jobId}
                  onChange={e => setNewTaskForm({ ...newTaskForm, jobId: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                />
                <input
                  type="text"
                  placeholder="Due Date (e.g. 'Tomorrow', '2 days')"
                  value={newTaskForm.due}
                  onChange={e => setNewTaskForm({ ...newTaskForm, due: e.target.value })}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm text-DarkLava placeholder-DarkLava/40 outline-none focus:ring-1 focus:ring-gold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.02] duration-300 transform"
                style={{
                  background: 'linear-gradient(135deg,#D4AF37,#b8961e)',
                  color: '#fff',
                  boxShadow: '0 4px 14px rgba(212,175,55,0.45)',
                  textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
