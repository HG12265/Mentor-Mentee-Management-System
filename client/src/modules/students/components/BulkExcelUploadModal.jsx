import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Modal } from '../../../components/common/Modal';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { isDeptLeadRole } from '../../../constants';
import { bulkImportStudents, bulkUploadPhotos } from '../services/student.service';
import { getDepartments } from '../../departments/services/department.service';
import { Download, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, FileText, Camera, Building2 } from 'lucide-react';
import { Avatar } from '../../../components/common/Avatar';

export const BulkExcelUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [isImporting, setIsImporting] = useState(false);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    getDepartments()
      .then((res) => {
        const list = res.data || [];
        setDepartments(list);
        const defaultDeptId = isDeptLeadRole(user?.role) && user?.profile?.department_id
          ? user.profile.department_id
          : (list[0]?.id || '');
        const deptObj = list.find((d) => String(d.id) === String(defaultDeptId)) || list[0];
        setSelectedDeptId(deptObj ? String(deptObj.id) : '');
        setSelectedCourseId(deptObj?.courses?.[0] ? String(deptObj.courses[0].id) : '');
      })
      .catch(() => {});
  }, [isOpen, user]);

  const currentDept = departments.find((d) => String(d.id) === String(selectedDeptId));
  const availableCourses = currentDept?.courses || [];
  const currentCourse = availableCourses.find((c) => String(c.id) === String(selectedCourseId));

  const handleDeptChange = (deptId) => {
    setSelectedDeptId(deptId);
    const deptObj = departments.find((d) => String(d.id) === String(deptId));
    setSelectedCourseId(deptObj?.courses?.[0] ? String(deptObj.courses[0].id) : '');
  };

  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        'Register Number': '710022104001',
        'Email Address': 'anand.s@periyar.edu',
        'First Name': 'Anand',
        'Last Name': 'Sharma',
        'Batch Year': '2024-2026',
        'Current Semester': 1,
        'Blood Group': 'O+',
        "Father's Name": 'Rajesh Sharma',
        "Mother's Name": 'Sunita Sharma',
        'Student Phone Number': '9876543210',
        'Parent / Guardian Contact Number': '9876501234',
        'Residential Address': '123 University Campus Road, Salem - 636011'
      },
      {
        'Register Number': '710022104002',
        'Email Address': 'kavitha.r@periyar.edu',
        'First Name': 'Kavitha',
        'Last Name': 'Rajan',
        'Batch Year': '2024-2026',
        'Current Semester': 1,
        'Blood Group': 'B+',
        "Father's Name": 'Rajan M',
        "Mother's Name": 'Lakshmi R',
        'Student Phone Number': '9123456789',
        'Parent / Guardian Contact Number': '9123409876',
        'Residential Address': '45 College Road, Salem - 636007'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students_Template');
    XLSX.writeFile(workbook, 'Student_Registration_Template.xlsx');
    showToast('Sample Excel template downloaded (12 student fields — dept & course selected above)!', 'success');
  };

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);

        if (json.length === 0) {
          showToast('Uploaded Excel file appears to be empty', 'error');
          setParsedData([]);
          return;
        }

        setParsedData(json);
        showToast(`Parsed ${json.length} student records from file!`, 'success');
      } catch (err) {
        showToast('Failed to parse Excel file. Please ensure it is a valid .xlsx or .csv file.', 'error');
      }
    };
    reader.readAsArrayBuffer(uploadedFile);
  };

  const handlePhotosUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingPhotos(true);
    try {
      const res = await bulkUploadPhotos(files);
      const returnedPhotoMap = res.data?.photoMap || {};

      setPhotoMap((prev) => ({ ...prev, ...returnedPhotoMap }));
      showToast(`Successfully uploaded & mapped ${Object.keys(returnedPhotoMap).length} student photos!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload student photos', 'error');
    } finally {
      setIsUploadingPhotos(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedDeptId || !selectedCourseId) {
      showToast('Please select a Department and Course first.', 'error');
      return;
    }
    if (parsedData.length === 0) {
      showToast('Please select and parse a valid Excel file first.', 'error');
      return;
    }

    setIsImporting(true);
    try {
      // Attach mapped photo URLs to student payload
      const preparedData = parsedData.map((row) => {
        const reg = row['Register Number'] || row.registerNumber || row.regNo;
        const photoUrl = photoMap[reg] || row.profileImageUrl || row.photoUrl || null;
        return { ...row, profileImageUrl: photoUrl };
      });

      const res = await bulkImportStudents(preparedData, {
        departmentId: parseInt(selectedDeptId),
        courseId: parseInt(selectedCourseId)
      });
      const { imported, skipped, errors } = res.data || {};

      showToast(`Import Completed: ${imported} imported, ${skipped} skipped.`, imported > 0 ? 'success' : 'error');

      if (errors && errors.length > 0) {
        console.warn('Import Warnings:', errors);
        if (skipped > 0 && imported === 0) {
          showToast(`Import Error: ${errors[0]}`, 'error');
        }
      }

      setFile(null);
      setParsedData([]);
      setPhotoMap({});
      onSuccess();
      onClose();
    } catch (err) {
      showToast(err.message || 'Failed to complete bulk student import', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Student Excel & Photo Registration" size="xl">
      <div className="space-y-6">
        {/* Step 1: Select Department & Course */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-[#000064]" />
            <span>Step 1: Select Target Department &amp; Course</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Department *"
              value={selectedDeptId}
              disabled={isDeptLeadRole(user?.role)}
              onChange={(e) => handleDeptChange(e.target.value)}
              options={departments.map((d) => ({ value: String(d.id), label: `${d.code} — ${d.name}` }))}
            />
            <Select
              label="Course *"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              options={
                availableCourses.length > 0
                  ? availableCourses.map((c) => ({ value: String(c.id), label: `${c.code} — ${c.name}` }))
                  : [{ value: '', label: 'No courses in this department' }]
              }
            />
          </div>
        </div>

        {/* Step 2: Download Template Banner */}
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-8 h-8 text-purple-600 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider">Step 2: Download 12-Field Excel Template</h4>
              <p className="text-xs text-purple-700 mt-0.5">
                Includes Register Number, Email, Name, Batch, Semester, Blood Group, Contacts &amp; Address (Department &amp; Course are applied from Step 1).
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={handleDownloadTemplate}
            className="bg-white border-purple-300 text-purple-700 hover:bg-purple-100 shrink-0 shadow-2xs"
          >
            Download Sample Excel
          </Button>
        </div>

        {/* Step 2 & 3: File Upload Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Step 2: Excel Upload */}
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center hover:border-brand-500 transition-colors bg-slate-50/50">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Step 2: Upload Student Excel Data</h4>
            <p className="text-xs text-slate-500 mt-1">Supports .xlsx, .xls, .csv</p>
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileUpload}
              className="mt-3 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer"
            />
          </div>

          {/* Step 3: Bulk Photo Upload */}
          <div className="border-2 border-dashed border-purple-300 rounded-xl p-5 text-center hover:border-purple-500 transition-colors bg-purple-50/30">
            <Camera className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider">Step 3: Bulk Upload Photos (Reg No Mapped)</h4>
            <p className="text-xs text-purple-600 mt-1">Name photos as <span className="font-mono font-bold">710022104001.jpg</span> etc.</p>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotosUpload}
              disabled={isUploadingPhotos}
              className="mt-3 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
            />
          </div>
        </div>

        {/* Live Preview Table */}
        {parsedData.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-600" />
                Parsed Records Preview ({parsedData.length} Students)
              </h4>
              <span className="text-[11px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                {Object.keys(photoMap).length} Photos Mapped
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Photo</th>
                    <th className="p-2.5">Reg Number</th>
                    <th className="p-2.5">Student Name</th>
                    <th className="p-2.5">Course / Sem</th>
                    <th className="p-2.5">Parents</th>
                    <th className="p-2.5">Contact Phone</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {parsedData.map((row, idx) => {
                    const reg = row['Register Number'] || row.registerNumber || row.regNo;
                    const firstName = row['First Name'] || row.firstName || '';
                    const lastName = row['Last Name'] || row.lastName || '';
                    const name = `${firstName} ${lastName}`.trim();
                    const course = currentCourse?.code || currentDept?.code || 'Selected Course';
                    const sem = row['Current Semester'] || row.currentSemester || row.semester || 1;
                    const father = row["Father's Name"] || row['Father Name'] || row.fatherName || '';
                    const mother = row["Mother's Name"] || row['Mother Name'] || row.motherName || '';
                    const phone = row['Student Phone Number'] || row['Student Phone'] || row.phone || '';
                    const mappedPhoto = photoMap[reg] || row.profileImageUrl || row.photoUrl;
                    const isValid = reg && firstName;

                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono text-slate-400">{idx + 1}</td>
                        <td className="p-2.5">
                          <Avatar name={name || 'Student'} src={mappedPhoto} size="sm" />
                        </td>
                        <td className="p-2.5 font-mono font-bold text-slate-900">{reg || 'MISSING'}</td>
                        <td className="p-2.5 font-semibold text-slate-800">{name || 'MISSING'}</td>
                        <td className="p-2.5 text-slate-600 font-medium">{course} (Sem {sem})</td>
                        <td className="p-2.5 text-slate-600">{father || mother ? `${father} / ${mother}` : '-'}</td>
                        <td className="p-2.5 font-mono text-slate-600">{phone || '-'}</td>
                        <td className="p-2.5">
                          {isValid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" /> Valid
                              {mappedPhoto && <span className="ml-1 text-purple-600">🖼️ Photo</span>}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertCircle className="w-3 h-3" /> Missing Reg No / Name
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="outline" onClick={onClose} disabled={isImporting}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmImport}
            isLoading={isImporting}
            disabled={parsedData.length === 0}
            className="shadow-sm"
          >
            Confirm & Import {parsedData.length} Students
          </Button>
        </div>
      </div>
    </Modal>
  );
};
