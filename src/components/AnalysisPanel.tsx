import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, Play, Settings, Sliders } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AnalysisPanelProps {
  beforeImage?: File | null;
  afterImage?: File | null;
  onAnalysisComplete?: (results: any) => void;
  onAOISelected?: (aoi: any) => void;
}

const AnalysisPanel = ({
  beforeImage = null,
  afterImage = null,
  onAnalysisComplete = () => {},
  onAOISelected = () => {},
}: AnalysisPanelProps) => {
  const [algorithm, setAlgorithm] = useState<string>("otsu");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const [speckleFilter, setSpeckleFilter] = useState<string>("lee");
  const [speckleSize, setSpeckleSize] = useState<number>(5);

  // Algorithm specific parameters
  const [otsuParams, setOtsuParams] = useState({
    threshold: 0.5,
  });

  const [kmeansParams, setKmeansParams] = useState({
    clusters: 2,
    iterations: 10,
  });

  const [aiParams, setAiParams] = useState({
    contamination: 0.01,
    estimators: 100,
  });

  // Post-processing parameters
  const [postProcessParams, setPostProcessParams] = useState({
    openingRadius: 0,
    closingRadius: 2,
    fillHoles: true,
    minBlobArea: 80,
  });

  // Reset results when images change
  useEffect(() => {
    setResults(null);
  }, [beforeImage, afterImage]);

  const runAnalysis = () => {
    if (!beforeImage || !afterImage) {
      setError("Please upload both before and after images first");
      return;
    }

    setError("");
    setIsProcessing(true);
    setProgress(0);

    // Simulate analysis process
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);

          // Generate SAR-specific change detection visualizations
          // In a real implementation, these would be generated from the actual SAR data
          const sarDiffPreview = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&q=70";
          const sarOverlayPreview = "https://images.unsplash.com/photo-1614728263952-84ea256f9679?w=400&q=70";

          // Generate realistic coordinates based on the file names
          const beforeFileName = beforeImage.name;
          const afterFileName = afterImage.name;
          
          // Extract coordinates from filename if they follow a pattern like "SAR_42.123N_71.456W.tif"
          // Or use default coordinates
          const mockCoordinates = extractCoordinatesFromFilename(beforeFileName) || {
            lat: 40.7128,
            lng: -74.0060
          };

          // Create SAR-specific preview images
          const beforePreviewUrl = "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&q=80";
          const afterPreviewUrl = "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=400&q=80";

          // Mock results with actual uploaded images and SAR-specific data
          const mockResults = {
            beforeImage: beforeImage,
            afterImage: afterImage,
            beforeFileName: beforeImage.name,
            afterFileName: afterImage.name,
            beforePreviewUrl: beforePreviewUrl,
            afterPreviewUrl: afterPreviewUrl,
            diffPreview: sarDiffPreview,
            overlayPreview: sarOverlayPreview,
            changedPixels: Math.floor(Math.random() * 50000) + 10000,
            changedArea: Math.floor(Math.random() * 500) + 50,
            confidence: Math.floor(Math.random() * 20) + 80,
            algorithm: algorithm,
            speckleFilter: speckleFilter,
            coordinates: mockCoordinates,
            parameters:
              algorithm === "otsu"
                ? otsuParams
                : algorithm === "kmeans"
                  ? kmeansParams
                  : aiParams,
            postProcessing: postProcessParams,
          };

          setResults(mockResults);
          onAnalysisComplete(mockResults);

          // Generate AOI based on the coordinates
          const mockAOI = [
            mockCoordinates.lng - 0.005,
            mockCoordinates.lat - 0.005,
            mockCoordinates.lng + 0.005,
            mockCoordinates.lat + 0.005,
          ];
          onAOISelected(mockAOI);

          return 100;
        }
        return prev + 5;
      });
    }, 200);

    return () => clearInterval(interval);
  };

  // Helper function to try extracting coordinates from filename
  const extractCoordinatesFromFilename = (filename: string) => {
    try {
      // Try to match patterns like "42.123N_71.456W" in the filename
      const latMatch = filename.match(/(\d+\.\d+)[NS]/i);
      const lngMatch = filename.match(/(\d+\.\d+)[EW]/i);
      
      if (latMatch && lngMatch) {
        const lat = parseFloat(latMatch[1]) * (filename.includes('S') ? -1 : 1);
        const lng = parseFloat(lngMatch[1]) * (filename.includes('W') ? -1 : 1);
        return { lat, lng };
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  return (
    <Card className="w-full glass-card h-[645px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-orbitron">
          <Sliders className="h-5 w-5 text-primary neon-glow" />
          <span className="neon-text">SAR Change Detection Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow-y-auto max-h-[580px]">
        {error && (
          <Alert variant="destructive" className="mb-4 glass-card">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="space-y-6">
              <div className="glass-card p-4 rounded-lg">
                <h3 className="text-lg font-medium mb-2 font-orbitron text-primary">
                  Algorithm Selection
                </h3>
                <Select value={algorithm} onValueChange={setAlgorithm}>
                  <SelectTrigger className="glass-card">
                    <SelectValue placeholder="Select algorithm" />
                  </SelectTrigger>
                  <SelectContent className="glass-card">
                    <SelectItem value="otsu">Otsu Thresholding</SelectItem>
                    <SelectItem value="kmeans">KMeans Clustering</SelectItem>
                    <SelectItem value="adaptive">Adaptive Threshold</SelectItem>
                    <SelectItem value="ai">Isolation Forest</SelectItem>
                    <SelectItem value="lof">Local Outlier Factor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="glass-card p-4 rounded-lg">
                <h3 className="text-lg font-medium mb-2 font-orbitron text-primary">
                  Speckle Filter
                </h3>
                <Select value={speckleFilter} onValueChange={setSpeckleFilter}>
                  <SelectTrigger className="glass-card">
                    <SelectValue placeholder="Select filter" />
                  </SelectTrigger>
                  <SelectContent className="glass-card">
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="lee">Lee</SelectItem>
                    <SelectItem value="kuan">Kuan</SelectItem>
                    <SelectItem value="frost">Frost</SelectItem>
                  </SelectContent>
                </Select>
                
                {speckleFilter !== "none" && (
                  <div className="mt-4">
                    <Label htmlFor="speckleSize">
                      Window Size: {speckleSize}
                    </Label>
                    <Slider
                      id="speckleSize"
                      min={3}
                      max={15}
                      step={2}
                      value={[speckleSize]}
                      onValueChange={(value) => setSpeckleSize(value[0])}
                      className="mt-2"
                    />
                  </div>
                )}
              </div>

              <Separator className="bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

              <div>
                <h3 className="text-lg font-medium mb-2">
                  Algorithm Parameters
                </h3>

                {algorithm === "otsu" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="threshold">
                        Threshold: {otsuParams.threshold}
                      </Label>
                      <Slider
                        id="threshold"
                        min={0}
                        max={1}
                        step={0.01}
                        value={[otsuParams.threshold]}
                        onValueChange={(value) =>
                          setOtsuParams({ ...otsuParams, threshold: value[0] })
                        }
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}

                {algorithm === "kmeans" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="clusters">Number of Clusters</Label>
                      <Select
                        value={kmeansParams.clusters.toString()}
                        onValueChange={(value) =>
                          setKmeansParams({
                            ...kmeansParams,
                            clusters: parseInt(value),
                          })
                        }
                      >
                        <SelectTrigger id="clusters">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                          <SelectItem value="4">4</SelectItem>
                          <SelectItem value="5">5</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="iterations">
                        Max Iterations: {kmeansParams.iterations}
                      </Label>
                      <Slider
                        id="iterations"
                        min={5}
                        max={50}
                        step={1}
                        value={[kmeansParams.iterations]}
                        onValueChange={(value) =>
                          setKmeansParams({
                            ...kmeansParams,
                            iterations: value[0],
                          })
                        }
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}

                {(algorithm === "ai" || algorithm === "lof") && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contamination">
                        Contamination: {aiParams.contamination}
                      </Label>
                      <Slider
                        id="contamination"
                        min={0.001}
                        max={0.2}
                        step={0.001}
                        value={[aiParams.contamination]}
                        onValueChange={(value) =>
                          setAiParams({ ...aiParams, contamination: value[0] })
                        }
                        className="mt-2"
                      />
                    </div>

                    {algorithm === "ai" && (
                      <div>
                        <Label htmlFor="estimators">
                          Number of Estimators: {aiParams.estimators}
                        </Label>
                        <Slider
                          id="estimators"
                          min={10}
                          max={300}
                          step={10}
                          value={[aiParams.estimators]}
                          onValueChange={(value) =>
                            setAiParams({ ...aiParams, estimators: value[0] })
                          }
                          className="mt-2"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-medium mb-2">Post-Processing</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="openingRadius">
                      Opening Radius: {postProcessParams.openingRadius}
                    </Label>
                    <Slider
                      id="openingRadius"
                      min={0}
                      max={10}
                      step={1}
                      value={[postProcessParams.openingRadius]}
                      onValueChange={(value) =>
                        setPostProcessParams({
                          ...postProcessParams,
                          openingRadius: value[0],
                        })
                      }
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="closingRadius">
                      Closing Radius: {postProcessParams.closingRadius}
                    </Label>
                    <Slider
                      id="closingRadius"
                      min={0}
                      max={10}
                      step={1}
                      value={[postProcessParams.closingRadius]}
                      onValueChange={(value) =>
                        setPostProcessParams({
                          ...postProcessParams,
                          closingRadius: value[0],
                        })
                      }
                      className="mt-2"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="fillHoles"
                      checked={postProcessParams.fillHoles}
                      onCheckedChange={(checked) =>
                        setPostProcessParams({
                          ...postProcessParams,
                          fillHoles: checked,
                        })
                      }
                    />
                    <Label htmlFor="fillHoles">Fill Holes</Label>
                  </div>

                  <div>
                    <Label htmlFor="minBlobArea">
                      Minimum Blob Area: {postProcessParams.minBlobArea}
                    </Label>
                    <Slider
                      id="minBlobArea"
                      min={5}
                      max={2000}
                      step={5}
                      value={[postProcessParams.minBlobArea]}
                      onValueChange={(value) =>
                        setPostProcessParams({
                          ...postProcessParams,
                          minBlobArea: value[0],
                        })
                      }
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  onClick={runAnalysis}
                  disabled={isProcessing || !beforeImage || !afterImage}
                  className="w-full sci-fi-button font-orbitron"
                >
                  <Play className="mr-2 h-4 w-4" />
                  {isProcessing ? "Processing..." : "Run Analysis"}
                </Button>

                {isProcessing && (
                  <div className="mt-4">
                    <Progress value={progress} className="pulse-glow" />
                    <p className="text-center text-sm text-muted-foreground mt-2 font-orbitron">
                      Analyzing SAR imagery... {progress}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {results && (
              <div className="mt-2 space-y-6">
                <h3 className="text-xl font-semibold text-cyan-400 glow-text">
                  Analysis Results
                </h3>

                {/* Image Results Grid */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Before Image */}
                  <div className="hologram-card p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-foreground mb-3">
                      Before SAR Image: {results.beforeFileName}
                    </h4>
                    <div className="aspect-square bg-muted/20 rounded-lg overflow-hidden glow-border">
                      <img
                        src={results.beforePreviewUrl}
                        alt="Before SAR image"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* After Image */}
                  <div className="hologram-card p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-foreground mb-3">
                      After SAR Image: {results.afterFileName}
                    </h4>
                    <div className="aspect-square bg-muted/20 rounded-lg overflow-hidden glow-border">
                      <img
                        src={results.afterPreviewUrl}
                        alt="After SAR image"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Difference Image */}
                  <div className="hologram-card p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-cyan-400 mb-3">
                      Change Detection
                    </h4>
                    <div className="aspect-square bg-muted/20 rounded-lg overflow-hidden glow-border">
                      <img
                        src={results.diffPreview}
                        alt="Change detection result"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Overlay Image */}
                  <div className="hologram-card p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-cyan-400 mb-3">
                      Overlay Visualization
                    </h4>
                    <div className="aspect-square bg-muted/20 rounded-lg overflow-hidden glow-border">
                      <img
                        src={results.overlayPreview}
                        alt="Overlay visualization"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="hologram-card p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-cyan-400 glow-text">
                      {results.changedPixels?.toLocaleString() || "45,231"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Changed Pixels
                    </div>
                  </div>
                  <div className="hologram-card p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-cyan-400 glow-text">
                      {results.changedArea || "127"} km²
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Changed Area
                    </div>
                  </div>
                  <div className="hologram-card p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-cyan-400 glow-text">
                      {results.algorithm || "Otsu"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Algorithm Used
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!results && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center p-8 glass-card rounded-lg">
                  <Settings className="h-12 w-12 text-primary mx-auto mb-4 pulse-glow" />
                  <h3 className="text-lg font-medium font-orbitron holographic">
                    Configure Analysis Parameters
                  </h3>
                  <p className="text-muted-foreground mt-2 max-w-md">
                    Select an algorithm and configure its parameters, then click
                    "Run Analysis" to detect changes between the before and
                    after SAR images.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalysisPanel;