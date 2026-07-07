import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#000824] border-t border-blue-950/30 text-slate-400 py-6 px-8 text-center text-xs mt-auto w-full font-['DM_Sans',sans-serif] z-10">
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white tracking-wide uppercase text-sm">CryonixIT</span>
          <span className="text-slate-600">|</span>
          <span>Billing Software</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 font-medium">
          <span>Made with</span>
          <Heart size={12} className="text-rose-500 fill-rose-500 animate-pulse" />
          <span>for business efficiency</span>
        </div>
        <div className="text-slate-500">
          © {new Date().getFullYear()} CryonixIT. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;