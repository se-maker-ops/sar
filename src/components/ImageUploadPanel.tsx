import React, { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { Upload, FileImage, CheckCircle, XCircle, Trash2 } from "lucide-react";

interface ImageUploadPanelProps {
  onImagesUploaded?: (before: File | null, after: File | null) => void;
}

const ImageUploadPanel = ({ onImagesUploaded = () => {} }: ImageUploadPanelProps) => {
  // Separate VV and VH bands for both before and after
  const [beforeVV, setBeforeVV] = useState<File | null>(null);
  const [beforeVH, setBeforeVH] = useState<File | null>(null);
  const [afterVV, setAfterVV] = useState<File | null>(null);
  const [afterVH, setAfterVH] = useState<File | null>(null);
  
  const [beforeVVValid, setBeforeVVValid] = useState<boolean | null>(null);
  const [beforeVHValid, setBeforeVHValid] = useState<boolean | null>(null);
  const [afterVVValid, setAfterVVValid] = useState<boolean | null>(null);
  const [afterVHValid, setAfterVHValid] = useState<boolean | null>(null);
  
  const [uploading, setUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Helper function to determine if we have the minimum required files
  const hasRequiredFiles = beforeVV && afterVV;

  // Update parent component with the uploaded files
  useEffect(() => {
    // We pass the VV bands as the primary files since they're required
    if (hasRequiredFiles) {
      onImagesUploaded(beforeVV, afterVV);
    }
  }, [beforeVV, afterVV, onImagesUploaded]);

  const validateGeoTIFF = useCallback(async (file: File): Promise<boolean> => {
    // More strict validation for GeoTIFF files
    const validExtensions = ['.tif', '.tiff', '.geotiff'];
    const fileName = file.name.toLowerCase();
    
    // Check file extension
    const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
    
    if (!hasValidExtension) {
      setError("Only GeoTIFF files (.tif, .tiff, .geotiff) are supported");
      return false;
    }
    
    // Additional validation could be added here to check file headers
    // For now, we'll accept files with the correct extension
    return true;
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>, type: "beforeVV" | "beforeVH" | "afterVV" | "afterVH") => {
      setError(null);

      if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        setUploading(true);

        try {
          const isValid = await validateGeoTIFF(file);
          
          if (!isValid) {
            setUploading(false);
            return;
          }
          
          // Set the appropriate file based on type
          switch (type) {
            case "beforeVV":
              setBeforeVV(file);
              setBeforeVVValid(isValid);
              break;
            case "beforeVH":
              setBeforeVH(file);
              setBeforeVHValid(isValid);
              break;
            case "afterVV":
              setAfterVV(file);
              setAfterVVValid(isValid);
              break;
            case "afterVH":
              setAfterVH(file);
              setAfterVHValid(isValid);
              break;
          }
        } catch (err) {
          setError("Error processing file. Please try again.");
        } finally {
          setUploading(false);
        }
      }
    },
    [validateGeoTIFF]
  );

  const handleFileDrop = useCallback(
    async (e: React.DragEvent, type: "beforeVV" | "beforeVH" | "afterVV" | "afterVH") => {
      e.preventDefault();
      e.stopPropagation();

      setError(null);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        setUploading(true);

        try {
          const isValid = await validateGeoTIFF(file);
          
          if (!isValid) {
            setUploading(false);
            return;
          }
          
          // Set the appropriate file based on type
          switch (type) {
            case "beforeVV":
              setBeforeVV(file);
              setBeforeVVValid(isValid);
              break;
            case "beforeVH":
              setBeforeVH(file);
              setBeforeVHValid(isValid);
              break;
            case "afterVV":
              setAfterVV(file);
              setAfterVVValid(isValid);
              break;
            case "afterVH":
              setAfterVH(file);
              setAfterVHValid(isValid);
              break;
          }
        } catch (err) {
          setError("Error processing file. Please try again.");
        } finally {
          setUploading(false);
        }
      }
    },
    [validateGeoTIFF]
  );

  const handleRemoveFile = useCallback((type: "beforeVV" | "beforeVH" | "afterVV" | "afterVH") => {
    switch (type) {
      case "beforeVV":
        setBeforeVV(null);
        setBeforeVVValid(null);
        break;
      case "beforeVH":
        setBeforeVH(null);
        setBeforeVHValid(null);
        break;
      case "afterVV":
        setAfterVV(null);
        setAfterVVValid(null);
        break;
      case "afterVH":
        setAfterVH(null);
        setAfterVHValid(null);
        break;
    }
  }, []);

  const renderUploadArea = (
    type: "beforeVV" | "beforeVH" | "afterVV" | "afterVH",
    file: File | null,
    isValid: boolean | null,
    required: boolean = false
  ) => {
    // Determine display name based on type
    let displayName = "";
    switch (type) {
      case "beforeVV": displayName = "Before - VV"; break;
      case "beforeVH": displayName = "Before - VH"; break;
      case "afterVV": displayName = "After - VV"; break;
      case "afterVH": displayName = "After - VH"; break;
    }
    
    return (
      <div className="space-y-2">
        <div
          className={`border-2 border-dashed ${required ? 'border-cyan-500/50' : 'border-cyan-500/30'} rounded-lg p-4 text-center hover:border-cyan-500/70 transition-colors cursor-pointer hologram-card`}
          onDrop={(e) => handleFileDrop(e, type)}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={(e) => e.preventDefault()}
          onClick={() => document.getElementById(`${type}-file-input`)?.click()}
        >
          <input
            id={`${type}-file-input`}
            type="file"
            accept=".tif,.tiff,.geotiff"
            onChange={(e) => handleFileChange(e, type)}
            className="hidden"
          />
          
          {!file ? (
            <div className="space-y-2">
              <Upload className="mx-auto h-8 w-8 text-cyan-400" />
              <div>
                <p className="text-md font-medium text-foreground">
                  {displayName} {required && <span className="text-red-400">*</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {required ? "Required" : "Optional"} GeoTIFF
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <FileImage className="h-6 w-6 text-cyan-400" />
                {isValid ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile(type);
                }}
                className="neon-button text-xs py-1"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Remove
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-cyan-400 glow-text">SAR Image Upload</h2>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          <span className="text-sm text-green-400">SYSTEM READY</span>
        </div>
      </div>

      <Alert className="border-cyan-500/50 bg-cyan-500/10">
        <AlertDescription className="text-cyan-400">
          Upload terrain-corrected (TC) VV/VH SAR GeoTIFF files. VV bands are required, VH bands are optional.
        </AlertDescription>
      </Alert>

      {error && (
        <Alert className="border-red-500/50 bg-red-500/10">
          <XCircle className="h-4 w-4" />
          <AlertDescription className="text-red-400">{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="hologram-card">
          <CardHeader>
            <CardTitle className="text-cyan-400">Before SAR Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderUploadArea("beforeVV", beforeVV, beforeVVValid, true)}
            {renderUploadArea("beforeVH", beforeVH, beforeVHValid, false)}
          </CardContent>
        </Card>

        <Card className="hologram-card">
          <CardHeader>
            <CardTitle className="text-cyan-400">After SAR Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderUploadArea("afterVV", afterVV, afterVVValid, true)}
            {renderUploadArea("afterVH", afterVH, afterVHValid, false)}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={() => {
            if (hasRequiredFiles) {
              onImagesUploaded(beforeVV, afterVV);
            }
          }}
          disabled={!hasRequiredFiles || uploading}
          size="lg"
          className="neon-button px-8"
        >
          {uploading ? "Processing..." : "Continue to Analysis"}
        </Button>
      </div>
    </div>
  );
};

export default ImageUploadPanel;