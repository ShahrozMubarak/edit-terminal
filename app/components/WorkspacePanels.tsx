import React, { useEffect, useState } from 'react';

export interface SourceItem {
  id: string;
  claim: string;
  source: string;
  date?: string;
  units?: string;
  verified: boolean;
  isDemoData: boolean;
}

export interface WaveformData {
  source: string;
  durationSeconds: number;
  bins: number;
  peaks: number[];
}

export const ScriptAndSourcesPanel: React.FC<{
  projectId: string;
  script: string;
  sources: SourceItem[];
  onScriptChange: (next: string) => void;
  onSourcesChange: (next: SourceItem[]) => void;
  onImportScriptFile: (text: string) => Promise<void>;
}> = ({
  script,
  sources,
  onScriptChange,
  onSourcesChange,
  onImportScriptFile,
}) => {
  const [subTab, setSubTab] = useState<'script' | 'sources'>('script');
  const [newClaim, setNewClaim] = useState('');
  const [newSource, setNewSource] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await onImportScriptFile(text);
    e.target.value = '';
  };

  const addSource = () => {
    if (!newClaim.trim() || !newSource.trim()) return;
    onSourcesChange([
      ...sources,
      {
        id: `src-${Date.now().toString().slice(-5)}`,
        claim: newClaim.trim(),
        source: newSource.trim(),
        date: new Date().toISOString().slice(0, 10),
        verified: false,
        isDemoData: false,
      },
    ]);
    setNewClaim('');
    setNewSource('');
  };

  const verifiedCount = sources.filter((s) => s.verified).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gs-segmented">
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'script' ? 'active' : ''}`}
          onClick={() => setSubTab('script')}
        >
          Script
        </button>
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'sources' ? 'active' : ''}`}
          onClick={() => setSubTab('sources')}
        >
          Sources ({verifiedCount}/{sources.length})
        </button>
      </div>

      {subTab === 'script' ? (
        <div className="gs-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="gs-label" style={{ margin: 0 }}>
              Narration script
            </span>
            <label className="gs-btn" style={{ cursor: 'pointer' }}>
              Import .md / .txt
              <input
                type="file"
                accept=".md,.txt,text/plain,text/markdown"
                onChange={handleFile}
                style={{ display: 'none' }}
              />
            </label>
          </div>
          <textarea
            className="gs-textarea"
            rows={16}
            value={script}
            onChange={(e) => onScriptChange(e.target.value)}
            placeholder="Write or import documentary narration…"
          />
        </div>
      ) : (
        <div className="gs-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
            {sources.map((rec, idx) => (
              <div key={rec.id} className="gs-card" style={{ padding: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 4 }}>{rec.claim}</div>
                <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 8, overflowWrap: 'anywhere' }}>
                  {rec.source}
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--muted)' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={rec.verified}
                      onChange={(e) => {
                        const copy = [...sources];
                        copy[idx] = { ...rec, verified: e.target.checked };
                        onSourcesChange(copy);
                      }}
                    />
                    Verified
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={rec.isDemoData}
                      onChange={(e) => {
                        const copy = [...sources];
                        copy[idx] = { ...rec, isDemoData: e.target.checked };
                        onSourcesChange(copy);
                      }}
                    />
                    Demo data
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="gs-section">
            <span className="gs-label" style={{ margin: 0 }}>
              Add source claim
            </span>
            <input
              className="gs-input"
              placeholder="Factual claim…"
              value={newClaim}
              onChange={(e) => setNewClaim(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="gs-input"
                placeholder="Source citation…"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
              />
              <button type="button" className="gs-btn gs-btn-ink" onClick={addSource}>
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AudioAndCaptionsPanel: React.FC<{
  projectId: string;
  voiceType: string;
  timingSource: string;
  selectedAudioPath?: string;
  onImportSubtitles: (srtOrVtt: string) => Promise<void>;
}> = ({ projectId, voiceType, timingSource, selectedAudioPath, onImportSubtitles }) => {
  const [subTab, setSubTab] = useState<'voice' | 'captions'>('voice');
  const [waveform, setWaveform] = useState<WaveformData | null>(null);
  const [wfError, setWfError] = useState<string | null>(null);
  const [srtInput, setSrtInput] = useState('');

  useEffect(() => {
    if (!selectedAudioPath) {
      setWaveform(null);
      setWfError(null);
      return;
    }
    let cancelled = false;
    fetch(
      `/api/projects/${encodeURIComponent(projectId)}/waveform?path=${encodeURIComponent(selectedAudioPath)}`
    )
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (cancelled) return;
        if (!ok) setWfError(d.error ?? 'Failed to load waveform.');
        else {
          setWaveform(d);
          setWfError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setWfError('Waveform request failed.');
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, selectedAudioPath]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gs-segmented">
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'voice' ? 'active' : ''}`}
          onClick={() => setSubTab('voice')}
        >
          Voiceover
        </button>
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'captions' ? 'active' : ''}`}
          onClick={() => setSubTab('captions')}
        >
          Captions
        </button>
      </div>

      {subTab === 'voice' ? (
        <div className="gs-section">
          <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="gs-section-title">Scene voiceover</span>
              <span className="gs-pill">{voiceType}</span>
            </div>
            <div className="gs-mono" style={{ color: 'var(--muted)' }}>
              Timing: {timingSource}
            </div>
            {selectedAudioPath ? (
              <>
                <audio
                  controls
                  src={`/${selectedAudioPath.replace(/^\/+/, '')}`}
                  style={{ width: '100%' }}
                />
                {waveform ? (
                  <div>
                    <div className="gs-mono" style={{ color: 'var(--track-audio-ink)', marginBottom: 6 }}>
                      {waveform.durationSeconds}s · {waveform.bins} bins
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        height: 64,
                        padding: '6px 8px',
                        background: 'var(--track-audio-bg)',
                        borderRadius: 8,
                        border: '1px solid var(--track-audio-border)',
                      }}
                    >
                      {waveform.peaks.map((p, i) => (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: `${Math.max(8, Math.round(p * 100))}%`,
                            background: 'var(--track-audio-ink)',
                            borderRadius: 2,
                            opacity: 0.78,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : wfError ? (
                  <div className="gs-banner-error">{wfError}</div>
                ) : (
                  <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                    Computing waveform…
                  </div>
                )}
              </>
            ) : (
              <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>
                No voiceover clip attached to the selected scene.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="gs-section">
          <label className="gs-label">Paste SRT or WebVTT cues</label>
          <textarea
            className="gs-textarea gs-mono"
            rows={10}
            placeholder={'1\n00:00:00,500 --> 00:00:04,000\nPaste SRT or WEBVTT cues here…'}
            value={srtInput}
            onChange={(e) => setSrtInput(e.target.value)}
          />
          <button
            type="button"
            className="gs-btn gs-btn-pill gs-btn-ink"
            onClick={async () => {
              if (!srtInput.trim()) return;
              await onImportSubtitles(srtInput);
              setSrtInput('');
            }}
          >
            Import &amp; sync captions
          </button>
        </div>
      )}
    </div>
  );
};

export const AgentHandoffPanel: React.FC<{
  projectId: string;
  onProposalApplied: (updatedProject: unknown) => void;
}> = ({ projectId, onProposalApplied }) => {
  const [subTab, setSubTab] = useState<'export' | 'import'>('export');
  const [handoffJson, setHandoffJson] = useState<string>('');
  const [proposalText, setProposalText] = useState<string>('');
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    errors: string[];
    diff: {
      themeChange: { from: string; to: string } | null;
      added: string[];
      updated: string[];
      lockedSkipped: string[];
      resultingSceneCount: number;
    } | null;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const exportHandoff = async () => {
    setNotice(null);
    const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/handoff`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error ?? 'Failed to export handoff.');
      return;
    }
    setHandoffJson(JSON.stringify(data.handoff, null, 2));
    setNotice('Handoff JSON ready to copy into Antigravity, Codex, or ChatGPT.');
  };

  const validateProposal = async () => {
    setNotice(null);
    try {
      const parsed = JSON.parse(proposalText);
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/proposals/validate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ proposal: parsed }),
        }
      );
      const data = await res.json();
      setValidationResult(data);
    } catch {
      setValidationResult({
        valid: false,
        errors: ['Invalid JSON syntax in proposal.'],
        diff: null,
      });
    }
  };

  const applyProposal = async () => {
    try {
      const parsed = JSON.parse(proposalText);
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/proposals/apply`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ proposal: parsed }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setValidationResult(data);
        return;
      }
      onProposalApplied(data.project);
      setValidationResult(null);
      setProposalText('');
      setNotice('Proposal applied and saved to revision history.');
    } catch {
      setNotice('Invalid JSON syntax.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gs-segmented">
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'export' ? 'active' : ''}`}
          onClick={() => setSubTab('export')}
        >
          Export handoff
        </button>
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'import' ? 'active' : ''}`}
          onClick={() => setSubTab('import')}
        >
          Apply proposal
        </button>
      </div>

      {subTab === 'export' ? (
        <div className="gs-section">
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="gs-btn gs-btn-ink" style={{ flex: 1 }} onClick={exportHandoff}>
              Generate package
            </button>
            {handoffJson ? (
              <button
                type="button"
                className="gs-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(handoffJson);
                  setNotice('Copied handoff JSON to clipboard.');
                }}
              >
                Copy
              </button>
            ) : null}
          </div>
          <textarea
            className="gs-textarea gs-mono"
            rows={13}
            readOnly
            value={handoffJson}
            placeholder="Generate compact project context JSON for your AI assistant."
          />
          {notice ? <div className="gs-banner-ok">{notice}</div> : null}
        </div>
      ) : (
        <div className="gs-section">
          <label className="gs-label">Paste validated JSON proposal</label>
          <textarea
            className="gs-textarea gs-mono"
            rows={10}
            placeholder='{"themeId": "historical-paper", "scenes": [...]}'
            value={proposalText}
            onChange={(e) => setProposalText(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="gs-btn" onClick={validateProposal}>
              Validate diff
            </button>
            <button
              type="button"
              className="gs-btn gs-btn-accent"
              disabled={!validationResult?.valid}
              onClick={applyProposal}
            >
              Apply
            </button>
            {validationResult ? (
              <button type="button" className="gs-btn" onClick={() => setValidationResult(null)}>
                Clear
              </button>
            ) : null}
          </div>

          {notice ? <div className="gs-banner-ok">{notice}</div> : null}

          {validationResult ? (
            <div className={validationResult.valid ? 'gs-banner-ok' : 'gs-banner-error'}>
              {validationResult.valid && validationResult.diff ? (
                <div className="gs-mono">
                  Valid · +{validationResult.diff.added.length} added ·{' '}
                  {validationResult.diff.updated.length} updated ·{' '}
                  {validationResult.diff.lockedSkipped.length} locked kept
                  {validationResult.diff.themeChange
                    ? ` · theme -> ${validationResult.diff.themeChange.to}`
                    : ''}
                </div>
              ) : (
                <div className="gs-mono">{validationResult.errors.join(' | ')}</div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
