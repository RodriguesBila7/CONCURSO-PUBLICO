import React from 'react';
import {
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
      <div className="cg-pub-intro">
        <div>
          <span className="cg-pub-kicker">Serviço Nacional de Investigação Criminal</span>
          <h1 className="cg-pub-title">Concursos Públicos de Recrutamento</h1>
          <p className="cg-pub-lead">
            Consulte os editais abertos ({vagasCount}), submeta a sua candidatura e acompanhe as listas oficiais ({publishedListsCount} publicações).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="cg-btn cg-btn-primary"
            style={{ borderRadius: '9999px', padding: '10px 20px', fontSize: '13.5px', fontWeight: 600 }}
            onClick={() => navigate('/portal-recrutamento/recrutamento')}
          >
            <span>Ver Concursos</span>
            <ArrowRight size={15} />
          </button>

          {isGestor && (
            <button
              type="button"
              className="cg-btn"
              style={{ borderRadius: '9999px', padding: '10px 16px' }}
              onClick={() => navigate('/portal-gestor')}
            >
              <Layers size={15} />
              <span>Painel do Júri</span>
            </button>
          )}
        </div>
      </div>

      {isGestor && (
        <div className="cg-alert cg-alert-red" style={{ marginBottom: 20 }}>
          <div>
            <strong>Sessão de gestão activa ({currentUser.name}):</strong> está a visualizar o portal público do candidato.
          </div>
        </div>
      )}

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
              <div className="cg-panel-title-row">Recrutamento e Editais</div>
            </div>
            <p className="cg-panel-desc">
              Concursos abertos por carreira, requisitos estatutários, prazos e editais oficiais em PDF.
            </p>
          </div>
          <div className="cg-panel-link">
            <span>Consultar concursos ({vagasCount})</span>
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
              <div className="cg-panel-title-row">Submeter Candidatura</div>
            </div>
            <p className="cg-panel-desc">
              Inscrição em etapas com anexo documental e emissão do comprovativo oficial de protocolo.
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
              <div className="cg-panel-title-row">Consulta de Estado</div>
            </div>
            <p className="cg-panel-desc">
              Verificação por n.º de candidatura e BI, convocatórias e pautas publicadas.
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
              <div className="cg-panel-title-row">Área do Candidato</div>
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
