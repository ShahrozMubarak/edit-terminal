import React, { useEffect, useState } from 'react';

interface RegisteredAsset {
  id: string;
  type: string;
  localPath: string;
  license: string;
  attribution: string;
  exists: boolean;
}

export const AssetManagerPanel: React.FC = () => {
  const [subTab, setSubTab] = useState<'registry' | 'import'>('registry');
  const [assets, setAssets] = useState<RegisteredAsset[]>([]);
  const [query, setQuery] = useState('');
  const [packJson, setPackJson] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadAssets = async () => {
    const res = await fetch('/api/assets');
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets ?? []);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const filtered = assets.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.id.toLowerCase().includes(q) ||
      a.type.toLowerCase().includes(q) ||
      a.localPath.toLowerCase().includes(q)
    );
  });

  const handleImportPack = async () => {
    setMsg(null);
    setErr(null);
    try {
      const parsed = JSON.parse(packJson);
      const res = await fetch('/api/assets/import-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error ?? 'Pack import rejected.');
        return;
      }
      setMsg(`Imported ${data.imported.length} asset(s) from "${data.packId}".`);
      setPackJson('');
      await loadAssets();
    } catch {
      setErr('Invalid JSON in asset pack manifest.');
    }
  };

  const missingCount = assets.filter((a) => !a.exists).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="gs-segmented">
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'registry' ? 'active' : ''}`}
          onClick={() => setSubTab('registry')}
        >
          Registry ({assets.length})
        </button>
        <button
          type="button"
          className={`gs-segmented-btn ${subTab === 'import' ? 'active' : ''}`}
          onClick={() => setSubTab('import')}
        >
          Import pack
        </button>
      </div>

      {subTab === 'registry' ? (
        <div className="gs-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="gs-label" style={{ margin: 0 }}>
              Verified local assets
            </span>
            <span className={`gs-pill ${missingCount === 0 ? 'gs-pill-ok' : 'gs-pill-danger'}`}>
              {missingCount === 0 ? 'All ready' : `${missingCount} missing`}
            </span>
          </div>
          <input
            className="gs-input"
            placeholder="Filter by ID, type, path…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
            {filtered.map((a) => (
              <div
                key={a.id}
                className="gs-card"
                style={{
                  padding: '8px 10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 8,
                  minWidth: 0,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 12, overflowWrap: 'anywhere' }}>
                    {a.id}
                  </div>
                  <div
                    className="gs-mono"
                    style={{ color: 'var(--muted)', overflowWrap: 'anywhere', marginTop: 2 }}
                  >
                    {a.type} · {a.localPath}
                  </div>
                </div>
                <span className={`gs-pill ${a.exists ? 'gs-pill-ok' : 'gs-pill-danger'}`}>
                  {a.exists ? 'OK' : 'Missing'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="gs-section">
          <label className="gs-label">Asset pack JSON manifest</label>
          <textarea
            className="gs-textarea gs-mono"
            rows={10}
            placeholder='{"packId":"sample-pack","assets":[{"id":"my-icon","filename":"icon.svg","source":"local","license":"MIT","svgContent":"<svg .../>"}]}'
            value={packJson}
            onChange={(e) => setPackJson(e.target.value)}
          />
          <button
            type="button"
            className="gs-btn gs-btn-pill gs-btn-ink"
            onClick={handleImportPack}
          >
            Validate &amp; import pack
          </button>
          {msg ? <div className="gs-banner-ok">{msg}</div> : null}
          {err ? <div className="gs-banner-error">{err}</div> : null}
        </div>
      )}
    </div>
  );
};
