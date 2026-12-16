import React from 'react';
import { RDOData } from '../types';

interface PrintDocumentProps {
  rdo: RDOData;
}

export const PrintDocument: React.FC<PrintDocumentProps> = ({ rdo }) => {
  const formatDateBR = (isoDate: string) => {
    if (!isoDate) return '-';
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoDate;
  };

  const totalWorkers = (rdo.efetivo || []).reduce(
    (acc, curr) => acc + (Number(curr.qtd) || 0),
    0
  );

  return (
    <div className="print-only hidden font-sans text-black bg-white">
      {/* 1. Cabeçalho na Impressão */}
      <div className="print-header">
        <h1>Relatório Diário de Obra (RDO)</h1>
        <p>Documento Técnico de Acompanhamento e Rastreabilidade de Engenharia</p>
      </div>

      {/* 1. IDENTIFICAÇÃO */}
      <div className="rdo-card-print">
        <h2>1. Identificação Geral</h2>
        <div style={{ display: 'table', width: '100%', marginBottom: '4px' }}>
          <div style={{ display: 'table-row' }}>
            <div style={{ display: 'table-cell', width: '50%', paddingRight: '8px' }}>
              <strong>Obra / Contrato:</strong>{' '}
              <span className="rdo-field-value">{rdo.obra || '-'}</span>
            </div>
            <div style={{ display: 'table-cell', width: '50%' }}>
              <strong>Data do Registro:</strong>{' '}
              <span className="rdo-field-value">{formatDateBR(rdo.data)}</span>
            </div>
          </div>
          <div style={{ display: 'table-row' }}>
            <div style={{ display: 'table-cell', width: '50%', paddingRight: '8px', paddingTop: '4px' }}>
              <strong>Engenheiro Responsável:</strong>{' '}
              <span className="rdo-field-value">{rdo.engenheiro || '-'}</span>
            </div>
            <div style={{ display: 'table-cell', width: '50%', paddingTop: '4px' }}>
              <strong>CREA / ART:</strong>{' '}
              <span className="rdo-field-value">{rdo.crea || '-'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CLIMA E TRABALHO */}
      <div className="rdo-card-print">
        <h2>2. Condições Climáticas e Praticabilidade</h2>
        <div style={{ display: 'table', width: '100%', marginBottom: '4px' }}>
          <div style={{ display: 'table-row' }}>
            <div style={{ display: 'table-cell', width: '50%', paddingRight: '8px' }}>
              <strong>Clima Manhã:</strong>{' '}
              <span className="rdo-field-value">{rdo.climaManha}</span>
            </div>
            <div style={{ display: 'table-cell', width: '50%' }}>
              <strong>Clima Tarde:</strong>{' '}
              <span className="rdo-field-value">{rdo.climaTarde}</span>
            </div>
          </div>
        </div>
        <div style={{ marginTop: '3px' }}>
          <strong>Condição de Trabalho:</strong>{' '}
          <span className="rdo-field-value">{rdo.praticabilidade}</span>
        </div>
      </div>

      {/* 3. EFETIVO */}
      <div className="rdo-card-print">
        <h2>3. Controle de Efetivo (Mão de Obra) - Total: {totalWorkers}</h2>
        <table className="table-input-print">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Função</th>
              <th style={{ width: '80px', textAlign: 'center' }}>Qtd</th>
            </tr>
          </thead>
          <tbody>
            {(rdo.efetivo || []).map((item, idx) => (
              <tr key={item.id || idx}>
                <td>{item.funcao}</td>
                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{item.qtd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4. ATIVIDADES DO DIA */}
      <div className="rdo-card-print">
        <h2>4. Atividades Executadas (Avanço Físico)</h2>
        <div style={{ minHeight: '40px', whiteSpace: 'pre-wrap', fontSize: '9pt', lineHeight: '1.4' }}>
          {rdo.atividades || 'Nenhuma atividade lançada para a presente data.'}
        </div>
      </div>

      {/* 5. OCORRÊNCIAS */}
      <div className="rdo-card-print">
        <h2>5. Ocorrências / Segurança / Visitas</h2>
        <div style={{ minHeight: '30px', whiteSpace: 'pre-wrap', fontSize: '9pt', lineHeight: '1.4' }}>
          {rdo.ocorrencias || 'Sem ocorrências anormais registradas.'}
        </div>
      </div>

      {/* 6. FOTOS DO DIA */}
      {rdo.fotos && rdo.fotos.length > 0 && (
        <div className="rdo-card-print">
          <h2>6. Registro Fotográfico do Dia ({rdo.fotos.length} fotos)</h2>
          <div className="preview-grid-print">
            {rdo.fotos.map((foto, idx) => (
              <div key={foto.id || idx} className="preview-item-print">
                <img src={foto.src} alt={`Foto ${idx + 1}`} />
                <div className="photo-caption">
                  {foto.descricao || `Foto registro da obra - ${formatDateBR(rdo.data)}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ASSINATURAS */}
      <div className="signatures-container">
        <div className="signature-box">
          <div className="signature-line"></div>
          <p><strong>Responsável pelo Preenchimento</strong></p>
        </div>
        <div className="signature-box">
          <div className="signature-line"></div>
          <p><strong>Engenheiro Responsável / Fiscalização</strong></p>
        </div>
      </div>
    </div>
  );
};
