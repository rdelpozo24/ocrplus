import React, { useState, useCallback, useRef, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DocumentList } from './components/DocumentList';
import { DocumentDetailModal } from './components/DocumentDetailModal';
import { ProcessedDocument } from './types';
import { convertPdfToImages } from './services/pdfService';
import { analyzeDocumentWithGemini } from './services/geminiService';
import { UploadCloud, Plus, AlertTriangle, TrendingUp, AlertCircle, CheckSquare } from 'lucide-react';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<ProcessedDocument | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newDoc: ProcessedDocument = { id, originalFile: file, originalName: file.name, status: 'processing' };
    
    setDocuments(prev => [newDoc, ...prev]);

    try {
      // Get up to 3 pages for better context
      const imagesBase64 = await convertPdfToImages(file, 3);
      
      // Use the first page for the preview thumbnail
      setDocuments(prev => prev.map(d => d.id === id ? { ...d, previewUrl: imagesBase64[0] } : d));
      
      const result = await analyzeDocumentWithGemini(imagesBase64);
      setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: 'success', result } : d));
    } catch (error: any) {
      setDocuments(prev => prev.map(d => d.id === id ? { ...d, status: 'error', errorMsg: error.message } : d));
    }
  };

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.type === 'application/pdf') processFile(file);
    });
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  // --- Reliable Metrics Calculation ---
  const stats = useMemo(() => {
    let totalValue = 0;
    let highPriority = 0;
    let actionRequired = 0;

    documents.forEach(doc => {
      if (doc.status === 'success' && doc.result) {
        if (doc.result.priority === 'Alta') highPriority++;
        if (doc.result.actionRequired) actionRequired++;
        
        // Parse monetary value manually to avoid locale issues (simple parsing)
        if (doc.result.monetaryValue) {
           // Remove currency symbols and dots, replace comma with dot for float parsing
           // This handles "1.200,50 €" -> 1200.50
           const clean = doc.result.monetaryValue.replace(/[^0-9,.-]/g, '');
           const normalized = clean.replace(/\./g, '').replace(',', '.');
           const val = parseFloat(normalized);
           if (!isNaN(val)) totalValue += val;
        }
      }
    });

    return { totalValue, highPriority, actionRequired };
  }, [documents]);

  const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  return (
    <div className="flex h-screen bg-gray-50 text-slate-900 font-sans overflow-hidden">
      
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header />

        {/* Operational Dashboard */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                   <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Panel de Control</h1>
                   <p className="text-sm text-gray-500">Vista general de expedientes y riesgos detectados</p>
                </div>

                <div className="flex gap-4">
                     {/* Metric 1: Total Value */}
                     <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center min-w-[180px]">
                        <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-emerald-800 uppercase">Impacto Económico</p>
                            <p className="text-lg font-bold text-gray-900">{formatter.format(stats.totalValue)}</p>
                        </div>
                     </div>

                     {/* Metric 2: High Priority */}
                     <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex items-center min-w-[160px]">
                        <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-red-800 uppercase">Alta Prioridad</p>
                            <p className="text-lg font-bold text-gray-900">{stats.highPriority} <span className="text-xs font-normal text-gray-500">docs</span></p>
                        </div>
                     </div>

                     {/* Metric 3: Actions */}
                     <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex items-center min-w-[160px]">
                        <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                            <CheckSquare className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-blue-800 uppercase">Acciones Req.</p>
                            <p className="text-lg font-bold text-gray-900">{stats.actionRequired} <span className="text-xs font-normal text-gray-500">tareas</span></p>
                        </div>
                     </div>
                </div>

                <div className="flex-shrink-0">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl shadow-lg shadow-slate-200 font-medium transition-all active:scale-[0.98]"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Subir PDF</span>
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="application/pdf" 
                        multiple 
                        onChange={(e) => handleFiles(e.target.files)} 
                    />
                </div>
             </div>
        </div>

        {/* Main Workspace */}
        <main 
            className="flex-1 overflow-y-auto p-8 relative"
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
        >
            {/* Drag Drop Overlay */}
            {isDragOver && (
                <div className="absolute inset-4 z-50 bg-blue-50/95 border-2 border-blue-500 border-dashed rounded-xl flex flex-col items-center justify-center animate-in fade-in duration-200">
                    <div className="p-6 bg-white rounded-full shadow-xl mb-4">
                        <UploadCloud className="w-12 h-12 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-blue-900">Suelte los archivos aquí</h3>
                    <p className="text-blue-600 mt-2">Análisis profundo de hasta 3 páginas</p>
                </div>
            )}

            {!process.env.API_KEY && (
                 <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start max-w-2xl mx-auto">
                    <AlertTriangle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-medium text-red-800">API Key no configurada</h3>
                        <p className="text-sm text-red-700 mt-1">Configura `process.env.API_KEY` para habilitar el motor Gemini 2.0.</p>
                    </div>
                </div>
            )}

            <DocumentList 
                documents={documents} 
                onSelectDocument={setSelectedDoc}
                selectedId={selectedDoc?.id}
            />
        </main>

        {/* Detail Drawer */}
        {selectedDoc && (
             <>
                <div 
                    className="absolute inset-0 bg-gray-900/20 backdrop-blur-[2px] z-40 transition-opacity" 
                    onClick={() => setSelectedDoc(null)} 
                />
                <DocumentDetailModal document={selectedDoc} onClose={() => setSelectedDoc(null)} />
             </>
        )}

      </div>
    </div>
  );
};

export default App;