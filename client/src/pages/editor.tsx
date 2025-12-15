import { useRef, useState } from "react";
import { useEditorStore } from "@/hooks/use-editor-store";
import { HeaderBar } from "@/components/editor/HeaderBar";
import { LeftSidebar } from "@/components/editor/LeftSidebar";
import { Toolbar } from "@/components/editor/Toolbar";
import { KonvaCanvas } from "@/components/editor/KonvaCanvas";
import { MobileBottomNav } from "@/components/editor/MobileBottomNav";
import { MobilePageList } from "@/components/editor/MobilePageList";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Settings, Download, Bold, Minus, Plus, ArrowRight, ArrowLeft, Trash2 } from "lucide-react";

const FONT_FAMILIES = [
  "Inter",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
  "Trebuchet MS",
  "Comic Sans MS",
];

const MARQUEE_DIRECTIONS: Array<{ value: "left" | "right"; label: string; icon: typeof ArrowLeft }> = [
  { value: "left", label: "Left →", icon: ArrowLeft },
  { value: "right", label: "← Right", icon: ArrowRight },
];

function ColorWheel() {
  return (
    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full relative flex-shrink-0"
      style={{
        background: "conic-gradient(from 0deg, red, yellow, lime, aqua, blue, magenta, red)"
      }}
    >
      <div className="absolute inset-2 rounded-full bg-gradient-to-b from-white to-transparent opacity-50" />
      <div className="absolute inset-0 rounded-full bg-gradient-radial from-white/80 via-transparent to-transparent" />
    </div>
  );
}

