import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  Award,
  Briefcase,
  BookOpen,
  UserCheck,
  FileText,
  TrendingUp,
  MessageSquare,
  Shield,
  LogIn,
  Layers
} from 'lucide-react';
import api from '../../../services/api.service';

import periyarLogo from '../../../assets/periyar_logo.png';
import periyarSketch from '../../../assets/periyar_sketch.png';

export const HomePage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    students: 0,
    mentors: 0,
    batches: 0,
    achievements: 0,
    placements: 0
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    const fetchRealtimeStats = async () => {
      try {
        const res = await api.get('/api/v1/reports/public-stats');
        if (res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.warn('Failed to fetch public homepage stats:', err);
      } finally {
        setIsLoadingStats(false);
      }
    };
    fetchRealtimeStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans">
      {/* ── Official Periyar University Banner (Matching Screenshot) ── */}
      <header className="bg-white border-b-4 border-[#000064] shadow-xs py-4 sm:py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

          {/* Left: Periyar University Official Seal Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <img
              src={periyarLogo}
              alt="Periyar University Seal"
              className="h-24 sm:h-32 lg:h-36 object-contain scale-110 drop-shadow-sm"
            />
          </div>

          {/* Center: University Tamil & English Titles */}
          <div className="text-center flex-1 min-w-0 px-2">
            <h2 className="text-[#990000] font-extrabold text-xl sm:text-3xl tracking-wide font-serif">
              பெரியார் பல்கலைக்கழகம்
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-1">
              அரசு பல்கலைக்கழகம், சேலம்.
            </p>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#000064] tracking-tight uppercase font-serif mt-1.5">
              PERIYAR UNIVERSITY
            </h1>
            <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
              State University - NAAC A++ Grade
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
              Salem - 636 011, Tamil Nadu, India.
            </p>
          </div>

          {/* Right: Thanthai Periyar Sketch Portrait */}
          <div className="flex items-center gap-3 shrink-0">
            <img
              src={periyarSketch}
              alt="Thanthai Periyar Sketch"
              className="h-24 sm:h-32 lg:h-36 object-contain scale-110 drop-shadow-sm"
            />
          </div>
        </div>
      </header>



      {/* ── Main Content Area ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">

        {/* 🎓 HERO SECTION */}
        <section className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 shadow-md text-center space-y-6 relative overflow-hidden">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-[#000064]/20 text-[#000064] text-xs font-bold uppercase tracking-wider">
              🎓 Official Academic Portal
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#000064] tracking-tight">
              Mentor-Mentee Management System
            </h2>

            <p className="text-lg font-bold text-slate-700 italic">
              "Track &bull; Guide &bull; Improve"
            </p>

            <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Digital Student Progress Tracking Platform designed for faculty mentoring, academic growth, periodic counselling, achievement logs, and placement tracking.
            </p>
          </div>

          {/* UNIFIED PORTAL LOGIN BUTTON */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-3.5 rounded-xl bg-[#000064] hover:bg-[#000045] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer border border-[#000064]"
            >
              <LogIn className="w-5 h-5" />
              <span>Portal Login</span>
            </button>
          </div>
        </section>



        {/* ✨ FEATURES SECTION */}
        <section className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold text-[#000064] uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#000064]" />
              Core Academic Features
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Feature 1 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Student Profile</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Complete demographic, contact, and parent records with photo mapping and register number identification.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Academic Records</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Semester-wise Grade, CGPA, Percentage, and Arrear subject history tracking without clutter.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Counselling & Observations</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Periodic mentor observations, student remediation guidance, and structured session records.
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Achievements</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Technical, sports, cultural, and academic certifications log with verified faculty approval.
                </p>
              </div>
            </div>

            {/* Feature 5 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Placement Record</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Campus recruitment, internships, off-campus offers, and higher studies tracking.
                </p>
              </div>
            </div>

            {/* Feature 6 */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#000064] flex items-center justify-center shrink-0 font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Progress Report Generation</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Single-click official PDF progress report compilation for parents and department archives.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ── Official University Footer ── */}
      <footer className="bg-[#000064] text-white border-t border-[#000064] mt-12 py-8 px-4 text-center">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 font-serif text-sm font-bold tracking-wider">
            <span>PERIYAR UNIVERSITY</span>
            <span>&bull;</span>
            <span>DEPARTMENT OF COMPUTER SCIENCE</span>
          </div>
          <p className="text-xs text-slate-300">
            State University - NAAC A++ Grade &bull; Salem - 636 011, Tamil Nadu, India.
          </p>
          <div className="pt-2 text-[11px] text-slate-400 border-t border-white/10 max-w-xl mx-auto">
            &copy; {new Date().getFullYear()} Department of Computer Science, Periyar University. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
