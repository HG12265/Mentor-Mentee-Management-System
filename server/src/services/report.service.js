import PdfPrinter from 'pdfmake';

// ─── Fonts (Helvetica — built into pdfmake, no external files) ──────────────
const fonts = {
  Roboto: {
    normal:      'Helvetica',
    bold:        'Helvetica-Bold',
    italics:     'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique'
  }
};

// ─── Design Tokens ────────────────────────────────────────────────────────────
const NAVY       = '#000064';
const NAVY_LITE  = '#0000A0';
const WHITE      = '#FFFFFF';
const SLATE      = '#1e293b';
const GRAY       = '#64748b';
const GRAY_LITE  = '#94a3b8';
const BG_LIGHT   = '#f8fafc';
const BG_BLUE    = '#EEF2FF';
const BORDER     = '#CBD5E1';
const GREEN      = '#15803d';
const RED        = '#dc2626';
const AMBER      = '#b45309';
const TEAL       = '#0e7490';

const BLUE_SOFT  = '#93C5FD'; // light blue for header text on navy
const BLUE_MID   = '#BFDBFE';

// ─── Utilities ────────────────────────────────────────────────────────────────
const NA  = '—';
const fmt = (v) => (v !== null && v !== undefined && String(v).trim() !== '') ? String(v).trim() : NA;

const ratingColor = (r) =>
  ({ Excellent: GREEN, Good: TEAL, Average: AMBER, Poor: RED })[r] || GRAY;

// ─── Section Banner ───────────────────────────────────────────────────────────
// Simple, reliable: a full-width table cell with navy fill
const sectionBanner = (num, title, subtitle) => ({
  table: {
    widths: ['*'],
    body: [[
      {
        stack: [
          {
            text: [
              { text: `${num}.  `, color: BLUE_SOFT, bold: true, fontSize: 9 },
              { text: title.toUpperCase(), color: WHITE, bold: true, fontSize: 9 },
              subtitle
                ? { text: `     ${subtitle}`, color: BLUE_MID, fontSize: 7, italics: true }
                : { text: '' }
            ]
          }
        ],
        fillColor: NAVY,
        margin: [10, 7, 10, 7]
      }
    ]]
  },
  layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
  margin: [0, 14, 0, 0]
});

// ─── Cell helpers ─────────────────────────────────────────────────────────────
const hCell = (t) => ({
  text: String(t), bold: true, fontSize: 7.5,
  color: WHITE, fillColor: NAVY,
  alignment: 'center', margin: [3, 5, 3, 5]
});

const hCellL = (t) => ({
  text: String(t), bold: true, fontSize: 7.5,
  color: WHITE, fillColor: NAVY,
  alignment: 'left', margin: [6, 5, 3, 5]
});

const dCell = (t, opts = {}) => ({
  text: fmt(t),
  fontSize: 7.5,
  color: opts.color || SLATE,
  bold: opts.bold || false,
  alignment: opts.center ? 'center' : (opts.right ? 'right' : 'left'),
  margin: [opts.center || opts.right ? 3 : 6, 4, 3, 4],
  fillColor: opts.fill || null
});

const lCell = (t) => ({
  text: String(t), bold: true, fontSize: 7.5,
  color: GRAY, fillColor: BG_LIGHT, margin: [6, 5, 4, 5]
});

const vCell = (t, opts = {}) => ({
  text: fmt(t), fontSize: 7.5,
  color: opts.color || SLATE, bold: opts.bold || false,
  margin: [6, 5, 4, 5], fillColor: opts.fill || null
});

const emptyRow = (msg, cols) => [
  {
    text: msg, fontSize: 7.5, italics: true, color: GRAY_LITE,
    colSpan: cols, alignment: 'center', margin: [0, 10, 0, 10]
  },
  ...Array(cols - 1).fill({})
];

// Alternating fill helper
const af = (i) => i % 2 === 1 ? BG_LIGHT : null;

// ─── Table Layout ─────────────────────────────────────────────────────────────
const TL = {
  hLineWidth: (i, node) =>
    (i === 0 || i === 1 || i === node.table.body.length) ? 1 : 0.5,
  vLineWidth: () => 0.5,
  hLineColor: () => BORDER,
  vLineColor: () => BORDER
};

// ─── Divider ─────────────────────────────────────────────────────────────────
const divider = (m = [0, 4, 0, 4]) => ({
  canvas: [{ type: 'line', x1: 0, y1: 0, x2: 535, y2: 0, lineWidth: 0.5, lineColor: BORDER }],
  margin: m
});

// ═════════════════════════════════════════════════════════════════════════════
class ReportService {
  constructor() {
    this.printer = new PdfPrinter(fonts);
  }

