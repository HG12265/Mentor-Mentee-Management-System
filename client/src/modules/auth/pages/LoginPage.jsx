import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { loginSchema } from '../validations/loginSchema';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { Mail, Lock, ArrowLeft, LogIn } from 'lucide-react';
import periyarLogo from '../../../assets/periyar_logo.png';
import periyarSketch from '../../../assets/periyar_sketch.png';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const user = await login(data.email, data.password);
      showToast(`Welcome back, ${user.role}! Authentication successful.`, 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast(error.message || 'Login failed. Check your email and password.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans">
      {/* ── Official Periyar University Banner ── */}
      <header className="bg-white border-b-4 border-[#000064] shadow-xs py-4 sm:py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Periyar University Official Seal Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <img
              src={periyarLogo}
              alt="Periyar University Seal"
              className="h-20 sm:h-28 lg:h-32 object-contain scale-110 drop-shadow-sm cursor-pointer"
              onClick={() => navigate('/')}
            />
          </div>

          {/* Center: University Tamil & English Titles */}
          <div className="text-center flex-1 min-w-0 px-2 cursor-pointer" onClick={() => navigate('/')}>
            <h2 className="text-[#990000] font-extrabold text-lg sm:text-2xl tracking-wide font-serif">
              பெரியார் பல்கலைக்கழகம்
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-0.5">
              அரசு பல்கலைக்கழகம், சேலம்.
            </p>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-[#000064] tracking-tight uppercase font-serif mt-1">
              PERIYAR UNIVERSITY
            </h1>
            <p className="text-xs sm:text-sm font-bold text-slate-700 mt-0.5">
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
              className="h-20 sm:h-28 lg:h-32 object-contain scale-110 drop-shadow-sm cursor-pointer"
              onClick={() => navigate('/')}
            />
          </div>
        </div>
      </header>

      {/* ── Sub-Header Bar ── */}
      <div className="bg-[#000064] text-white py-2 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs font-semibold">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home Page</span>
          </button>
          <span className="text-slate-300 font-mono hidden sm:inline">
            DEPARTMENT OF COMPUTER SCIENCE &bull; AUTHENTICATION PORTAL
          </span>
        </div>
      </div>

      {/* ── Login Form Container ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden space-y-0">

          {/* Header Card Title */}
          <div className="bg-[#000064] text-white p-6 text-center space-y-1">
            <div className="w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center mx-auto mb-2 border border-white/20">
              <LogIn className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">Portal Authentication</h2>
            <p className="text-xs text-slate-300">Sign in with your university email &amp; password</p>
          </div>

          {/* Form Area */}
          <div className="p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email / Username *"
                type="email"
                placeholder="user@periyar.edu"
                icon={Mail}
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Password *"
                type="password"
                placeholder="••••••••"
                icon={Lock}
                error={errors.password?.message}
                {...register('password')}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full bg-[#000064] hover:bg-[#000045] text-white font-bold shadow-md cursor-pointer mt-2"
                isLoading={isLoading}
              >
                Sign In
              </Button>
            </form>
          </div>

        </div>
      </main>

      {/* ── Official University Footer ── */}
      <footer className="bg-[#000064] text-white border-t border-[#000064] mt-auto py-6 px-4 text-center">
        <div className="max-w-7xl mx-auto space-y-2">
          <p className="text-xs font-semibold text-slate-300">
            DEPARTMENT OF COMPUTER SCIENCE &bull; PERIYAR UNIVERSITY
          </p>
          <p className="text-[11px] text-slate-400">
            Authorized Department Personnel & Enrolled Mentees Only &bull; Salem - 636 011, Tamil Nadu.
          </p>
        </div>
      </footer>
    </div>
  );
};
