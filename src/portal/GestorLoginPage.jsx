import React, { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Sun,
  Moon,
  ClipboardCheck,
  BookOpen,
  History,
  Check
} from 'lucide-react';
import sernicLogo from '../assets/sernic-logo.png';
import { apiFetch, setSessionToken } from './api';
import './portal.css';
import PortalFooter from './components/PortalFooter';

const PERFIS_HOMOLOGADOS = [
  { id: 'superadmin', label: 'Super Administrador', meta: 'Técnico do sistema' },
  { id: '123922328', label: 'Administrador Principal', meta: 'DG-DGA' },
  { id: 'admin_juri', label: 'Administrador do Júri', meta: 'Homologação' },
  { id: 'juri', label: 'Júri de Selecção', meta: 'Avaliação' }
];

export default function GestorLoginPage({ navigate, onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('sernic_portal_theme') || 'claro';
    } catch {
      return 'claro';
    }
  });

  const [accentColor] = useState(() => {
    try {
      const c = localStorage.getItem('sernic_portal_theme_color');
      return c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#c32026';
    } catch {
      return '#c32026';
    }
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'preto' ? 'claro' : 'preto';
    setTheme(nextTheme);
    try {
      localStorage.setItem('sernic_portal_theme', nextTheme);
    } catch {}
  };

  useEffect(() => {
    const bg = theme === 'preto' ? '#0b1120' : '#f5f5f5';
    document.documentElement.style.setProperty('--dynamic-bg', bg);
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    document.body.classList.remove('portal-theme-claro', 'portal-theme-preto');
    document.body.classList.add(`portal-theme-${theme}`);
  }, [theme]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanId = (identifier || '').trim();
    const cleanPass = password || '';

    if (!cleanId || !cleanPass) {
      setError('Introduza o utilizador (NUIT ou e-mail) e a senha.');
      return;
    }
    setIsSubmitting(true);

    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { identifier: cleanId, password: cleanPass, expectedRole: 'gestor' }
    });

    setIsSubmitting(false);

    if (data && data.success && data.user && data.token) {
      setSessionToken(data.token);
      setPassword('');
      onLoginSuccess(data.user, data.message);
      return;
    }

    if (data?.message) {
      setError(data.message);
      return;
    }

    setError('Servidor de autenticação indisponível neste ambiente.');
  };

  const handleSelectProfile = (u) => {
    setIdentifier(u);
    setPassword('');
    setError('');
    setTimeout(() => {
      try {
        document.getElementById('gestor-password')?.focus();
      } catch {}
    }, 20);
  };

  return (
    <div
      className={`cg-auth-page portal-container portal-theme-${theme}`}
      data-theme={theme}
      style={{ '--cg-auth-accent': accentColor }}
    >
      <header className="cg-auth-topbar">
        <div className="cg-auth-topbar-inner">
          <button
            type="button"
            className="cg-auth-brand-btn"
            onClick={() => navigate('/')}
            title="Voltar à página inicial"
          >
            <img src={sernicLogo} alt="Logótipo Oficial do SERNIC" />
            <div>
              <div className="cg-auth-brand-name">SERNIC</div>
              <div className="cg-auth-brand-meta">Gestão e Júri · 2026</div>
            </div>
          </button>

          <div className="cg-auth-topbar-actions">
            <button
              type="button"
              className="cg-auth-ghost-link"
              onClick={() => navigate('/portal-recrutamento')}
            >
              Portal do Candidato
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="cg-btn cg-auth-theme-btn"
              title={theme === 'preto' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
              aria-label="Alternar tema de cores"
            >
              {theme === 'preto' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === 'preto' ? 'Claro' : 'Escuro'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="cg-auth-body">
        <main className="cg-auth-split">
          <section className="cg-auth-aside" aria-label="Identidade Institucional">
            <div className="cg-auth-aside-accent" />
            <div className="cg-auth-aside-pattern" aria-hidden="true" />

            <div className="cg-auth-aside-content">
              <div className="cg-auth-crest-wrap">
                <img src={sernicLogo} alt="Emblema do SERNIC" />
              </div>

              <span className="cg-auth-kicker">República de Moçambique · SERNIC</span>
              <h2 className="cg-auth-aside-title">Consola de Gestão e Júri</h2>
              <p className="cg-auth-aside-sub">
                Direcção de Recursos Humanos · Concurso Público 2026
              </p>

              <div className="cg-auth-aside-divider" />

              <ul className="cg-auth-pillars">
                <li>
                  <span className="cg-auth-pillar-icon">
                    <ClipboardCheck size={16} />
                  </span>
                  <div>
                    <strong>Avaliação e Triagem</strong>
                    <span>Análise documental, provas e entrevistas</span>
                  </div>
                </li>
                <li>
                  <span className="cg-auth-pillar-icon">
                    <BookOpen size={16} />
                  </span>
                  <div>
                    <strong>Pautas e Editais</strong>
                    <span>Homologação e publicação oficial</span>
                  </div>
                </li>
                <li>
                  <span className="cg-auth-pillar-icon">
                    <History size={16} />
                  </span>
                  <div>
                    <strong>Auditoria e Controlo</strong>
                    <span>Registo cronológico de deliberações</span>
                  </div>
                </li>
              </ul>

              <div className="cg-auth-aside-foot">
                Acesso reservado a operadores autorizados
              </div>
            </div>
          </section>

          <section className="cg-auth-panel" aria-label="Formulário de Autenticação">
            <div className="cg-auth-head">
              <h1>Iniciar Sessão</h1>
              <p className="cg-auth-sub">
                Introduza o seu NUIT ou e-mail institucional.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group" style={{ marginBottom: 18 }}>
                <label htmlFor="gestor-identifier">
                  Utilizador (NUIT ou e-mail institucional)
                </label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <User size={16} />
                  </span>
                  <input
                    id="gestor-identifier"
                    type="text"
                    className="auth-form-input"
                    autoComplete="username"
                    placeholder="Ex: drh@sernic.gov.mz"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 20 }}>
                <label htmlFor="gestor-password">Senha</label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="gestor-password"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-form-input"
                    autoComplete="current-password"
                    placeholder="Introduza a senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingRight: '44px' }}
                  />
                  <button
                    type="button"
                    className="gestor-login-eye"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="cg-auth-error" role="alert">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-auth-primary cg-auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="cg-spin" />
                ) : (
                  <LogIn size={16} />
                )}
                <span>{isSubmitting ? 'A verificar...' : 'Entrar na Área de Gestão'}</span>
              </button>

              <div className="cg-auth-chips">
                <div className="cg-auth-chips-title">Perfis homologados</div>
                <div className="cg-auth-chips-grid">
                  {PERFIS_HOMOLOGADOS.map((perfil) => {
                    const isSelected = identifier.trim().toLowerCase() === perfil.id.toLowerCase();
                    return (
                      <button
                        key={perfil.id}
                        type="button"
                        className={`cg-auth-chip ${isSelected ? 'active' : ''}`}
                        onClick={() => handleSelectProfile(perfil.id)}
                      >
                        <div className="cg-auth-chip-text">
                          <strong>{perfil.label}</strong>
                          <span>{perfil.meta}</span>
                        </div>
                        {isSelected && <Check size={14} className="cg-auth-chip-check" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>

            <div className="cg-auth-footer-links">
              <button type="button" onClick={() => navigate('/')}>
                <ArrowLeft size={14} /> Página inicial
              </button>
              <button type="button" onClick={() => navigate('/portal-recrutamento')}>
                Portal de Recrutamento
              </button>
            </div>
          </section>
        </main>
      </div>

      <PortalFooter navigate={navigate} />
    </div>
  );
}
