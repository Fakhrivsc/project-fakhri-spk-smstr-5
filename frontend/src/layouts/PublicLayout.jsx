import React from 'react';
import {
  Home,
  UtensilsCrossed,
  Award,
  History,
  LogIn,
  ChefHat,
  LayoutDashboard,
  ChevronLeft,
  ShieldCheck
} from 'lucide-react';
import Button from '../components/ui/Button';
import { storageAdapter } from '../services/storageAdapter';

export default function PublicLayout({ currentPath, onNavigate, children }) {
  const auth = storageAdapter.getAuth();

  const navItems = [
    { id: 'home', label: 'Beranda', shortLabel: 'Beranda', path: '#/', icon: Home },
    { id: 'recipes', label: 'Pilih Masakan', shortLabel: 'Masakan', path: '#/recipes', icon: UtensilsCrossed },
    { id: 'recommendation', label: 'Rekomendasi', shortLabel: 'Hasil', path: '#/recommendation', icon: Award },
    { id: 'history', label: 'Riwayat', shortLabel: 'Riwayat', path: '#/history', icon: History },
  ];

  const isHome = currentPath === '#/' || currentPath === '';

  const handleBack = () => {
    if (currentPath === '#/recommendation') {
      onNavigate('#/recipes');
    } else {
      onNavigate('#/');
    }
  };

  const handleNavClick = (path) => {
    onNavigate(path);
  };

  const adminTargetPath = auth.isAuthenticated ? '#/admin/dashboard' : '#/admin/login';

  return (
    <div className="public-layout">
      {/* Top Navbar (Desktop full navbar / Mobile frosted App Bar) */}
      <header className="public-navbar">
        <div className="container public-navbar-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {!isHome && (
              <button
                className="public-mobile-back-btn"
                onClick={handleBack}
                aria-label="Kembali"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <a
              href="#/"
              onClick={(e) => { e.preventDefault(); handleNavClick('#/'); }}
              className="brand-logo"
            >
              <div className="brand-icon">
                <ChefHat size={18} />
              </div>
              <span>BeefChoice</span>
            </a>
            {!storageAdapter.isRemote() && <span className="badge-demo desktop-only">DEMO</span>}
          </div>

          <nav aria-label="Navigasi utama">
            <ul className="nav-links">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }}
                    className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Desktop Action */}
            <div className="desktop-navbar-action">
              {auth.isAuthenticated ? (
                <Button
                  variant="primary"
                  size="sm"
                  iconLeft={LayoutDashboard}
                  onClick={() => handleNavClick('#/admin/dashboard')}
                >
                  Panel Admin
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  iconLeft={LogIn}
                  onClick={() => handleNavClick('#/admin/login')}
                >
                  Login Admin
                </Button>
              )}
            </div>

            {/* Mobile Native App Bar Action Pill */}
            <button
              className={`mobile-topbar-action ${auth.isAuthenticated ? 'is-auth' : ''}`}
              onClick={() => handleNavClick(adminTargetPath)}
            >
              {auth.isAuthenticated ? <LayoutDashboard size={14} /> : <ShieldCheck size={14} />}
              <span>{auth.isAuthenticated ? 'Admin' : 'Masuk'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="public-main">
        {children}
      </main>

      {/* Footer */}
      <footer className="public-footer">
        <div className="container footer-content">
          <div className="footer-top">
            <div className="footer-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <div className="brand-icon" style={{ width: 26, height: 26 }}>
                  <ChefHat size={16} />
                </div>
                <h4>BeefChoice</h4>
                {!storageAdapter.isRemote() && <span className="badge-demo" style={{ transform: 'scale(0.85)' }}>DEMO</span>}
              </div>
              <p>
                Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi yang Tepat untuk Pengolahan Masakan
                Menggunakan Metode Simple Additive Weighting (SAW).
              </p>
            </div>
            <div>
              <h5 style={{ color: 'var(--color-white)', fontSize: 'var(--font-size-sm)', marginBottom: '12px' }}>
                Prinsip SAW
              </h5>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
                <li>• Kriteria Benefit & Cost terstandar</li>
                <li>• Normalisasi matriks keputusan presisi tinggi</li>
                <li>• Perangkingan transparan dan dapat ditelusuri</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; {new Date().getFullYear()} BeefChoice — SPK Daging Sapi SAW.</span>
            <span>Rekomendasi adalah hasil model penilaian matematis SAW ({storageAdapter.isRemote() ? 'data dari backend' : 'Label Data: DEMO'}).</span>
          </div>
        </div>
      </footer>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Navigasi bawah aplikasi">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.path === '#/' ? isHome : currentPath === item.path;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="bottom-nav-icon-wrap">
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
              </span>
              <span className="bottom-nav-label">{item.shortLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleNavClick(adminTargetPath)}
          className={`bottom-nav-item ${currentPath === '#/admin/login' ? 'active' : ''}`}
          aria-current={currentPath === '#/admin/login' ? 'page' : undefined}
        >
          <span className="bottom-nav-icon-wrap">
            {auth.isAuthenticated ? (
              <LayoutDashboard size={20} strokeWidth={1.9} />
            ) : (
              <ShieldCheck size={20} strokeWidth={currentPath === '#/admin/login' ? 2.4 : 1.9} />
            )}
          </span>
          <span className="bottom-nav-label">{auth.isAuthenticated ? 'Panel' : 'Admin'}</span>
        </button>
      </nav>
    </div>
  );
}
