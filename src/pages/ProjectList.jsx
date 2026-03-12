import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROJECTS, PROJECT_STATUS } from '../constants';
import { formatDate, truncate } from '../utils';
import styles from './ProjectList.module.css';

const ALL_STATUSES = ['all', 'active', 'on-hold', 'completed'];

export default function ProjectList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = PROJECTS.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    all: PROJECTS.length,
    active: PROJECTS.filter(p => p.status === 'active').length,
    'on-hold': PROJECTS.filter(p => p.status === 'on-hold').length,
    completed: PROJECTS.filter(p => p.status === 'completed').length,
  };

  const handleOpenDPR = (project) => {
    navigate(`/dpr/${project.id}`, { state: { project } });
  };

  return (
    <div className={styles.page + ' page-enter'}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle}>
            {PROJECTS.length} active sites · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          className={styles.newDprBtn}
          onClick={() => navigate('/dpr')}
          aria-label="New DPR"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New DPR
        </button>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className={styles.search}
            type="search"
            placeholder="Search by name, location, or ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search projects"
          />
          {search && (
            <button className={styles.clearSearch} onClick={() => setSearch('')} aria-label="Clear search">✕</button>
          )}
        </div>

        <div className={styles.statusTabs} role="tablist" aria-label="Filter by status">
          {ALL_STATUSES.map(s => (
            <button
              key={s}
              role="tab"
              aria-selected={statusFilter === s}
              className={`${styles.statusTab} ${statusFilter === s ? styles.activeTab : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'all' ? 'All' : PROJECT_STATUS[s]?.label || s}
              <span className={styles.tabCount}>{counts[s] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🔍</div>
          <h3>No projects found</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenDPR={handleOpenDPR}
              style={{ animationDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, onOpenDPR, style }) {
  const status = PROJECT_STATUS[project.status] || { label: project.status, color: '#9aa5c0', bg: 'rgba(154,165,192,0.12)' };

  return (
    <article
      className={styles.card}
      style={{ '--accent': project.color, ...style }}
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onOpenDPR(project)}
    >
      {/* Top accent */}
      <div className={styles.cardAccent} />

      {/* Card header */}
      <div className={styles.cardHeader}>
        <div className={styles.cardId}>{project.id}</div>
        <span
          className={styles.statusBadge}
          style={{ color: status.color, background: status.bg }}
        >
          <span className={styles.statusDot} style={{ background: status.color }} />
          {status.label}
        </span>
      </div>

      {/* Title */}
      <h2 className={styles.cardTitle}>{project.name}</h2>
      <p className={styles.cardDesc}>{truncate(project.description, 72)}</p>

      {/* Meta */}
      <div className={styles.cardMeta}>
        <div className={styles.metaItem}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          {project.location}
        </div>
        <div className={styles.metaItem}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Started {formatDate(project.startDate)}
        </div>
        <div className={styles.metaItem}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          {project.manager}
        </div>
      </div>

      {/* Progress */}
      <div className={styles.progress}>
        <div className={styles.progressHeader}>
          <span>Completion</span>
          <span className={styles.progressPct}>{project.completion}%</span>
        </div>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${project.completion}%`, background: project.color }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className={styles.cardActions}>
        <button
          className={styles.dprBtn}
          onClick={() => onOpenDPR(project)}
          aria-label={`Open DPR for ${project.name}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
          </svg>
          File DPR
        </button>
        <button className={styles.viewBtn} aria-label={`View ${project.name} details`}>
          View Details
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </article>
  );
}