  generateStudentProfilePdf(
    student,
    counsellingSessions,
    achievements,
    placements,
    academicMarks,
    attendance,
    observations
  ) {
    const studentName = `${student.first_name || ''} ${student.last_name || ''}`.trim();
    const mentorName  = student.mentor_name || 'Not Assigned';
    const regNo       = student.register_number || 'N/A';
    const dept        = student.department_name || 'Computer Science';
    const course      = student.course || 'MCA';
    const sem         = student.current_semester || 1;
    const year        = Math.ceil(sem / 2);
    const learnerCat  = student.learner_category || 'Normal';
    const acYear      = `${new Date().getFullYear() - 1}-${String(new Date().getFullYear()).slice(-2)}`;

    // ── COVER HEADER ──────────────────────────────────────────────────────────
    const coverHeader = {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              {
                text: 'PERIYAR UNIVERSITY',
                fontSize: 15, bold: true, color: WHITE, alignment: 'center'
              },
              {
                text: 'Salem – 636 011, Tamil Nadu, India',
                fontSize: 7.5, color: BLUE_SOFT, alignment: 'center', margin: [0, 2, 0, 4]
              },
              {
                canvas: [{
                  type: 'line', x1: 120, y1: 0, x2: 415, y2: 0,
                  lineWidth: 0.5, lineColor: BLUE_MID
                }]
              },
              {
                text: `DEPARTMENT OF ${dept.toUpperCase()}`,
                fontSize: 8.5, bold: true, color: BLUE_MID,
                alignment: 'center', margin: [0, 4, 0, 2]
              },
              {
                text: 'NAAC Accredited  "A++"  Grade Institution',
                fontSize: 7, color: BLUE_SOFT, alignment: 'center', italics: true
              }
            ],
            fillColor: NAVY,
            margin: [20, 14, 20, 14]
          }
        ]]
      },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
      margin: [0, 0, 0, 6]
    };

    // ── TITLE CARD ────────────────────────────────────────────────────────────
    const titleCard = {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              {
                text: 'STUDENT MENTEE RECORD BOOK',
                fontSize: 14, bold: true, color: NAVY, alignment: 'center'
              },
              {
                text: `Academic Year ${acYear}  ·  ${course}  –  Department of ${dept}`,
                fontSize: 8, color: GRAY, alignment: 'center', margin: [0, 4, 0, 0]
              }
            ],
            fillColor: BG_BLUE,
            margin: [10, 14, 10, 14]
          }
        ]]
      },
      layout: {
        hLineWidth: () => 1.5, vLineWidth: () => 1.5,
        hLineColor: () => NAVY,  vLineColor: () => NAVY
      },
      margin: [0, 0, 0, 4]
    };

    // ── IDENTITY STRIP ────────────────────────────────────────────────────────
    const identityStrip = {
      table: {
        widths: ['25%', '25%', '25%', '25%'],
        body: [
          [
            { text: 'STUDENT NAME',    fontSize: 6.5, bold: true, color: GRAY, alignment: 'center', fillColor: BG_LIGHT, margin: [4, 5, 4, 2] },
            { text: 'REGISTER NUMBER', fontSize: 6.5, bold: true, color: GRAY, alignment: 'center', fillColor: BG_LIGHT, margin: [4, 5, 4, 2] },
            { text: 'BATCH YEAR',      fontSize: 6.5, bold: true, color: GRAY, alignment: 'center', fillColor: BG_LIGHT, margin: [4, 5, 4, 2] },
            { text: 'ASSIGNED MENTOR', fontSize: 6.5, bold: true, color: GRAY, alignment: 'center', fillColor: BG_LIGHT, margin: [4, 5, 4, 2] }
          ],
          [
            { text: studentName, fontSize: 9, bold: true, color: NAVY, alignment: 'center', margin: [4, 4, 4, 8] },
            { text: regNo,       fontSize: 9, bold: true, color: NAVY, alignment: 'center', margin: [4, 4, 4, 8] },
            { text: fmt(student.batch_year), fontSize: 9, bold: true, color: NAVY, alignment: 'center', margin: [4, 4, 4, 8] },
            { text: mentorName,  fontSize: 9, bold: true, color: NAVY, alignment: 'center', margin: [4, 4, 4, 8] }
          ]
        ]
      },
      layout: TL,
      margin: [0, 0, 0, 0]
    };

    // ── SECTION 1: Personal Details ───────────────────────────────────────────
    const personalTable = {
      table: {
        widths: ['22%', '28%', '22%', '28%'],
        body: [
          [lCell('Student Full Name'),       { ...vCell(studentName, { bold: true }), colSpan: 3 }, {}, {}],
          [lCell('Register Number'),          vCell(regNo, { bold: true, color: NAVY }),
           lCell('Course / Programme'),       vCell(course)],
          [lCell('Year & Semester'),          vCell(`Year ${year}  ·  Semester ${sem}`),
           lCell('Batch Year'),               vCell(fmt(student.batch_year))],
          [lCell('Mobile Number'),            vCell(student.phone),
           lCell('Email Address'),            vCell(student.email)],
          [lCell("Father's Name"),            vCell(student.father_name),
           lCell("Mother's Name"),            vCell(student.mother_name)],
          [lCell('Parent Contact'),           vCell(student.parent_phone),
           lCell('Blood Group'),              vCell(student.blood_group)],
          [lCell('Residential Address'),      { ...vCell(student.address), colSpan: 3 }, {}, {}],
          [lCell('Assigned Faculty Mentor'),  { ...vCell(mentorName, { bold: true, color: NAVY }), colSpan: 3 }, {}, {}]
        ]
      },
      layout: TL,
      margin: [0, 4, 0, 0]
    };

    // ── SECTION 2: Academic Performance ──────────────────────────────────────
    const buildAcademicTable = () => {
      if (!academicMarks || academicMarks.length === 0) {
        return { table: { widths: ['*'], body: [[{ text: 'No academic records entered yet.', fontSize: 7.5, italics: true, color: GRAY_LITE, alignment: 'center', margin: [0, 10] }]] }, layout: TL };
      }
      return {
        table: {
          widths: ['15%', '13%', '13%', '17%', '14%', '28%'],
          body: [
            [hCell('Semester'), hCell('Grade'), hCell('CGPA'), hCell('Percentage'), hCell('Arrears'), hCellL('Arrear Subjects')],
            ...academicMarks.map((m, i) => {
              const pct = parseFloat(m.percentage || 0);
              const pctColor = pct >= 75 ? GREEN : pct >= 50 ? AMBER : RED;
              return [
                dCell(`Semester ${m.semester_no}`, { center: true, fill: af(i) }),
                dCell(m.grade,  { center: true, fill: af(i) }),
                dCell(m.cgpa,   { center: true, fill: af(i) }),
                { text: pct ? `${pct.toFixed(1)}%` : NA, fontSize: 7.5, bold: true, color: pctColor, alignment: 'center', margin: [3, 4], fillColor: af(i) },
                { text: String(m.arrear_count || 0), fontSize: 7.5, bold: true, color: m.arrear_count > 0 ? RED : GREEN, alignment: 'center', margin: [3, 4], fillColor: af(i) },
                dCell(m.arrear_subjects, { fill: af(i) })
              ];
            })
          ]
        },
        layout: TL,
        margin: [0, 4, 0, 0]
      };
    };

    // ── SECTION 3: Attendance ─────────────────────────────────────────────────
    const buildAttendanceTable = () => {
      if (!attendance || attendance.length === 0) {
        return { table: { widths: ['*'], body: [[{ text: 'No attendance records found.', fontSize: 7.5, italics: true, color: GRAY_LITE, alignment: 'center', margin: [0, 10] }]] }, layout: TL };
      }
      return {
        table: {
          widths: ['20%', '20%', '20%', '20%', '20%'],
          body: [
            [hCell('Semester'), hCell('Total Days'), hCell('Days Present'), hCell('Attendance %'), hCell('Status')],
            ...attendance.map((a, i) => {
              const pct = parseFloat(a.attendance_percentage || 0);
              const short = pct < 75;
              return [
                dCell(`Semester ${a.semester_no}`, { center: true, fill: af(i) }),
                dCell(a.total_working_days, { center: true, fill: af(i) }),
                dCell(a.days_present, { center: true, fill: af(i) }),
                { text: `${pct.toFixed(1)}%`, fontSize: 7.5, bold: true, color: short ? RED : GREEN, alignment: 'center', margin: [3, 4], fillColor: af(i) },
                { text: short ? 'SHORTAGE' : 'Regular', fontSize: 7, bold: true, color: WHITE, alignment: 'center', margin: [3, 4], fillColor: short ? RED : GREEN }
              ];
            })
          ]
        },
        layout: TL,
        margin: [0, 4, 0, 0]
      };
    };

    // ── SECTION 4: Achievements ────────────────────────────────────────────────
    const buildAchievementsTable = () => {
      const approved = (achievements || []).filter(a => a.verification_status === 'Approved');
      const rows = [[hCellL('Category'), hCellL('Event / Title'), hCell('Level'), hCell('Verified')]];
      if (approved.length === 0) {
        rows.push(emptyRow('No approved achievements recorded for this student.', 4));
      } else {
        approved.forEach((a, i) => rows.push([
          dCell(a.category, { fill: af(i) }),
          dCell(a.title, { fill: af(i) }),
          dCell(a.achievement_level, { center: true, fill: af(i) }),
          { text: 'Approved', fontSize: 7, bold: true, color: GREEN, alignment: 'center', margin: [3, 4], fillColor: af(i) }
        ]));
      }
      return { table: { widths: ['18%', '45%', '20%', '17%'], body: rows }, layout: TL, margin: [0, 4, 0, 0] };
    };

    // ── SECTION 5: Placements ─────────────────────────────────────────────────
    const buildPlacementTable = () => {
      if (!placements || placements.length === 0) {
        return { table: { widths: ['*'], body: [[{ text: 'No placement records found for this student.', fontSize: 7.5, italics: true, color: GRAY_LITE, alignment: 'center', margin: [0, 10] }]] }, layout: TL };
      }
      return {
        table: {
          widths: ['24%', '26%', '14%', '14%', '12%', '10%'],
          body: [
            [hCellL('Company / Institution'), hCellL('Role / Designation'), hCell('Type'), hCell('Package'), hCell('Status'), hCell('Year')],
            ...placements.map((p, i) => [
              dCell(p.company_or_institution, { fill: af(i) }),
              dCell(p.designation, { fill: af(i) }),
              dCell(p.placement_type, { center: true, fill: af(i) }),
              { text: p.package_lpa ? `${p.package_lpa} LPA` : NA, fontSize: 7.5, bold: !!p.package_lpa, color: p.package_lpa ? GREEN : GRAY, alignment: 'center', margin: [3, 4], fillColor: af(i) },
              dCell(p.status, { center: true, fill: af(i) }),
              dCell(p.offer_year || NA, { center: true, fill: af(i) })
            ])
          ]
        },
        layout: TL,
        margin: [0, 4, 0, 0]
      };
    };

    // ── SECTION 6: Learner Classification ────────────────────────────────────
    const learnerColor = learnerCat === 'Slow Learner' ? RED : learnerCat === 'Advanced Learner' ? GREEN : TEAL;
    const learnerBg    = learnerCat === 'Slow Learner' ? '#FFF1F2' : learnerCat === 'Advanced Learner' ? '#F0FDF4' : '#EFF6FF';
    const learnerSection = {
      table: {
        widths: ['30%', '70%'],
        body: [
          [
            lCell('Learner Classification'),
            {
              columns: [
                {
                  canvas: [{ type: 'rect', x: 0, y: 2, w: 8, h: 8, r: 2, color: learnerColor }],
                  width: 14
                },
                { text: learnerCat, fontSize: 9, bold: true, color: learnerColor }
              ],
              fillColor: learnerBg,
              margin: [6, 5, 4, 5]
            }
          ],
          [lCell('Mentor Remarks / Notes'), vCell(student.learner_notes || 'No specific remarks added by the assigned faculty mentor.')]
        ]
      },
      layout: TL,
      margin: [0, 4, 0, 0]
    };

    // ── SECTION 7: Counselling Sessions ──────────────────────────────────────
    const buildCounsellingSection = () => {
      if (!counsellingSessions || counsellingSessions.length === 0) {
        return [{
          table: { widths: ['*'], body: [[{ text: 'No counselling sessions have been logged for this student yet.', fontSize: 7.5, italics: true, color: GRAY_LITE, alignment: 'center', margin: [0, 10] }]] },
          layout: TL, margin: [0, 4, 0, 0]
        }];
      }

      const bySem = {};
      counsellingSessions.forEach(s => {
        const key = s.semester || 1;
        if (!bySem[key]) bySem[key] = [];
        bySem[key].push(s);
      });

      const content = [];
      Object.keys(bySem).sort((a, b) => +a - +b).forEach(sem => {
        const sessions = bySem[sem];
        content.push({
          columns: [
            { canvas: [{ type: 'rect', x: 0, y: 0, w: 3, h: 14, color: NAVY }], width: 8 },
            {
              text: `Semester ${sem}  —  ${sessions.length} Session${sessions.length > 1 ? 's' : ''} Recorded`,
              fontSize: 8, bold: true, color: NAVY, margin: [4, 2, 0, 0]
            }
          ],
          margin: [0, 6, 0, 3]
        });
        content.push({
          table: {
            widths: ['12%', '12%', '34%', '22%', '20%'],
            body: [
              [hCell('Date'), hCell('Category'), hCellL('Discussion Summary'), hCellL('Action Plan'), hCellL('Mentor Remarks')],
              ...sessions.map((s, i) => [
                dCell(s.session_date ? String(s.session_date).substring(0, 10) : NA, { center: true, fill: af(i) }),
                { text: fmt(s.category), fontSize: 7, bold: true, color: NAVY, alignment: 'center', margin: [2, 4], fillColor: af(i) },
                dCell(s.discussion_summary, { fill: af(i) }),
                dCell(s.action_plan, { fill: af(i) }),
                dCell(s.mentor_remarks, { fill: af(i) })
              ])
            ]
          },
          layout: TL, margin: [0, 0, 0, 4]
        });
      });
      return content;
    };

    // ── SECTION 8: Mentor Observations ───────────────────────────────────────
    const buildObservationsSection = () => {
      if (!observations || observations.length === 0) {
        return [{
          table: { widths: ['*'], body: [[{ text: 'No mentor observations recorded for this student.', fontSize: 7.5, italics: true, color: GRAY_LITE, alignment: 'center', margin: [0, 10] }]] },
          layout: TL, margin: [0, 4, 0, 0]
        }];
      }

      const content = [];
      observations.forEach((obs, idx) => {
        if (idx > 0) content.push({ text: '', margin: [0, 4] });
        content.push({
          columns: [
            { canvas: [{ type: 'rect', x: 0, y: 0, w: 3, h: 14, color: NAVY }], width: 8 },
            {
              text: `Semester ${obs.semester_no}  |  Academic Year: ${obs.academic_year || 'N/A'}`,
              fontSize: 8, bold: true, color: NAVY, margin: [4, 2, 0, 0]
            }
          ],
          margin: [0, 6, 0, 3]
        });

        const pc = (label, val) => [
          lCell(label),
          { text: fmt(val), fontSize: 8, bold: true, color: ratingColor(val), fillColor: null, margin: [6, 5, 4, 5] }
        ];

        content.push({
          columns: [
            {
              width: '50%',
              table: {
                widths: ['55%', '45%'],
                body: [
                  pc('Communication Skills', obs.communication_skills),
                  pc('Behaviour & Attitude', obs.behaviour),
                  pc('Discipline',           obs.discipline),
                  pc('Leadership Quality',   obs.leadership)
                ]
              },
              layout: TL, margin: [0, 0, 3, 0]
            },
            {
              width: '50%',
              table: {
                widths: ['55%', '45%'],
                body: [
                  pc('Programming Skills',  obs.programming_skills),
                  pc('Attendance Rating',   obs.attendance_rating),
                  pc('Class Participation', obs.participation),
                  pc('Overall Improvement', obs.overall_improvement)
                ]
              },
              layout: TL, margin: [3, 0, 0, 0]
            }
          ]
        });

        if (obs.mentor_remarks) {
          content.push({
            table: {
              widths: ['22%', '78%'],
              body: [[lCell('Mentor Remarks'), vCell(obs.mentor_remarks)]]
            },
            layout: TL, margin: [0, 4, 0, 0]
          });
        }
      });
      return content;
    };

    // ── SIGNATURE BLOCK ───────────────────────────────────────────────────────
    const signatureBlock = {
      table: {
        widths: ['*', 24, '*', 24, '*'],
        body: [[
          {
            stack: [
              { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 145, y2: 0, lineWidth: 0.8, lineColor: SLATE }] },
              { text: "Student's Signature", fontSize: 7, color: GRAY, margin: [0, 3, 0, 1] },
              { text: studentName, fontSize: 6.5, color: GRAY_LITE }
            ]
          },
          { text: '' },
          {
            stack: [
              { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 145, y2: 0, lineWidth: 0.8, lineColor: SLATE }] },
              { text: "Faculty Mentor's Signature", fontSize: 7, color: GRAY, margin: [0, 3, 0, 1] },
              { text: mentorName, fontSize: 6.5, color: GRAY_LITE }
            ]
          },
          { text: '' },
          {
            stack: [
              { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 145, y2: 0, lineWidth: 0.8, lineColor: SLATE }] },
              { text: 'Head of Department', fontSize: 7, color: GRAY, margin: [0, 3, 0, 1] },
              { text: `Dept. of ${dept}`, fontSize: 6.5, color: GRAY_LITE }
            ]
          }
        ]]
      },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
      margin: [0, 20, 0, 0]
    };

    // ── DOCUMENT DEFINITION ───────────────────────────────────────────────────
    const docDefinition = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [30, 38, 30, 40],

      // ─ Running Header (every page) ─
      header: (currentPage, pageCount) => ({
        table: {
          widths: ['*', 'auto'],
          body: [[
            {
              text: 'PERIYAR UNIVERSITY  ·  DEPT. OF COMPUTER SCIENCE  ·  STUDENT MENTEE RECORD BOOK',
              fontSize: 6.5, bold: true, color: BLUE_SOFT,
              margin: [30, 9, 10, 9]
            },
            {
              text: `Page ${currentPage} / ${pageCount}`,
              fontSize: 6.5, color: BLUE_MID,
              alignment: 'right', margin: [10, 9, 30, 9]
            }
          ]]
        },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0, fillColor: () => NAVY }
      }),

      // ─ Running Footer (every page) ─
      footer: () => ({
        columns: [
          {
            text: `Student: ${studentName}  |  Reg. No: ${regNo}  |  Mentor: ${mentorName}`,
            fontSize: 6, color: GRAY, margin: [30, 10, 0, 0]
          },
          {
            text: new Date().toLocaleString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            }),
            fontSize: 6, color: GRAY_LITE, alignment: 'right',
            margin: [0, 10, 30, 0]
          }
        ]
      }),

      content: [
        // ─ Cover ─
        coverHeader,
        titleCard,
        identityStrip,

        // ─ Section 1 ─
        sectionBanner('1', 'Personal & Family Details'),
        personalTable,

        // ─ Section 2 ─
        sectionBanner('2', 'Academic Performance', 'Semester-wise Marks, Grade & Arrear Details'),
        buildAcademicTable(),

        // ─ Section 3 ─
        sectionBanner('3', 'Attendance Record', 'Semester-wise Attendance Summary'),
        buildAttendanceTable(),

        // ─ Section 4 ─
        sectionBanner('4', 'Prizes & Achievements', 'Approved Co-Curricular & Extra-Curricular Achievements'),
        buildAchievementsTable(),

        // ─ Section 5 ─
        sectionBanner('5', 'Placement & Career Details', 'Campus / Off-Campus Recruitments & Higher Studies'),
        buildPlacementTable(),

        // ─ Section 6 ─
        sectionBanner('6', 'Learner Classification & Mentor Remarks'),
        learnerSection,

        // ─ Section 7 ─
        sectionBanner('7', 'Semester-wise Counselling Sessions', 'One-on-One Faculty Mentor Counselling Log'),
        ...buildCounsellingSection(),

        // ─ Section 8 ─
        sectionBanner('8', 'Mentor Observation Report', 'Behavioural & Academic Parameter Ratings'),
        ...buildObservationsSection(),

        // ─ Signatures ─
        { text: '', margin: [0, 10] },
        divider(),
        signatureBlock
      ],

      defaultStyle: {
        font: 'Roboto',
        fontSize: 7.5,
        color: SLATE,
        lineHeight: 1.2
      }
    };

    return this.printer.createPdfKitDocument(docDefinition);
  }

  generateCumulativeReportPdf(reportData) {
    const { meta = {}, summary = {}, courseBatchBreakdown = [], mentorSummary = [], students = [] } = reportData;

    const headerBanner = {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              { text: 'PERIYAR UNIVERSITY — SALEM', fontSize: 10, bold: true, color: BLUE_SOFT, alignment: 'center', margin: [0, 0, 0, 2] },
              { text: 'OVERALL CUMULATIVE MENTOR-MENTEE REPORT', fontSize: 13, bold: true, color: WHITE, alignment: 'center', margin: [0, 0, 0, 3] },
              {
                text: `Scope: ${fmt(meta.departmentName)}  |  Batch: ${fmt(meta.batchYear || 'All Batches')}  |  Course: ${fmt(meta.course || 'All Courses')}  |  Academic Year: ${fmt(meta.academicYear)}`,
                fontSize: 7.5,
                color: BLUE_MID,
                alignment: 'center'
              }
            ],
            fillColor: NAVY,
            margin: [12, 12, 12, 12]
          }
        ]]
      },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
      margin: [0, 0, 0, 10]
    };

    const kpiTable = {
      table: {
        widths: ['*', '*', '*', '*', '*', '*'],
        body: [
          [
            hCell('Total Students'),
            hCell('Assigned / Unassigned'),
            hCell('Faculty Mentors'),
            hCell('Counselling Sessions'),
            hCell('Approved Achv. / Certs'),
            hCell('Placements (Selected)')
          ],
          [
            dCell(String(summary.totalStudents ?? 0), { center: true, bold: true, color: NAVY }),
            dCell(`${summary.assignedStudents ?? 0} / ${summary.unassignedStudents ?? 0}`, { center: true, bold: true }),
            dCell(String(summary.totalMentors ?? 0), { center: true, bold: true }),
            dCell(String(summary.totalCounsellingSessions ?? 0), { center: true, bold: true, color: TEAL }),
            dCell(`${summary.approvedAchievements ?? 0} / ${summary.totalCertificates ?? 0}`, { center: true, bold: true, color: GREEN }),
            dCell(`${summary.totalPlacements ?? 0} (${summary.selectedPlacements ?? 0})`, { center: true, bold: true, color: GREEN })
          ],
          [
            hCell('Normal Learners'),
            hCell('Slow Learners'),
            hCell('Advanced Learners'),
            hCell('Avg Attendance %'),
            hCell('Avg CGPA'),
            hCell('Total Arrears')
          ],
          [
            dCell(String(summary.normalLearners ?? 0), { center: true }),
            dCell(String(summary.slowLearners ?? 0), { center: true, bold: true, color: RED }),
            dCell(String(summary.advancedLearners ?? 0), { center: true, bold: true, color: GREEN }),
            dCell(summary.avgAttendance !== null && summary.avgAttendance !== undefined ? `${summary.avgAttendance}%` : NA, { center: true, bold: true }),
            dCell(summary.avgCgpa !== null && summary.avgCgpa !== undefined ? String(summary.avgCgpa) : NA, { center: true, bold: true }),
            dCell(String(summary.totalArrears ?? 0), { center: true, color: (summary.totalArrears || 0) > 0 ? RED : SLATE })
          ]
        ]
      },
      layout: TL
    };

    const courseRows = courseBatchBreakdown.length > 0
      ? courseBatchBreakdown.map((row, idx) => [
          dCell(row.batchYear, { center: true, fill: af(idx) }),
          dCell(row.courseKey, { bold: true, fill: af(idx) }),
          dCell(String(row.totalStudents), { center: true, bold: true, fill: af(idx) }),
          dCell(String(row.assignedStudents), { center: true, fill: af(idx) }),
          dCell(String(row.slowLearners), { center: true, color: row.slowLearners > 0 ? RED : SLATE, fill: af(idx) }),
          dCell(String(row.advancedLearners), { center: true, color: GREEN, fill: af(idx) }),
          dCell(String(row.counsellingSessions), { center: true, fill: af(idx) }),
          dCell(String(row.approvedAchievements), { center: true, fill: af(idx) }),
          dCell(String(row.placements), { center: true, fill: af(idx) }),
          dCell(row.avgAttendance !== null && row.avgAttendance !== undefined ? `${row.avgAttendance}%` : NA, { center: true, fill: af(idx) }),
          dCell(row.avgCgpa !== null && row.avgCgpa !== undefined ? String(row.avgCgpa) : NA, { center: true, fill: af(idx) })
        ])
      : [emptyRow('No course/batch breakdown records found.', 11)];

    const courseTable = {
      table: {
        headerRows: 1,
        widths: [52, 54, 38, 40, 34, 34, 46, 44, 44, 44, 38],
        body: [
          [
            hCell('Batch'),
            hCellL('Course'),
            hCell('Students'),
            hCell('Assigned'),
            hCell('Slow'),
            hCell('Adv.'),
            hCell('Sessions'),
            hCell('Achv.'),
            hCell('Placed'),
            hCell('Avg Att%'),
            hCell('Avg CGPA')
          ],
          ...courseRows
        ]
      },
      layout: TL
    };

    const mentorRows = mentorSummary.length > 0
      ? mentorSummary.map((m, idx) => [
          dCell(String(idx + 1), { center: true, fill: af(idx) }),
          dCell(m.mentorName, { bold: true, fill: af(idx) }),
          dCell(m.deptRole || 'Mentor', { center: true, fill: af(idx) }),
          dCell(m.departmentCode || m.departmentName, { center: true, fill: af(idx) }),
          dCell(String(m.filteredMentees), { center: true, bold: true, fill: af(idx) }),
          dCell(String(m.slowLearnerMentees), { center: true, color: m.slowLearnerMentees > 0 ? RED : SLATE, fill: af(idx) }),
          dCell(String(m.counsellingSessions), { center: true, fill: af(idx) }),
          dCell(String(m.approvedAchievements), { center: true, fill: af(idx) }),
          dCell(String(m.placements), { center: true, fill: af(idx) })
        ])
      : [emptyRow('No faculty mentor records found.', 9)];

    const mentorTable = {
      table: {
        headerRows: 1,
        widths: [24, '*', 75, 45, 50, 45, 52, 52, 50],
        body: [
          [
            hCell('#'),
            hCellL('Faculty Mentor'),
            hCell('Role'),
            hCell('Dept'),
            hCell('Mentees'),
            hCell('Slow'),
            hCell('Sessions'),
            hCell('Achv.'),
            hCell('Placed')
          ],
          ...mentorRows
        ]
      },
      layout: TL
    };

    const studentRows = students.length > 0
      ? students.map((st, idx) => [
          dCell(String(idx + 1), { center: true, fill: af(idx) }),
          dCell(st.register_number, { bold: true, fill: af(idx) }),
          dCell(`${st.first_name} ${st.last_name || ''}`.trim(), { fill: af(idx) }),
          dCell(`${st.course_key} (${st.batch_year})`, { center: true, fill: af(idx) }),
          dCell(st.mentor_name ? st.mentor_name.trim() : 'Unassigned', { fill: af(idx), color: st.mentor_name ? SLATE : RED }),
          dCell(st.learner_category || 'Normal', { center: true, fill: af(idx) }),
          dCell(String(st.counselling_count ?? 0), { center: true, fill: af(idx) }),
          dCell(st.avg_attendance !== null && st.avg_attendance !== undefined ? `${st.avg_attendance}%` : NA, { center: true, fill: af(idx) }),
          dCell(st.avg_cgpa !== null && st.avg_cgpa !== undefined ? String(st.avg_cgpa) : NA, { center: true, fill: af(idx) }),
          dCell(String(st.approved_achievements ?? 0), { center: true, fill: af(idx) }),
          dCell(String(st.placement_count ?? 0), { center: true, fill: af(idx) })
        ])
      : [emptyRow('No student records match the selected filters.', 11)];

    const studentTable = {
      table: {
        headerRows: 1,
        widths: [20, 68, '*', 64, 72, 48, 34, 38, 36, 32, 32],
        body: [
          [
            hCell('#'),
            hCellL('Reg. No'),
            hCellL('Student Name'),
            hCell('Course / Batch'),
            hCellL('Mentor'),
            hCell('Category'),
            hCell('Sess.'),
            hCell('Att%'),
            hCell('CGPA'),
            hCell('Achv.'),
            hCell('Plac.')
          ],
          ...studentRows
        ]
      },
      layout: TL
    };

    const docDefinition = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [28, 32, 28, 36],
      footer: (currentPage, pageCount) => ({
        columns: [
          {
            text: `Generated by ${fmt(meta.generatedBy)} (${fmt(meta.generatedByRole)})`,
            fontSize: 6.5,
            color: GRAY_LITE,
            margin: [28, 10, 0, 0]
          },
          {
            text: `Page ${currentPage} of ${pageCount}`,
            fontSize: 6.5,
            color: GRAY_LITE,
            alignment: 'center',
            margin: [0, 10, 0, 0]
          },
          {
            text: new Date().toLocaleString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
            }),
            fontSize: 6.5,
            color: GRAY_LITE,
            alignment: 'right',
            margin: [0, 10, 28, 0]
          }
        ]
      }),
      content: [
        headerBanner,
        sectionBanner('1', 'Cumulative Executive Summary', 'Overall Counts & Academic Averages'),
        kpiTable,
        sectionBanner('2', 'Course & Batch-Wise Cumulative Breakdown'),
        courseTable,
        sectionBanner('3', 'Faculty Mentor Workload & Activity Summary'),
        mentorTable,
        sectionBanner('4', 'Student-Wise Cumulative Data Register'),
        studentTable
      ],
      defaultStyle: {
        font: 'Roboto',
        fontSize: 7,
        color: SLATE,
        lineHeight: 1.18
      }
    };

    return this.printer.createPdfKitDocument(docDefinition);
  }

  generateReviewReportPdf({ review = {}, mentor = null, submission = null, entries = [] }) {
    const className = review.course || 'All Classes';
    const yearLabel = review.batch_year || review.academic_year || '—';

    const header = {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              { text: 'PERIYAR UNIVERSITY — SALEM', fontSize: 10, bold: true, color: BLUE_SOFT, alignment: 'center', margin: [0, 0, 0, 2] },
              { text: `${fmt(review.department_name || 'Department of Computer Science').toUpperCase()}`, fontSize: 9, bold: true, color: BLUE_MID, alignment: 'center', margin: [0, 0, 0, 4] },
              { text: `REVIEW ${review.review_number || 1} — ${fmt(review.title).toUpperCase()}`, fontSize: 13, bold: true, color: WHITE, alignment: 'center' }
            ],
            fillColor: NAVY,
            margin: [12, 12, 12, 12]
          }
        ]]
      },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0 },
      margin: [0, 0, 0, 12]
    };

    const metaTable = {
      table: {
        widths: [95, '*', 95, '*'],
        body: [
          [lCell('Class Name'), vCell(className, { bold: true }), lCell('Year / Batch'), vCell(yearLabel, { bold: true })],
          [lCell('Review Date'), vCell(review.review_date), lCell('Academic Year'), vCell(review.academic_year || '2025-2026')],
          [
            lCell('Guide / Mentor'),
            vCell(mentor ? `${mentor.first_name} ${mentor.last_name || ''}`.trim() : 'All Mentors', { bold: true }),
            lCell('Approval Status'),
            vCell(submission ? submission.status : '—', { bold: true, color: submission?.status === 'Approved' ? GREEN : (submission?.status === 'Rejected' ? RED : AMBER) })
          ]
        ]
      },
      layout: TL,
      margin: [0, 0, 0, 12]
    };

    const maxMarks = review.max_marks !== null && review.max_marks !== undefined ? Number(review.max_marks) : 100;
    const rows = entries.length > 0
      ? entries.map((e, idx) => [
          dCell(String(idx + 1), { center: true, fill: af(idx) }),
          dCell(e.register_number, { bold: true, fill: af(idx) }),
          dCell(`${e.first_name} ${e.last_name || ''}`.trim(), { fill: af(idx) }),
          dCell(e.attendance_status || 'Present', { center: true, bold: true, color: e.attendance_status === 'Absent' ? RED : GREEN, fill: af(idx) }),
          dCell(e.project_title || '—', { fill: af(idx) }),
          dCell(
            e.marks !== null && e.marks !== undefined ? `${e.marks} / ${maxMarks}` : '—',
            { center: true, bold: true, fill: af(idx) }
          )
        ])
      : [emptyRow('No mentee review entries recorded yet.', 6)];

    const entriesTable = {
      table: {
        headerRows: 1,
        widths: [28, 88, 120, 62, '*', 64],
        body: [
          [
            hCell('S.No'),
            hCellL('Reg No'),
            hCellL('Name of the Mentee'),
            hCell('Attendance'),
            hCellL('Title'),
            hCell('Mark Given')
          ],
          ...rows
        ]
      },
      layout: TL
    };

    const remarksBlock = submission?.hod_remarks
      ? {
          margin: [0, 12, 0, 0],
          table: {
            widths: ['*'],
            body: [[
              {
                stack: [
                  { text: 'HOD REMARKS', fontSize: 7.5, bold: true, color: NAVY, margin: [0, 0, 0, 3] },
                  { text: submission.hod_remarks, fontSize: 8, color: SLATE }
                ],
                fillColor: BG_LIGHT,
                margin: [10, 8, 10, 8]
              }
            ]]
          },
          layout: TL
        }
      : { text: '' };

    const signatureBlock = {
      margin: [0, 56, 0, 0],
      columns: [
        {
          width: '*',
          stack: [
            { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 180, y2: 0, lineWidth: 1, lineColor: SLATE }] },
            { text: 'Signature of the Guide', fontSize: 9, bold: true, color: SLATE, margin: [0, 6, 0, 2] },
            {
              text: mentor ? `${mentor.first_name} ${mentor.last_name || ''}`.trim() : '',
              fontSize: 7.5,
              color: GRAY
            }
          ]
        },
        { width: 40, text: '' },
        {
          width: '*',
          alignment: 'right',
          stack: [
            { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 180, y2: 0, lineWidth: 1, lineColor: SLATE }], alignment: 'right' },
            { text: 'Signature of the HOD', fontSize: 9, bold: true, color: SLATE, margin: [0, 6, 0, 2] },
            { text: fmt(review.department_name || 'Department of Computer Science'), fontSize: 7.5, color: GRAY }
          ]
        }
      ]
    };

    const docDefinition = {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [32, 32, 32, 36],
      footer: (currentPage, pageCount) => ({
        columns: [
          { text: `Review Report — ${fmt(review.title)}`, fontSize: 6.5, color: GRAY_LITE, margin: [32, 10, 0, 0] },
          { text: `Page ${currentPage} of ${pageCount}`, fontSize: 6.5, color: GRAY_LITE, alignment: 'center', margin: [0, 10, 0, 0] },
          {
            text: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            fontSize: 6.5,
            color: GRAY_LITE,
            alignment: 'right',
            margin: [0, 10, 32, 0]
          }
        ]
      }),
      content: [
        header,
        metaTable,
        entriesTable,
        remarksBlock,
        signatureBlock
      ],
      defaultStyle: {
        font: 'Roboto',
        fontSize: 8,
        color: SLATE,
        lineHeight: 1.25
      }
    };

    return this.printer.createPdfKitDocument(docDefinition);
  }
}

export default new ReportService();
