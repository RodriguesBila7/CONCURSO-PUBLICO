import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  FileText,
  ShieldCheck,
  MapPin,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Users,
  BookOpen,
  History,
  SlidersHorizontal,
  UserCheck,
  GraduationCap,
  Palette,
  Globe,
  Settings,
  Menu,
  X
} from 'lucide-react';
import sernicLogo from '../assets/sernic-logo.png';
import './portal.css';
import PortalFooter from './components/PortalFooter';

export default function PortalLayout({
  children,
  currentPath,
  navigate,
  currentUser,
  onLogout,
  gestorTab = 'dashboard',
  onGestorTabChange,
  definicoesSubTab = 'cursos',
  onDefinicoesSubTabChange
}) {
  const [portalTheme, setPortalTheme] = useState(() => {
    try {
      return localStorage.getItem('sernic_portal_theme') || 'claro';
    } catch {
      return 'claro';
    }
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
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
    <div className={`cg-shell portal-container portal-theme-${portalTheme}`}>
      <aside className={`cg-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`} aria-label="Menu Lateral do Portal">
        <div
          className="cg-brand"
          onClick={() => navigate('/portal-gestor')}
          title="Ir para o painel principal"
        >
          <img src={sernicLogo} alt="Logótipo Oficial do SERNIC" className="cg-brand-logo" />
          <div className="cg-brand-text">
            <div className="cg-brand-title">SERNIC</div>
            <div className="cg-brand-sub">Gestão e Júri · 2026</div>
          </div>
        </div>

        <nav className="cg-nav" aria-label="Menu de Navegação do Gestor">
            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('dashboard')}
              title="Painel Geral"
            >
              <Layers size={16} />
              <span className="cg-nav-label">Painel Geral</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'inscritos' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('inscritos')}
              title="Inscritos no Concurso"
            >
              <Users size={16} />
              <span className="cg-nav-label">Inscritos no Concurso</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'deliberacao' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('deliberacao')}
              title="Avaliação dos Candidatos"
            >
              <FileText size={16} />
              <span className="cg-nav-label">Avaliação dos Candidatos</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'pautas' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('pautas')}
              title="Pautas & Editais"
            >
              <BookOpen size={16} />
              <span className="cg-nav-label">Pautas & Editais</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'vagas' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('vagas')}
              title="Vagas & Quotas"
            >
              <Briefcase size={16} />
              <span className="cg-nav-label">Vagas & Quotas</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'auditoria' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('auditoria')}
              title="Livro de Auditoria"
            >
              <History size={16} />
              <span className="cg-nav-label">Livro de Auditoria</span>
            </button>

            <div className="cg-nav-section-label">Sistema</div>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'servidor' ? 'active' : ''}`}
              onClick={() => handleSelectGestorTab('servidor')}
              title="Controlo & Segurança"
            >
              <ShieldCheck size={16} />
              <span className="cg-nav-label">Controlo & Segurança</span>
            </button>

            <button
              type="button"
              className={`cg-nav-btn ${gestorTab === 'definicoes' ? 'active' : ''}`}
              onClick={() => {
                handleSelectGestorTab('definicoes');
                if (onDefinicoesSubTabChange) onDefinicoesSubTabChange(definicoesSubTab || 'cursos');
              }}
              title="Definições do Concurso"
            >
              <SlidersHorizontal size={16} />
              <span className="cg-nav-label">Definições</span>
              {!isSidebarCollapsed && (
                <ChevronDown
                  size={14}
                  style={{
                    marginLeft: 'auto',
                    transform: gestorTab === 'definicoes' ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.15s ease'
                  }}
                />
              )}
            </button>

            {gestorTab === 'definicoes' && !isSidebarCollapsed && (
              <div className="cg-submenu">
                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'carreiras' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('carreiras');
                  }}
                  aria-label="Carreiras Oficiais do SERNIC"
                >
                  <Briefcase size={14} />
                  <span>Carreiras</span>
                  <span className="cg-sub-count">6</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'perfis' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('perfis');
                  }}
                  aria-label="Gestão de Perfis & Acessibilidade"
                >
                  <UserCheck size={14} />
                  <span>Perfis</span>
                  <span className="cg-sub-count">5</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'cursos' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('cursos');
                  }}
                  aria-label="Cursos Homologados"
                >
                  <GraduationCap size={14} />
                  <span>Cursos</span>
                  <span className="cg-sub-count">10</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'locais' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('locais');
                  }}
                  aria-label="Centros & Locais de Testes"
                >
                  <MapPin size={14} />
                  <span>Locais</span>
                  <span className="cg-sub-count">6</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'temas' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('temas');
                  }}
                  aria-label="Aparência & Cores dos Temas"
                >
                  <Palette size={14} />
                  <span>Aparência</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'idioma' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('idioma');
                  }}
                  aria-label="Idioma & Regionalização"
                >
                  <Globe size={14} />
                  <span>Idioma</span>
                </button>

                <button
                  type="button"
                  className={`cg-sub-btn ${definicoesSubTab === 'geral' ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGestorTab('definicoes');
                    if (onDefinicoesSubTabChange) onDefinicoesSubTabChange('geral');
                  }}
                  aria-label="Parâmetros Gerais do Concurso"
                >
                  <Settings size={14} />
                  <span>Parâmetros</span>
                </button>
              </div>
            )}
        </nav>

        <div className="cg-sidebar-footer">
          {currentUser && (
            <div className="cg-user-meta">
              <div style={{ fontWeight: 600, color: '#ffffff' }}>{currentUser.name}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{roleLabel}</div>
            </div>
          )}

          <button
            type="button"
            className="cg-sidebar-collapse-btn"
            onClick={() => setIsSidebarCollapsed(prev => !prev)}
            title={isSidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            aria-label={isSidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          >
            {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            {!isSidebarCollapsed && <span>Recolher</span>}
          </button>
        </div>
      </aside>

      <div className="cg-main">
        <header className="cg-topbar">
          <div className="cg-topbar-title">
            {isGestorRoute ? 'Consola de Gestão e Júri • SERNIC' : 'Portal de Recrutamento • SERNIC'}
          </div>

          <div className="cg-topbar-actions">
            {isGestorUser && !isGestorRoute && (
              <button
                type="button"
                className="cg-btn cg-btn-primary"
                onClick={() => handleSelectGestorTab('dashboard')}
              >
                <ShieldCheck size={14} />
                <span>Painel de Gestor</span>
              </button>
            )}

            <button
              type="button"
              className="cg-btn"
              onClick={togglePortalTheme}
              title={`Alternar tema visual (Actual: ${portalTheme === 'claro' ? 'Claro' : 'Escuro'})`}
            >
              {portalTheme === 'claro' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{portalTheme === 'claro' ? 'Escuro' : 'Claro'}</span>
            </button>

            <span className="cg-badge cg-badge-neutral">PT</span>

            {currentUser && (
              <span className="cg-badge cg-badge-neutral">{roleLabel}</span>
            )}

            <button
              type="button"
              className="cg-btn"
              onClick={() => (onLogout ? onLogout() : navigate('/'))}
              title="Sair do Portal e voltar para a página inicial"
              aria-label="Sair"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </div>
        </header>

        <main className="cg-content">{children}</main>

        <PortalFooter navigate={navigate} />
      </div>
    </div>
  );
}
