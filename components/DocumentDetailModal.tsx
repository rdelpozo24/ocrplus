import React from 'react';
import { ProcessedDocument } from '../types';
import { X, Download, Calendar, Scale, AlertTriangle, FileText, Hash, Banknote, Clock, CheckSquare } from 'lucide-react';

interface DocumentDetailModalProps {
  document: ProcessedDocument;
  onClose: () => void;
}

export const DocumentDetailModal: React.FC<DocumentDetailModalProps> = ({ document, onClose }) => {
  if (!document.result) return null;
  const { result } = document;

  const handleDownload = () => {
    const url = URL.createObjectURL(document.originalFile);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = result.suggestedFileName;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute inset-y-0 right-0 w-full md:w-[650px] bg-white shadow-2xl border-l border-gray-200 transform transition-transform duration-300 ease-in-out z-50 flex flex-col h-full font-sans">
      
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100 bg-white">
        <div>
            <div className="flex items-center space-x-2 mb-1">
                <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                    {result.category}
                </span>
                {result.priority === 'Alta' && (
                    <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Prioridad Alta
                    </span>
                )}
            </div>
            <h2 className="text-lg font-bold text-gray-900 truncate max-w-md" title={document.originalName}>
                {document.originalName}
            </h2>
        </div>
        <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto bg-white p-8 space-y-8">
        
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4">
            {/* Monetary */}
            <div className={`p-4 rounded-xl border ${result.monetaryValue ? 'bg-emerald-50 border-emerald-100' : 'bg-gray-50 border-gray-100'}`}>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase text-gray-500">Importe / Cuantía</span>
                    <Banknote className={`w-4 h-4 ${result.monetaryValue ? 'text-emerald-500' : 'text-gray-300'}`} />
                </div>
                <p className={`text-xl font-bold ${result.monetaryValue ? 'text-emerald-700' : 'text-gray-400'}`}>
                    {result.monetaryValue || 'N/A'}
                </p>
            </div>

            {/* Deadline */}
            <div className={`p-4 rounded-xl border ${result.deadline ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase text-gray-500">Fecha Límite</span>
                    <Clock className={`w-4 h-4 ${result.deadline ? 'text-red-500' : 'text-gray-300'}`} />
                </div>
                <p className={`text-xl font-bold ${result.deadline ? 'text-red-700' : 'text-gray-400'}`}>
                    {result.deadline || 'Sin plazo'}
                </p>
            </div>
        </div>

        {/* Info Grid */}
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 space-y-4">
             <div className="grid grid-cols-2 gap-6">
                <div>
                    <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Referencia / Expediente</span>
                    <div className="flex items-center text-gray-900 font-mono text-sm font-medium">
                        <Hash className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        {result.documentNumber}
                    </div>
                </div>
                <div>
                    <span className="text-xs text-gray-400 uppercase font-semibold block mb-1">Fecha Documento</span>
                    <div className="flex items-center text-gray-900 text-sm font-medium">
                        <Calendar className="w-3.5 h-3.5 mr-2 text-gray-400" />
                        {result.relevantDate || 'N/A'}
                    </div>
                </div>
             </div>
             {result.actionRequired && (
                <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-start bg-blue-50 p-3 rounded-lg border border-blue-100">
                        <CheckSquare className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-bold text-blue-900">Requiere Acción</p>
                            <p className="text-xs text-blue-700 mt-0.5">El documento solicita explícitamente una respuesta, pago o trámite.</p>
                        </div>
                    </div>
                </div>
             )}
        </div>

        {/* Legal References */}
        {result.legalReferences.length > 0 && (
            <div>
                <h4 className="flex items-center text-sm font-bold text-gray-900 mb-4">
                    <Scale className="w-4 h-4 mr-2 text-blue-500" />
                    Base Legal Citada
                </h4>
                <div className="flex flex-wrap gap-2">
                    {result.legalReferences.map((law, i) => (
                        <span key={i} className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200">
                            {law}
                        </span>
                    ))}
                </div>
            </div>
        )}

        {/* Summary */}
        <div>
            <h4 className="flex items-center text-sm font-bold text-gray-900 mb-3">
                <FileText className="w-4 h-4 mr-2 text-blue-500" />
                Resumen Ejecutivo
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed text-justify">
                {result.summary}
            </p>
        </div>

        {/* Key Points */}
        {result.keyPoints.length > 0 && (
            <div>
                 <h4 className="text-sm font-bold text-gray-900 mb-3">Puntos Clave</h4>
                 <ul className="space-y-3">
                    {result.keyPoints.map((point, i) => (
                        <li key={i} className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 mr-3 flex-shrink-0"></span>
                            <span className="text-sm text-gray-600">{point}</span>
                        </li>
                    ))}
                 </ul>
            </div>
        )}
        
        {/* Parties */}
        {result.involvedParties.length > 0 && (
            <div className="border-t border-gray-100 pt-6">
                <p className="text-xs text-gray-400 uppercase font-bold mb-2">Involucrados</p>
                <div className="flex flex-wrap gap-2">
                    {result.involvedParties.map((p, i) => (
                        <span key={i} className="text-xs text-gray-500 bg-white border border-gray-200 px-2 py-1 rounded shadow-sm">{p}</span>
                    ))}
                </div>
            </div>
        )}

      </div>

      {/* Drawer Footer */}
      <div className="p-6 bg-gray-50 border-t border-gray-200">
        <button 
            onClick={handleDownload}
            className="w-full flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-slate-200"
        >
            <Download className="w-4 h-4" />
            <span>Descargar PDF Renombrado</span>
        </button>
        <div className="text-center mt-3">
             <code className="text-[10px] text-gray-400 bg-white px-2 py-1 rounded border border-gray-200">
                {result.suggestedFileName}
             </code>
        </div>
      </div>
    </div>
  );
};