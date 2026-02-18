
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Project, WorkPackage, ResourceCost } from '../types';

const COLORS = {
  primary: [0, 76, 91] as [number, number, number], // Petrol
  accent: [160, 201, 109] as [number, number, number], // Green
  secondary: [198, 219, 218] as [number, number, number],
  text: [30, 41, 59] as [number, number, number]
};

const addHeader = (doc: jsPDF, project: Project) => {
  const headerHeight = 18; // Schmalere Leiste
  const boxWidth = 14;
  const boxHeight = 10;
  const boxX = 15;
  const boxY = 4;

  // 1. Header Leiste in Petrol
  doc.setFillColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.rect(0, 0, 210, headerHeight, 'F');
  
  // 2. CAG Branding (Links)
  // Grünes Feld
  doc.setFillColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
  doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 1, 1, 'F');
  
  // CAG Text - Vertikal und Horizontal zentriert im grünen Feld
  doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.setFont('helvetica', 'bold');
  // Schriftgrad um 5pt erhöht (vorher 10, jetzt 15)
  doc.setFontSize(15);
  // Berechnung: Box Mitte X = boxX + boxWidth/2. Box Mitte Y = boxY + boxHeight/2. 
  // Baseline-Korrektur für Text angepasst auf größeren Font
  doc.text('CAG', boxX + (boxWidth / 2), boxY + (boxHeight / 2) + 1.75, { align: 'center' });
  
  // "Projects" Text neben dem Feld
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text('Projects', boxX + boxWidth + 3, boxY + (boxHeight / 2) + 1.5);
  
  // 3. Projekt-Info (Rechts oben)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text((project.name || 'UNBENANNTES PROJEKT').toUpperCase(), 195, 8, { align: 'right' });
  
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 200, 200);
  doc.text(`Projektleiter*in: ${project.manager || 'Nicht angegeben'}`, 195, 13, { align: 'right' });
};

const addFooter = (doc: jsPDF) => {
  const pageCount = doc.getNumberOfPages();
  doc.setFontSize(7);
  doc.setTextColor(150);
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Generiert am ${new Date().toLocaleString()} | Seite ${i} von ${pageCount}`, 105, 285, { align: 'center' });
    doc.text('Erstellt mit CAG Projects (Management Standard Edition)', 105, 292, { align: 'center' });
  }
};

const addMainHeading = (doc: jsPDF, title: string, y: number = 32) => {
  doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title.toUpperCase(), 15, y);
};

export const exportWorthiness = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Projektwürdigkeitsanalyse');
  
  const score = project.worthiness.reduce((acc, c) => acc + c.score, 0);
  const isWorthProject = score >= 18;

  doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Bewertungsergebnis', 15, 45);
  
  doc.setFillColor(245, 245, 245);
  doc.rect(15, 50, 180, 26, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Betroffene Abteilungen: ${project.affectedDepartments || '-'}`, 20, 58);
  doc.text(`Gesamt-Score: ${score} / 30 Punkten`, 20, 64);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Empfehlung: ${isWorthProject ? 'DURCHFÜHRUNG ALS PROJEKT' : 'DURCHFÜHRUNG ALS LINIENAUFGABE'}`, 20, 71);

  autoTable(doc, {
    startY: 82,
    head: [['Kriterium', 'Punkte', 'Begründung / Notizen']],
    body: project.worthiness.map(c => [c.label, c.score.toString(), c.note || '']),
    headStyles: { fillColor: COLORS.primary },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 'auto' }
    },
    styles: { fontSize: 9 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Wuerdigkeitsanalyse.pdf`);
};

