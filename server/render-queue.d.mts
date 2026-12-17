export interface RenderCommandSpec {
  cmd: string;
  args: string[];
}

export function buildRenderArgs(params: {
  rootDir: string;
  renderScript: string;
  npxCmd: string;
  job: {
    projectId: string;
    profile: string;
    sceneId: string | null;
    outputPath: string;
    propsSnapshotPath: string;
  };
  snap: {
    manifest: {
      fps?: number;
      scenes: Array<{ id: string; durationInFrames: number }>;
    };
    sceneStarts: number[];
  };
}): RenderCommandSpec;
