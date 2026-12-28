import React, { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  ArrowLeft,
  Sun,
  Moon
} from 'lucide-react';
import sernicLogo from '../assets/sernic-logo.png';
import { apiFetch, setSessionToken } from './api';
import './portal.css';
import PortalFooter from './components/PortalFooter';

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

  const toggleTheme = () => {
    const nextTheme = theme === 'preto' ? 'claro' : 'preto';
    setTheme(nextTheme);
    try {
      localStorage.setItem('sernic_portal_theme', nextTheme);
    } catch {}
  };

  useEffect(() => {
    const bg = theme === 'preto' ? '#0b1120' : '#0f2042';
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

    setError(data?.message || 'Credenciais inválidas ou servidor de autenticação indisponível.');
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
    <div className={`cg-auth-page portal-container portal-theme-${theme}`} data-theme={theme}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 20px' }}>
        <button
          type="button"
          onClick={toggleTheme}
          className="cg-btn"
          title={theme === 'preto' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
          aria-label="Alternar tema de cores"
        >
          {theme === 'preto' ? <Sun size={14} /> : <Moon size={14} />}
          <span>{theme === 'preto' ? 'Claro' : 'Escuro'}</span>
        </button>
      </div>

      <div className="cg-auth-body">
        <main className="cg-auth-card">
          <div className="cg-auth-head">
            <img src={sernicLogo} alt="Logótipo do SERNIC" />
            <h1>Área de Gestão e Júri</h1>
          </div>
          <p className="cg-auth-sub">
            SERNIC • Direcção de Recursos Humanos • Concurso Público 2026
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: 12 }}>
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

            <div className="form-group" style={{ marginBottom: 14 }}>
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
              <div className="gestor-login-error" role="alert" style={{ marginBottom: 12 }}>
                <AlertCircle size={16} /> <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-auth-primary" style={{ width: '100%' }} disabled={isSubmitting}>
              <LogIn size={16} />
              <span>{isSubmitting ? 'A verificar...' : 'Entrar na Área de Gestão'}</span>
            </button>

            <div className="cg-auth-chips">
              <div className="cg-auth-chips-title">Perfis homologados</div>
              <div className="cg-auth-chips-grid">
                <button
                  type="button"
                  className="cg-auth-chip"
                  onClick={() => handleSelectProfile('superadmin')}
                >
                  Super Administrador (Técnico)
                </button>
                <button
                  type="button"
                  className="cg-auth-chip"
                  onClick={() => handleSelectProfile('123922328')}
                >
                  Administrador Principal (DG-DGA)
                </button>
                <button
                  type="button"
                  className="cg-auth-chip"
                  onClick={() => handleSelectProfile('admin_juri')}
                >
                  Administrador do Júri
                </button>
                <button
                  type="button"
                  className="cg-auth-chip"
                  onClick={() => handleSelectProfile('juri')}
                >
                  Júri de Selecção
                </button>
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
        </main>
      </div>

      <PortalFooter navigate={navigate} />
    </div>
  );
}
