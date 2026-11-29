/**
 * Qwise High-Resolution Certificate Renderer, Landscape PDF Encoder & Mobile Share Engine
 * (js/certificate-generator.js)
 *
 * Uses the attached original cosmic Certificate of Achievement artwork (1024x764 aspect ratio)
 * without altering or cropping any decorative element, dynamically positioning the student's
 * registered name, class, subject, quiz title, score, completion date, and unique Certificate ID.
 */
(function (Lumina) {
  'use strict';

  const BASE_WIDTH = 1024;
  const BASE_HEIGHT = 764;

  let cachedTemplateImgPromise = null;

  function loadTemplateImage() {
    if (cachedTemplateImgPromise) return cachedTemplateImgPromise;

    cachedTemplateImgPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        cachedTemplateImgPromise = null;
        reject(err);
      };
      // Prefer embedded data URI so HTML5 Canvas is NEVER tainted even over file://
      if (Lumina.CERT_TEMPLATE_DATA_URI) {
        img.src = Lumina.CERT_TEMPLATE_DATA_URI;
      } else {
        img.crossOrigin = 'anonymous';
        img.src = './assets/images/certificate-template.jpg';
      }
    });

    return cachedTemplateImgPromise;
  }

  function fitFontSize(ctx, text, maxWidth, maxPx, minPx, weight, family) {
    let size = maxPx;
    while (size > minPx) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) {
        return size;
      }
      size -= 2;
    }
    ctx.font = `${weight} ${minPx}px ${family}`;
    return minPx;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  /**
   * Draws the personalized certificate onto any target <canvas>.
   * scaleFactor = 2 produces a crisp 2048 x 1528 high-DPI output for PDF export.
   */
  async function renderCertificateToCanvas(canvas, cert, scaleFactor = 1) {
    if (!canvas || !cert) return null;

    const w = Math.round(BASE_WIDTH * scaleFactor);
    const h = Math.round(BASE_HEIGHT * scaleFactor);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);

    // 1. Draw the exact original cosmic Certificate of Achievement template
    try {
      const templateImg = await loadTemplateImage();
      ctx.drawImage(templateImg, 0, 0, BASE_WIDTH, BASE_HEIGHT);
    } catch {
      // Fallback deep-space navy fill only if image cannot load
      ctx.fillStyle = '#0d1b42';
      ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
    }

    const displayFont = '"Outfit", "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const bodyFont = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
    const monoFont = '"JetBrains Mono", "Consolas", monospace';
    const centerX = BASE_WIDTH / 2; // 512

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // ------------------------------------------------------------------------
    // CENTER SAFE STAGE: Y = 268..472 (between "OF ACHIEVEMENT" and "CONGRATULATIONS")
    // ------------------------------------------------------------------------

    // Subtitle line (Y = 292)
    ctx.font = `700 15px ${bodyFont}`;
    ctx.fillStyle = '#FFEFA8';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 4;
    ctx.fillText('THIS CERTIFICATE IS PROUDLY PRESENTED TO', centerX, 292);

    // Dynamic Student Full Name (Y = 348) — Auto-scales cleanly for long names
    const studentName = String(cert.studentName || 'Student Scholar').trim();
    const nameSize = fitFontSize(ctx, studentName, 548, 48, 22, '800', displayFont);
    ctx.font = `800 ${nameSize}px ${displayFont}`;
    ctx.shadowColor = 'rgba(255, 196, 61, 0.38)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FFFDF4';
    ctx.fillText(studentName, centerX, 348);

    // Decorative golden-coral-cyan divider rule beneath Student Name (Y = 382)
    ctx.shadowBlur = 0;
    const ruleGrad = ctx.createLinearGradient(centerX - 210, 382, centerX + 210, 382);
    ruleGrad.addColorStop(0, 'rgba(92, 225, 230, 0)');
    ruleGrad.addColorStop(0.2, '#5CE1E6');
    ruleGrad.addColorStop(0.5, '#FFD54F');
    ruleGrad.addColorStop(0.8, '#FF6F91');
    ruleGrad.addColorStop(1, 'rgba(255, 111, 145, 0)');
    ctx.strokeStyle = ruleGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 210, 382);
    ctx.lineTo(centerX + 210, 382);
    ctx.stroke();

    // Quiz / Subject / Class Achievement Line (Y = 410)
    const rawQuizTitle = String(cert.quizTitle || `${cert.subject} Quiz`).trim();
    const contextLine = `Class ${cert.studentClass} • ${cert.subject} — ${rawQuizTitle}`;
    fitFontSize(ctx, contextLine, 560, 18, 12, '700', bodyFont);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText(contextLine, centerX, 410);

    // Performance Pill Badge (Y = 445)
    const diffLabel = cert.difficulty
      ? String(cert.difficulty).charAt(0).toUpperCase() + String(cert.difficulty).slice(1)
      : 'Standard';
    const scoreLine = `★ ${cert.achievementTitle || 'Quiz Completed'}  |  Score: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%) • ${diffLabel}`;
    fitFontSize(ctx, scoreLine, 520, 14, 11, '700', bodyFont);
    const pillW = Math.min(548, ctx.measureText(scoreLine).width + 34);
    drawRoundedRect(ctx, centerX - pillW / 2, 429, pillW, 30, 15);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#FFE066';
    ctx.fillText(scoreLine, centerX, 444.5);

    // ------------------------------------------------------------------------
    // LOWER SAFE STAGE: Y = 540..645 (below "CONGRATULATIONS", clear of side art)
    // ------------------------------------------------------------------------
    const prettyDate = Lumina.formatCertificateDate(cert.completionDate);
    const footerTop = `QWISE 3D LEARNING ACADEMY  •  Issued: ${prettyDate}`;
    ctx.font = `700 14px ${bodyFont}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(footerTop, centerX, 568);

    const idText = `Certificate ID: ${cert.certificateId}`;
    ctx.font = `600 12.5px ${monoFont}`;
    const idPillW = ctx.measureText(idText).width + 28;
    drawRoundedRect(ctx, centerX - idPillW / 2, 586, idPillW, 25, 12.5);
    ctx.fillStyle = 'rgba(12, 25, 61, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 225, 230, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#7DD3FC';
    ctx.fillText(idText, centerX, 599);

    ctx.restore();
    return canvas;
  }

  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1] || '';
    const binaryStr = window.atob(base64);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Standards-compliant PDF 1.4 Landscape Generator embedding the high-DPI
   * JPEG stream directly via /DCTDecode with exact 1024:764 proportions (zero stretching/clipping).
   * Works 100% offline over both file:// and https:// (Vercel) without external CDN failure risk.
   */
  function encodeJpegBytesIntoLandscapePdf(jpegBytes, pixelWidth, pixelHeight, titleMeta) {
    // Exact Landscape PDF dimensions in points (842pt wide x 628.23pt high => 1024:764 aspect ratio)
    const pdfW = 842;
    const pdfH = Number(((842 * pixelHeight) / pixelWidth).toFixed(2));
    const safeTitle = String(titleMeta || 'Qwise Certificate').replace(/[()\\]/g, '');

    const encoder = new TextEncoder();
    const chunks = [];
    let byteOffset = 0;
    const offsets = [0]; // index 0 unused, 1..6 for objects

    function pushText(str) {
      const arr = encoder.encode(str);
      chunks.push(arr);
      byteOffset += arr.byteLength;
    }

    function pushBytes(arr) {
      chunks.push(arr);
      byteOffset += arr.byteLength;
    }

    // PDF Header + binary marker comment
    pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // Obj 1: Catalog
    offsets[1] = byteOffset;
    pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    // Obj 2: Pages
    offsets[2] = byteOffset;
    pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    // Obj 3: Single Landscape Page
    offsets[3] = byteOffset;
    pushText(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] ` +
      `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // Obj 4: High-Res JPEG Image XObject
    offsets[4] = byteOffset;
    pushText(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushText('\nendstream\nendobj\n');

    // Obj 5: Page Content Stream drawing image edge-to-edge cleanly
    const contentStream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encoder.encode(contentStream);
    offsets[5] = byteOffset;
    pushText(`5 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n`);
    pushBytes(contentBytes);
    pushText('endstream\nendobj\n');

    // Obj 6: Document Info Metadata
    offsets[6] = byteOffset;
    pushText(`6 0 obj\n<< /Title (${safeTitle}) /Producer (Qwise 3D Certificate Engine) >>\nendobj\n`);

    // Cross-Reference Table
    const xrefOffset = byteOffset;
    pushText('xref\n0 7\n0000000000 65535 f \n');
    for (let i = 1; i <= 6; i++) {
      pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }

    pushText(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    const pdfBuffer = new Uint8Array(byteOffset);
    let cursor = 0;
    for (const chunk of chunks) {
      pdfBuffer.set(chunk, cursor);
      cursor += chunk.byteLength;
    }

    return new Blob([pdfBuffer], { type: 'application/pdf' });
  }

  async function generateCertificatePdfBlob(cert) {
    const offscreen = document.createElement('canvas');
    // Render at 2x Retina (2048 x 1528) for razor-sharp typography & graphics
    await renderCertificateToCanvas(offscreen, cert, 2);

    // If external jsPDF is loaded on window, support it seamlessly; otherwise use native DCTDecode PDF encoder
    if (window.jspdf && window.jspdf.jsPDF) {
      const dataUrl = offscreen.toDataURL('image/jpeg', 0.95);
      const pdfW = 842;
      const pdfH = (842 * offscreen.height) / offscreen.width;
      const doc = new window.jspdf.jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: [pdfW, pdfH]
      });
      doc.addImage(dataUrl, 'JPEG', 0, 0, pdfW, pdfH);
      return doc.output('blob');
    }

    const jpegDataUrl = offscreen.toDataURL('image/jpeg', 0.95);
    const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
    return encodeJpegBytesIntoLandscapePdf(
      jpegBytes,
      offscreen.width,
      offscreen.height,
      `Qwise Certificate - ${cert.studentName}`
    );
  }

  async function generateCertificatePngBlob(cert) {
    const offscreen = document.createElement('canvas');
    await renderCertificateToCanvas(offscreen, cert, 2);
    return new Promise((resolve) => {
      offscreen.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  async function downloadCertificatePdf(cert) {
    const pdfBlob = await generateCertificatePdfBlob(cert);
    const filename = Lumina.buildCertificateFilename(cert);
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { filename, size: pdfBlob.size };
  }

  /**
   * Mobile & Cross-Platform Certificate Sharing (Section 7)
   * Uses the standard Web Share API with File sharing on Android & iOS browsers
   * so students can save or share via the native device Share Sheet.
   * Falls back cleanly to standard PDF download when Web Share file support is absent.
   */
  async function shareCertificate(cert) {
    const filename = Lumina.buildCertificateFilename(cert);
    const shareTitle = `Qwise Certificate — ${cert.studentName}`;
    const shareText = `${cert.studentName} earned a Qwise Certificate of Achievement in ${cert.quizTitle} (${cert.percentage}%)!`;

    if (navigator.share && typeof File === 'function') {
      try {
        const pdfBlob = await generateCertificatePdfBlob(cert);
        const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            files: [pdfFile]
          });
          return { status: 'shared', format: 'pdf' };
        }

        // Some mobile browsers prefer PNG files in Share Sheet for "Save Image" options
        const pngBlob = await generateCertificatePngBlob(cert);
        if (pngBlob) {
          const pngName = filename.replace(/\.pdf$/i, '.png');
          const pngFile = new File([pngBlob], pngName, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [pngFile] })) {
            await navigator.share({
              title: shareTitle,
              text: shareText,
              files: [pngFile]
            });
            return { status: 'shared', format: 'png' };
          }
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { status: 'cancelled' };
        }
        console.warn('Web Share API fallback triggered:', err);
      }
    }

    await downloadCertificatePdf(cert);
    return { status: 'downloaded-fallback' };
  }

  async function hydrateCertificateCanvases(rootEl, studentId) {
    if (!rootEl || !studentId) return;
    const canvases = rootEl.querySelectorAll('.qwise-cert-canvas[data-cert-id]');
    for (const canvas of canvases) {
      const certId = canvas.dataset.certId;
      const cert = Lumina.getStudentCertificateById(studentId, certId);
      if (cert) {
        await renderCertificateToCanvas(canvas, cert, 1);
      }
    }
  }

  Object.assign(Lumina, {
    renderCertificateToCanvas,
    encodeJpegBytesIntoLandscapePdf,
    generateCertificatePdfBlob,
    downloadCertificatePdf,
    shareCertificate,
    hydrateCertificateCanvases
  });
})((window.Lumina = window.Lumina || {}));