export default function EditorPage() {
  const store = useEditorStore();
  const { currentPage, updatePage, project, selectedElement, updateElement, deleteElement } = store;
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileName = currentPage.backgroundImage ? "Background set" : "No file chosen";
  const [playingVideoSrc, setPlayingVideoSrc] = useState<string | null>(null);

  const handleBgImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        updatePage(currentPage.id, { backgroundImage: dataUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    const dataStr = JSON.stringify(project, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.name || "project"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen flex flex-col editor-gradient overflow-hidden">
      {playingVideoSrc && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
          onClick={() => setPlayingVideoSrc(null)}
        >
          <div
            style={{
              position: "relative",
              backgroundColor: "#000",
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.9)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <video
              key={playingVideoSrc}
              controls
              autoPlay
              loop
              style={{
                display: "block",
                maxWidth: "90vw",
                maxHeight: "90vh",
                width: "auto",
                height: "auto",
              }}
            >
              <source src={playingVideoSrc} type="video/mp4" />
              <source src={playingVideoSrc} type="video/webm" />
              <source src={playingVideoSrc} type="video/ogg" />
            </video>
            <button
              onClick={() => setPlayingVideoSrc(null)}
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                fontSize: "20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10000,
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <HeaderBar store={store} />

      <div className="flex items-center justify-between gap-2 px-3 py-1 md:hidden">
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid="button-settings-mobile">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleDownload} data-testid="button-download">
          <Download className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-2 lg:gap-4 p-2 md:p-3 lg:p-4 overflow-hidden pb-24 md:pb-0">
        <LeftSidebar store={store} />

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <Toolbar store={store} />
          <KonvaCanvas store={store} onVideoPlay={setPlayingVideoSrc} />
          
          <div className="mt-2 md:mt-3 lg:mt-4 glass-card rounded-2xl p-3 md:p-4 flex-shrink-0 max-h-[200px] overflow-y-auto">
            <div className="flex items-start gap-3 md:gap-4">
              <ColorWheel />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-2">Background Properties</h3>
                
                <div className="flex items-center gap-2 mb-2">
                  <Label className="text-sm text-muted-foreground">Background Color:</Label>
                  <Input
                    type="color"
                    value={currentPage.backgroundColor}
                    onChange={(e) => updatePage(currentPage.id, { backgroundColor: e.target.value })}
                    className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer"
                    data-testid="input-background-color"
                  />
                </div>

                <div className="flex flex-col gap-2 mb-4">
                  <Label className="text-sm text-muted-foreground">Change Background Image:</Label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={bgFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBgImageSelect}
                      className="hidden"
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-xs"
                      onClick={() => bgFileInputRef.current?.click()}
                      data-testid="button-choose-bg-file"
                    >
                      Choose File
                    </Button>
                    <span className="text-xs text-muted-foreground truncate">{bgFileName}</span>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      className="text-xs hidden md:inline"
                      onClick={handleDownload}
                      data-testid="button-download-desktop"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>

                {selectedElement && (
                  <>
                    <div className="border-t border-border pt-3 mb-3">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-base">Element Properties</h3>
                        <Button 
                          size="icon" 
                          variant="destructive" 
                          className="h-7 w-7"
                          onClick={() => deleteElement(selectedElement.id)}
                          data-testid="button-delete-element"
                          title="Delete this element"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm flex-wrap">
                          <Label className="text-muted-foreground w-8">X:</Label>
                          <Input
                            type="number"
                            value={selectedElement.x}
                            onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                            className="h-7 w-14 text-xs"
                            data-testid="input-element-x"
                          />
                          <Label className="text-muted-foreground w-8">Y:</Label>
                          <Input
                            type="number"
                            value={selectedElement.y}
                            onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                            className="h-7 w-14 text-xs"
                            data-testid="input-element-y"
                          />
                          <Label className="text-muted-foreground w-8">W:</Label>
                          <Input
                            type="number"
                            value={selectedElement.width}
                            onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                            className="h-7 w-14 text-xs"
                            data-testid="input-element-width"
                          />
                          <Label className="text-muted-foreground w-8">H:</Label>
                          <Input
                            type="number"
                            value={selectedElement.height}
                            onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                            className="h-7 w-14 text-xs"
                            data-testid="input-element-height"
                          />
                        </div>

                        {selectedElement.type === "text" && (
                          <>
                            <div className="flex flex-col gap-2 text-sm">
                              <Label className="text-muted-foreground">Text Content:</Label>
                              <textarea
                                value={selectedElement.content || ""}
                                onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
                                className="w-full h-16 p-2 text-xs border rounded bg-background text-foreground"
                                placeholder="Enter text..."
                                data-testid="textarea-text-content"
                              />
                            </div>

                            <div className="flex items-center gap-2 text-sm flex-wrap">
                              <Button
                                size="icon"
                                variant={selectedElement.fontWeight === "bold" ? "default" : "outline"}
                                className="h-7 w-7"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold" 
                                })}
                                data-testid="button-bold-toggle"
                              >
                                <Bold className="h-3 w-3" />
                              </Button>
                              
                              <Select
                                value={selectedElement.fontFamily || "Inter"}
                                onValueChange={(value) => updateElement(selectedElement.id, { fontFamily: value })}
                              >
                                <SelectTrigger className="h-7 w-28 text-xs" data-testid="select-font-family">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {FONT_FAMILIES.map((font) => (
                                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                                      {font}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Input
                                type="color"
                                value={selectedElement.color || "#000000"}
                                onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                                className="w-7 h-7 p-0 border-0 rounded cursor-pointer"
                                data-testid="input-text-color"
                              />
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                              <Label className="text-muted-foreground text-xs">Size:</Label>
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontSize: Math.max(8, (selectedElement.fontSize || 24) - 2) 
                                })}
                                data-testid="button-font-size-decrease"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <Input
                                type="number"
                                value={selectedElement.fontSize || 24}
                                onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                                className="h-7 w-14 text-xs text-center"
                                data-testid="input-font-size"
                              />
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontSize: Math.min(200, (selectedElement.fontSize || 24) + 2) 
                                })}
                                data-testid="button-font-size-increase"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                              <input
                                type="range"
                                min="8"
                                max="120"
                                value={selectedElement.fontSize || 24}
                                onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                                className="flex-1 h-2 accent-primary"
                                data-testid="slider-font-size"
                              />
                            </div>
                          </>
                        )}

                        {selectedElement.type === "marquee" && (
                          <>
                            <div className="flex flex-col gap-2 text-sm">
                              <Label className="text-muted-foreground">Marquee Text:</Label>
                              <textarea
                                value={selectedElement.content || ""}
                                onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
                                className="w-full h-16 p-2 text-xs border rounded bg-background text-foreground"
                                placeholder="Enter marquee text..."
                                data-testid="textarea-marquee-content"
                              />
                            </div>

                            <div className="flex items-center gap-2 text-sm flex-wrap">
                              <Label className="text-muted-foreground text-xs">Direction:</Label>
                              <div className="flex gap-1">
                                {MARQUEE_DIRECTIONS.map((dir) => {
                                  const Icon = dir.icon;
                                  const isActive = (selectedElement.direction || "left") === dir.value;
                                  return (
                                    <Button
                                      key={dir.value}
                                      size="icon"
                                      variant={isActive ? "default" : "outline"}
                                      className="h-7 w-7"
                                      onClick={() => updateElement(selectedElement.id, { direction: dir.value })}
                                      data-testid={`button-direction-${dir.value}`}
                                    >
                                      <Icon className="h-3 w-3" />
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 text-sm flex-wrap">
                              <Button
                                size="icon"
                                variant={selectedElement.fontWeight === "bold" ? "default" : "outline"}
                                className="h-7 w-7"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold" 
                                })}
                                data-testid="button-marquee-bold-toggle"
                              >
                                <Bold className="h-3 w-3" />
                              </Button>
                              
                              <Select
                                value={selectedElement.fontFamily || "Inter"}
                                onValueChange={(value) => updateElement(selectedElement.id, { fontFamily: value })}
                              >
                                <SelectTrigger className="h-7 w-28 text-xs" data-testid="select-marquee-font">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {FONT_FAMILIES.map((font) => (
                                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                                      {font}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Input
                                type="color"
                                value={selectedElement.color || "#000000"}
                                onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                                className="w-7 h-7 p-0 border-0 rounded cursor-pointer"
                                data-testid="input-marquee-color"
                              />
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                              <Label className="text-muted-foreground text-xs">Font Size:</Label>
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontSize: Math.max(8, (selectedElement.fontSize || 24) - 2) 
                                })}
                                data-testid="button-marquee-font-size-decrease"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <Input
                                type="number"
                                value={selectedElement.fontSize || 24}
                                onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                                className="h-7 w-14 text-xs text-center"
                                data-testid="input-marquee-font-size"
                              />
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateElement(selectedElement.id, { 
                                  fontSize: Math.min(200, (selectedElement.fontSize || 24) + 2) 
                                })}
                                data-testid="button-marquee-font-size-increase"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </>
                        )}

                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      <MobileBottomNav store={store} />
      <MobilePageList store={store} />
    </div>
  );
}
