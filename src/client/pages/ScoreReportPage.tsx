import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { AttemptAnalyticsDTO } from '../../shared/types';
import { ScoreReportView } from '../components/analytics/ScoreReportView';
import { apiRequest } from '../lib/api';

export function ScoreReportPage() {
  const { id } = useParams<{ id: string }>();
  const [analytics, setAnalytics] = useState<AttemptAnalyticsDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setError(null);
    apiRequest<{ analytics: AttemptAnalyticsDTO }>(`/api/attempts/${encodeURIComponent(id)}/report`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setError(null);
        setAnalytics(res.analytics);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to load report.');
      });
    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Report Unavailable</h1>
        <p className="text-sm text-slate-600">{error}</p>
        <Link to="/dashboard" className="inline-block text-sm font-semibold text-[#B91C1C] underline">
          Back to My Portal
        </Link>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-200" />
        <div className="h-64 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return <ScoreReportView analytics={analytics} />;
}
