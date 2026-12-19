import React, { useState, useEffect, useCallback } from 'react';
import { getPlacements, createPlacement } from '../services/placement.service';
import { getMentors } from '../../mentors/services/mentor.service';
import { usePermission } from '../../../hooks/usePermission';
import { useToast } from '../../../contexts/ToastContext';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { Modal } from '../../../components/common/Modal';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { FileUploader } from '../../../components/common/FileUploader';
import { Pagination } from '../../../components/common/Pagination';
import { PLACEMENT_TYPES, PLACEMENT_STATUSES, isDeptLeadRole } from '../../../constants';
import { Briefcase, PlusCircle, Building, DollarSign, FileText, ExternalLink } from 'lucide-react';

export const PlacementListPage = () => {
  const { can, role } = usePermission();
  const { showToast } = useToast();

  const [placements, setPlacements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [mentorFilter, setMentorFilter] = useState('');
  const [mentorOptions, setMentorOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [offerFile, setOfferFile] = useState(null);
  const [newPlacement, setNewPlacement] = useState({
    placementType: 'On-Campus',
    companyOrInstitution: '',
    designation: '',
    packageLpa: '',
    status: 'Selected'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPlacements = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getPlacements({
        type: typeFilter,
        mentorId: mentorFilter || undefined,
        ...(isDeptLeadRole(role) && !mentorFilter ? { scope: 'mentor' } : {}),
        page,
        limit: 10
      });
      setPlacements(res.data || []);
      setTotal(res.meta?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to fetch placement records', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [typeFilter, mentorFilter, page, role]);

  useEffect(() => {
    fetchPlacements();
  }, [fetchPlacements]);

  useEffect(() => {
    if (role !== 'Admin' && !isDeptLeadRole(role)) return;
    getMentors({ limit: 500 })
      .then((res) => {
        const list = (res.data || []).map((m) => ({
          value: String(m.id),
          label: `${m.first_name} ${m.last_name || ''}`.trim()
        }));
        setMentorOptions(list);
      })
      .catch(() => {});
  }, [role]);

  const handleSubmitPlacement = async (e) => {
    e.preventDefault();
    if (!newPlacement.companyOrInstitution) {
      showToast('Please specify Company or Institution name', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('placementType', newPlacement.placementType);
      formData.append('companyOrInstitution', newPlacement.companyOrInstitution);
      formData.append('designation', newPlacement.designation);
      if (newPlacement.packageLpa) formData.append('packageLpa', newPlacement.packageLpa);
      formData.append('status', newPlacement.status);
      if (offerFile) {
        formData.append('offerLetter', offerFile);
      }

      await createPlacement(formData);
      showToast('Placement offer recorded successfully!', 'success');
      setIsSubmitOpen(false);
      setOfferFile(null);
      setNewPlacement({
        placementType: 'On-Campus',
        companyOrInstitution: '',
        designation: '',
        packageLpa: '',
        status: 'Selected'
      });
      fetchPlacements();
    } catch (error) {
      showToast(error.message || 'Failed to record placement offer', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusVariant = {
    Selected: 'success',
    'In-Process': 'warning',
    Appeared: 'info'
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Placement & Higher Education Tracking</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Directory of campus recruitment offers, off-campus selections, internships, and higher study admits.
          </p>
        </div>
        {can('PLACEMENT_SUBMIT') && (
          <Button icon={PlusCircle} onClick={() => setIsSubmitOpen(true)}>
            Record Placement Offer
          </Button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className={`grid grid-cols-1 ${(role === 'Admin' || isDeptLeadRole(role)) ? 'sm:grid-cols-2' : ''} gap-4`}>
          <Select
            placeholder="All Placement Categories"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            options={PLACEMENT_TYPES.map((t) => ({ value: t, label: t }))}
          />
          {(role === 'Admin' || isDeptLeadRole(role)) && (
            <Select
              placeholder="All Mentors"
              value={mentorFilter}
              onChange={(e) => { setMentorFilter(e.target.value); setPage(1); }}
              options={mentorOptions}
            />
          )}
        </div>
      </div>

      {/* Placements Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs font-semibold uppercase tracking-wider">Loading Placement Records...</p>
        </div>
      ) : placements.length === 0 ? (
        <div className="p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 text-sm">
          No placement records match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {placements.map((plc) => (
            <div key={plc.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-md border border-brand-100">
                    {plc.placement_type}
                  </span>
                  <StatusBadge
                    status={plc.status}
                    variant={statusVariant[plc.status] || 'default'}
                  />
                </div>

                <div className="flex items-start gap-3 mt-2">
                  <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{plc.company_or_institution}</h3>
                    <p className="text-xs font-medium text-slate-600">{plc.designation || 'Trainee / Student'}</p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Student:</span>
                    <span className="font-semibold text-slate-800">{plc.student_first_name} {plc.student_last_name} ({plc.register_number})</span>
                  </div>
                  {plc.package_lpa && (
                    <div className="flex items-center justify-between font-medium">
                      <span>Package / CTC:</span>
                      <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        ₹{plc.package_lpa} LPA
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                {plc.offer_letter_url ? (
                  <a
                    href={plc.offer_letter_url.startsWith('http') ? plc.offer_letter_url : (window.location.pathname.startsWith('/mentor') && !plc.offer_letter_url.startsWith('/mentor') ? `/mentor${plc.offer_letter_url}` : plc.offer_letter_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Offer Letter</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 italic">No offer letter attached</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 10) || 1}
        totalItems={total}
        onPageChange={(p) => setPage(p)}
      />

      {/* Record Offer Modal */}
      <Modal isOpen={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} title="Record Placement / Higher Studies Offer" size="md">
        <form onSubmit={handleSubmitPlacement} className="space-y-4">
          <Select
            label="Placement Category *"
            value={newPlacement.placementType}
            onChange={(e) => setNewPlacement({ ...newPlacement, placementType: e.target.value })}
            options={PLACEMENT_TYPES.map((t) => ({ value: t, label: t }))}
          />

          <Input
            label="Company / Institution Name *"
            placeholder="e.g. Tata Consultancy Services (TCS) / IIT Madras"
            value={newPlacement.companyOrInstitution}
            onChange={(e) => setNewPlacement({ ...newPlacement, companyOrInstitution: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Designation / Role"
              placeholder="e.g. System Engineer"
              value={newPlacement.designation}
              onChange={(e) => setNewPlacement({ ...newPlacement, designation: e.target.value })}
            />
            <Input
              label="Package (CTC in LPA)"
              type="number"
              step="0.1"
              placeholder="e.g. 7.5"
              value={newPlacement.packageLpa}
              onChange={(e) => setNewPlacement({ ...newPlacement, packageLpa: e.target.value })}
            />
          </div>

          <Select
            label="Offer Status"
            value={newPlacement.status}
            onChange={(e) => setNewPlacement({ ...newPlacement, status: e.target.value })}
            options={PLACEMENT_STATUSES.map((s) => ({ value: s, label: s }))}
          />

          <FileUploader
            file={offerFile}
            onFileSelect={(file) => setOfferFile(file)}
            label="Upload Offer Letter (PDF / Image)"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsSubmitOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Record Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
