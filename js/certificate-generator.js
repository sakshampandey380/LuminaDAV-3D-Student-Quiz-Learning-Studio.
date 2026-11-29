/**
 * Qwise High-Resolution Certificate Renderer, Landscape PDF Encoder & Mobile Share Engine
 * (js/certificate-generator.js)
 *
 * Uses the attached original cosmic Certificate of Achievement artwork (1024x764 aspect ratio)
 * without altering or cropping any decorative element, dynamically positioning:
 * - Standard 100% All-Correct Mastery Certificates
 * - 15-Question Mixed Subject Challenge Certificates (Progress Marks, Progress Rate,
 *   Selected Subject Mastery Breakdown & Thinking Ability Score)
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
      size -= 1.5;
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

  function drawDividerRule(ctx, centerX, y, halfSpan = 210) {
    ctx.shadowBlur = 0;
    const ruleGrad = ctx.createLinearGradient(centerX - halfSpan, y, centerX + halfSpan, y);
    ruleGrad.addColorStop(0, 'rgba(92, 225, 230, 0)');
    ruleGrad.addColorStop(0.2, '#5CE1E6');
    ruleGrad.addColorStop(0.5, '#FFD54F');
    ruleGrad.addColorStop(0.8, '#FF6F91');
    ruleGrad.addColorStop(1, 'rgba(255, 111, 145, 0)');
    ctx.strokeStyle = ruleGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(centerX - halfSpan, y);
    ctx.lineTo(centerX + halfSpan, y);
    ctx.stroke();
  }

  function abbreviateSubjectName(name) {
    const map = {
      'Mathematics': 'Math',
      'Computer Science': 'Comp. Sci.',
      'General Knowledge': 'G.K.',
      'Social Science': 'Soc. Sci.'
    };
    return map[name] || name;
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
      ctx.fillStyle = '#0d1b42';
      ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
    }

    const displayFont = '"Outfit", "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const bodyFont = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
    const monoFont = '"JetBrains Mono", "Consolas", monospace';
    const centerX = BASE_WIDTH / 2; // 512
    const studentName = String(cert.studentName || 'Student Scholar').trim();
    const prettyDate = Lumina.formatCertificateDate(cert.completionDate);
    const isMixedChallenge = cert.certType === 'mixed-challenge';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isMixedChallenge) {
      // ======================================================================
      // 15-QUESTION MIXED SUBJECT CHALLENGE CERTIFICATE
      // Center Safe Stage: Y = 268..472, X = 210..814
      // ======================================================================

      // Subtitle (Y = 285)
      ctx.font = `700 13.5px ${bodyFont}`;
      ctx.fillStyle = '#FFEFA8';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 4;
      ctx.fillText('MULTI-SUBJECT CHALLENGE CERTIFICATE PRESENTED TO', centerX, 285);

      // Dynamic Student Name (Y = 328)
      const nameSize = fitFontSize(ctx, studentName, 548, 44, 22, '800', displayFont);
      ctx.font = `800 ${nameSize}px ${displayFont}`;
      ctx.shadowColor = 'rgba(255, 196, 61, 0.38)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFDF4';
      ctx.fillText(studentName, centerX, 328);

      // Divider (Y = 357)
      drawDividerRule(ctx, centerX, 357, 210);

      // Class & Selected Subjects Line (Y = 379)
      const subjList = Array.isArray(cert.selectedSubjects) && cert.selectedSubjects.length > 0
        ? cert.selectedSubjects.join(', ')
        : cert.subject;
      const contextLine = `Class ${cert.studentClass} Mixed Challenge • ${subjList}`;
      fitFontSize(ctx, contextLine, 552, 16.5, 11.5, '700', bodyFont);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillText(contextLine, centerX, 379);

      // Pill 1: Progress Marks & Historical Progress Rate (Y = 411)
      const progressText = cert.progressGrowthLabel || `${cert.progressRatePct || cert.percentage}% Progress Rate`;
      const marksLine = `★ Progress Marks: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%)  |  ${progressText}`;
      fitFontSize(ctx, marksLine, 524, 13.5, 10.5, '700', bodyFont);
      const pill1W = Math.min(556, ctx.measureText(marksLine).width + 30);
      drawRoundedRect(ctx, centerX - pill1W / 2, 397, pill1W, 27, 13.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.58)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.fillText(marksLine, centerX, 410.5);

      // Pill 2: Thinking Ability Rating & Cognitive Score (Y = 445)
      const thinkLabel = cert.thinkingShortLabel || cert.thinkingLevel || 'Analytical Thinker';
      const thinkPct = cert.thinkingScorePct || cert.percentage;
      const thinkLine = `◆ Thinking Ability: ${thinkLabel} (${thinkPct}% Cognitive Score)`;
      fitFontSize(ctx, thinkLine, 524, 13.5, 10.5, '700', bodyFont);
      const pill2W = Math.min(556, ctx.measureText(thinkLine).width + 30);
      drawRoundedRect(ctx, centerX - pill2W / 2, 431, pill2W, 27, 13.5);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.58)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText(thinkLine, centerX, 444.5);

      // ======================================================================
      // Lower Safe Stage: Y = 532..672, X = 290..734 (below "CONGRATULATIONS")
      // ======================================================================
      if (Array.isArray(cert.subjectBreakdown) && cert.subjectBreakdown.length > 0) {
        const sbParts = cert.subjectBreakdown.map(
          (b) => `${abbreviateSubjectName(b.subject)} ${b.correct}/${b.total}`
        );
        const sbText = `Subject Progress: ${sbParts.join('  •  ')}`;
        fitFontSize(ctx, sbText, 424, 12.5, 10, '700', bodyFont);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillText(sbText, centerX, 553);
      }

      const footerTop = `QWISE 3D LEARNING ACADEMY  •  Issued: ${prettyDate}`;
      fitFontSize(ctx, footerTop, 424, 13, 10.5, '700', bodyFont);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(footerTop, centerX, 579);

      const idText = `Certificate ID: ${cert.certificateId}`;
      ctx.font = `600 12px ${monoFont}`;
      const idPillW = ctx.measureText(idText).width + 26;
      drawRoundedRect(ctx, centerX - idPillW / 2, 596, idPillW, 24, 12);
      ctx.fillStyle = 'rgba(12, 25, 61, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 225, 230, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#7DD3FC';
      ctx.fillText(idText, centerX, 608.5);
    } else {
      // ======================================================================
      // STANDARD 100% ALL-CORRECT SUBJECT MASTERY CERTIFICATE
      // Center Safe Stage: Y = 268..472
      // ======================================================================
      ctx.font = `700 15px ${bodyFont}`;
      ctx.fillStyle = '#FFEFA8';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 4;
      ctx.fillText('THIS CERTIFICATE IS PROUDLY PRESENTED TO', centerX, 292);

      const nameSize = fitFontSize(ctx, studentName, 548, 48, 22, '800', displayFont);
      ctx.font = `800 ${nameSize}px ${displayFont}`;
      ctx.shadowColor = 'rgba(255, 196, 61, 0.38)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFDF4';
      ctx.fillText(studentName, centerX, 346);

      drawDividerRule(ctx, centerX, 380, 210);

      const rawQuizTitle = String(cert.quizTitle || `${cert.subject} Quiz`).trim();
      const contextLine = `Class ${cert.studentClass} • ${cert.subject} — ${rawQuizTitle}`;
      fitFontSize(ctx, contextLine, 560, 18, 12, '700', bodyFont);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillText(contextLine, centerX, 408);

      const diffLabel = cert.difficulty
        ? String(cert.difficulty).charAt(0).toUpperCase() + String(cert.difficulty).slice(1)
        : 'Standard';
      const scoreLine = `★ 100% All-Correct Mastery  |  Score: ${cert.score}/${cert.totalQuestions} (${cert.percentage}%) • ${diffLabel}`;
      fitFontSize(ctx, scoreLine, 524, 14, 10.5, '700', bodyFont);
      const pillW = Math.min(552, ctx.measureText(scoreLine).width + 32);
      drawRoundedRect(ctx, centerX - pillW / 2, 428, pillW, 30, 15);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.fillText(scoreLine, centerX, 443.5);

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
    }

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
   */
  function encodeJpegBytesIntoLandscapePdf(jpegBytes, pixelWidth, pixelHeight, titleMeta) {
    const pdfW = 842;
    const pdfH = Number(((842 * pixelHeight) / pixelWidth).toFixed(2));
    const safeTitle = String(titleMeta || 'Qwise Certificate').replace(/[()\\]/g, '');

    const encoder = new TextEncoder();
    const chunks = [];
    let byteOffset = 0;
    const offsets = [0];

    function pushText(str) {
      const arr = encoder.encode(str);
      chunks.push(arr);
      byteOffset += arr.byteLength;
    }

    function pushBytes(arr) {
      chunks.push(arr);
      byteOffset += arr.byteLength;
    }

    pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    offsets[1] = byteOffset;
    pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets[2] = byteOffset;
    pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    offsets[3] = byteOffset;
    pushText(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] ` +
      `/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    offsets[4] = byteOffset;
    pushText(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushText('\nendstream\nendobj\n');

    const contentStream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encoder.encode(contentStream);
    offsets[5] = byteOffset;
    pushText(`5 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n`);
    pushBytes(contentBytes);
    pushText('endstream\nendobj\n');

    offsets[6] = byteOffset;
    pushText(`6 0 obj\n<< /Title (${safeTitle}) /Producer (Qwise 3D Certificate Engine) >>\nendobj\n`);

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
    await renderCertificateToCanvas(offscreen, cert, 2);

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

  async function shareCertificate(cert) {
    const filename = Lumina.buildCertificateFilename(cert);
    const shareTitle = `Qwise Certificate — ${cert.studentName}`;
    const shareText = cert.certType === 'mixed-challenge'
      ? `${cert.studentName} completed the ${cert.quizTitle} with ${cert.score}/${cert.totalQuestions} (${cert.percentage}%) & Thinking Ability: ${cert.thinkingShortLabel}!`
      : `${cert.studentName} achieved 100% All-Correct Mastery in ${cert.quizTitle}!`;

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
