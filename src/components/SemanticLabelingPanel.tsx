import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MapPin,
  Upload,
  Play,
  Download,
  Settings,
  AlertCircle,
  RefreshCw,
  FileUp,
  Layers,
  Map,
} from "lucide-react";

interface SemanticLabel {
  id: string;
  type: string;
  name: string;
  geometry: any; // GeoJSON geometry
  properties: Record<string, any>;
  source: "osm" | "custom";
  confidence?: number;
}

interface SemanticLabelingPanelProps {
  areaOfInterest?: [number, number, number, number]; // [minLat, minLng, maxLat, maxLng]
  onLabelingComplete?: (labels: SemanticLabel[]) => void;
  onExportLabels?: (format: string, labels: SemanticLabel[]) => void;
}

const SemanticLabelingPanel: React.FC<SemanticLabelingPanelProps> = ({
  areaOfInterest = [40.7100, -74.0100, 40.7150, -74.0050],
  onLabelingComplete = () => {},
  onExportLabels = () => {},
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [semanticLabels, setSemanticLabels] = useState<SemanticLabel[]>([]);
  const [error, setError] = useState("");
  const [labelingSource, setLabelingSource] = useState<"osm" | "custom">("osm");
  const [customVectorFile, setCustomVectorFile] = useState<File | null>(null);
  
  // OSM data categories
  const [selectedOSMCategories, setSelectedOSMCategories] = useState<string[]>([
    "buildings",
    "roads",
    "vegetation",
    "water",
  ]);

  // Custom labeling settings
  const [autoClassify, setAutoClassify] = useState(true);
  const [classificationModel, setClassificationModel] = useState("landcover");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const osmCategories = [
    { id: "buildings", name: "Buildings", color: "#ff6b6b" },
    { id: "roads", name: "Roads & Transportation", color: "#4ecdc4" },
    { id: "vegetation", name: "Vegetation & Parks", color: "#45b7d1" },
    { id: "water", name: "Water Bodies", color: "#96ceb4" },
    { id: "landuse", name: "Land Use", color: "#feca57" },
    { id: "amenities", name: "Amenities", color: "#ff9ff3" },
    { id: "natural", name: "Natural Features", color: "#54a0ff" },
    { id: "boundaries", name: "Administrative Boundaries", color: "#5f27cd" },
  ];

  const classificationModels = [
    { id: "landcover", name: "Land Cover Classification" },
    { id: "urban", name: "Urban Features" },
    { id: "infrastructure", name: "Infrastructure Detection" },
    { id: "environmental", name: "Environmental Features" },
  ];

  const handleCustomVectorUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.geojson') || file.name.endsWith('.json')) {
        setCustomVectorFile(file);
        setError("");
      } else {
        setError("Please upload a valid GeoJSON file (.geojson or .json)");
      }
    }
  };

  const handleOSMCategoryToggle = (categoryId: string, checked: boolean) => {
    if (checked) {
      setSelectedOSMCategories([...selectedOSMCategories, categoryId]);
    } else {
      setSelectedOSMCategories(selectedOSMCategories.filter(id => id !== categoryId));
    }
  };

  const fetchOSMData = async () => {
    if (selectedOSMCategories.length === 0) {
      setError("Please select at least one OSM category");
      return;
    }

    setError("");
    setIsProcessing(true);
    setProgress(0);

    // Simulate OSM data fetching
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);

          // Mock OSM data results
          const mockLabels: SemanticLabel[] = [
            {
              id: "osm-1",
              type: "building",
              name: "Residential Building",
              geometry: {
                type: "Polygon",
                coordinates: [[[40.7120, -74.0080], [40.7125, -74.0080], [40.7125, -74.0075], [40.7120, -74.0075], [40.7120, -74.0080]]]
              },
              properties: {
                "building": "residential",
                "height": "15m",
                "levels": "5"
              },
              source: "osm"
            },
            {
              id: "osm-2",
              type: "road",
              name: "Main Street",
              geometry: {
                type: "LineString",
                coordinates: [[40.7110, -74.0090], [40.7140, -74.0060]]
              },
              properties: {
                "highway": "primary",
                "name": "Main Street",
                "lanes": "4"
              },
              source: "osm"
            },
            {
              id: "osm-3",
              type: "vegetation",
              name: "Central Park",
              geometry: {
                type: "Polygon",
                coordinates: [[[40.7115, -74.0085], [40.7130, -74.0085], [40.7130, -74.0070], [40.7115, -74.0070], [40.7115, -74.0085]]]
              },
              properties: {
                "leisure": "park",
                "name": "Central Park"
              },
              source: "osm"
            },
            {
              id: "osm-4",
              type: "water",
              name: "River",
              geometry: {
                type: "LineString",
                coordinates: [[40.7105, -74.0095], [40.7145, -74.0055]]
              },
              properties: {
                "waterway": "river",
                "name": "Hudson River"
              },
              source: "osm"
            },
          ];

          setSemanticLabels(mockLabels);
          onLabelingComplete(mockLabels);
          return 100;
        }
        return prev + 8;
      });
    }, 150);
  };

  const processCustomVectors = async () => {
    if (!customVectorFile) {
      setError("Please upload a GeoJSON file first");
      return;
    }

    setError("");
    setIsProcessing(true);
    setProgress(0);

    // Simulate custom vector processing
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);

          // Mock custom vector results
          const mockLabels: SemanticLabel[] = [
            {
              id: "custom-1",
              type: "custom_polygon",
              name: "Custom Area 1",
              geometry: {
                type: "Polygon",
                coordinates: [[[40.7118, -74.0078], [40.7122, -74.0078], [40.7122, -74.0074], [40.7118, -74.0074], [40.7118, -74.0078]]]
              },
              properties: {
                "custom_type": "analysis_zone",
                "priority": "high"
              },
              source: "custom",
              confidence: autoClassify ? 0.87 : undefined
            },
            {
              id: "custom-2",
              type: "custom_point",
              name: "Point of Interest",
              geometry: {
                type: "Point",
                coordinates: [40.7125, -74.0075]
              },
              properties: {
                "poi_type": "monitoring_station",
                "status": "active"
              },
              source: "custom",
              confidence: autoClassify ? 0.92 : undefined
            },
          ];

          setSemanticLabels(mockLabels);
          onLabelingComplete(mockLabels);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const runLabeling = () => {
    if (labelingSource === "osm") {
      fetchOSMData();
    } else {
      processCustomVectors();
    }
  };

  const getLabelsByType = (type: string) => {
    return semanticLabels.filter(label => label.type.includes(type));
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Semantic Labeling
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={labelingSource} onValueChange={(value) => setLabelingSource(value as "osm" | "custom")} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="osm">OSM Data</TabsTrigger>
            <TabsTrigger value="custom">Custom Vectors</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="osm" className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">OpenStreetMap Data</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Fetch and classify features from OpenStreetMap for the current Area of Interest
              </p>
              
              <div className="bg-muted p-3 rounded-md mb-4">
                <p className="text-sm font-medium">Current AOI:</p>
                <p className="text-xs text-muted-foreground">
                  {areaOfInterest[0].toFixed(4)}, {areaOfInterest[1].toFixed(4)} to {areaOfInterest[2].toFixed(4)}, {areaOfInterest[3].toFixed(4)}
                </p>
              </div>

              <div>
                <Label className="text-base font-medium mb-3 block">Select OSM Categories</Label>
                <div className="grid grid-cols-2 gap-3">
                  {osmCategories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`osm-${category.id}`}
                        checked={selectedOSMCategories.includes(category.id)}
                        onCheckedChange={(checked) => 
                          handleOSMCategoryToggle(category.id, checked as boolean)
                        }
                      />
                      <Label htmlFor={`osm-${category.id}`} className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={fetchOSMData}
                disabled={isProcessing || selectedOSMCategories.length === 0}
                className="w-full"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {isProcessing ? "Fetching OSM Data..." : "Fetch OSM Data"}
              </Button>

              {isProcessing && <Progress value={progress} className="mt-2" />}
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Custom Vector Data</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="vector-upload">Upload GeoJSON File</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="vector-upload"
                      type="file"
                      accept=".geojson,.json"
                      onChange={handleCustomVectorUpload}
                      ref={fileInputRef}
                    />
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileUp className="h-4 w-4 mr-2" />
                      Browse
                    </Button>
                  </div>
                  {customVectorFile && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Selected: {customVectorFile.name}
                    </p>
                  )}
                </div>

                <Separator />

                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    <Switch
                      id="auto-classify"
                      checked={autoClassify}
                      onCheckedChange={setAutoClassify}
                    />
                    <Label htmlFor="auto-classify">Enable Automatic Classification</Label>
                  </div>

                  {autoClassify && (
                    <div>
                      <Label>Classification Model</Label>
                      <Select value={classificationModel} onValueChange={setClassificationModel}>
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select classification model" />
                        </SelectTrigger>
                        <SelectContent>
                          {classificationModels.map((model) => (
                            <SelectItem key={model.id} value={model.id}>
                              {model.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={processCustomVectors}
                disabled={isProcessing || !customVectorFile}
                className="w-full"
              >
                <Play className="mr-2 h-4 w-4" />
                {isProcessing ? "Processing Vectors..." : "Process Custom Vectors"}
              </Button>

              {isProcessing && <Progress value={progress} className="mt-2" />}
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {semanticLabels.length > 0 ? (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">
                    Semantic Labels ({semanticLabels.length} features)
                  </h3>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportLabels("geojson", semanticLabels)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export GeoJSON
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportLabels("shapefile", semanticLabels)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Shapefile
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm font-medium">OSM Features</p>
                    <p className="text-2xl font-bold">
                      {semanticLabels.filter(l => l.source === "osm").length}
                    </p>
                  </div>
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm font-medium">Custom Features</p>
                    <p className="text-2xl font-bold">
                      {semanticLabels.filter(l => l.source === "custom").length}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Feature Categories</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {osmCategories.map((category) => {
                      const count = getLabelsByType(category.id).length;
                      return count > 0 ? (
                        <div key={category.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: category.color }}
                            />
                            <span className="text-sm">{category.name}</span>
                          </div>
                          <Badge variant="secondary">{count}</Badge>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  <h4 className="font-medium">Feature Details</h4>
                  {semanticLabels.map((label) => (
                    <div
                      key={label.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <div className="flex items-center gap-3">
                        <Badge 
                          variant={label.source === "osm" ? "default" : "secondary"}
                          className="capitalize"
                        >
                          {label.type}
                        </Badge>
                        <div>
                          <p className="text-sm font-medium">{label.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Source: {label.source.toUpperCase()}
                            {label.confidence && ` • Confidence: ${(label.confidence * 100).toFixed(1)}%`}
                          </p>
                        </div>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{label.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-2">
                            <div>
                              <p className="text-sm font-medium">Properties:</p>
                              <pre className="text-xs bg-muted p-2 rounded overflow-auto">
                                {JSON.stringify(label.properties, null, 2)}
                              </pre>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Geometry Type:</p>
                              <p className="text-sm">{label.geometry.type}</p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <Layers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No Semantic Labels</h3>
                <p className="text-muted-foreground mt-2">
                  Fetch OSM data or upload custom vectors to see semantic labels here.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default SemanticLabelingPanel;