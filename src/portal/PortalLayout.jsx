import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  LogOut,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-react';
import sernicLogo from '../assets/sernic-logo.png';
import './portal.css';
import PortalFooter from './components/PortalFooter';

const GESTOR_NAV_ITEMS = [
  { id: 'dashboard', label: 'Painel' },
  { id: 'inscritos', label: 'Inscritos' },
  { id: 'deliberacao', label: 'Avaliação' },
  { id: 'pautas', label: 'Pautas' },
  { id: 'vagas', label: 'Vagas' },
  { id: 'auditoria', label: 'Auditoria' },
  { id: 'servidor', label: 'Controlo' },
  { id: 'definicoes', label: 'Definições' }
];

export default function PortalLayout({
  children,
  currentPath,
  navigate,
  currentUser,
  onLogout,
  gestorTab = 'dashboard',
  onGestorTabChange
}) {
  const [portalTheme, setPortalTheme] = useState(() => {
    try {
      return localStorage.getItem('sernic_portal_theme') || 'claro';
    } catch {
      return 'claro';
    }
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [adminAccentColor, setAdminAccentColor] = useState(() => {
    try {
      const c = localStorage.getItem('sernic_portal_theme_color');
      return c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#c32026';
    } catch {
      return '#c32026';
    }
  });

  useEffect(() => {
    const syncAdminTheme = () => {
      try {
        const savedTheme = localStorage.getItem('sernic_portal_theme');
        if (savedTheme === 'claro' || savedTheme === 'preto') {
          setPortalTheme(savedTheme);
        }
        const savedColor = localStorage.getItem('sernic_portal_theme_color');
        if (savedColor && /^#[0-9a-fA-F]{6}$/.test(savedColor)) {
          setAdminAccentColor(savedColor);
        }
      } catch {}
    };
    window.addEventListener('sernic-theme-updated', syncAdminTheme);
    window.addEventListener('storage', syncAdminTheme);
    return () => {
      window.removeEventListener('sernic-theme-updated', syncAdminTheme);
      window.removeEventListener('storage', syncAdminTheme);
    };
  }, []);

  useEffect(() => {
    try {
      document.documentElement.style.setProperty('--sernic-primary', adminAccentColor);
      document.documentElement.style.setProperty('--portal-primary', adminAccentColor);
    } catch {}
  }, [adminAccentColor]);

  useEffect(() => {
    try {
      const bg = portalTheme === 'preto' ? '#0f172a' : '#f3f4f6';
      document.documentElement.style.setProperty('--dynamic-bg', bg);
      document.documentElement.style.backgroundColor = bg;
      document.body.style.backgroundColor = bg;
      document.body.classList.remove('portal-theme-claro', 'portal-theme-preto');
      document.body.classList.add(`portal-theme-${portalTheme}`);
    } catch {
      // Ignora erro de storage
    }
  }, [portalTheme]);

  const togglePortalTheme = () => {
    setPortalTheme(prev => {
      const next = prev === 'claro' ? 'preto' : 'claro';
      try {
        localStorage.setItem('sernic_portal_theme', next);
        window.dispatchEvent(new Event('sernic-theme-updated'));
      } catch {}
      return next;
    });
  };

  const cleanPath = (currentPath || '').split('?')[0].split('#')[0];
  const isGestorUser =
    currentUser?.role === 'admin' ||
    currentUser?.role === 'gestor' ||
    currentUser?.role === 'super_admin' ||
    currentUser?.role === 'admin_principal' ||
    currentUser?.role === 'admin_juri' ||
    currentUser?.role === 'juri' ||
    currentUser?.role === 'usuario';

  const isGestorRoute =
    isGestorUser &&
    (cleanPath === '/portal-gestor' ||
      cleanPath === '/portal-recrutamento/gestor' ||
      cleanPath === '/gestor' ||
      cleanPath.includes('gestor') ||
      !['/portal-recrutamento/recrutamento', '/portal-recrutamento/candidatura', '/portal-recrutamento/consulta'].includes(cleanPath));

  const isNavActive = (path) => {
    if (path === '/portal-recrutamento' && (cleanPath === '/portal-recrutamento' || cleanPath === '/portal-recrutamento/')) {
      return true;
    }
    if (path === '/portal-gestor' && (cleanPath === '/portal-gestor' || cleanPath === '/portal-recrutamento/gestor' || cleanPath === '/gestor')) {
      return true;
    }
    return cleanPath === path;
  };

  const handleSelectGestorTab = (tab) => {
    if (cleanPath !== '/portal-gestor' && cleanPath !== '/portal-recrutamento/gestor' && cleanPath !== '/gestor') {
      navigate('/portal-gestor');
    }
    if (onGestorTabChange) onGestorTabChange(tab);
    if (typeof window !== 'undefined') window.location.hash = tab;
  };

  const roleLabel = currentUser
    ? currentUser.authProvider === 'google'
      ? 'Google Account'
      : currentUser.role === 'super_admin'
        ? 'Super Administrador'
        : currentUser.role === 'admin_principal'
          ? 'Administrador Principal (DG-DGA)'
          : currentUser.role === 'admin_juri'
            ? 'Administrador do Júri'
            : currentUser.role === 'juri' || currentUser.role === 'usuario'
              ? 'Júri de Selecção'
              : currentUser.nuit || (currentUser.role === 'admin' ? 'Gestor' : 'Candidato')
    : 'Visitante';

  const publicNavItems = [
    { label: 'Início', path: '/portal-recrutamento', activePath: '/portal-recrutamento' },
    { label: 'Concursos', path: '/portal-recrutamento/recrutamento', activePath: '/portal-recrutamento/recrutamento' },
    {
      label: 'Candidatura',
      path: currentUser ? '/portal-recrutamento/candidatura' : '/portal-recrutamento/login',
      activePath: '/portal-recrutamento/candidatura'
    },
    { label: 'Consulta', path: '/portal-recrutamento/consulta', activePath: '/portal-recrutamento/consulta' },
    {
      label: currentUser ? 'Área Pessoal' : 'Iniciar Sessão',
      path: '/portal-recrutamento/login',
      activePath: '/portal-recrutamento/login'
    }
  ];

  const handlePublicNavigate = (targetPath) => {
    setIsMobileMenuOpen(false);
    navigate(targetPath);
  };

  const handleExitToMainMenu = () => {
    setIsMobileMenuOpen(false);
    if (currentUser && onLogout) {
      onLogout();
    } else {
      navigate('/');
    }
  };

  if (!isGestorRoute) {
    return (
      <div className={`cg-public-shell portal-container portal-theme-${portalTheme}`}>
        <header className="cg-public-header" style={{ borderBottomColor: adminAccentColor }}>
          <div className="cg-public-header-inner">
            <button
              type="button"
              className="cg-public-brand"
              onClick={() => handlePublicNavigate('/portal-recrutamento')}
              title="Página Inicial do Portal SERNIC"
            >
              <img src={sernicLogo} alt="Logótipo Oficial do SERNIC" className="cg-public-brand-logo" />
              <div>
                <div className="cg-public-brand-title">SERNIC</div>
                <div className="cg-public-brand-sub">Concursos Públicos · 2026</div>
              </div>
            </button>

            <nav className="cg-public-nav-pill" aria-label="Navegação Principal do Portal">
              {publicNavItems.map((item) => (
                <button
                  key={item.activePath}
                  type="button"
                  className={`cg-public-nav-link ${isNavActive(item.activePath) ? 'active' : ''}`}
                  onClick={() => handlePublicNavigate(item.path)}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                className="cg-public-nav-link cg-public-nav-exit"
                onClick={handleExitToMainMenu}
                title="Voltar ao menu principal"
                aria-label="Sair para o menu principal"
              >
                <LogOut size={14} />
                <span>Sair</span>
              </button>
            </nav>

            <div className="cg-public-actions">
              {isGestorUser && (
                <button
                  type="button"
                  className="cg-public-utility-btn primary"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSelectGestorTab('dashboard');
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>Painel de Gestor</span>
                </button>
              )}

              <button
                type="button"
                className="cg-public-mobile-toggle"
                onClick={() => setIsMobileMenuOpen(prev => !prev)}
                aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <nav className="cg-public-mobile-drawer" aria-label="Menu Móvel do Portal">
              {publicNavItems.map((item) => (
                <button
                  key={item.activePath}
                  type="button"
                  className={`cg-public-nav-link ${isNavActive(item.activePath) ? 'active' : ''}`}
                  onClick={() => handlePublicNavigate(item.path)}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                className="cg-public-nav-link cg-public-nav-exit"
                onClick={handleExitToMainMenu}
                title="Voltar ao menu principal"
              >
                <LogOut size={14} />
                <span>Sair</span>
              </button>
            </nav>
          )}
        </header>

        <main className="cg-public-main">{children}</main>

        <PortalFooter navigate={navigate} />
      </div>
    );
  }

  return (
    <div className={`cg-public-shell cg-gestor-shell portal-container portal-theme-${portalTheme}`}>
      <header className="cg-public-header" style={{ borderBottomColor: adminAccentColor }}>
        <div className="cg-public-header-inner cg-gestor-header-inner">
          <button
            type="button"
            className="cg-public-brand"
            onClick={() => {
              setIsMobileMenuOpen(false);
              handleSelectGestorTab('dashboard');
            }}
            title="Ir para o painel principal"
          >
            <img src={sernicLogo} alt="Logótipo Oficial do SERNIC" className="cg-public-brand-logo" />
            <div>
              <div className="cg-public-brand-title">SERNIC</div>
              <div className="cg-public-brand-sub">Gestão e Júri · 2026</div>
            </div>
          </button>

          <nav className="cg-public-nav-pill cg-gestor-nav-pill" aria-label="Menu de Navegação do Gestor">
            {GESTOR_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cg-public-nav-link ${gestorTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSelectGestorTab(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="cg-public-nav-link cg-public-nav-exit"
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (onLogout) onLogout();
                else navigate('/');
              }}
              title="Sair do Portal e voltar para a página inicial"
              aria-label="Sair"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </nav>

          <div className="cg-public-actions">
            <button
              type="button"
              className="cg-public-utility-btn"
              onClick={togglePortalTheme}
              title={`Alternar tema visual (Actual: ${portalTheme === 'claro' ? 'Claro' : 'Escuro'})`}
              aria-label={portalTheme === 'claro' ? 'Activar modo escuro' : 'Activar modo claro'}
            >
              {portalTheme === 'claro' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{portalTheme === 'claro' ? 'Escuro' : 'Claro'}</span>
            </button>

            <button
              type="button"
              className="cg-public-mobile-toggle cg-gestor-mobile-toggle"
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav className="cg-public-mobile-drawer" aria-label="Menu Móvel de Gestão">
            {GESTOR_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cg-public-nav-link ${gestorTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSelectGestorTab(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
            {currentUser && (
              <div style={{ padding: '8px 14px', fontSize: 12, color: '#cbd5e1', borderTop: '1px solid rgba(255,255,255,0.12)', marginTop: 4 }}>
                {currentUser.name} · {roleLabel}
              </div>
            )}
            <button
              type="button"
              className="cg-public-nav-link cg-public-nav-exit"
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (onLogout) onLogout();
                else navigate('/');
              }}
              title="Sair do Portal e voltar para a página inicial"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </nav>
        )}
      </header>

      <main className="cg-public-main cg-gestor-main">{children}</main>

      <PortalFooter navigate={navigate} />
    </div>
  );
}
