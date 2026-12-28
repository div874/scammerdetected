import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Users,
  PlusCircle,
  ShieldAlert,
  LogOut,
  Phone,
  RotateCcw,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  ensureSeedData,
  getSession,
  clearSession,
  getScammers,
  getVouches,
  getAnnouncements,
  getAdminComments,
  getAllUsers,
  isAdminUser,
  lookupNumber,
  resetDemoData,
} from './data/store';
import LoginScreen from './components/LoginScreen';
import SearchSection from './components/SearchSection';
import VouchesView from './components/VouchesView';
import AdminPage from './components/AdminPage';
import { AddVouchModal, ReportScammerModal } from './components/ActionModals';
import { TopAnnouncementBanner, SquareAdBox } from './components/AnnouncementAdBox';
import MagicRings from './components/MagicRings';

export default function App() {
  const [user, setUser] = useState(() => {
    ensureSeedData();
    return getSession();
  });

  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  const [scammers, setScammers] = useState(() => getScammers());
  const [vouches, setVouches] = useState(() => getVouches());
  const [announcements, setAnnouncements] = useState(() => getAnnouncements());
  const [adminComments, setAdminComments] = useState(() => getAdminComments());
  const [users, setUsers] = useState(() => getAllUsers());

  const [vouchModalPhone, setVouchModalPhone] = useState(null); // string | null
  const [reportModalPhone, setReportModalPhone] = useState(null); // string | null
  const [banner, setBanner] = useState(null);

  const isAdmin = isAdminUser(user);

  const syncData = (targetPhoneToRefresh = null) => {
    setScammers(getScammers());
    setVouches(getVouches());
    setAnnouncements(getAnnouncements());
    setAdminComments(getAdminComments());
    setUsers(getAllUsers());
    const phoneToCheck = targetPhoneToRefresh || searchResult?.phone;
    if (phoneToCheck) {
      setSearchResult(lookupNumber(phoneToCheck));
    }
  };

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 5000);
    return () => clearTimeout(t);
  }, [banner]);

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setSearchResult(null);
    setSearchQuery('');
    setActiveTab('search');
  };

  const handleSearch = (rawPhone) => {
    const res = lookupNumber(rawPhone);
    setSearchResult(res);
  };

  const handleQuickInspect = (phone) => {
    setSearchQuery(phone);
    setSearchResult(lookupNumber(phone));
    setActiveTab('search');
  };

  const handleResetDemo = () => {
    resetDemoData();
    syncData();
    setSearchResult(null);
    setSearchQuery('');
    setBanner('Demo data has been reset to defaults.');
  };

  if (!user) {
    return (
      <LoginScreen
        onLogin={(loggedInUser) => {
          setUser(loggedInUser);
          syncData();
        }}
      />
    );
  }

  const totalScamReports = scammers.reduce((sum, s) => sum + s.reports.length, 0);

  return (
    <div className="app-shell">
      <div className="magic-rings-bg" aria-hidden="true">
        <MagicRings
          color="#A855F7"
          colorTwo="#6366F1"
          motion="pulse"
          ringCount={6}
          speed={1}
          lineThickness={2}
          glow={1}
          opacity={0.42}
          hoverScale={1.2}
          clickBurst={true}
        />
      </div>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="brand-title" style={{ fontSize: '1.05rem' }}>
                TrustCheck
              </div>
              <div className="brand-subtitle" style={{ fontSize: '0.76rem' }}>
                Scammer &amp; Vouch Lookup
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="user-pill" title="Logged in phone number">
              <Phone size={14} style={{ color: 'var(--primary)' }} />
              <span className="mono">{user.phone}</span>
            </span>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleResetDemo}
              title="Reset sample data"
            >
              <RotateCcw size={15} />
              Reset Data
            </button>

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <TopAnnouncementBanner items={announcements} />

        {banner && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{banner}</span>
          </div>
        )}

        <div className="nav-bar">
          <div className="nav-tabs">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              <Search size={16} />
              Search Number
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'vouches' ? 'active' : ''}`}
              onClick={() => setActiveTab('vouches')}
            >
              <Users size={16} />
              View Vouches ({vouches.length})
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
                style={
                  activeTab === 'admin'
                    ? { background: 'rgba(139, 92, 246, 0.16)', borderColor: 'rgba(139, 92, 246, 0.5)', color: '#c4b5fd' }
                    : undefined
                }
              >
                <Lock size={15} />
                Admin
              </button>
            )}
          </div>

          <div className="quick-cta-group">
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => setVouchModalPhone(searchResult?.phone || '')}
            >
              <PlusCircle size={16} />
              Add Vouches
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setReportModalPhone(searchResult?.phone || '')}
            >
              <ShieldAlert size={16} />
              Report Scammer
            </button>
          </div>
        </div>

        {activeTab === 'search' ? (
          <div className="dashboard-grid">
            <div>
              <SearchSection
                currentUser={user}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchResult={searchResult}
                onSearch={handleSearch}
                onRefreshSearch={(phone) => syncData(phone)}
                onOpenReportModal={(phone) => setReportModalPhone(phone)}
              />

              <div className="stats-row">
                <div className="stat-card">
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--danger-soft)', color: '#fca5a5' }}
                  >
                    <ShieldAlert size={20} />
                  </div>
                  <div>
                    <div className="stat-value">{scammers.length}</div>
                    <div className="stat-label">
                      Flagged Numbers ({totalScamReports} reports)
                    </div>
                  </div>
                </div>

                <div className="stat-card">
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--success-soft)', color: '#6ee7b7' }}
                  >
                    <Users size={20} />
                  </div>
                  <div>
                    <div className="stat-value">{vouches.length}</div>
                    <div className="stat-label">Total Community Vouches</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div
                    className="stat-icon"
                    style={{ background: 'var(--primary-soft)', color: '#93c5fd' }}
                  >
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <div className="stat-value">
                      {new Set(vouches.map((v) => v.targetPhone)).size}
                    </div>
                    <div className="stat-label">Vouched Phone Numbers</div>
                  </div>
                </div>
              </div>
            </div>

            <SquareAdBox items={announcements} onAdded={() => syncData()} canPost={isAdmin} />
          </div>
        ) : activeTab === 'admin' && isAdmin ? (
          <AdminPage
            currentUser={user}
            scammers={scammers}
            vouches={vouches}
            announcements={announcements}
            adminComments={adminComments}
            users={users}
            onSync={() => syncData()}
          />
        ) : (
          <VouchesView
            vouches={vouches}
            onOpenAddVouch={(phone) => setVouchModalPhone(phone)}
            onQuickSearch={handleQuickInspect}
          />
        )}
      </main>

      {vouchModalPhone !== null && (
        <AddVouchModal
          initialPhone={vouchModalPhone}
          currentUser={user}
          onClose={() => setVouchModalPhone(null)}
          onSuccess={(targetPhone) => {
            setVouchModalPhone(null);
            syncData(targetPhone);
            setSearchQuery(targetPhone);
            setSearchResult(lookupNumber(targetPhone));
            setBanner(`Vouch added for ${targetPhone}.`);
          }}
        />
      )}

      {reportModalPhone !== null && (
        <ReportScammerModal
          initialPhone={reportModalPhone}
          currentUser={user}
          onClose={() => setReportModalPhone(null)}
          onSuccess={(reportedPhone) => {
            setReportModalPhone(null);
            syncData(reportedPhone);
            setSearchQuery(reportedPhone);
            setSearchResult(lookupNumber(reportedPhone));
            setActiveTab('search');
            setBanner(`${reportedPhone} has been added to the scammers list.`);
          }}
        />
      )}
    </div>
  );
}
