import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Map, Globe, Layers, Activity } from "lucide-react";

interface MapVisualizationPanelProps {
  beforeImage?: File | null;
  afterImage?: File | null;
  analysisResults?: any;
  selectedAOI?: any;
}

const MapVisualizationPanel = ({
  beforeImage = null,
  afterImage = null,
  analysisResults = null,
  selectedAOI = null,
}: MapVisualizationPanelProps) => {
  const [mapMode, setMapMode] = useState<string>("split");
  const [blendMode, setBlendMode] = useState<string>("normal");
  const [opacity, setOpacity] = useState<number>(50);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [showDiffHeatmap, setShowDiffHeatmap] = useState<boolean>(false);
  const [basemap, setBasemap] = useState<string>("carto-dark");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [mapCoordinates, setMapCoordinates] = useState({ lat: 40.7128, lng: -74.0060 });
  const [zoom, setZoom] = useState(15);

  // Update map coordinates when analysis results change
  useEffect(() => {
    if (analysisResults?.coordinates) {
      setMapCoordinates(analysisResults.coordinates);
    }
  }, [analysisResults]);

  // Get filenames for display
  const beforeFileName = beforeImage?.name || "No file selected";
  const afterFileName = afterImage?.name || "No file selected";

  // Generate SAR-specific imagery URLs based on analysis results
  const sarBeforeImageUrl = analysisResults?.beforePreviewUrl || "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=800&q=80";
  const sarAfterImageUrl = analysisResults?.afterPreviewUrl || "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=800&q=80";
  const sarChangeOverlay = analysisResults?.diffPreview || "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&q=70";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-cyan-400 glow-text">
          <Map className="inline-block mr-2 h-6 w-6" />
          Interactive SAR Map Visualization
        </h2>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
          <span className="text-sm text-cyan-400">LIVE SAR DATA</span>
        </div>
      </div>

      {/* File Information */}
      <div className="grid grid-cols-2 gap-4">
        <div className="hologram-card p-4 rounded-lg">
          <h3 className="text-sm font-medium text-cyan-400">Before SAR Image</h3>
          <p className="text-xs text-muted-foreground truncate">{beforeFileName}</p>
        </div>
        <div className="hologram-card p-4 rounded-lg">
          <h3 className="text-sm font-medium text-cyan-400">After SAR Image</h3>
          <p className="text-xs text-muted-foreground truncate">{afterFileName}</p>
        </div>
      </div>

      {/* Map Controls */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="hologram-card p-4 rounded-lg">
          <Label className="block text-sm font-medium text-foreground mb-2">
            Basemap
          </Label>
          <Select value={basemap} onValueChange={setBasemap}>
            <SelectTrigger className="glass-card">
              <SelectValue placeholder="Select basemap" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="carto-dark">Carto Dark</SelectItem>
              <SelectItem value="carto-light">Carto Light</SelectItem>
              <SelectItem value="osm">OpenStreetMap</SelectItem>
              <SelectItem value="terrain">Terrain</SelectItem>
              <SelectItem value="satellite">Satellite</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="hologram-card p-4 rounded-lg">
          <Label className="block text-sm font-medium text-foreground mb-2">
            View Mode
          </Label>
          <Select value={mapMode} onValueChange={setMapMode}>
            <SelectTrigger className="glass-card">
              <SelectValue placeholder="Select view mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="split">Split View</SelectItem>
              <SelectItem value="overlay">Overlay</SelectItem>
              <SelectItem value="swipe">Swipe</SelectItem>
              <SelectItem value="blend">Blend</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="hologram-card p-4 rounded-lg">
          <Label className="block text-sm font-medium text-foreground mb-2">
            Blend Mode
          </Label>
          <Select value={blendMode} onValueChange={setBlendMode}>
            <SelectTrigger className="glass-card">
              <SelectValue placeholder="Select blend mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="multiply">Multiply</SelectItem>
              <SelectItem value="screen">Screen</SelectItem>
              <SelectItem value="overlay">Overlay</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="hologram-card p-4 rounded-lg">
          <Label className="block text-sm font-medium text-foreground mb-2">
            Opacity: {opacity}%
          </Label>
          <Slider
            min={0}
            max={100}
            step={5}
            value={[opacity]}
            onValueChange={(value) => setOpacity(value[0])}
            className="mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="hologram-card p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="showVectors"
              checked={showVectors}
              onChange={(e) => setShowVectors(e.target.checked)}
              className="accent-cyan-500"
            />
            <Label htmlFor="showVectors" className="text-sm font-medium text-foreground">
              Show Vector Overlays
            </Label>
          </div>
        </div>

        <div className="hologram-card p-4 rounded-lg">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="showDiffHeatmap"
              checked={showDiffHeatmap}
              onChange={(e) => setShowDiffHeatmap(e.target.checked)}
              className="accent-cyan-500"
            />
            <Label htmlFor="showDiffHeatmap" className="text-sm font-medium text-foreground">
              Show Diff Heatmap
            </Label>
          </div>
        </div>
      </div>

      {/* Map Display */}
      <Card className="hologram-card">
        <CardContent className="p-6">
          <div className="relative bg-muted/10 rounded-lg overflow-hidden glow-border" style={{ height: "600px" }}>
            {/* Map Background - This would be a real map in production */}
            <div className="absolute inset-0 bg-gray-900">
              <div className="w-full h-full grid grid-cols-20 grid-rows-20">
                {Array.from({ length: 400 }).map((_, i) => (
                  <div key={i} className="border border-cyan-900/20"></div>
                ))}
              </div>
            </div>

            {mapMode === "split" && (
              <div className="flex h-full">
                <div className="flex-1 relative">
                  <div className="absolute top-2 left-2 bg-black/70 text-cyan-400 px-2 py-1 rounded text-sm z-10">
                    BEFORE SAR
                  </div>
                  <img
                    src={sarBeforeImageUrl}
                    alt="Before SAR image"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-px bg-cyan-500 shadow-[0_0_10px_rgba(0,191,255,0.5)]"></div>
                <div className="flex-1 relative">
                  <div className="absolute top-2 left-2 bg-black/70 text-cyan-400 px-2 py-1 rounded text-sm z-10">
                    AFTER SAR
                  </div>
                  <img
                    src={sarAfterImageUrl}
                    alt="After SAR image"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {mapMode === "overlay" && (
              <div className="relative h-full">
                <img
                  src={sarBeforeImageUrl}
                  alt="Base SAR image"
                  className="w-full h-full object-cover"
                />
                <img
                  src={sarChangeOverlay}
                  alt="Change overlay"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ 
                    opacity: opacity / 100,
                    mixBlendMode: blendMode as any
                  }}
                />
                {showVectors && (
                  <div className="absolute inset-0 pointer-events-none">
                    <svg className="w-full h-full">
                      {/* These would be actual detected changes in production */}
                      <rect x="20%" y="30%" width="15%" height="10%" fill="none" stroke="cyan" strokeWidth="2" className="animate-pulse" />
                      <rect x="60%" y="50%" width="20%" height="15%" fill="none" stroke="red" strokeWidth="2" className="animate-pulse" />
                      <circle cx="40%" cy="70%" r="5%" fill="none" stroke="yellow" strokeWidth="2" className="animate-pulse" />
                    </svg>
                  </div>
                )}
              </div>
            )}

            {(mapMode === "swipe" || mapMode === "blend") && (
              <div className="relative h-full">
                <img
                  src={sarBeforeImageUrl}
                  alt="Before SAR image"
                  className="w-full h-full object-cover"
                />
                <div 
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - opacity}% 0 0)` }}
                >
                  <img
                    src={sarAfterImageUrl}
                    alt="After SAR image"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-cyan-500 shadow-[0_0_10px_rgba(0,191,255,0.8)]"
                  style={{ left: `${opacity}%` }}
                ></div>
              </div>
            )}

            {/* Coordinates Display */}
            <div className="absolute bottom-4 left-4 bg-black/80 text-cyan-400 px-3 py-2 rounded font-mono text-sm">
              <div>Lat: {mapCoordinates.lat.toFixed(4)}°</div>
              <div>Lon: {mapCoordinates.lng.toFixed(4)}°</div>
              <div>Zoom: {zoom}x</div>
            </div>

            {/* Scale */}
            <div className="absolute bottom-4 right-4 bg-black/80 text-cyan-400 px-3 py-2 rounded text-sm">
              <div className="flex items-center gap-2">
                <div className="w-16 h-1 bg-cyan-400"></div>
                <span>1 km</span>
              </div>
            </div>

            {/* AOI Indicator */}
            {selectedAOI && (
              <div className="absolute top-4 right-4 bg-black/80 text-green-400 px-3 py-2 rounded text-sm">
                <div>Area of Interest Selected</div>
                <div className="text-xs text-muted-foreground">
                  {selectedAOI[0].toFixed(4)}, {selectedAOI[1].toFixed(4)} to {selectedAOI[2].toFixed(4)}, {selectedAOI[3].toFixed(4)}
                </div>
              </div>
            )}

            {/* Map Legend */}
            <div className="absolute top-4 left-4 bg-black/80 text-white px-3 py-2 rounded text-sm">
              <div className="text-cyan-400 font-bold mb-1">Legend</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 bg-red-500"></div>
                <span className="text-xs">Major Change</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 bg-yellow-500"></div>
                <span className="text-xs">Minor Change</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-cyan-500"></div>
                <span className="text-xs">Water Body</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Info */}
      {analysisResults && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="hologram-card p-4 rounded-lg text-center">
            <div className="text-lg font-bold text-cyan-400 glow-text">
              {analysisResults.changedPixels?.toLocaleString() || "45,231"}
            </div>
            <div className="text-xs text-muted-foreground">CHANGED PIXELS</div>
          </div>
          <div className="hologram-card p-4 rounded-lg text-center">
            <div className="text-lg font-bold text-cyan-400 glow-text">
              {analysisResults.changedArea || "127"} km²
            </div>
            <div className="text-xs text-muted-foreground">AFFECTED AREA</div>
          </div>
          <div className="hologram-card p-4 rounded-lg text-center">
            <div className="text-lg font-bold text-green-400 glow-text">ACTIVE</div>
            <div className="text-xs text-muted-foreground">SAR DATA STATUS</div>
          </div>
          <div className="hologram-card p-4 rounded-lg text-center">
            <div className="text-lg font-bold text-cyan-400 glow-text">98.7%</div>
            <div className="text-xs text-muted-foreground">ACCURACY</div>
          </div>
        </div>
      )}

      {/* Export Options */}
      {analysisResults && (
        <div className="flex flex-wrap gap-4 justify-center">
          <Button className="neon-button">
            <Globe className="mr-2 h-4 w-4" />
            Export as GeoJSON
          </Button>
          <Button className="neon-button">
            <Layers className="mr-2 h-4 w-4" />
            Export as GeoTIFF
          </Button>
          <Button className="neon-button">
            <Activity className="mr-2 h-4 w-4" />
            Export as HTML Viewer
          </Button>
        </div>
      )}
    </div>
  );
};

export default MapVisualizationPanel;