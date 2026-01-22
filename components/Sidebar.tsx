import React from 'react';
import { LayoutDashboard, FileText, Settings, Clock } from 'lucide-react';

export const Sidebar: React.FC = () => {
  return (
    <div className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 h-full flex-shrink-0">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">Docu<span className="text-blue-500">Flow</span></span>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 py-6 px-3 space-y-1">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Plataforma
        </div>
        <a href="#" className="flex items-center px-3 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg transition-colors">
            <LayoutDashboard className="w-5 h-5 mr-3 text-blue-500" />
            Dashboard
        </a>
        <a href="#" className="flex items-center px-3 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Clock className="w-5 h-5 mr-3" />
            Recientes
        </a>

        <div className="px-3 mt-8 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Configuración
        </div>
        <a href="#" className="flex items-center px-3 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Settings className="w-5 h-5 mr-3" />
            Ajustes
        </a>
      </div>

      {/* User */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white border-2 border-slate-900">
                AD
            </div>
            <div className="ml-3">
                <p className="text-sm font-medium text-white">Admin User</p>
                <p className="text-xs text-slate-500">Pro Plan</p>
            </div>
        </div>
      </div>
    </div>
  );
};