import { useRef, useState } from "react";
import { 
  Type, 
  Image, 
  Video, 
  MoveHorizontal, 
  Save, 
  Clock,
  Plus,
  Monitor,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { EditorStore } from "@/hooks/use-editor-store";
import type { ElementType } from "@shared/schema";
import { KonvaPreview } from "./KonvaPreview";

const TOOLS = [
  { id: "text" as ElementType, label: "Text", icon: Type, color: "bg-toolbar-text", needsFile: false },
  { id: "image" as ElementType, label: "Images", icon: Image, color: "bg-toolbar-images", needsFile: true, accept: "image/*" },
  { id: "video" as ElementType, label: "Video", icon: Video, color: "bg-toolbar-video", needsFile: true, accept: "video/*" },
  { id: "marquee" as ElementType, label: "Marquee", icon: MoveHorizontal, color: "bg-toolbar-marquee", needsFile: false },
];

const ACTIONS = [
  { id: "save", label: "Save Data", icon: Save, color: "bg-toolbar-save" },
  { id: "duration", label: "Duration", icon: Clock, color: "bg-toolbar-duration" },
];

interface ToolbarProps {
  store: EditorStore;
}

export function Toolbar({ store }: ToolbarProps) {
  const { addElement, addElementWithMedia, saveNow, isSaving, currentPage, updateCanvasSize } = store;
  const { toast } = useToast();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [isAdjustDisplayOpen, setIsAdjustDisplayOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [tempWidth, setTempWidth] = useState(currentPage.width);
  const [tempHeight, setTempHeight] = useState(currentPage.height);
  const [playingVideoSrc, setPlayingVideoSrc] = useState<string | null>(null);

  const handleOpenAdjustDisplay = () => {
    setTempWidth(currentPage.width);
    setTempHeight(currentPage.height);
    setIsAdjustDisplayOpen(true);
  };

  const handleApplyDisplaySize = () => {
    if (tempWidth > 0 && tempHeight > 0) {
      updateCanvasSize(tempWidth, tempHeight);
      setIsAdjustDisplayOpen(false);
      toast({
        title: "Display Updated",
        description: `${currentPage.name} size updated to ${tempWidth} x ${tempHeight} px`,
      });
    }
  };

  const handleSave = async () => {
    try {
      await saveNow();
      toast({
        title: "Saved Successfully",
        description: "Your project has been saved to browser storage (IndexedDB).",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save your project. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleFileSelect = (type: ElementType, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        addElementWithMedia(type, dataUrl);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleToolClick = (tool: typeof TOOLS[0]) => {
    if (tool.needsFile) {
      if (tool.id === "image") {
        imageInputRef.current?.click();
      } else if (tool.id === "video") {
        videoInputRef.current?.click();
      }
    } else {
      addElement(tool.id);
    }
  };

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap px-2 py-2 md:py-3">
      <div className="glass-card rounded-2xl px-2 py-1.5 md:px-4 md:py-2 flex items-center gap-1 md:gap-2 flex-wrap">
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFileSelect("image", e)}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => handleFileSelect("video", e)}
          className="hidden"
        />
        
        {TOOLS.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <Button
              key={`${tool.id}-${index}`}
              variant="ghost"
              size="sm"
              onClick={() => handleToolClick(tool)}
              className={`
                ${tool.color} 
                text-white 
                h-8 md:h-9 
                px-2 md:px-3 
                rounded-xl
                text-xs md:text-sm
                font-medium
                flex items-center gap-1
              `}
              data-testid={`toolbar-button-${tool.id}`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tool.label}</span>
            </Button>
          );
        })}

        <div className="w-px h-6 bg-border mx-1 hidden sm:block" />

        {ACTIONS.map((action) => {
          const Icon = action.icon;
          const handleClick = action.id === "save" ? handleSave : undefined;
          const isLoading = action.id === "save" && isSaving;
          
          return (
            <Button
              key={action.id}
              variant="ghost"
              size="sm"
              onClick={handleClick}
              disabled={isLoading}
              className={`
                ${action.color} 
                text-white 
                h-8 md:h-9 
                px-2 md:px-3 
                rounded-xl
                text-xs md:text-sm
                font-medium
                flex items-center gap-1
              `}
              data-testid={`toolbar-button-${action.id}`}
            >
              <Icon className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{isLoading ? "Saving..." : action.label}</span>
            </Button>
          );
        })}

        <div className="w-px h-6 bg-border mx-1 hidden sm:block" />

        <Button
          variant="ghost"
          size="sm"
          onClick={handleOpenAdjustDisplay}
          className="bg-purple-500 text-white h-8 md:h-9 px-2 md:px-3 rounded-xl text-xs md:text-sm font-medium flex items-center gap-1"
          data-testid="toolbar-button-adjust-display"
        >
          <Monitor className="h-4 w-4" />
          <span className="hidden sm:inline">Adjust Display</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsPreviewOpen(true)}
          className="bg-indigo-500 text-white h-8 md:h-9 px-2 md:px-3 rounded-xl text-xs md:text-sm font-medium flex items-center gap-1"
          data-testid="toolbar-button-preview"
        >
          <Eye className="h-4 w-4" />
          <span className="hidden sm:inline">Preview</span>
        </Button>
      </div>

      <Button
        size="icon"
        variant="ghost"
        className="md:hidden glass-card h-10 w-10 rounded-xl"
        data-testid="toolbar-button-more"
      >
        <Plus className="h-5 w-5" />
      </Button>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Preview - {currentPage.name}</DialogTitle>
            <DialogDescription>
              {currentPage.width} x {currentPage.height} px
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center bg-muted rounded-lg p-4 overflow-auto max-h-[600px]">
            <KonvaPreview
              page={currentPage}
              viewportWidth={currentPage.width}
              viewportHeight={currentPage.height}
              playingVideoSrc={playingVideoSrc}
              onVideoPlay={setPlayingVideoSrc}
            />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAdjustDisplayOpen} onOpenChange={setIsAdjustDisplayOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Display Size</DialogTitle>
            <DialogDescription>
              Set custom dimensions for {currentPage.name}. Current: {currentPage.width} x {currentPage.height}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="canvas-width">Width (px)</Label>
                <Input
                  id="canvas-width"
                  type="number"
                  value={tempWidth}
                  onChange={(e) => setTempWidth(Number(e.target.value))}
                  min={100}
                  max={4000}
                  data-testid="input-canvas-width"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="canvas-height">Height (px)</Label>
                <Input
                  id="canvas-height"
                  type="number"
                  value={tempHeight}
                  onChange={(e) => setTempHeight(Number(e.target.value))}
                  min={100}
                  max={4000}
                  data-testid="input-canvas-height"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => { setTempWidth(1920); setTempHeight(1080); }} data-testid="preset-1080p">
                1920x1080
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setTempWidth(1080); setTempHeight(1920); }} data-testid="preset-portrait">
                1080x1920
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setTempWidth(720); setTempHeight(1280); }} data-testid="preset-720p">
                720x1280
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setTempWidth(1080); setTempHeight(1080); }} data-testid="preset-square">
                1080x1080
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustDisplayOpen(false)} data-testid="button-cancel-display">
              Cancel
            </Button>
            <Button onClick={handleApplyDisplaySize} data-testid="button-apply-display">
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
