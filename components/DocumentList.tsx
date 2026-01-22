import React from 'react';
import { ProcessedDocument, DocCategory, PriorityLevel } from '../types';
import { FileText, CheckCircle2, AlertCircle, Loader2, AlertTriangle, CalendarClock, Euro, Activity } from 'lucide-react';

interface DocumentListProps {
  documents: ProcessedDocument[];
  onSelectDocument: (doc: ProcessedDocument) => void;
  selectedId?: string;
}

const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
    const styles = {
        'Alta': 'bg-red-50 text-red-700 border-red-100',
        'Media': 'bg-amber-50 text-amber-700 border-amber-100',
        'Baja': 'bg-blue-50 text-blue-700 border-blue-100',
    };
    return (
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${styles[priority]}`}>
            {priority}
        </span>
    );
};

export const DocumentList: React.FC<DocumentListProps> = ({ documents, onSelectDocument, selectedId }) => {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
        <div className="bg-gray-50 p-6 rounded-full mb-4">
            <FileText className="h-12 w-12 text-gray-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">No hay documentos</h3>
        <p className="text-gray-500 text-sm max-w-sm text-center mt-2">
            Sube archivos PDF para comenzar. La IA extraerá datos, plazos y valoraciones económicas automáticamente.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 pb-20">
      {documents.map((doc) => (
        <div 
            key={doc.id} 
            onClick={() => onSelectDocument(doc)}
            className={`
                group bg-white rounded-xl border transition-all duration-200 cursor-pointer flex flex-col hover:-translate-y-1 hover:shadow-lg h-auto
                ${selectedId === doc.id 
                    ? 'ring-2 ring-blue-600 border-transparent shadow-md' 
                    : 'border-gray-200 shadow-sm'
                }
            `}
        >
          {/* Card Header: Priority & Status */}
          <div className="p-3 flex justify-between items-center border-b border-gray-50 h-[50px]">
             {doc.result ? (
                 <PriorityBadge priority={doc.result.priority} />
             ) : (
                 <div className="h-4 w-12 bg-gray-100 rounded animate-pulse"></div>
             )}
             
             {doc.status === 'processing' && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
             {doc.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
             {doc.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
          </div>

          {/* Card Preview */}
          <div className="bg-gray-50 relative overflow-hidden flex items-center justify-center group-hover:bg-gray-100 transition-colors h-[180px]">
             {doc.previewUrl ? (
                <img 
                    src={doc.previewUrl} 
                    alt="preview" 
                    className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity p-2" 
                />
             ) : (
                <FileText className="w-10 h-10 text-gray-300" />
             )}
             
             {/* Flags Overlay */}
             {doc.result && (
                <div className="absolute bottom-2 left-2 flex gap-1">
                    {doc.result.actionRequired && (
                        <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold shadow-sm flex items-center">
                            <AlertTriangle className="w-3 h-3 mr-1" /> Acción
                        </span>
                    )}
                    {doc.result.monetaryValue && (
                         <span className="bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded font-bold shadow-sm flex items-center">
                            <Euro className="w-3 h-3 mr-1" /> €
                         </span>
                    )}
                </div>
             )}
          </div>

          {/* Card Footer: Metadata & AI Summary & Confidence */}
          <div className="p-4 bg-white rounded-b-xl border-t border-gray-100 flex flex-col flex-1">
             <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded text-gray-500 bg-gray-100`}>
                    {doc.result?.category || '...'}
                </span>
                {doc.result?.deadline && (
                    <span className="text-[10px] font-medium text-red-600 flex items-center bg-red-50 px-1.5 py-0.5 rounded">
                        <CalendarClock className="w-3 h-3 mr-1" />
                        {doc.result.deadline}
                    </span>
                )}
             </div>
             
             <h4 className="text-sm font-semibold text-gray-900 truncate mb-1" title={doc.originalName}>
                {doc.originalName}
             </h4>
             
             <p className="text-xs text-gray-400 font-mono truncate mb-3">
                {doc.result?.documentNumber || 'Analizando...'}
             </p>

             {/* AI Summary Section */}
             {doc.result?.summary && (
                <div className="mb-4 bg-blue-50/50 p-2.5 rounded-lg border border-blue-100">
                    <p className="text-[10px] text-gray-600 leading-relaxed line-clamp-3">
                        {doc.result.summary}
                    </p>
                </div>
             )}

             {/* Veracity / Confidence Bar */}
             {doc.result && (
                <div className="mt-auto pt-3 border-t border-gray-50">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-medium text-gray-400 flex items-center">
                            <Activity className="w-3 h-3 mr-1" /> Veracidad IA
                        </span>
                        <span className={`text-[10px] font-bold ${
                            doc.result.confidence > 0.8 ? 'text-green-600' : 
                            doc.result.confidence > 0.6 ? 'text-amber-600' : 'text-red-600'
                        }`}>
                            {(doc.result.confidence * 100).toFixed(0)}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className={`h-1.5 rounded-full transition-all duration-500 ${
                                doc.result.confidence > 0.8 ? 'bg-green-500' : 
                                doc.result.confidence > 0.6 ? 'bg-amber-500' : 'bg-red-500'
                            }`} 
                            style={{ width: `${doc.result.confidence * 100}%` }}
                        ></div>
                    </div>
                </div>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};