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

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="gs-label" style={{ margin: 0 }}>
            Documentary Script (Markdown / TXT)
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
          rows={12}
          value={script}
          onChange={(e) => onScriptChange(e.target.value)}
        />
      </div>

      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Research &amp; Sources Ledger ({sources.filter((s) => s.verified).length}/{sources.length} verified)
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
          {sources.map((rec, idx) => (
            <div
              key={rec.id}
              style={{
                padding: 8,
                borderRadius: 6,
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                fontSize: 12,
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{rec.claim}</div>
              <div className="gs-mono" style={{ color: 'var(--muted)', marginBottom: 6 }}>
                {rec.id} · {rec.source}
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginRight: 12 }}>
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
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
            <button className="gs-btn gs-btn-primary" onClick={addSource}>
              Add
            </button>
          </div>
        </div>
      </div>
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
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Voiceover &amp; Cached Waveform
        </span>
        <div className="gs-mono" style={{ color: 'var(--muted)' }}>
          Voice: {voiceType} · Timing provenance: {timingSource}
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
                <div className="gs-mono" style={{ color: 'var(--gold)', marginBottom: 6 }}>
                  {waveform.source} · {waveform.durationSeconds}s ({waveform.bins} bins)
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    height: 64,
                    padding: '6px 8px',
                    background: 'var(--bg)',
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                  }}
                >
                  {waveform.peaks.map((p, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${Math.max(6, Math.round(p * 100))}%`,
                        background: 'var(--gold)',
                        borderRadius: 1,
                        opacity: 0.85,
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : wfError ? (
              <div className="gs-mono" style={{ color: 'var(--conflict)' }}>
                {wfError}
              </div>
            ) : (
              <div className="gs-mono" style={{ color: 'var(--muted)' }}>
                Computing waveform…
              </div>
            )}
          </>
        ) : (
          <div className="gs-mono" style={{ color: 'var(--muted)' }}>
            Selected scene has no narration clip attached.
          </div>
        )}
      </div>

      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          Import SRT / WebVTT Captions
        </span>
        <textarea
          className="gs-textarea"
          rows={6}
          placeholder={'1\n00:00:00,500 --> 00:00:04,000\nPaste SRT or WEBVTT cues here…'}
          value={srtInput}
          onChange={(e) => setSrtInput(e.target.value)}
        />
        <button
          className="gs-btn gs-btn-primary"
          onClick={async () => {
            if (!srtInput.trim()) return;
            await onImportSubtitles(srtInput);
            setSrtInput('');
          }}
        >
          Import &amp; Sync Captions
        </button>
      </div>
    </div>
  );
};

export const AgentHandoffPanel: React.FC<{
  projectId: string;
  onProposalApplied: (updatedProject: unknown) => void;
}> = ({ projectId, onProposalApplied }) => {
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
    setNotice('Exported compact agent handoff package (copy & paste into Antigravity/Codex/ChatGPT).');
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
      setNotice('Proposal applied with automatic revision snapshot.');
    } catch {
      setNotice('Invalid JSON syntax.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="gs-label" style={{ margin: 0 }}>
            1. Export Agent Handoff Package
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="gs-btn gs-btn-primary" onClick={exportHandoff}>
              Export Package
            </button>
            {handoffJson ? (
              <button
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
        </div>
        <textarea
          className="gs-textarea gs-mono"
          rows={10}
          readOnly
          value={handoffJson}
          placeholder="Click Export Package to generate compact context JSON for your AI agent."
        />
      </div>

      <div className="gs-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="gs-label" style={{ margin: 0 }}>
          2. Import &amp; Validate Proposal JSON (Data Only — Never Executes Code)
        </span>
        <textarea
          className="gs-textarea gs-mono"
          rows={7}
          placeholder='{"themeId": "historical-paper", "scenes": [...]}'
          value={proposalText}
          onChange={(e) => setProposalText(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="gs-btn" onClick={validateProposal}>
            Validate &amp; Preview Diff
          </button>
          <button
            className="gs-btn gs-btn-primary"
            disabled={!validationResult?.valid}
            onClick={applyProposal}
          >
            Apply Proposal
          </button>
          {validationResult ? (
            <button className="gs-btn" onClick={() => setValidationResult(null)}>
              Reject
            </button>
          ) : null}
        </div>

        {notice ? <div className="gs-banner-ok">{notice}</div> : null}

        {validationResult ? (
          <div className={validationResult.valid ? 'gs-banner-ok' : 'gs-banner-error'}>
            {validationResult.valid && validationResult.diff ? (
              <div className="gs-mono">
                VALID · +{validationResult.diff.added.length} added ·{' '}
                {validationResult.diff.updated.length} updated ·{' '}
                {validationResult.diff.lockedSkipped.length} locked preserved
                {validationResult.diff.themeChange
                  ? ` · theme ${validationResult.diff.themeChange.from} -> ${validationResult.diff.themeChange.to}`
                  : ''}
              </div>
            ) : (
              <div className="gs-mono">{validationResult.errors.join(' | ')}</div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

