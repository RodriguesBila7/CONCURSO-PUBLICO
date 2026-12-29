import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  FileText,
  Bell,
  Edit3,
  LogOut,
  ArrowRight,
  ArrowLeft,
  Printer,
  KeyRound,
  CreditCard,
  Hash,
  Phone,
  LogIn,
  UserPlus,
  ShieldCheck,
  X
} from 'lucide-react';
import {
  validarBI,
  validarNUIT,
  validarTelefoneMZ,
  formatTelefoneMZInput,
  evaluatePasswordStrength,
  PROVINCIAS_MOCAMBIQUE,
  PROVINCIAS_GEOGRAFICAS,
  getStoredCandidaturas,
  detectCandidateGender
} from '../mockData';
import ComprovativoInscricaoDocument from '../components/ComprovativoInscricaoDocument';
import { apiFetch, setSessionToken } from '../api';

// Componente Ícone Oficial Google (SVG Multicolor)
const GoogleIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

// Identificador de Cliente Oficial Google OAuth 2.0 (Google Cloud Console)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '229936381403-mv01f156evsld892af1735a7vvijjalg.apps.googleusercontent.com';
const GOOGLE_OAUTH_STATE_KEY = 'sernic_google_oauth_state';
const GOOGLE_OAUTH_MODE_KEY = 'sernic_google_oauth_mode';

