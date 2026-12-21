# Niovi • A forced turn

A 30-second historical short about the tanker Niovi on 3 May 2023. The account of the seizure is attributed to the U.S. Navy. The line on the map illustrates the sea passage and is not a measured ship position or an AIS track. The ship symbol indicates the intended route. The moving highlights on land represent places being discussed.

## Sources and reuse

The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.

- [U.S. Navy / NAVCENT Public Affairs via DVIDS](https://www.dvidshub.net/video/881959/second-merchant-vessel-seized-within-week-iran). Public domain footage dated 3 May 2023, release 230503-N-NO146-2001. Excerpts start at source seconds 12 and 45. The cuts are silent, reframed, color graded and annotated. [DVIDS use guidance](https://www.dvidshub.net/about/copyright).
- [U.S. Naval Forces Central Command account](https://www.cusnc.navy.mil/Media/News/Display/Article/3382465/second-merchant-vessel-seized-within-a-week-by-iran/). Voyage endpoints and sequence of events.
- [International Energy Agency](https://www.iea.org/about/oil-security-and-emission/strait-of-hormuz). The 21 nmi figure describes the strait at its narrowest. The ring is a locator, not a scale bar.
- [Natural Earth via world-atlas](https://github.com/topojson/world-atlas), 1:10m coastline and country polygons. [Dubai reference](https://www.gac.com/hot-port-news/creation-of-rendezvous-position-of-port-rashid) and [Fujairah reference](https://uaelegislation.gov.ae/en/legislations/2221/download#page=2). Route control points use the project's existing Persian Gulf approaches.
- [Terrain Tiles by Mapzen via AWS Open Data](https://registry.opendata.aws/terrain-tiles/), accessed 17 December 2026. Derived shading from Terrarium zoom 8 data. United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. [Terrain attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Original synthesized score and sound effects. Synthetic English narration using [Kokoro 82M v1.0](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), am_michael. Inter Variable under the SIL Open Font License.

## Editing

In Edit Terminal open Niovi • A forced turn. This is one continuous 900-frame cinematic template. Change the camera keys, type and archive edit in src/components/cinematic/NioviTransit.tsx. The route and projection are in src/geo/niovi.ts. The two archive excerpts and the premixed track are under public/niovi. The standalone SRT contains estimated phrase timings.

Run `npm ci`, then `npm run geostudio -- render niovi-30 --profile=1080p`. Use `npm run geostudio -- qa niovi-30` to check the result. The template and clips are set up for 30 fps.

## Editorial review

Reviewed 30 samples across the full cut, including the shift from the boats to the coast and the return to the tanker. The moving camera keeps both ports in context before it closes in on the strait. The small source labels and synthetic voice are the main limitations for mobile viewing and listening.

| Category | Score out of 10 |
| --- | --- |
| Composition | 8 |
| Typography | 8 |
| Illustration | 8 |
| Motion | 8 |
| Camera | 8 |
| Storytelling | 8 |
| Pacing | 8 |
| Audio | 7 |
| Consistency | 8 |
| Mobile legibility | 7 |
