import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  Eye,
  Upload,
  Play,
  Download,
  Settings,
  AlertCircle,
  Target,
  FileUp,
} from "lucide-react";

interface DetectedObject {
  id: string;
  class: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
  coordinates?: [number, number]; // lat, lng for map display
}

interface ObjectDetectionPanelProps {
  afterImage?: string;
  onDetectionComplete?: (results: DetectedObject[]) => void;
  onExportResults?: (format: string, results: DetectedObject[]) => void;
}

const ObjectDetectionPanel: React.FC<ObjectDetectionPanelProps> = ({
  afterImage = "",
  onDetectionComplete = () => {},
  onExportResults = () => {},
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [detectionResults, setDetectionResults] = useState<DetectedObject[]>([]);
  const [error, setError] = useState("");
  const [customModel, setCustomModel] = useState<File | null>(null);
  const [useCustomModel, setUseCustomModel] = useState(false);
  
  // Detection parameters
  const [confidenceThreshold, setConfidenceThreshold] = useState([0.5]);
  const [iouThreshold, setIouThreshold] = useState([0.45]);
  const [maxDetections, setMaxDetections] = useState([100]);
  const [enableNMS, setEnableNMS] = useState(true);
  
  // Visualization settings
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showConfidence, setShowConfidence] = useState(true);
  const [filterClasses, setFilterClasses] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock YOLO classes - in real implementation, these would come from the model
  const yoloClasses = [
    "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train", "truck",
    "boat", "traffic light", "fire hydrant", "stop sign", "parking meter", "bench",
    "bird", "cat", "dog", "horse", "sheep", "cow", "elephant", "bear", "zebra",
    "giraffe", "backpack", "umbrella", "handbag", "tie", "suitcase", "frisbee",
    "skis", "snowboard", "sports ball", "kite", "baseball bat", "baseball glove",
    "skateboard", "surfboard", "tennis racket", "bottle", "wine glass", "cup",
    "fork", "knife", "spoon", "bowl", "banana", "apple", "sandwich", "orange",
    "broccoli", "carrot", "hot dog", "pizza", "donut", "cake", "chair", "couch",
    "potted plant", "bed", "dining table", "toilet", "tv", "laptop", "mouse",
    "remote", "keyboard", "cell phone", "microwave", "oven", "toaster", "sink",
    "refrigerator", "book", "clock", "vase", "scissors", "teddy bear", "hair drier",
    "toothbrush"
  ];

  const handleCustomModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.pt') || file.name.endsWith('.onnx')) {
        setCustomModel(file);
        setError("");
      } else {
        setError("Please upload a valid YOLO model file (.pt or .onnx)");
      }
    }
  };

  const runObjectDetection = async () => {
    if (!afterImage) {
      setError("Please upload an 'After' image first");
      return;
    }

    setError("");
    setIsProcessing(true);
    setProgress(0);

    // Simulate object detection process
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);

          // Mock detection results
          const mockResults: DetectedObject[] = [
            {
              id: "1",
              class: "car",
              confidence: 0.89,
              bbox: [120, 80, 150, 100],
              coordinates: [40.7128, -74.0060],
            },
            {
              id: "2",
              class: "person",
              confidence: 0.76,
              bbox: [200, 150, 60, 120],
              coordinates: [40.7130, -74.0058],
            },
            {
              id: "3",
              class: "building",
              confidence: 0.92,
              bbox: [50, 50, 300, 200],
              coordinates: [40.7125, -74.0065],
            },
            {
              id: "4",
              class: "truck",
              confidence: 0.68,
              bbox: [350, 180, 180, 120],
              coordinates: [40.7132, -74.0055],
            },
          ];

          setDetectionResults(mockResults);
          onDetectionComplete(mockResults);
          return 100;
        }
        return prev + 12;
      });
    }, 200);
  };

  const filteredResults = detectionResults.filter(
    (result) => 
      result.confidence >= confidenceThreshold[0] &&
      (filterClasses.length === 0 || filterClasses.includes(result.class))
  );

  const handleClassFilter = (className: string, checked: boolean) => {
    if (checked) {
      setFilterClasses([...filterClasses, className]);
    } else {
      setFilterClasses(filterClasses.filter(c => c !== className));
    }
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Object Detection (YOLOv8)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="detection" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="detection">Detection</TabsTrigger>
            <TabsTrigger value="visualization">Visualization</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="detection" className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Model Configuration</h3>
              
              <div className="flex items-center space-x-2 mb-4">
                <Switch
                  id="custom-model"
                  checked={useCustomModel}
                  onCheckedChange={setUseCustomModel}
                />
                <Label htmlFor="custom-model">Use Custom YOLO Model</Label>
              </div>

              {useCustomModel ? (
                <div className="space-y-2">
                  <Label htmlFor="model-upload">Upload YOLO Model (.pt or .onnx)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="model-upload"
                      type="file"
                      accept=".pt,.onnx"
                      onChange={handleCustomModelUpload}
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
                  {customModel && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {customModel.name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-sm">
                    Using default YOLOv8 model (80 COCO classes)
                  </p>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-medium mb-4">Detection Parameters</h3>
              <div className="space-y-4">
                <div>
                  <Label>Confidence Threshold: {confidenceThreshold[0]}</Label>
                  <Slider
                    value={confidenceThreshold}
                    onValueChange={setConfidenceThreshold}
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>IoU Threshold: {iouThreshold[0]}</Label>
                  <Slider
                    value={iouThreshold}
                    onValueChange={setIouThreshold}
                    min={0.1}
                    max={0.9}
                    step={0.05}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Max Detections: {maxDetections[0]}</Label>
                  <Slider
                    value={maxDetections}
                    onValueChange={setMaxDetections}
                    min={10}
                    max={500}
                    step={10}
                    className="mt-2"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="enable-nms"
                    checked={enableNMS}
                    onCheckedChange={setEnableNMS}
                  />
                  <Label htmlFor="enable-nms">Enable Non-Maximum Suppression</Label>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={runObjectDetection}
                disabled={isProcessing || !afterImage}
                className="w-full"
              >
                <Play className="mr-2 h-4 w-4" />
                {isProcessing ? "Detecting Objects..." : "Run Object Detection"}
              </Button>

              {isProcessing && <Progress value={progress} className="mt-2" />}
            </div>
          </TabsContent>

          <TabsContent value="visualization" className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Display Options</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="show-boxes"
                    checked={showBoundingBoxes}
                    onCheckedChange={setShowBoundingBoxes}
                  />
                  <Label htmlFor="show-boxes">Show Bounding Boxes</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="show-labels"
                    checked={showLabels}
                    onCheckedChange={setShowLabels}
                  />
                  <Label htmlFor="show-labels">Show Class Labels</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="show-confidence"
                    checked={showConfidence}
                    onCheckedChange={setShowConfidence}
                  />
                  <Label htmlFor="show-confidence">Show Confidence Scores</Label>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-medium mb-4">Class Filtering</h3>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {yoloClasses.slice(0, 20).map((className) => (
                  <div key={className} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`class-${className}`}
                      checked={filterClasses.includes(className)}
                      onChange={(e) => handleClassFilter(className, e.target.checked)}
                      className="rounded"
                    />
                    <Label
                      htmlFor={`class-${className}`}
                      className="text-xs capitalize"
                    >
                      {className}
                    </Label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Showing first 20 classes. {filterClasses.length} classes selected.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {detectionResults.length > 0 ? (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">
                    Detection Results ({filteredResults.length} objects)
                  </h3>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportResults("json", filteredResults)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export JSON
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onExportResults("geojson", filteredResults)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export GeoJSON
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filteredResults.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="capitalize">
                          {result.class}
                        </Badge>
                        <span className="text-sm">
                          Confidence: {(result.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-muted p-4 rounded-md">
                  <h4 className="font-medium mb-2">Summary Statistics</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Objects</p>
                      <p className="font-medium">{detectionResults.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Filtered Objects</p>
                      <p className="font-medium">{filteredResults.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Unique Classes</p>
                      <p className="font-medium">
                        {new Set(filteredResults.map(r => r.class)).size}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Confidence</p>
                      <p className="font-medium">
                        {filteredResults.length > 0
                          ? (filteredResults.reduce((sum, r) => sum + r.confidence, 0) / filteredResults.length * 100).toFixed(1) + "%"
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No Detection Results</h3>
                <p className="text-muted-foreground mt-2">
                  Run object detection to see results here.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ObjectDetectionPanel;