function createOAuthState() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export default function LoginModule({
  currentUser,
  onLoginSuccess,
  onUserUpdate,
  onLogout,
  navigate,
  onNotify
}) {
  // Abas quando deslogado: 'login' | 'register' | 'forgot' | 'google_complete_profile'
  const [authTab, setAuthTab] = useState('login');

  // Abas na Área Pessoal: 'candidaturas' | 'perfil' | 'notificacoes'
  const [candidateTab, setCandidateTab] = useState('candidaturas');

  // Form de Login
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados de Autenticação / Registo com Google
  const [googleLoading, setGoogleLoading] = useState(false);

  // Form de Registo
  const [regData, setRegData] = useState({
    nome: '',
    bi: '',
    nuit: '',
    email: '',
    telefone: '+258 000 000 000',
    password: '',
    confirmPassword: '',
    provincia: 'Maputo Cidade'
  });
  const [regErrors, setRegErrors] = useState({});
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Form de Recuperação
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Form de Actualização de Contactos do Utilizador Autenticado
  const [perfilForm, setPerfilForm] = useState({
    telefone: currentUser?.telefone || '+258 84 000 0000',
    email: currentUser?.email || '',
    provincia: currentUser?.provincia || 'Maputo Cidade'
  });
  const [isSavingPerfil, setIsSavingPerfil] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setPerfilForm({
        telefone: currentUser.telefone || '+258 84 000 0000',
        email: currentUser.email || '',
        provincia: currentUser.provincia || 'Maputo Cidade'
      });
    }
  }, [currentUser]);

  // Estados para fluxo institucional Google OAuth 2.0 (verificado criptograficamente no servidor)
  const [googleProfileData, setGoogleProfileData] = useState(null);
  const [googleAssertionToken, setGoogleAssertionToken] = useState('');
  const [googleFormData, setGoogleFormData] = useState({
    nome: '',
    bi: '',
    nuit: '',
    telefone: '+258 84 000 0000',
    provincia: 'Maputo Cidade'
  });
  const [googleErrors, setGoogleErrors] = useState({});
  const [isCompletingGoogle, setIsCompletingGoogle] = useState(false);

  // Modal de Comprovativo Oficial de Candidatura
  const [comprovativoModalCandidato, setComprovativoModalCandidato] = useState(null);

  // Candidaturas associadas exclusivamente ao candidato autenticado
  const [userCandidaturas, setUserCandidaturas] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      setUserCandidaturas([]);
      return;
    }
    let active = true;
    const all = getStoredCandidaturas();
    const matchedLocal = all.filter(c =>
      (currentUser.nuit && c.nuit === currentUser.nuit) ||
      (currentUser.bi && c.biNumero && c.biNumero.toUpperCase() === currentUser.bi.toUpperCase())
    );
    setUserCandidaturas(matchedLocal);

    apiFetch('/api/candidaturas/consulta').then((res) => {
      if (!active || !res.success || !res.candidatura) return;
      setUserCandidaturas(prev => {
        const exists = prev.some(c => c.codigoCandidatura === res.candidatura.codigoCandidatura);
        return exists ? prev.map(c => c.codigoCandidatura === res.candidatura.codigoCandidatura ? res.candidatura : c) : [res.candidatura, ...prev];
      });
    });
    return () => { active = false; };
  }, [currentUser]);

  // Manipular Login
  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoginError('');

    if (!loginIdentifier.trim() || !loginPassword) {
      setLoginError('Por favor, informe o seu E-mail / NUIT e a Senha.');
      return;
    }

    setIsSubmitting(true);
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: {
        identifier: loginIdentifier.trim(),
        password: loginPassword,
        expectedRole: 'candidate'
      }
    });
    setIsSubmitting(false);

    if (data.success && data.user && data.token) {
      setSessionToken(data.token);
      setLoginPassword('');
      onLoginSuccess(data.user);
      setUserCandidaturas(Array.isArray(data.candidaturas) ? data.candidaturas : []);
      if (onNotify) onNotify('success', `Bem-vindo(a), ${data.user.name}!`);
    } else {
      setLoginError(data.message || 'Credenciais incorrectas ou servidor indisponível.');
    }
  };

  // Manipular Registo Real na Base de Dados
  const handleRegister = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!regData.nome.trim() || regData.nome.trim().length < 3) errors.nome = 'Nome completo obrigatório.';
    if (!validarBI(regData.bi)) errors.bi = 'BI inválido (12 dígitos + 1 letra).';
    if (!validarNUIT(regData.nuit)) errors.nuit = 'NUIT inválido (9 dígitos).';
    if (!regData.email.includes('@')) errors.email = 'E-mail inválido.';
    if (!validarTelefoneMZ(regData.telefone)) errors.telefone = 'Telefone moçambicano inválido (ex: +258 84 000 0000).';

    const pwdStrength = evaluatePasswordStrength(regData.password);
    if (!pwdStrength.isValid) {
      errors.password = pwdStrength.feedback;
    }
    if (!regData.confirmPassword) {
      errors.confirmPassword = 'Por favor, confirme a sua palavra-passe.';
    } else if (regData.password !== regData.confirmPassword) {
      errors.confirmPassword = 'As palavras-passe não coincidem.';
    }

    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      return;
    }

    setRegErrors({});
    setIsSubmitting(true);
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: {
        nome: regData.nome.trim(),
        bi: regData.bi.trim().toUpperCase(),
        nuit: regData.nuit.trim(),
        email: regData.email.trim().toLowerCase(),
        telefone: regData.telefone.trim(),
        provincia: regData.provincia,
        password: regData.password
      }
    });
    setIsSubmitting(false);

    if (data.success && data.user && data.token) {
      setSessionToken(data.token);
      setRegData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      onLoginSuccess(data.user);
      setUserCandidaturas([]);
      if (onNotify) onNotify('success', data.message || 'Conta criada e autenticada com sucesso!');
    } else {
      setRegErrors({ geral: data.message || 'Não foi possível criar a conta. Verifique os dados.' });
      if (onNotify) onNotify('error', data.message || 'Não foi possível criar a conta.');
    }
  };

  const tokenClientRef = useRef(null);
  const googleAuthModeRef = useRef('auth');
  const oauthHashHandledRef = useRef(false);

  // Verificação criptográfica do token Google no servidor (partilhada entre pop-up e redirect)
  const verifyGoogleTokenOnServer = useCallback(async (accessToken, mode = 'auth') => {
    setGoogleLoading(true);
    const data = await apiFetch('/api/auth/google/verify', {
      method: 'POST',
      body: {
        accessToken,
        mode: mode === 'recover' ? 'recover' : 'auth'
      }
    });
    setGoogleLoading(false);

    if (!data.success) {
      if (data.status === 0 || !data.message) {
        setLoginError('Servidor de autenticação indisponível neste ambiente. Não foi possível concluir o início de sessão com Google.');
      } else {
        setLoginError(data.message);
      }
      return;
    }

    if (data.isComplete && data.user && data.token) {
      setSessionToken(data.token);
      onLoginSuccess(data.user);
      setUserCandidaturas(Array.isArray(data.candidaturas) ? data.candidaturas : []);
      if (onNotify) onNotify('success', data.message || `Autenticado via Google (${data.user.email}) com sucesso!`);
      return;
    }

    // Conta Google verificada pela primeira vez: completar BI e NUIT obrigatórios
    setGoogleProfileData(data.googleProfile);
    setGoogleAssertionToken(data.googleAssertionToken || '');
    setGoogleFormData({
      nome: data.googleProfile?.name || '',
      bi: data.partialUser?.bi || '',
      nuit: data.partialUser?.nuit || '',
      telefone: data.partialUser?.telefone || '+258 84 000 0000',
      provincia: 'Maputo Cidade'
    });
    setGoogleErrors({});
    setAuthTab('google_complete_profile');
    if (onNotify) onNotify('info', 'Conta Google confirmada. Introduza o seu BI e NUIT para concluir o registo.');
  }, [onLoginSuccess, onNotify]);

  // Fluxo OAuth 2.0 na mesma janela (sem pop-ups) usado automaticamente se o navegador bloquear pop-ups
  const startGoogleRedirect = useCallback((mode = 'auth') => {
    try {
      const state = createOAuthState();
      sessionStorage.setItem(GOOGLE_OAUTH_STATE_KEY, state);
      sessionStorage.setItem(GOOGLE_OAUTH_MODE_KEY, mode === 'recover' ? 'recover' : 'auth');
      const redirectUri = `${window.location.origin}/portal-recrutamento/login`;
      const params = new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'token',
        scope: 'openid email profile',
        prompt: 'select_account',
        include_granted_scopes: 'true',
        state
      });
      window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
    } catch {
      setGoogleLoading(false);
      setLoginError('Não foi possível redireccionar para a autenticação Google. Utilize NUIT/E-mail e Palavra-passe.');
    }
  }, []);

  // Pré-inicializa o cliente Google Identity Services para que o clique abra o selector de forma síncrona
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com')) return undefined;

    const initClient = () => {
      if (tokenClientRef.current || !window.google?.accounts?.oauth2) return false;
      try {
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: (tokenResponse) => {
            if (tokenResponse.error || !tokenResponse.access_token) {
              setGoogleLoading(false);
              if (tokenResponse.error && tokenResponse.error !== 'access_denied') {
                setLoginError(`Erro na validação da conta Google: ${tokenResponse.error}`);
              }
              return;
            }
            verifyGoogleTokenOnServer(tokenResponse.access_token, googleAuthModeRef.current);
          },
          error_callback: (err) => {
            if (err?.type === 'popup_failed_to_open') {
              // Se o navegador bloquear o pop-up, continua automaticamente na mesma janela
              startGoogleRedirect(googleAuthModeRef.current);
              return;
            }
            setGoogleLoading(false);
            if (err?.type && err.type !== 'popup_closed') {
              setLoginError(`Não foi possível abrir a autenticação Google (${err.type}). Utilize NUIT/E-mail e Palavra-passe.`);
            }
          }
        });
        return true;
      } catch {
        return false;
      }
    };

    if (initClient()) return undefined;

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (initClient() || attempts > 40) {
        clearInterval(interval);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [verifyGoogleTokenOnServer, startGoogleRedirect]);

  // Processa retorno do fluxo OAuth 2.0 na mesma janela (#access_token=...&state=...)
  useEffect(() => {
    if (oauthHashHandledRef.current) return;
    const rawHash = window.location.hash;
    if (!rawHash || (!rawHash.includes('access_token=') && !rawHash.includes('error='))) return;

    oauthHashHandledRef.current = true;
    const params = new URLSearchParams(rawHash.slice(1));
    const accessToken = params.get('access_token');
    const returnedState = params.get('state');
    const oauthError = params.get('error');

    // Remove imediatamente o fragmento com o token do endereço do navegador
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    let expectedState = null;
    let savedMode = 'auth';
    try {
      expectedState = sessionStorage.getItem(GOOGLE_OAUTH_STATE_KEY);
      savedMode = sessionStorage.getItem(GOOGLE_OAUTH_MODE_KEY) || 'auth';
      sessionStorage.removeItem(GOOGLE_OAUTH_STATE_KEY);
      sessionStorage.removeItem(GOOGLE_OAUTH_MODE_KEY);
    } catch {}

    if (oauthError) {
      if (oauthError !== 'access_denied') {
        setLoginError(`Erro na validação da conta Google: ${oauthError}`);
      }
      return;
    }

    if (!expectedState || returnedState !== expectedState) {
      setLoginError('Sessão de verificação Google expirada ou inválida. Tente novamente.');
      return;
    }

    if (accessToken) {
      verifyGoogleTokenOnServer(accessToken, savedMode);
    }
  }, [verifyGoogleTokenOnServer]);

  // Autenticação OAuth 2.0 oficial: síncrona via GIS com fallback automático na mesma janela (sem pop-ups)
  const triggerRealGoogleAuth = (mode = 'auth') => {
    setLoginError('');
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_ID.endsWith('.apps.googleusercontent.com')) {
      setLoginError('Configuração Google OAuth em falta (VITE_GOOGLE_CLIENT_ID). Utilize NUIT/E-mail e Palavra-passe.');
      return;
    }

    const safeMode = mode === 'recover' ? 'recover' : 'auth';
    googleAuthModeRef.current = safeMode;
    setGoogleLoading(true);

    if (tokenClientRef.current) {
      try {
        tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
        return;
      } catch {
        // Fallback imediato para redireccionamento na mesma janela
      }
    }

    startGoogleRedirect(safeMode);
  };

  // Submissão dos Dados de Identificação Obrigatórios após validação Google OAuth no servidor
  const handleGoogleProfileSubmit = async (e) => {
    if (e) e.preventDefault();
    setGoogleErrors({});
    const errors = {};

    if (!googleFormData.nome?.trim()) {
      errors.nome = 'O Nome Completo é obrigatório.';
    }
    if (!validarBI(googleFormData.bi)) {
      errors.bi = 'Bilhete de Identidade inválido. Deve conter 12 números seguidos de 1 letra maiúscula (Ex: 110100234567M).';
    }
    if (!validarNUIT(googleFormData.nuit)) {
      errors.nuit = 'NUIT inválido. Deve conter exactamente 9 dígitos.';
    }
    if (!validarTelefoneMZ(googleFormData.telefone)) {
      errors.telefone = 'Contacto telefónico inválido. Utilize um prefixo moçambicano (+258 8X XXX XXXX).';
    }

    if (Object.keys(errors).length > 0) {
      setGoogleErrors(errors);
      return;
    }

    setIsCompletingGoogle(true);
    const data = await apiFetch('/api/auth/google/complete-profile', {
      method: 'POST',
      body: {
        googleAssertionToken,
        nome: googleFormData.nome.trim(),
        bi: googleFormData.bi.trim().toUpperCase(),
        nuit: googleFormData.nuit.trim(),
        telefone: googleFormData.telefone.trim(),
        provincia: googleFormData.provincia
      }
    });
    setIsCompletingGoogle(false);

    if (data.success && data.user && data.token) {
      setSessionToken(data.token);
      setGoogleAssertionToken('');
      onLoginSuccess(data.user);
      setUserCandidaturas(Array.isArray(data.candidaturas) ? data.candidaturas : []);
      if (onNotify) onNotify('success', data.message || 'Registo homologado com sucesso!');
    } else {
      setGoogleErrors({ geral: data.message || 'Não foi possível concluir o registo.' });
    }
  };

  // Guardar alterações de contactos na área pessoal (persistido na base de dados)
  const handleSavePerfil = async () => {
    if (!currentUser) return;
    setIsSavingPerfil(true);
    const data = await apiFetch('/api/auth/perfil', {
      method: 'PUT',
      body: {
        telefone: perfilForm.telefone,
        email: perfilForm.email,
        provincia: perfilForm.provincia
      }
    });
    setIsSavingPerfil(false);

    if (data.success && data.user) {
      if (onUserUpdate) onUserUpdate(data.user);
      if (onNotify) onNotify('success', 'Dados de contacto actualizados com sucesso!');
    } else {
      if (onNotify) onNotify('error', data.message || 'Não foi possível guardar as alterações.');
    }
  };

  // Submeter pedido institucional de recuperação de palavra-passe no servidor
  const handleRecoverPassword = async () => {
    setLoginError('');
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setLoginError('Por favor, informe um endereço de e-mail válido.');
      return;
    }
    setIsSubmitting(true);
    const res = await apiFetch('/api/auth/recuperar-senha', {
      method: 'POST',
      body: { identifier: forgotEmail.trim() }
    });
    setIsSubmitting(false);
    if (res.success) {
      setForgotSuccess(true);
    } else {
      setLoginError(res.message || 'Não foi possível processar o pedido de recuperação.');
    }
  };

  // ========================================================
  // SE ESTIVER LOGADO: ÁREA PESSOAL DO CANDIDATO
  // ========================================================
  if (currentUser) {
    return (
      <div className="module-page-container">
        {/* TOPO DA ÁREA PESSOAL */}
        <div className="module-page-header">
          <div className="module-page-title-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: currentUser.authProvider === 'google' ? '#1a73e8' : '#0f2042',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                fontWeight: 900,
                position: 'relative',
                overflow: 'hidden'
              }}>
                {currentUser.picture ? (
                  <img
                    src={currentUser.picture}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  currentUser.name ? currentUser.name.charAt(0) : 'C'
                )}
                {currentUser.authProvider === 'google' && (
                  <span style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '0',
                    background: '#ffffff',
                    borderRadius: '50%',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                  }}>
                    <GoogleIcon size={12} />
                  </span>
                )}
              </div>
              <div>
                <h2>Área Pessoal do Candidato</h2>
                <p>Bem-vindo(a), <strong>{currentUser.name}</strong> • NUIT: {currentUser.nuit} • BI: {currentUser.bi || 'Não especificado'}</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn-vaga-candidatar"
              onClick={() => navigate('/portal-recrutamento/candidatura')}
              style={{ padding: '0.6rem 1.1rem', fontSize: '0.85rem' }}
            >
              <FileText size={16} />
              <span>Nova Candidatura</span>
            </button>

            <button
              type="button"
              className="btn-draft"
              onClick={onLogout}
              style={{ color: '#c32026', borderColor: '#fca5a5' }}
            >
              <LogOut size={16} />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* NAVEGAÇÃO DA ÁREA PESSOAL */}
        <div className="candidate-dashboard-grid">
          {/* BARRA LATERAL COM DADOS DO CANDIDATO */}
          <div className="candidate-profile-sidebar">
            <h4 style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--portal-text-main)', borderBottom: '1px solid var(--portal-border)', paddingBottom: '0.6rem' }}>
              Dados do Utilizador
            </h4>

            <div style={{ fontSize: '0.84rem', lineHeight: 1.6, color: 'var(--portal-text-muted)' }}>
              <p><strong>Nome:</strong> {currentUser.name}</p>
              <p><strong>E-mail:</strong> {currentUser.email || 'Não registado'}</p>
              {currentUser.authProvider === 'google' && (
                <div className="google-verified-chip">
                  <GoogleIcon size={15} />
                  <span>Autenticado via Google ({currentUser.email})</span>
                </div>
              )}
              <p><strong>Telefone:</strong> {currentUser.telefone || '+258 84 000 0000'}</p>
              <p><strong>NUIT:</strong> {currentUser.nuit}</p>
              <p><strong>Província:</strong> {currentUser.provincia || 'Maputo Cidade'}</p>
              <p><strong>Estado da Conta:</strong> <span style={{ color: '#15803d', fontWeight: 800 }}>✓ Activa e Verificada</span></p>
            </div>

            <div style={{ borderTop: '1px solid var(--portal-border)', paddingTop: '1rem' }}>
              <div className="candidate-sidebar-tabs">
                <button
                  type="button"
                  className={`candidate-sidebar-tab-btn ${candidateTab === 'candidaturas' ? 'active' : ''}`}
                  onClick={() => setCandidateTab('candidaturas')}
                >
                  <FileText size={16} />
                  <span>As Minhas Candidaturas ({userCandidaturas.length})</span>
                </button>

                <button
                  type="button"
                  className={`candidate-sidebar-tab-btn ${candidateTab === 'notificacoes' ? 'active' : ''}`}
                  onClick={() => setCandidateTab('notificacoes')}
                >
                  <Bell size={16} />
                  <span>Notificações & Convocatórias (2)</span>
                </button>

                <button
                  type="button"
                  className={`candidate-sidebar-tab-btn ${candidateTab === 'perfil' ? 'active' : ''}`}
                  onClick={() => setCandidateTab('perfil')}
                >
                  <Edit3 size={16} />
                  <span>Actualizar Contactos</span>
                </button>
              </div>
            </div>
          </div>

          {/* ÁREA DE CONTEÚDO PRINCIPAL DO CANDIDATO */}
          <div>
            {/* SUB-ABA 1: AS MINHAS CANDIDATURAS */}
            {candidateTab === 'candidaturas' && (
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--portal-text-main)', marginBottom: '1rem' }}>
                  Processos de Candidatura Submetidos
                </h3>

                {userCandidaturas.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'var(--portal-card-inner)', borderRadius: '12px', border: '1px solid var(--portal-border)' }}>
                    <FileText size={36} color="#94a3b8" style={{ margin: '0 auto 0.8rem auto' }} />
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--portal-text-main)' }}>Ainda não submeteu nenhuma candidatura</h4>
                    <p style={{ fontSize: '0.86rem', color: 'var(--portal-text-muted)', marginBottom: '1.2rem' }}>
                      Consulte as vagas abertas e submeta a sua candidatura oficial agora mesmo.
                    </p>
                    <button
                      type="button"
                      className="btn-vaga-candidatar"
                      onClick={() => navigate('/portal-recrutamento/recrutamento')}
                      style={{ margin: '0 auto' }}
                    >
                      <ArrowRight size={16} />
                      <span>Ver Vagas Abertas</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {userCandidaturas.map((c, i) => (
                      <div
                        key={i}
                        style={{
                          border: '1px solid var(--portal-border)',
                          borderRadius: '12px',
                          padding: '1.4rem',
                          backgroundColor: 'var(--portal-card-bg)',
                          boxShadow: 'var(--portal-shadow)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.8rem', marginBottom: '0.6rem' }}>
                          <div>
                            <span style={{ fontSize: '0.74rem', color: 'var(--portal-text-muted)', textTransform: 'uppercase', fontWeight: 800 }}>Protocolo</span>
                            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--portal-text-main)' }}>
                              {c.codigoCandidatura}
                            </div>
                            <span style={{ fontSize: '0.86rem', color: 'var(--portal-gold)', fontWeight: 700 }}>
                              {c.carreira || c.vagaTitulo}
                            </span>
                          </div>

                          {(() => {
                            const isFem = detectCandidateGender(c) === 'Feminino';
                            let badgeBg = '#f1f5f9';
                            let badgeColor = '#475569';
                            let badgeLabel = '1ª Fase: Em Análise Documental';

                            if (c.status === 'Admitido na Análise Documental' || c.status === 'Admitida na Análise Documental') {
                              badgeBg = '#dcfce7';
                              badgeColor = '#15803d';
                              badgeLabel = isFem ? '1ª Fase: Admitida na Análise' : '1ª Fase: Admitido na Análise';
                            } else if (c.status === 'Excluído na Análise Documental' || c.status === 'Excluída na Análise Documental') {
                              badgeBg = '#fee2e2';
                              badgeColor = '#b91c1c';
                              badgeLabel = isFem ? '1ª Fase: Excluída (Documental)' : '1ª Fase: Excluído (Documental)';
                            } else if (c.status === 'Entrevista Profissional' || c.status === 'Convocada para provas' || c.status === 'Convocado' || c.status === 'Convocada') {
                              badgeBg = '#dbeafe';
                              badgeColor = '#1d4ed8';
                              badgeLabel = isFem ? '2ª Fase: Convocada (Entrevista)' : '2ª Fase: Convocado (Entrevista)';
                            } else if (c.status === 'Excluído na Entrevista' || c.status === 'Excluída na Entrevista') {
                              badgeBg = '#fee2e2';
                              badgeColor = '#b91c1c';
                              badgeLabel = isFem ? '2ª Fase: Excluída (< 10 val)' : '2ª Fase: Excluído (< 10 val)';
                            } else if (c.status === 'Admitido' || c.status === 'Admitida') {
                              badgeBg = '#dcfce7';
                              badgeColor = '#15803d';
                              badgeLabel = isFem ? '3ª Fase: Admitida (Vaga Efetiva)' : '3ª Fase: Admitido (Vaga Efetiva)';
                            } else if (c.status === 'Aprovado (Suplente)' || c.status === 'Aprovada (Suplente)') {
                              badgeBg = '#fef3c7';
                              badgeColor = '#b45309';
                              badgeLabel = isFem ? '3ª Fase: Suplente (Aprovada)' : '3ª Fase: Suplente (Aprovado)';
                            } else if (c.status === 'Excluído' || c.status === 'Excluída') {
                              badgeBg = '#fee2e2';
                              badgeColor = '#c32026';
                              badgeLabel = isFem ? 'Excluída' : 'Excluído';
                            }

                            return (
                              <span
                                style={{
                                  backgroundColor: badgeBg,
                                  color: badgeColor,
                                  padding: '0.35rem 0.85rem',
                                  borderRadius: '9999px',
                                  fontSize: '0.8rem',
                                  fontWeight: 800,
                                  letterSpacing: '0.02em',
                                  border: `1px solid ${badgeColor}33`,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem'
                                }}
                              >
                                {badgeLabel}
                              </span>
                            );
                          })()}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--portal-border-subtle)', paddingTop: '0.8rem', marginTop: '0.6rem', fontSize: '0.82rem', color: 'var(--portal-text-muted)' }}>
                          <span>Submetida em: {new Date(c.dataSubmissao).toLocaleDateString('pt-MZ')}</span>
                          <div style={{ display: 'flex', gap: '0.6rem' }}>
                            <button
                              type="button"
                              className="btn-draft"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                              onClick={() => {
                                navigate('/portal-recrutamento/consulta');
                              }}
                            >
                              Ver Estado Detalhado
                            </button>
                            <button
                              type="button"
                              className="btn-vaga-candidatar"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                              onClick={() => setComprovativoModalCandidato(c)}
                            >
                              <Printer size={14} />
                              <span>2ª Via Comprovativo</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUB-ABA 2: NOTIFICAÇÕES */}
            {candidateTab === 'notificacoes' && (
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--portal-text-main)', marginBottom: '1rem' }}>
                  Avisos e Notificações Oficiais da Comissão
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <div style={{ padding: '1.2rem', backgroundColor: 'var(--portal-card-inner)', border: '1px solid var(--portal-border)', borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <strong style={{ color: '#0284c7', fontSize: '0.92rem' }}>Convocatória para Prova Escrita de Conhecimentos</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--portal-text-muted)' }}>20 Outubro 2026</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--portal-text-muted)', lineHeight: 1.5 }}>
                      {userCandidaturas?.[0] && detectCandidateGender(userCandidaturas[0]) === 'Feminino'
                        ? 'A candidata foi convocada para a realização da prova de conhecimentos gerais a ter lugar na Academia de Ciências Policiais (ACIPOL), Maputo, no dia 15 de Novembro de 2026, às 08h00.'
                        : 'O candidato foi convocado para a realização da prova de conhecimentos gerais a ter lugar na Academia de Ciências Policiais (ACIPOL), Maputo, no dia 15 de Novembro de 2026, às 08h00.'}
                    </p>
                  </div>

                  <div style={{ padding: '1.2rem', backgroundColor: 'var(--portal-card-inner)', border: '1px solid var(--portal-border)', borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <strong style={{ color: '#16a34a', fontSize: '0.92rem' }}>Confirmação de Validação Curricular</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--portal-text-muted)' }}>15 Outubro 2026</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--portal-text-muted)', lineHeight: 1.5 }}>
                      A documentação apresentada referente ao Bilhete de Identidade e Certificado de Habilitações foi aprovada pela subcomissão de triagem documental.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-ABA 3: ACTUALIZAR CONTACTOS */}
            {candidateTab === 'perfil' && (
              <div style={{ background: 'var(--portal-card-bg)', border: '1px solid var(--portal-border)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--portal-text-main)', marginBottom: '1.2rem' }}>
                  Actualização de Dados de Contacto
                </h3>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Telefone Principal</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={perfilForm.telefone}
                      onChange={(e) => setPerfilForm(prev => ({ ...prev, telefone: formatTelefoneMZInput(e.target.value) }))}
                    />
                  </div>
                  <div className="form-group">
                    <label>E-mail Oficial</label>
                    <input
                      type="email"
                      className="form-input"
                      value={perfilForm.email}
                      onChange={(e) => setPerfilForm(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Província de Residência</label>
                    <select
                      className="form-select"
                      value={perfilForm.provincia}
                      onChange={(e) => setPerfilForm(prev => ({ ...prev, provincia: e.target.value }))}
                    >
                      {PROVINCIAS_GEOGRAFICAS.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ marginTop: '1.2rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn-vaga-candidatar"
                    disabled={isSavingPerfil}
                    onClick={handleSavePerfil}
                  >
                    <span>{isSavingPerfil ? 'A Guardar...' : 'Gravar Alterações'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // SE NÃO ESTIVER LOGADO: FORMULÁRIOS DE AUTENTICAÇÃO
  // ========================================================
  return (
    <div className="auth-standalone-container">
      <div className="auth-wrapper-card">
        {/* ABAS SEGMENTADAS ELEGANTES */}
        {['login', 'register', 'forgot'].includes(authTab) && (
          <div className="auth-segmented-tabs">
            <button
              type="button"
              className={`auth-segmented-btn ${authTab === 'login' ? 'active' : ''}`}
              onClick={() => setAuthTab('login')}
            >
              <LogIn size={16} />
              <span>Iniciar Sessão</span>
            </button>
            <button
              type="button"
              className={`auth-segmented-btn ${authTab === 'register' ? 'active' : ''}`}
              onClick={() => setAuthTab('register')}
            >
              <UserPlus size={16} />
              <span>Criar Conta</span>
            </button>
            <button
              type="button"
              className={`auth-segmented-btn ${authTab === 'forgot' ? 'active' : ''}`}
              onClick={() => setAuthTab('forgot')}
            >
              <KeyRound size={16} />
              <span>Recuperar Senha</span>
            </button>
          </div>
        )}

        {/* ABA 1: INICIAR SESSÃO */}
        {authTab === 'login' && (
          <form onSubmit={handleLogin} style={{ width: '100%' }}>
            <div className="auth-header-block">
              <h3 className="auth-header-title">Iniciar Sessão</h3>
              <p className="auth-header-sub">
                Aceda à sua conta de candidato.
              </p>
            </div>

            {/* OPÇÃO DE LOGIN COM GOOGLE */}
            <div className="auth-social-section">
              <button
                type="button"
                className="btn-google-auth"
                disabled={googleLoading}
                onClick={() => triggerRealGoogleAuth('auth')}
              >
                <GoogleIcon />
                <span>{googleLoading ? 'A confirmar com Google...' : 'Continuar com Google'}</span>
              </button>

              <div className="auth-or-divider">
                <span>ou</span>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.1rem' }}>
              <label>NUIT ou Correio Eletrónico</label>
              <div className="auth-input-group">
                <span className="auth-input-icon">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  className="auth-form-input"
                  placeholder="Introduza o NUIT ou E-mail"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label style={{ margin: 0 }}>Palavra-passe</label>
                <button
                  type="button"
                  onClick={() => setAuthTab('forgot')}
                  style={{ background: 'none', border: 'none', color: '#c32026', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="auth-input-group">
                <span className="auth-input-icon">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="auth-form-input"
                  placeholder="Introduza a sua palavra-passe"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  style={{ paddingRight: '2.8rem' }}
                />
                <button
                  type="button"
                  className="auth-toggle-pwd"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Ver senha'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {loginError && (
              <div style={{ marginBottom: '1.2rem', padding: '0.8rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isSubmitting}
            >
              <LogIn size={18} />
              <span>{isSubmitting ? 'A Autenticar...' : 'Entrar no Sistema'}</span>
            </button>

          </form>
        )}

        {/* ABA 2: CRIAR CONTA */}
        {authTab === 'register' && (
          <form onSubmit={handleRegister} style={{ width: '100%' }}>
            <div className="auth-header-block">
              <h3 className="auth-header-title">Criar Conta de Candidato</h3>
              <p className="auth-header-sub">
                Preencha os seus dados para submeter candidaturas.
              </p>
            </div>

            {/* OPÇÃO DE CADASTRO COM GOOGLE */}
            <div className="auth-social-section">
              <button
                type="button"
                className="btn-google-auth btn-google-register"
                disabled={googleLoading}
                onClick={() => triggerRealGoogleAuth('auth')}
              >
                <GoogleIcon />
                <span>{googleLoading ? 'A confirmar com Google...' : 'Continuar com Google'}</span>
              </button>

              {loginError && (
                <div style={{ marginTop: '0.85rem', padding: '0.8rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={17} style={{ flexShrink: 0 }} />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="auth-or-divider">
                <span>ou preencha manualmente</span>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label>Nome Completo <span style={{ color: '#c32026' }}>*</span></label>
              <div className="auth-input-group">
                <span className="auth-input-icon">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  className={`auth-form-input ${regErrors.nome ? 'error' : ''}`}
                  placeholder="Nome completo conforme identificação"
                  value={regData.nome}
                  onChange={(e) => setRegData({ ...regData, nome: e.target.value })}
                />
              </div>
              {regErrors.nome && <span className="form-error-msg">{regErrors.nome}</span>}
            </div>

            <div className="form-grid-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label>Bilhete de Identidade (BI) <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <CreditCard size={18} />
                  </span>
                  <input
                    type="text"
                    maxLength={13}
                    className={`auth-form-input ${regErrors.bi ? 'error' : ''}`}
                    placeholder="Ex: 000000000000M"
                    value={regData.bi}
                    onChange={(e) => setRegData({ ...regData, bi: e.target.value.toUpperCase() })}
                  />
                </div>
                {regErrors.bi && <span className="form-error-msg">{regErrors.bi}</span>}
              </div>

              <div className="form-group">
                <label>NUIT <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Hash size={18} />
                  </span>
                  <input
                    type="text"
                    maxLength={9}
                    className={`auth-form-input ${regErrors.nuit ? 'error' : ''}`}
                    placeholder="Ex: 123456789"
                    value={regData.nuit}
                    onChange={(e) => setRegData({ ...regData, nuit: e.target.value })}
                  />
                </div>
                {regErrors.nuit && <span className="form-error-msg">{regErrors.nuit}</span>}
              </div>
            </div>

            <div className="form-grid-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label>Correio Eletrónico <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    className={`auth-form-input ${regErrors.email ? 'error' : ''}`}
                    placeholder="exemplo@mz.com"
                    value={regData.email}
                    onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  />
                </div>
                {regErrors.email && <span className="form-error-msg">{regErrors.email}</span>}
              </div>

              <div className="form-group">
                <label>Telefone Principal <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    type="tel"
                    className={`auth-form-input ${regData.telefone === '+258 000 000 000' ? 'input-example-val' : ''} ${regErrors.telefone ? 'error' : ''}`}
                    placeholder="+258 000 000 000"
                    value={regData.telefone}
                    onChange={(e) => setRegData({ ...regData, telefone: formatTelefoneMZInput(e.target.value) })}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && e.target.selectionStart <= 5 && e.target.selectionEnd <= 5) e.preventDefault();
                      if (e.key === 'Delete' && e.target.selectionStart < 5) e.preventDefault();
                    }}
                    onFocus={(e) => {
                      if (e.target.value === '+258 000 000 000') {
                        setTimeout(() => {
                          try {
                            e.target.setSelectionRange(5, 16);
                          } catch { }
                        }, 20);
                      }
                    }}
                  />
                </div>
                {regErrors.telefone && <span className="form-error-msg">{regErrors.telefone}</span>}
              </div>
            </div>

            {/* SELECÇÃO DE PALAVRA-PASSE COM MEDIDOR DE NÍVEL DE SEGURANÇA */}
            <div className="form-grid-2" style={{ marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label>Palavra-passe <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    className={`auth-form-input ${regErrors.password ? 'error' : ''}`}
                    placeholder="Mínimo 8 caracteres (maiúscula, minúscula e número)"
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    style={{ paddingRight: '2.8rem' }}
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    aria-label={showRegPassword ? 'Ocultar senha' : 'Ver senha'}
                  >
                    {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {regErrors.password && <span className="form-error-msg">{regErrors.password}</span>}

                {/* BARRA DE NÍVEL DE PALAVRA-PASSE */}
                {(() => {
                  const strength = evaluatePasswordStrength(regData.password);
                  return (
                    <div className="pwd-strength-box">
                      <div className="pwd-strength-header">
                        <span className="pwd-strength-title">Nível da Senha:</span>
                        <span className="pwd-strength-badge" style={{ color: strength.color }}>
                          {strength.label}
                        </span>
                      </div>
                      <div className="pwd-strength-track">
                        <div
                          className="pwd-strength-fill"
                          style={{
                            width: `${strength.percent}%`,
                            backgroundColor: strength.color
                          }}
                        />
                      </div>
                      <span className="pwd-strength-feedback" style={{ color: strength.color }}>
                        {strength.feedback}
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="form-group">
                <label>Confirmar Palavra-passe <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    className={`auth-form-input ${regErrors.confirmPassword ? 'error' : ''}`}
                    placeholder="Repita a palavra-passe"
                    value={regData.confirmPassword}
                    onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                    style={{ paddingRight: '2.8rem' }}
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    aria-label={showRegConfirmPassword ? 'Ocultar confirmação' : 'Ver confirmação'}
                  >
                    {showRegConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {regErrors.confirmPassword && <span className="form-error-msg">{regErrors.confirmPassword}</span>}

                {/* STATUS DE COINCIDÊNCIA DE PALAVRA-PASSE */}
                {regData.confirmPassword ? (
                  <div className={`pwd-confirm-status ${regData.password === regData.confirmPassword ? 'match' : 'mismatch'}`}>
                    {regData.password === regData.confirmPassword ? (
                      <>
                        <CheckCircle2 size={15} />
                        <span>As palavras-passe coincidem</span>
                      </>
                    ) : (
                      <>
                        <X size={15} />
                        <span>As palavras-passe não coincidem</span>
                      </>
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.74rem', color: 'var(--portal-text-muted)', marginTop: '0.4rem', opacity: 0.7 }}>
                    Digite a mesma palavra-passe para confirmação.
                  </div>
                )}
              </div>
            </div>

            {regErrors.geral && (
              <div style={{ marginBottom: '1.1rem', padding: '0.8rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{regErrors.geral}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isSubmitting}
            >
              <UserPlus size={16} />
              <span>{isSubmitting ? 'A criar conta...' : 'Criar Conta'}</span>
            </button>
          </form>
        )}

        {/* ABA 3: RECUPERAR SENHA */}
        {authTab === 'forgot' && (
          <div style={{ maxWidth: '680px', margin: '0 auto', width: '100%' }}>
            <div className="auth-header-block">
              <span className="auth-header-badge">Segurança & Acesso</span>
              <h3 className="auth-header-title">Recuperação de Palavra-passe</h3>
              <p className="auth-header-sub">
                Restabeleça o acesso à sua conta através da confirmação oficial da Google ou por correio eletrónico.
              </p>
            </div>

            {/* OPÇÃO 1: RECUPERAR ACESSO IMEDIATO COM GOOGLE */}
            <div className="auth-social-section" style={{ marginBottom: '1.5rem' }}>
              <button
                type="button"
                className="btn-google-auth"
                disabled={googleLoading}
                onClick={() => triggerRealGoogleAuth('recover')}
              >
                <GoogleIcon />
                <span>{googleLoading ? 'A confirmar com a Google...' : 'Recuperar Acesso Instantâneo com Google'}</span>
              </button>
              <p style={{ fontSize: '0.8rem', color: 'var(--portal-text-muted)', textAlign: 'center', marginTop: '0.5rem', lineHeight: 1.4 }}>
                Se a sua conta utiliza ou tem o mesmo endereço de e-mail da Google, a confirmação oficial restabelece o seu acesso de imediato.
              </p>

              <div className="auth-or-divider" style={{ marginTop: '1.4rem' }}>
                <span>ou receba instruções no seu correio eletrónico</span>
              </div>
            </div>

            {loginError && (
              <div style={{ marginBottom: '1.2rem', padding: '0.8rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{loginError}</span>
              </div>
            )}

            {forgotSuccess ? (
              <div style={{ padding: '1.4rem', backgroundColor: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.25)', borderRadius: '12px', color: '#15803d', textAlign: 'center' }}>
                <CheckCircle2 size={36} style={{ margin: '0 auto 0.6rem auto' }} />
                <strong style={{ display: 'block', fontSize: '1rem', marginBottom: '0.3rem' }}>Instruções Enviadas</strong>
                <p style={{ fontSize: '0.86rem', lineHeight: 1.5, margin: 0 }}>
                  Verifique a sua caixa de entrada ({forgotEmail}) para redefinir o acesso à sua conta.
                </p>
                <button
                  type="button"
                  className="btn-auth-primary"
                  onClick={() => {
                    setForgotSuccess(false);
                    setAuthTab('login');
                  }}
                  style={{ marginTop: '1.2rem' }}
                >
                  <LogIn size={18} />
                  <span>Voltar ao Início de Sessão</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="form-group" style={{ marginBottom: '1.4rem' }}>
                  <label>Correio Eletrónico Registado</label>
                  <div className="auth-input-group">
                    <span className="auth-input-icon">
                      <Mail size={18} />
                    </span>
                    <input
                      type="email"
                      className="auth-form-input"
                      placeholder="seu.email@exemplo.mz"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-auth-primary"
                  disabled={isSubmitting}
                  onClick={handleRecoverPassword}
                >
                  <KeyRound size={18} />
                  <span>{isSubmitting ? 'A Processar...' : 'Enviar Instruções de Recuperação'}</span>
                </button>

                <div style={{ marginTop: '1.3rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setAuthTab('login');
                    }}
                    style={{ background: 'none', border: 'none', color: '#c32026', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    ← Voltar ao Início de Sessão
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ABA 4: FINALIZAR CADASTRO INSTITUCIONAL GOOGLE (BI, NUIT E CONTACTOS OBRIGATÓRIOS) */}
        {authTab === 'google_complete_profile' && googleProfileData && (
          <form onSubmit={handleGoogleProfileSubmit} style={{ maxWidth: '840px', margin: '0 auto', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setGoogleErrors({});
                }}
                style={{ background: 'none', border: 'none', color: '#c32026', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: 0 }}
              >
                <ArrowLeft size={16} />
                <span>Voltar ao Início de Sessão</span>
              </button>

              <span className="auth-header-badge" style={{ margin: 0 }}>Validação Institucional</span>
            </div>

            <div className="auth-header-block" style={{ marginBottom: '1.4rem' }}>
              <h3 className="auth-header-title">Identificação de Cidadão Obrigatória</h3>
              <p className="auth-header-sub">
                A sua identidade Google foi certificada. A sua conta está isenta de palavra-passe, mas para efeitos legais do concurso público do SERNIC deve indicar o seu BI, NUIT e contacto telefónico.
              </p>
            </div>

            {/* CARD DE IDENTIDADE GOOGLE CERTIFICADA */}
            <div className="google-identity-card">
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, backgroundColor: '#1a73e8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>
                {googleProfileData.picture ? (
                  <img src={googleProfileData.picture} alt={googleProfileData.name} referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  googleProfileData.name?.charAt(0) || 'G'
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--portal-text-main)' }}>{googleProfileData.name}</strong>
                  <span className="google-verified-tag">
                    ✓ E-mail Google Verificado (Sem Senha)
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--portal-text-muted)' }}>{googleProfileData.email}</div>
              </div>
            </div>

            {/* CAMPOS OBRIGATÓRIOS DO CONCURSO PÚBLICO */}
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>Nome Completo (Conforme Identificação) <span style={{ color: '#c32026' }}>*</span></label>
              <div className="auth-input-group">
                <span className="auth-input-icon"><User size={18} /></span>
                <input
                  type="text"
                  className={`auth-form-input ${googleErrors.nome ? 'error' : ''}`}
                  placeholder="Nome completo oficial"
                  value={googleFormData.nome}
                  onChange={(e) => setGoogleFormData({ ...googleFormData, nome: e.target.value })}
                />
              </div>
              {googleErrors.nome && <span className="form-error-msg">{googleErrors.nome}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label>Bilhete de Identidade (BI) <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon"><CreditCard size={18} /></span>
                  <input
                    type="text"
                    maxLength={13}
                    className={`auth-form-input ${googleErrors.bi ? 'error' : ''}`}
                    placeholder="12 números + 1 letra (Ex: 110100234567M)"
                    value={googleFormData.bi}
                    onChange={(e) => setGoogleFormData({ ...googleFormData, bi: e.target.value.toUpperCase() })}
                  />
                </div>
                {googleErrors.bi && <span className="form-error-msg">{googleErrors.bi}</span>}
              </div>

              <div className="form-group">
                <label>NUIT (9 dígitos) <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon"><Hash size={18} /></span>
                  <input
                    type="text"
                    maxLength={9}
                    className={`auth-form-input ${googleErrors.nuit ? 'error' : ''}`}
                    placeholder="Ex: 123456789"
                    value={googleFormData.nuit}
                    onChange={(e) => setGoogleFormData({ ...googleFormData, nuit: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
                {googleErrors.nuit && <span className="form-error-msg">{googleErrors.nuit}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.3rem' }}>
              <div className="form-group">
                <label>Telefone Principal <span style={{ color: '#c32026' }}>*</span></label>
                <div className="auth-input-group">
                  <span className="auth-input-icon"><Phone size={18} /></span>
                  <input
                    type="text"
                    className={`auth-form-input ${googleErrors.telefone ? 'error' : ''}`}
                    placeholder="+258 84 000 0000"
                    value={googleFormData.telefone}
                    onChange={(e) => setGoogleFormData({ ...googleFormData, telefone: formatTelefoneMZInput(e.target.value) })}
                  />
                </div>
                {googleErrors.telefone && <span className="form-error-msg">{googleErrors.telefone}</span>}
              </div>

              <div className="form-group">
                <label>Província de Residência <span style={{ color: '#c32026' }}>*</span></label>
                <select
                  className="auth-form-input"
                  value={googleFormData.provincia}
                  onChange={(e) => setGoogleFormData({ ...googleFormData, provincia: e.target.value })}
                  style={{ height: '48px', paddingLeft: '1rem' }}
                >
                  {PROVINCIAS_MOCAMBIQUE.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {googleErrors.geral && (
              <div style={{ marginBottom: '1.2rem', padding: '0.8rem 1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{googleErrors.geral}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isCompletingGoogle}
            >
              <CheckCircle2 size={18} />
              <span>{isCompletingGoogle ? 'A Validar Registo...' : 'Confirmar e Homologar Registo'}</span>
            </button>
          </form>
        )}

        {/* MODAL DO COMPROVATIVO OFICIAL DE CANDIDATURA */}
        {comprovativoModalCandidato && (
          <div
            className="comprovativo-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setComprovativoModalCandidato(null);
            }}
          >
            <div className="comprovativo-modal-container">
              <ComprovativoInscricaoDocument
                candidato={comprovativoModalCandidato}
                onClose={() => setComprovativoModalCandidato(null)}
                showActions={true}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
