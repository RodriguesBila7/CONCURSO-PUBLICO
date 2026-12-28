import React from 'react';
import {
  Briefcase,
  FileText,
  Search,
  UserCheck,
  ArrowRight,
  ShieldAlert,
  Layers
} from 'lucide-react';

export default function PortalHome({ navigate, vagasCount = 4, publishedListsCount = 4, currentUser }) {
  const isGestor = Boolean(
    currentUser && ['admin', 'gestor', 'super_admin', 'admin_principal', 'admin_juri', 'juri', 'usuario'].includes(currentUser.role)
  );

  const openCandidatura = () => {
    navigate(currentUser ? '/portal-recrutamento/candidatura' : '/portal-recrutamento/login');
  };

  return (
    <div>
      <div className="cg-page-header">
        <div>
          <h1 className="cg-page-title">Portal de Recrutamento</h1>
          <p className="cg-page-subtitle">
            Serviço Nacional de Investigação Criminal (SERNIC) • Concurso Público 2026
          </p>
        </div>
        {isGestor && (
          <button
            type="button"
            className="cg-btn cg-btn-primary"
            onClick={() => navigate('/portal-gestor')}
          >
            <Layers size={15} />
            <span>Painel do Júri</span>
          </button>
        )}
      </div>

      {isGestor && (
        <div className="cg-alert cg-alert-red" style={{ marginBottom: 16 }}>
          <div>
            <strong>Sessão de gestão activa ({currentUser.name}):</strong> está a visualizar o portal público do candidato.
          </div>
        </div>
      )}

      <div className="cg-kpi-grid">
        <div className="cg-kpi">
          <div className="cg-kpi-label">Concursos abertos</div>
          <div className="cg-kpi-value">{vagasCount}</div>
        </div>
        <div className="cg-kpi">
          <div className="cg-kpi-label">Vagas autorizadas</div>
          <div className="cg-kpi-value">220</div>
        </div>
        <div className="cg-kpi">
          <div className="cg-kpi-label">Ano do concurso</div>
          <div className="cg-kpi-value">2026</div>
        </div>
        <div className="cg-kpi">
          <div className="cg-kpi-label">Listas publicadas</div>
          <div className="cg-kpi-value">{publishedListsCount}</div>
        </div>
      </div>

      <div className="cg-modules-grid">
        <div
          className="cg-panel cg-panel-clickable"
          onClick={() => navigate('/portal-recrutamento/recrutamento')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate('/portal-recrutamento/recrutamento'); }}
        >
          <div>
            <div className="cg-panel-head">
              <div className="cg-panel-title-row">
                <Briefcase size={16} color="#c32026" />
                <span>Recrutamento & Vagas</span>
              </div>
              <span className="cg-badge cg-badge-neutral">Editais</span>
            </div>
            <p className="cg-panel-desc">
              Concursos abertos por carreira, requisitos gerais e específicos, prazos e avisos oficiais.
            </p>
          </div>
          <div className="cg-panel-link">
            <span>Ver concursos</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div
          className="cg-panel cg-panel-clickable"
          onClick={openCandidatura}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') openCandidatura(); }}
        >
          <div>
            <div className="cg-panel-head">
              <div className="cg-panel-title-row">
                <FileText size={16} color="#c32026" />
                <span>Submeter Candidatura</span>
              </div>
              <span className="cg-badge cg-badge-red">Inscrição</span>
            </div>
            <p className="cg-panel-desc">
              Inscrição em etapas com anexo documental e emissão do comprovativo de protocolo.
            </p>
          </div>
          <div className="cg-panel-link">
            <span>Preencher candidatura</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div
          className="cg-panel cg-panel-clickable"
          onClick={() => navigate('/portal-recrutamento/consulta')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate('/portal-recrutamento/consulta'); }}
        >
          <div>
            <div className="cg-panel-head">
              <div className="cg-panel-title-row">
                <Search size={16} color="#c32026" />
                <span>Consulta de Estado</span>
              </div>
              <span className="cg-badge cg-badge-neutral">Resultados</span>
            </div>
            <p className="cg-panel-desc">
              Verificação por n.º de candidatura e BI, convocatórias e listas oficiais publicadas.
            </p>
          </div>
          <div className="cg-panel-link">
            <span>Consultar processo</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div
          className="cg-panel cg-panel-clickable"
          onClick={() => navigate('/portal-recrutamento/login')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate('/portal-recrutamento/login'); }}
        >
          <div>
            <div className="cg-panel-head">
              <div className="cg-panel-title-row">
                <UserCheck size={16} color="#c32026" />
                <span>Área do Candidato</span>
              </div>
              <span className="cg-badge cg-badge-neutral">Conta</span>
            </div>
            <p className="cg-panel-desc">
              Acesso autenticado ao histórico de inscrições, dados de contacto e segunda via de comprovativos.
            </p>
          </div>
          <div className="cg-panel-link">
            <span>{currentUser ? 'Abrir área pessoal' : 'Iniciar sessão'}</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      <div className="cg-alert cg-alert-warn">
        <ShieldAlert size={16} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Inscrição gratuita:</strong> a candidatura aos concursos públicos do SERNIC não tem qualquer custo. Suporte técnico: <strong>recrutamento@sernic.gov.mz</strong>.
        </div>
      </div>
    </div>
  );
}
