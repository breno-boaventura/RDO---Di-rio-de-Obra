import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { RDOData } from '../types';

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoDate;
}

export function sanitizeFileName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_');
}

/**
 * Cria o elemento HTML A4 formatado para geração do PDF ou impressão em tela
 */
export function createRDOPrintableElement(rdo: RDOData): HTMLElement {
  const container = document.createElement('div');
  container.style.width = '794px'; // Largura A4 a 96DPI
  container.style.backgroundColor = '#ffffff';
  container.style.color = '#000000';
  container.style.padding = '36px 40px';
  container.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
  container.style.boxSizing = 'border-box';
  container.style.lineHeight = '1.35';

  const totalWorkers = (rdo.efetivo || []).reduce(
    (acc, curr) => acc + (Number(curr.qtd) || 0),
    0
  );

  const formattedDate = formatDateBR(rdo.data);

  let photosHtml = '';
  if (rdo.fotos && rdo.fotos.length > 0) {
    const photosItems = rdo.fotos
      .map(
        (f, idx) => `
        <div style="border: 1px solid #94a3b8; padding: 6px; text-align: center; background: #ffffff; border-radius: 4px; break-inside: avoid;">
          <img src="${f.src}" alt="Foto ${idx + 1}" style="width: 100%; height: 160px; object-fit: cover; display: block; margin-bottom: 4px; border-radius: 2px;" />
          <div style="font-size: 11px; color: #1e293b; line-height: 1.2; word-break: break-word;">${f.descricao || `Foto ${idx + 1} - ${formattedDate}`}</div>
        </div>
      `
      )
      .join('');

    photosHtml = `
      <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 12px; background: #ffffff; break-inside: avoid;">
        <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
          6. Registro Fotográfico do Dia (${rdo.fotos.length} fotos)
        </h2>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
          ${photosItems}
        </div>
      </div>
    `;
  }

  const workforceRows = (rdo.efetivo || [])
    .map(
      (item) => `
      <tr>
        <td style="border: 1px solid #334155; padding: 5px 8px; font-size: 11px; text-align: left;">${item.funcao}</td>
        <td style="border: 1px solid #334155; padding: 5px 8px; font-size: 11px; text-align: center; font-weight: bold;">${item.qtd}</td>
      </tr>
    `
    )
    .join('');

  container.innerHTML = `
    <!-- Cabeçalho -->
    <div style="text-align: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px;">
      <h1 style="font-size: 18px; font-weight: 800; text-transform: uppercase; margin: 0 0 3px 0; color: #0f172a; letter-spacing: 0.5px;">
        Relatório Diário de Obra (RDO)
      </h1>
      <p style="font-size: 11px; color: #475569; margin: 0; font-weight: 500;">
        Documento Técnico de Acompanhamento e Rastreabilidade de Engenharia Civil
      </p>
    </div>

    <!-- 1. Identificação -->
    <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff;">
      <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
        1. Identificação Geral
      </h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <tr>
          <td style="width: 50%; padding: 3px 0;"><strong>Obra / Contrato:</strong> ${rdo.obra || '-'}</td>
          <td style="width: 50%; padding: 3px 0;"><strong>Data do Registro:</strong> ${formattedDate}</td>
        </tr>
        <tr>
          <td style="width: 50%; padding: 3px 0;"><strong>Engenheiro Responsável:</strong> ${rdo.engenheiro || '-'}</td>
          <td style="width: 50%; padding: 3px 0;"><strong>CREA / ART:</strong> ${rdo.crea || '-'}</td>
        </tr>
      </table>
    </div>

    <!-- 2. Clima -->
    <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff;">
      <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
        2. Condições Climáticas e Praticabilidade
      </h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <tr>
          <td style="width: 50%; padding: 3px 0;"><strong>Clima Manhã:</strong> ${rdo.climaManha}</td>
          <td style="width: 50%; padding: 3px 0;"><strong>Clima Tarde:</strong> ${rdo.climaTarde}</td>
        </tr>
        <tr>
          <td colspan="2" style="padding: 3px 0;"><strong>Condição de Trabalho:</strong> ${rdo.praticabilidade}</td>
        </tr>
      </table>
    </div>

    <!-- 3. Efetivo -->
    <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff;">
      <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
        3. Controle de Efetivo (Mão de Obra) - Total: ${totalWorkers} trabalhadores
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 4px;">
        <thead>
          <tr style="background: #e2e8f0;">
            <th style="border: 1px solid #334155; padding: 5px 8px; font-size: 11px; text-align: left; font-weight: bold;">Função / Categoria</th>
            <th style="border: 1px solid #334155; padding: 5px 8px; font-size: 11px; text-align: center; font-weight: bold; width: 90px;">Qtd</th>
          </tr>
        </thead>
        <tbody>
          ${workforceRows}
        </tbody>
      </table>
    </div>

    <!-- 4. Atividades -->
    <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff;">
      <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
        4. Atividades Executadas (Avanço Físico)
      </h2>
      <div style="font-size: 12px; line-height: 1.45; white-space: pre-wrap; color: #1e293b;">
        ${rdo.atividades || 'Nenhuma atividade lançada para a presente data.'}
      </div>
    </div>

    <!-- 5. Ocorrências -->
    <div style="border: 1px solid #64748b; border-radius: 4px; padding: 10px 12px; margin-bottom: 10px; background: #ffffff;">
      <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #0f172a; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 0 0 8px 0;">
        5. Ocorrências / Segurança / Visitas
      </h2>
      <div style="font-size: 12px; line-height: 1.45; white-space: pre-wrap; color: #1e293b;">
        ${rdo.ocorrencias || 'Sem ocorrências anormais registradas.'}
      </div>
    </div>

    <!-- 6. Fotos -->
    ${photosHtml}

    <!-- Assinaturas -->
    <div style="margin-top: 28px; display: flex; justify-content: space-around; break-inside: avoid;">
      <div style="width: 42%; text-align: center;">
        <div style="border-top: 1.5px solid #000; width: 90%; margin: 0 auto 5px auto;"></div>
        <p style="font-size: 11px; font-weight: bold; margin: 0; color: #000;">Responsável pelo Preenchimento</p>
      </div>
      <div style="width: 42%; text-align: center;">
        <div style="border-top: 1.5px solid #000; width: 90%; margin: 0 auto 5px auto;"></div>
        <p style="font-size: 11px; font-weight: bold; margin: 0; color: #000;">Engenheiro / Fiscalização</p>
        <p style="font-size: 10px; color: #475569; margin: 2px 0 0 0;">${rdo.crea || ''}</p>
      </div>
    </div>
  `;

  return container;
}

