import { useEffect, useState } from 'react';
import {
  getLatestAiAnalysis,
  runAiAnalysis,
} from '../api/aiApi';
import { getApiErrorMessage } from '../api/http';
import { RiskAreaList } from '../components/RiskAreaList';
import { SuggestedTestCases } from '../components/SuggestedTestCases';
import { useProjects } from '../projects/useProjects';
import type { AiAnalysisResponse, RiskArea } from '../types';

function formatRiskLevel(level: string) {
  if (level === 'HIGH') {
    return 'Cao';
  }
  if (level === 'MEDIUM') {
    return 'Trung bình';
  }
  return 'Thấp';
}

const emptyAnalysis: AiAnalysisResponse = {
  summary: 'Chạy phân tích AI sau khi tải dữ liệu CSV.',
  riskAreas: [],
  weakTestAreas: [],
  suggestedTestCases: [],
  suggestions: [],
};

export function AiAnalysisPage() {
  const { selectedProjectId, selectedProject } = useProjects();
  const [analysis, setAnalysis] = useState<AiAnalysisResponse>(emptyAnalysis);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const riskAreas: RiskArea[] = analysis.riskAreas.map((area) => ({
    module: area.moduleName,
    reason: `${formatRiskLevel(area.riskLevel)}: ${area.reason}`,
    riskScore: area.riskScore,
  }));
  const suggestions = analysis.suggestedTestCases?.length
    ? analysis.suggestedTestCases
    : analysis.suggestions;

  async function loadLatest(projectId: string) {
    setIsLoading(true);
    setError(null);
    try {
      setAnalysis(await getLatestAiAnalysis(projectId));
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRunAnalysis() {
    if (!selectedProjectId) {
      setError('Hãy tạo hoặc chọn dự án trước khi chạy phân tích AI.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setMessage(null);
    try {
      setAnalysis(await runAiAnalysis(selectedProjectId));
      setMessage('Đã tạo phân tích AI thành công.');
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (selectedProjectId) {
      void loadLatest(selectedProjectId);
    } else {
      setAnalysis(emptyAnalysis);
    }
  }, [selectedProjectId]);

  return (
    <div className="page-stack">
      <section className="page-header">
        <p className="eyebrow">Phân tích AI</p>
        <h1>Nhận định rủi ro và độ phủ</h1>
        <p>
          {selectedProject
            ? `Phân tích theo luật cho ${selectedProject.name}`
            : 'Tạo hoặc chọn dự án để xem phân tích AI.'}
        </p>
        <button
          type="button"
          className="primary-button page-action"
          onClick={() => void handleRunAnalysis()}
          disabled={isLoading || !selectedProjectId}
        >
          {isLoading ? 'Đang phân tích...' : 'Chạy phân tích AI'}
        </button>
      </section>
      {message ? <p className="alert alert--success">{message}</p> : null}
      {error ? <p className="alert alert--error">{error}</p> : null}
      <section className="ai-summary">
        <p className="eyebrow">Tóm tắt</p>
        <h2>{analysis.summary}</h2>
      </section>
      <section className="insight-grid">
        <RiskAreaList items={riskAreas} />
        <SuggestedTestCases items={suggestions} />
      </section>
      {analysis.weakTestAreas?.length ? (
        <section className="list-panel">
          <h2>Khu vực kiểm thử còn yếu</h2>
          <ul>
            {analysis.weakTestAreas.map((area) => (
              <li key={`${area.moduleName}-${area.reason}`}>
                <strong>{area.moduleName}</strong>
                <span>{area.reason}</span>
                {area.explanation ? <em>{area.explanation}</em> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
