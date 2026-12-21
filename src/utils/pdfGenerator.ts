import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { Customer, Machine, ServiceRecord } from '../types';

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 320,
    margin: 1,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}

function formatDateTR(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTimeTR(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function renderHtmlToPdf(html: string, widthPx: number, fileName: string, landscape = false) {
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-10000px';
  container.style.top = '0';
  container.style.width = `${widthPx}px`;
  container.style.background = '#ffffff';
  container.style.zIndex = '-1';
  container.innerHTML = html;
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: landscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: landscape ? [100, 62] : 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight <= pageHeight) {
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    } else {
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
    }

    pdf.save(fileName);
  } finally {
    document.body.removeChild(container);
  }
}

export async function downloadMachineQrLabelPdf(machine: Machine, customer?: Customer) {
  const qrDataUrl = await generateQrDataUrl(machine.qrCode);

  const html = `
    <div style="width:600px;height:372px;padding:24px;box-sizing:border-box;font-family:Inter,Arial,sans-serif;background:#ffffff;border:3px solid #0f172a;display:flex;gap:22px;align-items:center;">
      <div style="width:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px dashed #cbd5e1;border-radius:14px;padding:12px;">
        <img src="${qrDataUrl}" style="width:186px;height:186px;display:block;" />
        <div style="margin-top:8px;font-family:monospace;font-size:15px;font-weight:800;color:#0f172a;letter-spacing:1px;">${machine.qrCode}</div>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;height:100%;">
        <div>
          <div style="display:inline-block;background:#1e40af;color:#ffffff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:6px;letter-spacing:0.6px;">SERVİSPRO YETKİLİ MAKİNE ETİKETİ</div>
          <div style="margin-top:12px;font-size:22px;font-weight:800;color:#0f172a;line-height:1.2;">${machine.brand}</div>
          <div style="font-size:16px;font-weight:600;color:#334155;margin-top:2px;">${machine.model}</div>
          <div style="margin-top:14px;font-size:12px;color:#475569;line-height:1.7;">
            <div><strong>Seri No:</strong> ${machine.serialNumber}</div>
            <div><strong>Müşteri:</strong> ${customer?.name || '-'}</div>
            <div><strong>Kurulum:</strong> ${formatDateTR(machine.installDate)}</div>
            <div><strong>Filtre:</strong> ${machine.filterInfo.brandModel}</div>
          </div>
        </div>
        <div style="border-top:1px solid #e2e8f0;padding-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#64748b;">
          <span>Servis talebi için QR kodu okutun</span>
          <strong style="color:#0f172a;">444 0 778</strong>
        </div>
      </div>
    </div>
  `;

  await renderHtmlToPdf(html, 600, `QR-Etiket-${machine.qrCode}.pdf`, true);
}