/**
 * Gera um arquivo PDF real (Blob ou download) a partir dos dados do RDO
 */
export async function generateRDOPDFBlob(rdo: RDOData): Promise<{ blob: Blob; filename: string }> {
  const element = createRDOPrintableElement(rdo);

  // Anexa temporariamente fora da viewport para renderização exata
  element.style.position = 'fixed';
  element.style.top = '-99999px';
  element.style.left = '0';
  element.style.zIndex = '-9999';
  document.body.appendChild(element);

  try {
    // Aguarda decodificação de todas as imagens para evitar fotos em branco no celular
    const images = Array.from(element.querySelectorAll('img'));
    if (images.length > 0) {
      await Promise.all(
        images.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        })
      );
    }

    const canvas = await html2canvas(element, {
      scale: 2, // Resolução nítida para celular e impressão (192 DPI)
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 794,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = 210; // A4 mm
    const pageHeight = 297; // A4 mm
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // Adiciona primeira página
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    // Se houver mais conteúdo (fotos, textos longos), adiciona novas páginas A4
    while (heightLeft > 5) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    const cleanObra = sanitizeFileName(rdo.obra || 'Obra');
    const filename = `RDO_${cleanObra}_${rdo.data}.pdf`;
    const blob = pdf.output('blob');

    return { blob, filename };
  } finally {
    if (element.parentNode) {
      element.parentNode.removeChild(element);
    }
  }
}

/**
 * Baixa diretamente o arquivo PDF gerado no celular ou desktop
 */
export async function downloadRDOPDF(rdo: RDOData): Promise<string> {
  const { blob, filename } = await generateRDOPDFBlob(rdo);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 2000);
  return filename;
}

/**
 * Compartilha o PDF no WhatsApp, e-mail ou app de escolha (Nativo no celular)
 */
export async function shareRDOPDF(rdo: RDOData): Promise<boolean> {
  const { blob, filename } = await generateRDOPDFBlob(rdo);
  const file = new File([blob], filename, { type: 'application/pdf' });

  if (
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `RDO - ${rdo.obra} (${formatDateBR(rdo.data)})`,
        text: `Relatório Diário de Obra - ${rdo.obra} do dia ${formatDateBR(rdo.data)}`,
        files: [file],
      });
      return true;
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Erro ao compartilhar PDF:', err);
      }
    }
  }
  return false;
}

/**
 * Disparo seguro de impressão no navegador (funciona em Desktop e Celular)
 */
export function triggerSystemPrint(): void {
  try {
    // Chamada síncrona direta para preservar o transient user gesture
    window.print();
  } catch (err) {
    console.error('Erro ao chamar window.print():', err);
  }
}
