import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Modal } from '../../../components/common/Modal';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useToast } from '../../../contexts/ToastContext';
import { getStudents } from '../services/student.service';
import { uploadGalleyMarks } from '../../reports/services/report.service';
import { SEMESTERS } from '../../../constants';
import { FileSpreadsheet, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const GalleyUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [semesterNo, setSemesterNo] = useState(1);
  const [menteeRegSet, setMenteeRegSet] = useState(new Set());
  const [matchedRows, setMatchedRows] = useState([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [duplicates, setDuplicates] = useState([]);
  const [showDuplicatePopup, setShowDuplicatePopup] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    getStudents({ limit: 2000 })
      .then((res) => {
        const list = res.data || [];
        const set = new Set(
          list.map((s) => String(s.register_number || '').trim().toUpperCase()).filter(Boolean)
        );
        setMenteeRegSet(set);
      })
      .catch(() => {});
  }, [isOpen]);

  const resetState = () => {
    setMatchedRows([]);
    setSkippedCount(0);
    setDuplicates([]);
    setShowDuplicatePopup(false);
    setFileName('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });

        if (!json.length) {
          showToast('Uploaded galley Excel file is empty.', 'error');
          resetState();
          return;
        }

        const seenPairs = new Map();
        const dupMap = new Map();
        const myMenteeRows = [];
        let othersCount = 0;

        for (const r of json) {
          const regNo = String(r.reg_no ?? r.regNo ?? r['Register Number'] ?? '').trim().toUpperCase();
          const paperCode = String(r.p_code ?? r.paperCode ?? r['Paper Code'] ?? r['Subject Code'] ?? '').trim().toUpperCase();
          if (!regNo || !paperCode) continue;

          // Check duplicate subject code per reg_no
          const pairKey = `${regNo}::${paperCode}`;
          const count = (seenPairs.get(pairKey) || 0) + 1;
          seenPairs.set(pairKey, count);

          const isMyMentee = menteeRegSet.has(regNo);
          if (count > 1 && isMyMentee) {
            dupMap.set(pairKey, { regNo, paperCode, count });
          }

          if (isMyMentee) {
            myMenteeRows.push(r);
          } else {
            othersCount++;
          }
        }

        const dupList = Array.from(dupMap.values());
        setMatchedRows(myMenteeRows);
        setSkippedCount(othersCount);
        setDuplicates(dupList);

        if (dupList.length > 0) {
          setShowDuplicatePopup(true);
          showToast(`Duplicate subject code(s) detected! Please review the popup.`, 'error');
        } else {
          showToast(
            `Parsed galley: ${myMenteeRows.length} paper row(s) for registered students (${othersCount} unregistered rows skipped).`,
            'success'
          );
        }
      } catch {
        showToast('Failed to parse Excel galley file.', 'error');
        resetState();
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleConfirmUpload = async () => {
    if (duplicates.length > 0) {
      setShowDuplicatePopup(true);
      return;
    }
    if (matchedRows.length === 0) {
      showToast('No matching rows found for your assigned mentees in this galley.', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadGalleyMarks(parseInt(semesterNo), matchedRows);
      const info = res.data || {};
      showToast(
        `Uploaded Semester ${semesterNo} marks for ${info.updatedStudents || 0} student(s) (${info.totalPapersSaved || 0} papers)!`,
        'success'
      );
      resetState();
      onSuccess?.();
      onClose();
    } catch (error) {
      const serverDups = error?.response?.data?.duplicates;
      if (Array.isArray(serverDups) && serverDups.length > 0) {
        setDuplicates(serverDups);
        setShowDuplicatePopup(true);
      }
      showToast(error.message || 'Failed to upload galley marks', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={() => { resetState(); onClose(); }}
        title="Upload Result Galley (All Registered Students)"
        size="xl"
      >
        <div className="space-y-5">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 space-y-1">
            <p className="font-bold flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-700" />
              Galley Upload Rules (Admin)
            </p>
            <p>
              • Upload the university/department result galley (<code>reg_no</code>, <code>p_code</code>, <code>int_mark</code>, <code>ext_mark</code>, <code>total</code>, <code>result</code>).
            </p>
            <p>
              • Marks are uploaded for <strong>all {menteeRegSet.size} registered student(s)</strong> whose Register Number is in the portal; unregistered rows are skipped.
            </p>
            <p>
              • Duplicate paper/subject codes (<code>p_code</code>) for the same student are automatically blocked with an alert popup.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <Select
              label="Target Semester *"
              value={semesterNo}
              onChange={(e) => setSemesterNo(parseInt(e.target.value))}
              options={SEMESTERS}
            />

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-3 bg-slate-50">
              <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-brand-600" />
                Select Galley Excel (.xlsx, .xls, .csv)
              </label>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
              />
            </div>
          </div>

          {fileName && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="text-emerald-700 font-semibold block">Registered Student Paper Rows</span>
                <span className="text-lg font-bold text-emerald-900">{matchedRows.length}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-600 font-semibold block">Unregistered Rows Skipped</span>
                <span className="text-lg font-bold text-slate-800">{skippedCount}</span>
              </div>
              <div className={`p-3 rounded-lg border ${duplicates.length > 0 ? 'bg-rose-50 border-rose-200' : 'bg-blue-50 border-blue-200'}`}>
                <span className={`font-semibold block ${duplicates.length > 0 ? 'text-rose-700' : 'text-blue-700'}`}>
                  Duplicate Subject Codes
                </span>
                <span className={`text-lg font-bold ${duplicates.length > 0 ? 'text-rose-900' : 'text-blue-900'}`}>
                  {duplicates.length}
                </span>
              </div>
            </div>
          )}

          {matchedRows.length > 0 && (
            <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0">
                  <tr>
                    <th className="p-2.5">Reg No</th>
                    <th className="p-2.5">Name</th>
                    <th className="p-2.5">Paper Code</th>
                    <th className="p-2.5">Internal</th>
                    <th className="p-2.5">External</th>
                    <th className="p-2.5">Total</th>
                    <th className="p-2.5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {matchedRows.slice(0, 50).map((r, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-bold text-slate-900">{r.reg_no || r.regNo}</td>
                      <td className="p-2.5 text-slate-700">{r.name || '-'}</td>
                      <td className="p-2.5 font-mono font-bold text-[#000064]">{r.p_code || r.paperCode}</td>
                      <td className="p-2.5 font-mono">{r.int_mark ?? 0} / {r.int_max ?? 0}</td>
                      <td className="p-2.5 font-mono">{String(r.ext_mark ?? 0).trim()} / {r.ext_max ?? 0}</td>
                      <td className="p-2.5 font-mono font-bold">{r.total ?? 0} / {r.total_max ?? 100}</td>
                      <td className="p-2.5">
                        <StatusBadge
                          status={String(r.result || 'PASS').trim()}
                          variant={String(r.result || '').trim().toUpperCase() === 'PASS' ? 'success' : 'danger'}
                          size="sm"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => { resetState(); onClose(); }} disabled={isUploading}>
              Cancel
            </Button>
            <Button
              icon={CheckCircle2}
              onClick={handleConfirmUpload}
              isLoading={isUploading}
              disabled={matchedRows.length === 0 || duplicates.length > 0}
            >
              Upload Marks for Registered Students
            </Button>
          </div>
        </div>
      </Modal>

      {/* Duplicate Subject Code Alert Popup */}
      <Modal
        isOpen={showDuplicatePopup}
        onClose={() => setShowDuplicatePopup(false)}
        title="Duplicate Subject Code Detected!"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Duplicate paper/subject code(s) found in the galley!</p>
              <p className="mt-1 text-rose-700">
                Each subject code (<code>p_code</code>) must appear only once per student (<code>reg_no</code>). Please remove the duplicate row(s) in Excel and re-upload.
              </p>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
            {duplicates.map((d, idx) => (
              <div key={idx} className="p-2.5 flex items-center justify-between bg-white">
                <div>
                  <span className="font-mono font-bold text-slate-900">{d.regNo}</span>
                  <span className="mx-2 text-slate-400">·</span>
                  <span className="font-mono font-bold text-rose-700">{d.paperCode}</span>
                </div>
                <StatusBadge status={`Appears ${d.count}x`} variant="danger" size="sm" />
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={() => setShowDuplicatePopup(false)}>
              OK, Got It
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
