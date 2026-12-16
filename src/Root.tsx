import React from 'react';
import { Composition, Folder } from 'remotion';
import {
  CARTOON_ENGINE_SHOWCASE_META,
  CartoonEngineShowcase,
} from './compositions/cartoon/CartoonEngineShowcase';
import {
  CARTOON_SHOWCASE_META,
  CartoonCameraShowcase,
  CartoonCrowdShowcase,
  CartoonEnvironmentShowcase,
  CartoonPropsShowcase,
  CharacterDialogueShowcase,
  CharacterExpressionsShowcase,
  CharacterMovementShowcase,
  CharacterRigShowcase,
} from './compositions/cartoon/CartoonShowcases';
import {
  EARTH_ENGINE_SHOWCASE_META,
  EarthEngineShowcase,
} from './compositions/earth/EarthEngineShowcase';
import {
  EARTH_SHOWCASE_META,
  EARTH_TO_MAP_SHOWCASE_META,
  EarthCameraShowcase,
  EarthCountryHighlightShowcase,
  EarthNightShowcase,
  EarthRoutesShowcase,
  EarthSatelliteShowcase,
  EarthStrategicShowcase,
  EarthToMapShowcase,
} from './compositions/earth/EarthShowcases';
import {
  DocumentaryEpisode,
  DocumentaryEpisodePropsSchema,
} from './compositions/DocumentaryEpisode';
import { GeoStudioDemo } from './compositions/GeoStudioDemo';
import { MAP_SHOWCASE_META, MapShowcase } from './compositions/MapShowcase';
import {
  ARCHIVAL_SHOWCASE_FRAMES,
  ARCHIVAL_SHOWCASE_MANIFEST,
} from './episodes/archivalShowcase';
import {
  applyEpisodeTheme,
  GRAPHICS_SHOWCASE_FRAMES,
  GRAPHICS_SHOWCASE_MANIFEST,
} from './episodes/graphicsShowcase';
import {
  MIXED_ENGINE_SHOWCASE_FRAMES,
  MIXED_ENGINE_SHOWCASE_MANIFEST,
} from './episodes/mixedEngineShowcase';
import { STRAIT_OF_HORMUZ_MANIFEST } from './episodes/straitOfHormuz';
import {
  WORLD_REGIONS_SHOWCASE_FRAMES,
  WORLD_REGIONS_SHOWCASE_MANIFEST,
} from './episodes/worldRegionsShowcase';
import { computeEpisodeDurationFrames } from './schemas/episode';
import {
  CAMERA_DEPTH_SHOWCASE_META,
  CameraDepthShowcase,
} from './compositions/showcases/CameraDepthShowcase';
import {
  CHARACTER_SHOWCASE_META,
  CharacterShowcase,
} from './compositions/showcases/CharacterShowcase';
import {
  CHARTS_TIMELINES_SHOWCASE_META,
  ChartsTimelinesShowcase,
} from './compositions/showcases/ChartsTimelinesShowcase';
import {
  FLAGS_SYMBOLS_SHOWCASE_META,
  FlagsSymbolsShowcase,
} from './compositions/showcases/FlagsSymbolsShowcase';
import {
  MAP_CAMERA_SHOWCASE_META,
  MapCameraShowcase,
} from './compositions/showcases/MapCameraShowcase';
import {
  MAP_ROUTES_LABELS_SHOWCASE_META,
  MapRoutesLabelsShowcase,
} from './compositions/showcases/MapRoutesLabelsShowcase';
import {
  TITLES_LOWER_THIRDS_SHOWCASE_META,
  TitlesLowerThirdsShowcase,
} from './compositions/showcases/TitlesLowerThirdsShowcase';
import {
  TRANSITIONS_SHOWCASE_META,
  TransitionsShowcase,
} from './compositions/showcases/TransitionsShowcase';
import {
  MAP_V2_SHOWCASE_META,
  MAP_V2_STYLE_PREVIEW_META,
  MapV2HistoricalPaper,
  MapV2Satellite,
  MapV2Showcase,
  MapV2StrategicDark,
} from './compositions/v2/MapV2Showcase';
import { DEMO_VIDEO } from './theme/brand';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={DEMO_VIDEO.id}
        component={GeoStudioDemo}
        durationInFrames={DEMO_VIDEO.totalFrames}
        fps={DEMO_VIDEO.fps}
        width={DEMO_VIDEO.width}
        height={DEMO_VIDEO.height}
      />

      <Folder name="Documentaries">
        <Composition
          id="DocumentaryEpisode"
          component={DocumentaryEpisode}
          durationInFrames={computeEpisodeDurationFrames(STRAIT_OF_HORMUZ_MANIFEST)}
          fps={STRAIT_OF_HORMUZ_MANIFEST.fps}
          width={STRAIT_OF_HORMUZ_MANIFEST.width}
          height={STRAIT_OF_HORMUZ_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: STRAIT_OF_HORMUZ_MANIFEST }}
          calculateMetadata={({ props }) => ({
            durationInFrames: computeEpisodeDurationFrames(props.manifest),
            fps: props.manifest.fps,
            width: props.manifest.width,
            height: props.manifest.height,
          })}
        />
        <Composition
          id="StraitOfHormuzPilot"
          component={DocumentaryEpisode}
          durationInFrames={computeEpisodeDurationFrames(STRAIT_OF_HORMUZ_MANIFEST)}
          fps={STRAIT_OF_HORMUZ_MANIFEST.fps}
          width={STRAIT_OF_HORMUZ_MANIFEST.width}
          height={STRAIT_OF_HORMUZ_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: STRAIT_OF_HORMUZ_MANIFEST }}
        />
      </Folder>

      <Folder name="Maps-V2">
        <Composition
          id={MAP_V2_SHOWCASE_META.id}
          component={MapV2Showcase}
          durationInFrames={MAP_V2_SHOWCASE_META.durationInFrames}
          fps={MAP_V2_SHOWCASE_META.fps}
          width={MAP_V2_SHOWCASE_META.width}
          height={MAP_V2_SHOWCASE_META.height}
        />
        <Composition
          id="MapV2Satellite"
          component={MapV2Satellite}
          durationInFrames={MAP_V2_STYLE_PREVIEW_META.durationInFrames}
          fps={MAP_V2_STYLE_PREVIEW_META.fps}
          width={MAP_V2_STYLE_PREVIEW_META.width}
          height={MAP_V2_STYLE_PREVIEW_META.height}
          defaultProps={{ globalDive: false }}
        />
        <Composition
          id="MapV2StrategicDark"
          component={MapV2StrategicDark}
          durationInFrames={MAP_V2_STYLE_PREVIEW_META.durationInFrames}
          fps={MAP_V2_STYLE_PREVIEW_META.fps}
          width={MAP_V2_STYLE_PREVIEW_META.width}
          height={MAP_V2_STYLE_PREVIEW_META.height}
        />
        <Composition
          id="MapV2HistoricalPaper"
          component={MapV2HistoricalPaper}
          durationInFrames={MAP_V2_STYLE_PREVIEW_META.durationInFrames}
          fps={MAP_V2_STYLE_PREVIEW_META.fps}
          width={MAP_V2_STYLE_PREVIEW_META.width}
          height={MAP_V2_STYLE_PREVIEW_META.height}
        />
        <Composition
          id="WorldRegionsMapShowcase"
          component={DocumentaryEpisode}
          durationInFrames={WORLD_REGIONS_SHOWCASE_FRAMES}
          fps={WORLD_REGIONS_SHOWCASE_MANIFEST.fps}
          width={WORLD_REGIONS_SHOWCASE_MANIFEST.width}
          height={WORLD_REGIONS_SHOWCASE_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: WORLD_REGIONS_SHOWCASE_MANIFEST }}
        />
      </Folder>

      <Folder name="Earth-3D">
        <Composition
          id={EARTH_ENGINE_SHOWCASE_META.id}
          component={EarthEngineShowcase}
          durationInFrames={EARTH_ENGINE_SHOWCASE_META.durationInFrames}
          fps={EARTH_ENGINE_SHOWCASE_META.fps}
          width={EARTH_ENGINE_SHOWCASE_META.width}
          height={EARTH_ENGINE_SHOWCASE_META.height}
        />
        <Composition
          id="EarthSatelliteShowcase"
          component={EarthSatelliteShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthStrategicShowcase"
          component={EarthStrategicShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthNightShowcase"
          component={EarthNightShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthCountryHighlightShowcase"
          component={EarthCountryHighlightShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthRoutesShowcase"
          component={EarthRoutesShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthCameraShowcase"
          component={EarthCameraShowcase}
          durationInFrames={EARTH_SHOWCASE_META.durationInFrames}
          fps={EARTH_SHOWCASE_META.fps}
          width={EARTH_SHOWCASE_META.width}
          height={EARTH_SHOWCASE_META.height}
        />
        <Composition
          id="EarthToMapShowcase"
          component={EarthToMapShowcase}
          durationInFrames={EARTH_TO_MAP_SHOWCASE_META.durationInFrames}
          fps={EARTH_TO_MAP_SHOWCASE_META.fps}
          width={EARTH_TO_MAP_SHOWCASE_META.width}
          height={EARTH_TO_MAP_SHOWCASE_META.height}
        />
      </Folder>

      <Folder name="Cartoon-V2">
        <Composition
          id={CARTOON_ENGINE_SHOWCASE_META.id}
          component={CartoonEngineShowcase}
          durationInFrames={CARTOON_ENGINE_SHOWCASE_META.durationInFrames}
          fps={CARTOON_ENGINE_SHOWCASE_META.fps}
          width={CARTOON_ENGINE_SHOWCASE_META.width}
          height={CARTOON_ENGINE_SHOWCASE_META.height}
        />
        <Composition
          id="CharacterRigShowcase"
          component={CharacterRigShowcase}
          durationInFrames={CARTOON_SHOWCASE_META.durationInFrames}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CharacterMovementShowcase"
          component={CharacterMovementShowcase}
          durationInFrames={240}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CharacterExpressionsShowcase"
          component={CharacterExpressionsShowcase}
          durationInFrames={210}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CharacterDialogueShowcase"
          component={CharacterDialogueShowcase}
          durationInFrames={210}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CartoonCrowdShowcase"
          component={CartoonCrowdShowcase}
          durationInFrames={CARTOON_SHOWCASE_META.durationInFrames}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CartoonEnvironmentShowcase"
          component={CartoonEnvironmentShowcase}
          durationInFrames={270}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CartoonPropsShowcase"
          component={CartoonPropsShowcase}
          durationInFrames={CARTOON_SHOWCASE_META.durationInFrames}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
        <Composition
          id="CartoonCameraShowcase"
          component={CartoonCameraShowcase}
          durationInFrames={CARTOON_SHOWCASE_META.durationInFrames}
          fps={CARTOON_SHOWCASE_META.fps}
          width={CARTOON_SHOWCASE_META.width}
          height={CARTOON_SHOWCASE_META.height}
        />
      </Folder>

      <Folder name="Archival-V1">
        <Composition
          id="ArchivalEngineShowcase"
          component={DocumentaryEpisode}
          durationInFrames={ARCHIVAL_SHOWCASE_FRAMES}
          fps={ARCHIVAL_SHOWCASE_MANIFEST.fps}
          width={ARCHIVAL_SHOWCASE_MANIFEST.width}
          height={ARCHIVAL_SHOWCASE_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: ARCHIVAL_SHOWCASE_MANIFEST }}
        />
      </Folder>

      <Folder name="Graphics-and-Themes">
        <Composition
          id="GraphicsEngineShowcase"
          component={DocumentaryEpisode}
          durationInFrames={GRAPHICS_SHOWCASE_FRAMES}
          fps={GRAPHICS_SHOWCASE_MANIFEST.fps}
          width={GRAPHICS_SHOWCASE_MANIFEST.width}
          height={GRAPHICS_SHOWCASE_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: GRAPHICS_SHOWCASE_MANIFEST }}
        />
        <Composition
          id="GraphicsEngineShowcasePaper"
          component={DocumentaryEpisode}
          durationInFrames={GRAPHICS_SHOWCASE_FRAMES}
          fps={GRAPHICS_SHOWCASE_MANIFEST.fps}
          width={GRAPHICS_SHOWCASE_MANIFEST.width}
          height={GRAPHICS_SHOWCASE_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{
            manifest: applyEpisodeTheme(
              GRAPHICS_SHOWCASE_MANIFEST,
              'historical-paper'
            ),
          }}
        />
        <Composition
          id="MixedEngineShowcase"
          component={DocumentaryEpisode}
          durationInFrames={MIXED_ENGINE_SHOWCASE_FRAMES}
          fps={MIXED_ENGINE_SHOWCASE_MANIFEST.fps}
          width={MIXED_ENGINE_SHOWCASE_MANIFEST.width}
          height={MIXED_ENGINE_SHOWCASE_MANIFEST.height}
          schema={DocumentaryEpisodePropsSchema}
          defaultProps={{ manifest: MIXED_ENGINE_SHOWCASE_MANIFEST }}
        />
      </Folder>

      <Folder name="Maps">
        <Composition
          id={MAP_SHOWCASE_META.id}
          component={MapShowcase}
          durationInFrames={MAP_SHOWCASE_META.durationInFrames}
          fps={MAP_SHOWCASE_META.fps}
          width={MAP_SHOWCASE_META.width}
          height={MAP_SHOWCASE_META.height}
        />
        <Composition
          id={MAP_CAMERA_SHOWCASE_META.id}
          component={MapCameraShowcase}
          durationInFrames={MAP_CAMERA_SHOWCASE_META.durationInFrames}
          fps={MAP_CAMERA_SHOWCASE_META.fps}
          width={MAP_CAMERA_SHOWCASE_META.width}
          height={MAP_CAMERA_SHOWCASE_META.height}
        />
        <Composition
          id={MAP_ROUTES_LABELS_SHOWCASE_META.id}
          component={MapRoutesLabelsShowcase}
          durationInFrames={MAP_ROUTES_LABELS_SHOWCASE_META.durationInFrames}
          fps={MAP_ROUTES_LABELS_SHOWCASE_META.fps}
          width={MAP_ROUTES_LABELS_SHOWCASE_META.width}
          height={MAP_ROUTES_LABELS_SHOWCASE_META.height}
        />
      </Folder>

      <Folder name="Characters-and-Symbols">
        <Composition
          id={CHARACTER_SHOWCASE_META.id}
          component={CharacterShowcase}
          durationInFrames={CHARACTER_SHOWCASE_META.durationInFrames}
          fps={CHARACTER_SHOWCASE_META.fps}
          width={CHARACTER_SHOWCASE_META.width}
          height={CHARACTER_SHOWCASE_META.height}
        />
        <Composition
          id={FLAGS_SYMBOLS_SHOWCASE_META.id}
          component={FlagsSymbolsShowcase}
          durationInFrames={FLAGS_SYMBOLS_SHOWCASE_META.durationInFrames}
          fps={FLAGS_SYMBOLS_SHOWCASE_META.fps}
          width={FLAGS_SYMBOLS_SHOWCASE_META.width}
          height={FLAGS_SYMBOLS_SHOWCASE_META.height}
        />
      </Folder>

      <Folder name="Typography-and-Charts">
        <Composition
          id={TITLES_LOWER_THIRDS_SHOWCASE_META.id}
          component={TitlesLowerThirdsShowcase}
          durationInFrames={TITLES_LOWER_THIRDS_SHOWCASE_META.durationInFrames}
          fps={TITLES_LOWER_THIRDS_SHOWCASE_META.fps}
          width={TITLES_LOWER_THIRDS_SHOWCASE_META.width}
          height={TITLES_LOWER_THIRDS_SHOWCASE_META.height}
        />
        <Composition
          id={CHARTS_TIMELINES_SHOWCASE_META.id}
          component={ChartsTimelinesShowcase}
          durationInFrames={CHARTS_TIMELINES_SHOWCASE_META.durationInFrames}
          fps={CHARTS_TIMELINES_SHOWCASE_META.fps}
          width={CHARTS_TIMELINES_SHOWCASE_META.width}
          height={CHARTS_TIMELINES_SHOWCASE_META.height}
        />
      </Folder>

      <Folder name="Transitions-and-Camera">
        <Composition
          id={TRANSITIONS_SHOWCASE_META.id}
          component={TransitionsShowcase}
          durationInFrames={TRANSITIONS_SHOWCASE_META.durationInFrames}
          fps={TRANSITIONS_SHOWCASE_META.fps}
          width={TRANSITIONS_SHOWCASE_META.width}
          height={TRANSITIONS_SHOWCASE_META.height}
        />
        <Composition
          id={CAMERA_DEPTH_SHOWCASE_META.id}
          component={CameraDepthShowcase}
          durationInFrames={CAMERA_DEPTH_SHOWCASE_META.durationInFrames}
          fps={CAMERA_DEPTH_SHOWCASE_META.fps}
          width={CAMERA_DEPTH_SHOWCASE_META.width}
          height={CAMERA_DEPTH_SHOWCASE_META.height}
        />
      </Folder>
    </>
  );
};
