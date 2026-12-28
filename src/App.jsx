import { useState, useEffect } from 'react';
import {
  Home,
  Search,
  Users,
  PlusCircle,
  ShieldAlert,
  User,
  CheckCircle2,
  Lock,
  HelpCircle,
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
  normalizePhone,
  resetDemoData,
} from './data/store';
import LoginScreen from './components/LoginScreen';
import SearchSection from './components/SearchSection';
import VouchesView from './components/VouchesView';
import AdminPage from './components/AdminPage';
import ProfileModal from './components/ProfileModal';
import TutorialModal from './components/TutorialModal';
import { AddVouchModal, ReportScammerModal } from './components/ActionModals';
import { BottomAnnouncementButton } from './components/AnnouncementAdBox';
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
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(() => {
    try {
      return !localStorage.getItem('trustcheck_tutorial_seen_v1');
    } catch {
      return false;
    }
  });
  const [banner, setBanner] = useState(null);

  const dismissTutorial = () => {
    setShowTutorial(false);
    try {
      localStorage.setItem('trustcheck_tutorial_seen_v1', '1');
    } catch {
      // ignore storage errors
    }
  };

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

  const userVouchesCount = user
    ? vouches.filter((v) => {
        const myPhone = normalizePhone(user.phone);
        const myName = (user.name || '').trim().toLowerCase();
        return (
          (myPhone && normalizePhone(v.targetPhone) === myPhone) ||
          (myName && (v.targetName || '').trim().toLowerCase() === myName)
        );
      }).length
    : 0;
  const userReportsCount = user
    ? scammers.reduce(
        (sum, s) => sum + s.reports.filter((r) => r.reportedBy === user.phone).length,
        0
      )
    : 0;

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
          {/* All navigation & action options moved into top tabs */}
          <nav className="nav-tabs" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'search' && !searchResult ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('search');
                setSearchResult(null);
                setSearchQuery('');
              }}
            >
              <Home size={15} />
              Home
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'search' && searchResult ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              <Search size={15} />
              Search
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'vouches' ? 'active' : ''}`}
              onClick={() => {
                if (!user) {
                  setShowLoginModal(true);
                  return;
                }
                setActiveTab('vouches');
              }}
            >
              <Users size={15} />
              View Vouches{user ? ` (${userVouchesCount})` : ''}
            </button>
            <button
              type="button"
              className="nav-tab"
              onClick={() => {
                if (!user) {
                  setShowLoginModal(true);
                  return;
                }
                setVouchModalPhone(searchResult?.phone || '');
              }}
            >
              <PlusCircle size={15} style={{ color: 'var(--success)' }} />
              Add Vouches
            </button>
            <button
              type="button"
              className="nav-tab"
              onClick={() => {
                if (!user) {
                  setShowLoginModal(true);
                  return;
                }
                setReportModalPhone(searchResult?.phone || '');
              }}
            >
              <ShieldAlert size={15} style={{ color: 'var(--danger)' }} />
              Report Scammer
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
                style={
                  activeTab === 'admin'
                    ? {
                        background: 'rgba(139, 92, 246, 0.16)',
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                        color: '#c4b5fd',
                      }
                    : undefined
                }
              >
                <Lock size={15} />
                Admin
              </button>
            )}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowTutorial(true)}
              title="How to use ScammerCheck"
            >
              <HelpCircle size={15} />
              Guide
            </button>
            {user ? (
              <button
                type="button"
                className="user-pill profile-trigger"
                onClick={() => setShowProfileModal(true)}
                title="Manage profile"
              >
                <User size={14} />
                <span>{user.name && user.name !== user.phone ? user.name : user.phone}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowLoginModal(true)}
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        {banner && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{banner}</span>
          </div>
        )}

        {activeTab === 'search' ? (
          <SearchSection
            currentUser={user}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResult={searchResult}
            onSearch={handleSearch}
            onRefreshSearch={(phone) => syncData(phone)}
            onOpenReportModal={(phone) => setReportModalPhone(phone)}
            onRequireLogin={() => setShowLoginModal(true)}
          />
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
            currentUser={user}
            onOpenAddVouch={(phone) => setVouchModalPhone(phone)}
            onQuickSearch={handleQuickInspect}
          />
        )}
      </main>

      <BottomAnnouncementButton items={announcements} />

      <a
        href="https://wa.me/"
        target="_blank"
        rel="noreferrer"
        className="whatsapp-fab"
        aria-label="Open WhatsApp"
        title="Open WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.31-1.65a11.86 11.86 0 0 0 5.75 1.47h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.9 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
        </svg>
      </a>

      {showTutorial && <TutorialModal onClose={dismissTutorial} />}

      {showLoginModal && !user && (
        <LoginScreen
          isModal
          onClose={() => setShowLoginModal(false)}
          onLogin={(loggedInUser) => {
            setUser(loggedInUser);
            setShowLoginModal(false);
            syncData();
          }}
        />
      )}

      {showProfileModal && user && (
        <ProfileModal
          currentUser={user}
          vouchesCount={userVouchesCount}
          reportsCount={userReportsCount}
          onClose={() => setShowProfileModal(false)}
          onUpdateUser={(updatedUser) => {
            setUser(updatedUser);
            syncData();
          }}
          onResetDemo={handleResetDemo}
          onLogout={handleLogout}
        />
      )}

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
