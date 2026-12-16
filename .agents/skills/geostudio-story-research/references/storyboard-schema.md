# Documentary Storyboard JSON Schema Reference

```json
{
  "episodeId": "red-sea-corridor-01",
  "fps": 30,
  "width": 1920,
  "height": 1080,
  "scenes": [
    {
      "id": "scene-01-overview",
      "durationInFrames": 165,
      "narration": "Every day, vessels transit the narrow maritime corridor linking Europe and Asia.",
      "visualType": "map",
      "geo": {
        "highlightIsoIds": ["528", "818", "887", "356", "360"],
        "routeId": "rotterdam-singapore"
      },
      "camera": { "startZoom": 1.0, "endZoom": 1.12, "focusLonLat": [42, 22] },
      "onScreenText": {
        "kicker": "GEOPOLITICAL BRIEFING",
        "headline": "The Eurasian Maritime Corridor",
        "citation": "Map data: Natural Earth 110m (Public Domain)"
      },
      "assets": ["natural-earth-countries-110m"],
      "transitionOut": { "type": "fade", "durationInFrames": 15 }
    }
  ]
}
```