export const exportChangeAnalysis = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Change-Bedarfs-Analyse');
  
  const score = project.changeAnalysis.reduce((acc, c) => acc + c.score, 0);
  let level = 'Gering';
  if (score >= 12 && score <= 18) level = 'Gegeben';
  if (score > 18) level = 'Hoch';

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Gesamtbewertung Change-Impact', 15, 45);
  
  doc.setFillColor(245, 245, 245);
  doc.rect(15, 50, 180, 20, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Gesamt-Score: ${score} / 21 Punkten`, 20, 58);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Einschätzung: ${level.toUpperCase()}ER BEDARF`, 20, 65);

  autoTable(doc, {
    startY: 75,
    head: [['Dimension / Kriterium', 'Pkt.', 'Gewählte Ausprägung', 'Notiz']],
    body: project.changeAnalysis.map(c => [
      c.label, 
      c.score.toString(), 
      c.options[c.score - 1],
      c.note || ''
    ]),
    headStyles: { fillColor: COLORS.primary },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 15, halign: 'center' },
      2: { cellWidth: 50 },
      3: { cellWidth: 'auto' }
    },
    styles: { fontSize: 8 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Change_Analyse.pdf`);
};

export const exportContext = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Kontext & Abgrenzung');

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Abgrenzung (Negativ-Scope)', 15, 45);
  
  autoTable(doc, {
    startY: 50,
    head: [['Dimension', 'Details']],
    body: [
      ['Zeitlich', project.contextAnalysis.abgrenzung.zeitlich.join('\n') || '-'],
      ['Sachlich', project.contextAnalysis.abgrenzung.sachlich.join('\n') || '-'],
      ['Sozial', project.contextAnalysis.abgrenzung.sozial.join('\n') || '-']
    ],
    headStyles: { fillColor: COLORS.primary },
    styles: { fontSize: 9 }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 12;
  doc.setFont('helvetica', 'bold');
  doc.text('Umfeld & Kontext (Abhängigkeiten)', 15, finalY);
  
  autoTable(doc, {
    startY: finalY + 5,
    head: [['Dimension', 'Details']],
    body: [
      ['Zeitlich', project.contextAnalysis.kontext.zeitlich.join('\n') || '-'],
      ['Sachlich', project.contextAnalysis.kontext.sachlich.join('\n') || '-'],
      ['Sozial', project.contextAnalysis.kontext.sozial.join('\n') || '-']
    ],
    headStyles: { fillColor: COLORS.accent, textColor: COLORS.primary },
    styles: { fontSize: 9 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Kontextanalyse.pdf`);
};

