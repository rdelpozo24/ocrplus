import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProcessedDocument, DocCategory } from '../types';

interface StatsChartProps {
  documents: ProcessedDocument[];
}

export const StatsChart: React.FC<StatsChartProps> = ({ documents }) => {
  const data = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(DocCategory).forEach(cat => {
      if (cat !== DocCategory.UNKNOWN) counts[cat] = 0;
    });
    documents.forEach(doc => {
      if (doc.status === 'success' && doc.result) {
        counts[doc.result.category] = (counts[doc.result.category] || 0) + 1;
      }
    });
    return Object.keys(counts).map(key => ({ name: key, count: counts[key] })).filter(d => d.count > 0);
  }, [documents]);

  if (data.length === 0) return null;

  const COLORS = ['#3b82f6', '#f59e0b', '#a855f7', '#f43f5e', '#10b981', '#64748b'];

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm h-full flex flex-col">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Métricas de Clasificación</h3>
      <div className="flex-1 min-h-[100px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <Tooltip 
              cursor={{fill: '#f8fafc'}}
              contentStyle={{ borderRadius: '4px', border: '1px solid #e2e8f0', fontSize: '12px', padding: '4px 8px' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};