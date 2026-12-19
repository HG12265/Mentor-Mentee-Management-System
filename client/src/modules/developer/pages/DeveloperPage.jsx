import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Globe, ArrowLeft } from 'lucide-react';
import gowthamPhoto from '../../../assets/gowtham.jpg';

export const DeveloperPage = () => {
  const skills = [
    'React Js',
    'Tailwind CSS',
    'Mongo Database',
    'MySQL Database',
    'Python',
    'Node Js',
    'Docker'
  ];

  return (
    <div className="min-h-screen bg-[#F0F4F9] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* ── Main White Container Card ── */}
      <div className="bg-white rounded-[28px] border border-slate-100/80 shadow-[0_4px_30px_rgba(0,0,0,0.04)] max-w-[780px] w-full p-6 sm:p-10 md:p-12 relative animate-slide-up">
        
        {/* ── Header: Name & Designation ── */}
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-wide uppercase">
            G GOWTHAM
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] font-medium mt-1">
            Master of Computer Application
          </p>
        </div>

        {/* ── Main Content: Photo + Details ── */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 sm:gap-10">
          
          {/* Left: Portrait with soft purple-blue ambient glow shadow */}
          <div className="relative shrink-0 flex justify-center">
            <div className="relative rounded-2xl overflow-hidden p-[2px] shadow-[0_10px_35px_-5px_rgba(99,102,241,0.35),0_0_25px_rgba(59,130,246,0.2)]">
              <img
                src={gowthamPhoto}
                alt="G Gowtham - Full-Stack Developer"
                className="w-[210px] sm:w-[230px] md:w-[240px] h-[270px] sm:h-[295px] md:h-[310px] object-cover object-top rounded-2xl"
              />
            </div>
          </div>

          {/* Right: Role, Skills & Contact Cards */}
          <div className="flex-1 w-full space-y-4">
            
            {/* Full-Stack Developer Pill Badge */}
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#EBF3FF] text-[#2563EB] text-[11px] font-bold tracking-wider uppercase border border-[#D5E5FE]">
                FULL-STACK DEVELOPER
              </span>
            </div>

            {/* Tech Stack Skills Pills */}
            <div className="flex flex-wrap gap-2 pt-0.5 pb-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* Contact Details Cards */}
            <div className="space-y-2.5 pt-1">
              
              {/* Email Address */}
              <a
                href="mailto:gowtham114411@gmail.com"
                className="flex items-center gap-3.5 p-3 px-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-xs transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDF5FF] text-[#2563EB] flex items-center justify-center shrink-0 border border-blue-100/60 group-hover:scale-105 transition-transform">
                  <Mail className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    EMAIL ADDRESS
                  </div>
                  <div className="text-sm font-bold text-slate-800 group-hover:text-[#2563EB] transition-colors truncate">
                    gowtham114411@gmail.com
                  </div>
                </div>
              </a>

              {/* Phone Contact */}
              <a
                href="tel:+919344232465"
                className="flex items-center gap-3.5 p-3 px-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-xs transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDF5FF] text-[#2563EB] flex items-center justify-center shrink-0 border border-blue-100/60 group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    PHONE CONTACT
                  </div>
                  <div className="text-sm font-bold text-slate-800 group-hover:text-[#2563EB] transition-colors truncate">
                    +91 93442 32465
                  </div>
                </div>
              </a>

              {/* Vercel Portfolio */}
              <a
                href="https://itsgowtham.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 p-3 px-4 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-xs transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDF5FF] text-[#2563EB] flex items-center justify-center shrink-0 border border-blue-100/60 group-hover:scale-105 transition-transform">
                  <Globe className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                    VERCEL PORTFOLIO
                  </div>
                  <div className="text-sm font-bold text-slate-800 group-hover:text-[#2563EB] transition-colors truncate">
                    itsgowtham.vercel.app
                  </div>
                </div>
              </a>

            </div>

          </div>

        </div>

        {/* ── Back to Portal Button (Bottom Right) ── */}
        <div className="mt-8 flex justify-end">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portal</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default DeveloperPage;