export const exportCharter = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Projektauftrag');
  
  autoTable(doc, {
    startY: 42,
    body: [
      ['Projektname', project.name || 'Unbenannt'],
      ['Auftraggeber*in', project.client || 'Nicht angegeben'],
      ['Projektleiter*in', project.manager || 'Nicht angegeben'],
      ['Zeitraum', `${project.startDate} bis ${project.endDate || 'offen'}`]
    ],
    theme: 'striped',
    styles: { fontSize: 10, cellPadding: 4 }
  });

  const yAfterMeta = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Meilensteine & Ressourcen', 15, yAfterMeta);

  autoTable(doc, {
    startY: yAfterMeta + 5,
    head: [['Art', 'Beschreibung', 'Wert / Termin']],
    body: [
      ['Start-Event', project.charter.startEvent || '-', 'Beginn'],
      ['End-Inhalt', project.charter.contentEndEvent || '-', 'Geplant'],
      ['End-Formal', project.charter.formalEndEvent || '-', 'Abnahme'],
      ...project.charter.resourcesCosts.map(c => ['Ressource', c.description, `${c.amount.toLocaleString()} €`])
    ],
    headStyles: { fillColor: COLORS.primary },
    styles: { fontSize: 9 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Projektauftrag.pdf`);
};

export const exportStakeholders = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Stakeholder-Analyse');

  autoTable(doc, {
    startY: 42,
    head: [['Name', 'Rolle', 'Einfluss', 'Interesse', 'Einstellung', 'Notizen']],
    body: project.stakeholders.map(s => [
      s.name, 
      s.role, 
      s.influence, 
      s.interest, 
      s.attitude,
      s.notes || ''
    ]),
    headStyles: { fillColor: COLORS.primary },
    styles: { fontSize: 8 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Stakeholder.pdf`);
};

export const exportWBS = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Projektstrukturplan');

  const tableBody: any[] = [];
  tableBody.push([{ content: '1. ' + (project.name || 'Gesamtprojekt'), colSpan: 4, styles: { fillColor: COLORS.primary, textColor: [255,255,255], fontStyle: 'bold' } }]);

  const categories = project.wbs.filter(w => w.type === 'category');
  categories.forEach((cat, catIdx) => {
    const catNumber = `1.${catIdx + 1}`;
    tableBody.push([
      { content: catNumber, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
      { content: cat.title, colSpan: 3, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }
    ]);

    const tasks = project.wbs.filter(w => w.parentId === cat.id);
    tasks.forEach((task, taskIdx) => {
      const taskNumber = task.manualId || `${catNumber}.${taskIdx + 1}`;
      tableBody.push([
        '',
        taskNumber,
        task.isMilestone ? '(*) ' + task.title : task.title,
        task.estimatedHours + 'h'
      ]);
    });
  });

  autoTable(doc, {
    startY: 42,
    head: [['Level', 'ID', 'Bezeichnung / Arbeitspaket', 'Aufwand']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: COLORS.primary },
    styles: { fontSize: 9 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Strukturplan.pdf`);
};

export const exportWorkPackageSpecs = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Arbeitspaket-Spezifikationen');

  let currentY = 45;
  const tasks = project.wbs.filter(w => w.type === 'task');

  tasks.forEach((task, idx) => {
    if (currentY > 230) {
      doc.addPage();
      addHeader(doc, project);
      currentY = 32;
    }

    doc.setFillColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
    doc.rect(15, currentY, 180, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`AP: ${task.manualId || ''} ${task.title}`, 20, currentY + 4.5);
    
    currentY += 10;
    autoTable(doc, {
      startY: currentY,
      body: [
        ['Inhalt', task.specContent || '-'],
        ['Nicht-Inhalt', task.specOut || '-'],
        ['Ergebnisse', task.specResults || '-'],
        ['Fortschritt', `${task.progressPercent || 0}%`]
      ],
      columnStyles: {
        0: { cellWidth: 40, fontStyle: 'bold', fillColor: [245, 245, 245] },
        1: { cellWidth: 140 }
      },
      styles: { fontSize: 8 },
      margin: { left: 15 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_AP_Spezifikationen.pdf`);
};

export const exportRisks = (project: Project) => {
  const doc = new jsPDF();
  addHeader(doc, project);
  addMainHeading(doc, 'Risikoanalyse');

  autoTable(doc, {
    startY: 42,
    head: [['Risiko', 'EW', 'AW', 'Index', 'Maßnahme', 'Owner']],
    body: project.risks.map(r => [
      r.description, 
      r.probability, 
      r.impact, 
      (r.probability * r.impact).toString(),
      r.mitigation,
      r.owner
    ]),
    headStyles: { fillColor: COLORS.primary },
    styles: { fontSize: 9 }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Risikoanalyse.pdf`);
};

export const exportHandbook = (project: Project) => {
  const doc = new jsPDF();
  
  // Title Page
  doc.setFillColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  doc.rect(0, 0, 210, 297, 'F');
  
  // Branding auf Title Page
  const boxX = 20;
  const boxY = 30;
  const boxW = 40;
  const boxH = 30;
  doc.setFillColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
  doc.roundedRect(boxX, boxY, boxW, boxH, 2, 2, 'F');
  
  doc.setTextColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
  // Schriftgrad um 5pt erhöht (vorher 28, jetzt 33)
  doc.setFontSize(33);
  // Baseline-Korrektur leicht angepasst
  doc.text('CAG', boxX + (boxW/2), boxY + (boxH/2) + 4, { align: 'center' });
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(50);
  doc.setFont('helvetica', 'bold');
  doc.text('PROJEKT-', 105, 120, { align: 'center' });
  doc.text('HANDBUCH', 105, 145, { align: 'center' });
  
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text((project.name || 'UNBENANNTES PROJEKT').toUpperCase(), 105, 170, { align: 'center' });
  
  doc.setFontSize(11);
  doc.text(`Erstellt von: ${project.manager || 'Unbekannt'}`, 105, 240, { align: 'center' });
  doc.text(`${new Date().toLocaleDateString('de-DE')}`, 105, 250, { align: 'center' });

  // Struktur Seite
  doc.addPage();
  addHeader(doc, project);
  addMainHeading(doc, 'Projektstruktur');
  
  const wbsBody: any[] = [];
  project.wbs.filter(e => e.type === 'category').forEach((cat, idx) => {
    wbsBody.push([{ content: `1.${idx+1} ${cat.title}`, colSpan: 3, styles: { fillColor: [240,240,240], fontStyle: 'bold' } }]);
    project.wbs.filter(t => t.parentId === cat.id).forEach((task, tIdx) => {
      wbsBody.push(['', task.manualId || `1.${idx+1}.${tIdx+1}`, task.title]);
    });
  });

  autoTable(doc, {
    startY: 42,
    head: [['', 'ID', 'Element']],
    body: wbsBody,
    headStyles: { fillColor: COLORS.primary }
  });

  addFooter(doc);
  doc.save(`${project.name || 'Projekt'}_Handbuch.pdf`);
};
