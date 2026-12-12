import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PublicExamPackDTO } from '../../shared/types';
import { ExamEngine } from '../components/exam/ExamEngine';
import { apiRequest } from '../lib/api';

export function DemoPage() {
  const navigate = useNavigate();
  const [pack, setPack] = useState<PublicExamPackDTO | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const loadDemo = useCallback(() => {
    setPack(null);
    setError(null);
    apiRequest<{ pack: PublicExamPackDTO }>('/api/exams/demo/pack')
      .then((res) => setPack(res.pack))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load demo'));
  }, []);

  useEffect(() => {
    loadDemo();
  }, [loadDemo]);

  if (error) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md text-center">
          <p className="font-bold text-red-700">{error}</p>
          <button
            type="button"
            onClick={loadDemo}
            className="mt-4 px-4 py-2 rounded-lg bg-[#0B1628] text-white text-sm font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-[#B91C1C] animate-spin" />
          <p className="text-sm font-semibold text-slate-600">Loading Interactive Canadian Demo...</p>
        </div>
      </div>
    );
  }

  return (
    <ExamEngine
      key={runKey}
      pack={pack}
      attemptId={null}
      mode="demo"
      autoAdvanceSeconds={null}
      negativeMarkingEnabled={false}
      onExit={() => navigate('/')}
      onDemoRetake={() => {
        setRunKey((k) => k + 1);
        loadDemo();
      }}
    />
  );
}
