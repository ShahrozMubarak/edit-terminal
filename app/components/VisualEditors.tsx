import React from 'react';
import { CARTOON_ANIMATION_IDS } from '../../src/cartoon/animations';
import { RIG_PART_IDS } from '../../src/cartoon/characterSchema';
import { CARTOON_EXPRESSIONS } from '../../src/cartoon/expressions';

export interface GenericScene {
  id: string;
  label: string;
  durationSeconds: number;
  sceneType: string;
  geo?: Record<string, any>;
  earth?: Record<string, any>;
  cartoon?: Record<string, any>;
  archival?: Record<string, any>;
  graphics?: Record<string, any>;
  camera?: Record<string, any>;
  transitionOut?: { type: string; durationInFrames: number };
  [key: string]: any;
}

export const ContextualSceneEditor: React.FC<{
  scene: GenericScene;
  onChange: (updater: (s: any) => any) => void;
  onSaveTemplate: () => Promise<void>;
}> = ({ scene, onChange, onSaveTemplate }) => {
  return (
    <div className="gs-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="gs-section-title">Visual controls</span>
        <button type="button" className="gs-btn" onClick={onSaveTemplate}>
          Save template
        </button>
      </div>

      {/* Transition Out Control (shared across all scene types) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 8 }}>
        <div>
          <label className="gs-label">Transition out</label>
          <select
            className="gs-select"
            value={scene.transitionOut?.type ?? 'cut'}
            onChange={(e) => {
              const t = e.target.value;
              onChange((s) => ({
                ...s,
                transitionOut: {
                  type: t,
                  durationInFrames: t === 'cut' ? 0 : s.transitionOut?.durationInFrames || 15,
                },
              }));
            }}
          >
            <option value="cut">Cut (0 overlap)</option>
            <option value="fade">Fade</option>
            <option value="slateWipe">Slate wipe</option>
            <option value="wipeLeft">Wipe left</option>
            <option value="slideRight">Slide right</option>
            <option value="matchZoom">Match zoom</option>
            <option value="paperReveal">Paper reveal</option>
          </select>
        </div>
        <div>
          <label className="gs-label">Frames</label>
          <input
            className="gs-input"
            type="number"
            min={0}
            max={60}
            disabled={(scene.transitionOut?.type ?? 'cut') === 'cut'}
            value={scene.transitionOut?.durationInFrames ?? 0}
            onChange={(e) =>
              onChange((s) => ({
                ...s,
                transitionOut: {
                  type: s.transitionOut?.type ?? 'fade',
                  durationInFrames: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                },
              }))
            }
          />
        </div>
      </div>

      {/* Map Studio Controls */}
      {scene.sceneType === 'cinematic-map-v2' && scene.geo ? (
        <>
          <div>
            <label className="gs-label">Region preset</label>
            <select
              className="gs-select"
              value={typeof scene.geo.region === 'string' ? scene.geo.region : 'hormuz'}
              onChange={(e) =>
                onChange((s) => ({ ...s, geo: { ...s.geo, region: e.target.value } }))
              }
            >
              <option value="hormuz">Strait of Hormuz</option>
              <option value="taiwan-strait">Taiwan Strait</option>
              <option value="eastern-europe">Eastern Europe</option>
              <option value="mediterranean">Mediterranean</option>
            </select>
          </div>
          <div>
            <label className="gs-label">Map style</label>
            <select
              className="gs-select"
              value={scene.geo.mapStyle ?? 'strategic-dark'}
              onChange={(e) =>
                onChange((s) => ({ ...s, geo: { ...s.geo, mapStyle: e.target.value } }))
              }
            >
              <option value="satellite">Satellite</option>
              <option value="strategic-dark">Strategic Dark</option>
              <option value="historical-paper">Historical Paper</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label className="gs-label">Start zoom</label>
              <input
                className="gs-input"
                type="number"
                step={0.05}
                min={0.8}
                max={4}
                value={scene.camera?.start?.zoom ?? 1.05}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    camera: {
                      ...s.camera,
                      start: {
                        lonLat: s.camera?.start?.lonLat ?? [56.2, 26.4],
                        zoom: Number(e.target.value) || 1.05,
                      },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="gs-label">End zoom</label>
              <input
                className="gs-input"
                type="number"
                step={0.05}
                min={0.8}
                max={4}
                value={scene.camera?.destination?.zoom ?? 1.25}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    camera: {
                      ...s.camera,
                      destination: {
                        lonLat: s.camera?.destination?.lonLat ?? [56.2, 26.4],
                        zoom: Number(e.target.value) || 1.25,
                      },
                    },
                  }))
                }
              />
            </div>
          </div>
        </>
      ) : null}

      {/* Earth Studio Controls */}
      {scene.sceneType === 'earth-globe' && scene.earth ? (
        <>
          <div>
            <label className="gs-label">Earth theme</label>
            <select
              className="gs-select"
              value={scene.earth.theme ?? 'strategic-dark'}
              onChange={(e) =>
                onChange((s) => ({ ...s, earth: { ...s.earth, theme: e.target.value } }))
              }
            >
              <option value="satellite">Satellite</option>
              <option value="strategic-dark">Strategic Dark</option>
              <option value="historical-paper">Historical Paper</option>
            </select>
          </div>
          <div>
            <label className="gs-label">Render mode</label>
            <select
              className="gs-select"
              value={scene.earth.renderMode ?? 'webgl'}
              onChange={(e) =>
                onChange((s) => ({ ...s, earth: { ...s.earth, renderMode: e.target.value } }))
              }
            >
              <option value="webgl">WebGL 3D</option>
              <option value="2d-fallback">2D Fallback</option>
            </select>
          </div>
        </>
      ) : null}

      {/* Cartoon Studio Controls */}
      {scene.sceneType === 'cartoon-scene' && scene.cartoon ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label className="gs-label">Environment</label>
              <select
                className="gs-select"
                value={scene.cartoon.environment ?? 'maritime-port'}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    cartoon: { ...s.cartoon, environment: e.target.value },
                  }))
                }
              >
                <option value="maritime-port">Maritime port</option>
                <option value="meeting-room">Meeting room</option>
                <option value="historical-village">Historical village</option>
                <option value="desert-landscape">Desert landscape</option>
                <option value="medieval-castle">Medieval castle</option>
                <option value="modern-city">Modern city</option>
              </select>
            </div>
            <div>
              <label className="gs-label">Time of day</label>
              <select
                className="gs-select"
                value={scene.cartoon.timeOfDay ?? 'day'}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    cartoon: { ...s.cartoon, timeOfDay: e.target.value },
                  }))
                }
              >
                <option value="day">Day</option>
                <option value="dusk">Dusk</option>
                <option value="night">Night</option>
              </select>
            </div>
          </div>

          {Array.isArray(scene.cartoon.actors) && scene.cartoon.actors[0] ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="gs-label">Lead expression</label>
                <select
                  className="gs-select"
                  value={scene.cartoon.actors[0].expression ?? 'neutral'}
                  onChange={(e) =>
                    onChange((s) => {
                      const actors = [...s.cartoon.actors];
                      actors[0] = { ...actors[0], expression: e.target.value };
                      return { ...s, cartoon: { ...s.cartoon, actors } };
                    })
                  }
                >
                  {CARTOON_EXPRESSIONS.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="gs-label">Lead animation</label>
                <select
                  className="gs-select"
                  value={scene.cartoon.actors[0].animation ?? 'idle'}
                  onChange={(e) =>
                    onChange((s) => {
                      const actors = [...s.cartoon.actors];
                      actors[0] = { ...actors[0], animation: e.target.value };
                      return { ...s, cartoon: { ...s.cartoon, actors } };
                    })
                  }
                >
                  {CARTOON_ANIMATION_IDS.map((anim) => (
                    <option key={anim} value={anim}>
                      {anim}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1', color: 'var(--muted)' }} className="gs-mono">
                Rig slots ({RIG_PART_IDS.length}): {RIG_PART_IDS.slice(0, 5).join(', ')}…
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      {/* Archival Studio Controls */}
      {scene.sceneType === 'archival-scene' && scene.archival ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label className="gs-label">Camera pan X</label>
              <input
                className="gs-input"
                type="number"
                value={scene.archival.cameraPanX ?? 0}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    archival: { ...s.archival, cameraPanX: Number(e.target.value) || 0 },
                  }))
                }
              />
            </div>
            <div>
              <label className="gs-label">Camera pan Y</label>
              <input
                className="gs-input"
                type="number"
                value={scene.archival.cameraPanY ?? 0}
                onChange={(e) =>
                  onChange((s) => ({
                    ...s,
                    archival: { ...s.archival, cameraPanY: Number(e.target.value) || 0 },
                  }))
                }
              />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={scene.archival.showAuthenticityBadge !== false}
              onChange={(e) =>
                onChange((s) => ({
                  ...s,
                  archival: { ...s.archival, showAuthenticityBadge: e.target.checked },
                }))
              }
            />
            Show provenance authenticity badge
          </label>
        </>
      ) : null}

      {/* Graphics Studio Controls */}
      {scene.sceneType === 'graphics-scene' && scene.graphics ? (
        <>
          <div>
            <label className="gs-label">Graphics headline</label>
            <input
              className="gs-input"
              value={scene.graphics.headline ?? ''}
              onChange={(e) =>
                onChange((s) => ({
                  ...s,
                  graphics: { ...s.graphics, headline: e.target.value },
                }))
              }
            />
          </div>
          {scene.graphics.stat ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="gs-label">Stat value</label>
                <input
                  className="gs-input"
                  type="number"
                  value={scene.graphics.stat.value}
                  onChange={(e) =>
                    onChange((s) => ({
                      ...s,
                      graphics: {
                        ...s.graphics,
                        stat: { ...s.graphics.stat, value: Number(e.target.value) || 0 },
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label className="gs-label">Stat unit</label>
                <input
                  className="gs-input"
                  value={scene.graphics.stat.unit}
                  onChange={(e) =>
                    onChange((s) => ({
                      ...s,
                      graphics: {
                        ...s.graphics,
                        stat: { ...s.graphics.stat, unit: e.target.value },
                      },
                    }))
                  }
                />
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
};