export async function downloadServiceReportPdf(
  record: ServiceRecord,
  machine: Machine,
  customer: Customer
) {
  const qrDataUrl = await generateQrDataUrl(machine.qrCode);
  const partsTotal = record.usedParts.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const grandTotal = partsTotal + record.laborCost;

  const typeLabels: Record<ServiceRecord['type'], string> = {
    ariza: 'Arıza Müdahalesi',
    periyodik_bakim: 'Periyodik Bakım',
    filtre_degisimi: 'Su Arıtma / Filtre Değişimi',
    kurulum: 'Yeni Kurulum',
  };

  const partsRows =
    record.usedParts.length > 0
      ? record.usedParts
          .map(
            (p) => `
            <tr>
              <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-family:monospace;font-size:12px;">${p.code}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;">${p.name}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;font-size:12px;">${p.quantity}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:12px;">${p.unitPrice.toLocaleString('tr-TR')} TL</td>
              <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;font-size:12px;">${(p.quantity * p.unitPrice).toLocaleString('tr-TR')} TL</td>
            </tr>`
          )
          .join('')
      : `<tr><td colspan="5" style="padding:12px;text-align:center;color:#64748b;font-size:12px;">Bu işlemde yedek parça kullanılmadı.</td></tr>`;

  const photosSection =
    record.beforePhotos.length > 0 || record.afterPhotos.length > 0
      ? `
      <div style="margin-top:18px;">
        <div style="font-size:12px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:8px;">İşlem Fotoğrafları (Öncesi / Sonrası)</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          ${record.beforePhotos
            .slice(0, 2)
            .map(
              (src) =>
                `<div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;width:170px;">
                  <img src="${src}" style="width:170px;height:112px;object-fit:cover;display:block;" />
                  <div style="font-size:10px;font-weight:700;padding:4px 8px;background:#fef3c7;color:#92400e;">İŞLEM ÖNCESİ</div>
                </div>`
            )
            .join('')}
          ${record.afterPhotos
            .slice(0, 2)
            .map(
              (src) =>
                `<div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;width:170px;">
                  <img src="${src}" style="width:170px;height:112px;object-fit:cover;display:block;" />
                  <div style="font-size:10px;font-weight:700;padding:4px 8px;background:#d1fae5;color:#065f46;">İŞLEM SONRASI</div>
                </div>`
            )
            .join('')}
        </div>
      </div>`
      : '';

  const html = `
    <div style="width:794px;padding:36px;box-sizing:border-box;font-family:Inter,Arial,sans-serif;color:#0f172a;background:#ffffff;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:18px;">
        <div>
          <div style="font-size:24px;font-weight:800;color:#1e40af;letter-spacing:-0.5px;">ServisPro</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">Endüstriyel Makine & Su Arıtma Teknik Servis Formu</div>
          <div style="margin-top:10px;font-size:11px;color:#64748b;">Tel: 0850 444 0 778 • servis@servispro.com.tr</div>
        </div>
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="text-align:right;">
            <div style="font-size:11px;color:#64748b;font-weight:600;">İŞ EMRİ NO</div>
            <div style="font-size:18px;font-weight:800;color:#0f172a;">${record.recordNo}</div>
            <div style="font-size:11px;color:#475569;margin-top:4px;">${formatDateTimeTR(record.date)}</div>
          </div>
          <img src="${qrDataUrl}" style="width:68px;height:68px;border:1px solid #e2e8f0;border-radius:6px;" />
        </div>
      </div>

      <div style="display:flex;gap:16px;margin-top:20px;">
        <div style="flex:1;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#1e40af;text-transform:uppercase;margin-bottom:6px;">Müşteri Bilgileri</div>
          <div style="font-size:14px;font-weight:700;">${customer.name}</div>
          <div style="font-size:12px;color:#475569;margin-top:4px;">Yetkili: ${customer.contactName}</div>
          <div style="font-size:12px;color:#475569;">Tel: ${customer.phone}</div>
          <div style="font-size:12px;color:#475569;">Adres: ${customer.address}, ${customer.district}/${customer.city}</div>
        </div>
        <div style="flex:1;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
          <div style="font-size:11px;font-weight:700;color:#1e40af;text-transform:uppercase;margin-bottom:6px;">Makine & Filtre Bilgileri</div>
          <div style="font-size:14px;font-weight:700;">${machine.brand} ${machine.model}</div>
          <div style="font-size:12px;color:#475569;margin-top:4px;">Seri No: <strong>${machine.serialNumber}</strong> • QR: ${machine.qrCode}</div>
          <div style="font-size:12px;color:#475569;">Su Arıtma: ${machine.filterInfo.brandModel}</div>
          <div style="font-size:12px;color:#475569;">Garanti Bitiş: ${formatDateTR(machine.warrantyEndDate)}</div>
        </div>
      </div>

      <div style="margin-top:18px;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:12px;font-weight:700;color:#0f172a;text-transform:uppercase;">Yapılan İşlem & Arıza Detayı</span>
          <span style="background:#dbeafe;color:#1e40af;font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;">${typeLabels[record.type]} • ${record.faultCode}</span>
        </div>
        <div style="font-size:13px;line-height:1.6;color:#334155;">${record.description}</div>
        ${
          record.nextMaintenanceDate
            ? `<div style="margin-top:10px;padding:8px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;font-size:12px;color:#065f46;">
                <strong>Sonraki Planlı Bakım Hatırlatması:</strong> ${formatDateTR(record.nextMaintenanceDate)} ${record.nextMaintenanceNote ? `— ${record.nextMaintenanceNote}` : ''}
              </div>`
            : ''
        }
      </div>

      <div style="margin-top:18px;">
        <div style="font-size:12px;font-weight:700;color:#0f172a;text-transform:uppercase;margin-bottom:8px;">Değişen Yedek Parçalar & Ücret Özeti</div>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:8px 10px;text-align:left;font-size:11px;color:#475569;">Parça Kodu</th>
              <th style="padding:8px 10px;text-align:left;font-size:11px;color:#475569;">Parça Adı</th>
              <th style="padding:8px 10px;text-align:center;font-size:11px;color:#475569;">Adet</th>
              <th style="padding:8px 10px;text-align:right;font-size:11px;color:#475569;">Birim Fiyat</th>
              <th style="padding:8px 10px;text-align:right;font-size:11px;color:#475569;">Tutar</th>
            </tr>
          </thead>
          <tbody>
            ${partsRows}
          </tbody>
        </table>
        <div style="display:flex;justify-content:flex-end;margin-top:10px;">
          <div style="width:250px;font-size:12px;">
            <div style="display:flex;justify-content:space-between;padding:4px 0;color:#475569;"><span>Yedek Parça Toplamı:</span><span>${partsTotal.toLocaleString('tr-TR')} TL</span></div>
            <div style="display:flex;justify-content:space-between;padding:4px 0;color:#475569;"><span>Servis & İşçilik:</span><span>${record.laborCost.toLocaleString('tr-TR')} TL</span></div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #0f172a;font-size:14px;font-weight:800;color:#0f172a;"><span>Genel Toplam:</span><span>${grandTotal.toLocaleString('tr-TR')} TL</span></div>
          </div>
        </div>
      </div>

      ${photosSection}

      <div style="display:flex;gap:20px;margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;">
        <div style="flex:1;">
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">Servis Teknisyeni</div>
          <div style="font-size:14px;font-weight:700;margin-top:6px;">${record.technicianName}</div>
          <div style="font-size:11px;color:#10b981;margin-top:4px;">✓ Dijital olarak onaylandı</div>
        </div>
        <div style="flex:1;text-align:right;">
          <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">Müşteri Onayı & Dijital İmza</div>
          <div style="font-size:13px;font-weight:700;margin-top:4px;">${record.signerName || customer.contactName}</div>
          ${
            record.customerSignature
              ? `<img src="${record.customerSignature}" style="height:64px;margin-left:auto;margin-top:6px;border-bottom:1px solid #cbd5e1;" />`
              : `<div style="height:56px;border-bottom:1px dashed #cbd5e1;margin-top:8px;font-size:11px;color:#94a3b8;display:flex;align-items:flex-end;justify-content:flex-end;padding-bottom:4px;">İmza Onaylı</div>`
          }
        </div>
      </div>
    </div>
  `;

  await renderHtmlToPdf(html, 794, `Servis-Formu-${record.recordNo}.pdf`, false);
}
