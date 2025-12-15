import { useRef } from "react";
import {
  Type,
  Image,
  Bold,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Outdent,
  Indent,
  X,
  ChevronUp,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { EditorStore } from "@/hooks/use-editor-store";

const FORMAT_BUTTONS = [
  { icon: Type, label: "Font Style" },
  { icon: Image, label: "Add Image" },
  { icon: Bold, label: "Bold" },
  { icon: Underline, label: "Underline" },
  { icon: AlignLeft, label: "Align Left" },
  { icon: AlignCenter, label: "Align Center" },
  { icon: AlignRight, label: "Align Right" },
  { icon: List, label: "Bullet List" },
  { icon: ListOrdered, label: "Numbered List" },
  { icon: Outdent, label: "Outdent" },
  { icon: Indent, label: "Indent" },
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

interface RightFormatBarProps {
  store: EditorStore;
}

export function RightFormatBar({ store }: RightFormatBarProps) {
  const { 
    isRightPanelOpen, 
    setIsRightPanelOpen, 
    isBottomDrawerOpen, 
    setIsBottomDrawerOpen,
    currentPage,
    updatePage,
    selectedElement,
    selectedElements,
    selectedElementIds,
    updateElement,
    deleteSelectedElements,
  } = store;

  const hasMultiSelection = selectedElementIds.length > 1;

  const formatContent = (
    <>
      <div className="flex flex-wrap gap-1 mb-4">
        {FORMAT_BUTTONS.map((btn, index) => {
          const Icon = btn.icon;
          return (
            <Button
              key={index}
              size="icon"
              variant="ghost"
              className="h-8 w-8 md:h-9 md:w-9 rounded-lg"
              title={btn.label}
              data-testid={`format-button-${index}`}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>

      <div className="w-px h-6 bg-border mx-auto mb-4 hidden lg:block" />

      <div className="flex flex-wrap gap-1 mb-6">
        {FORMAT_BUTTONS.slice(0, 6).map((btn, index) => {
          const Icon = btn.icon;
          return (
            <Button
              key={`secondary-${index}`}
              size="icon"
              variant="ghost"
              className="h-8 w-8 md:h-9 md:w-9 rounded-lg"
              title={btn.label}
              data-testid={`format-button-secondary-${index}`}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>
    </>
  );

  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileName = currentPage.backgroundImage ? "Background set" : "No file chosen";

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

  const backgroundContent = (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-start gap-4">
        <ColorWheel />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base mb-3">Background Properties</h3>
          
          <div className="flex items-center gap-2 mb-3">
            <Label className="text-sm text-muted-foreground">Background Color:</Label>
            <Input
              type="color"
              value={currentPage.backgroundColor}
              onChange={(e) => updatePage(currentPage.id, { backgroundColor: e.target.value })}
              className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer"
              data-testid="input-background-color"
            />
          </div>

          <div className="flex flex-col gap-2">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const multiSelectionContent = hasMultiSelection && (
    <div className="glass-card rounded-2xl p-4 mb-4">
      <h3 className="font-semibold text-responsive-body mb-3">Multiple Selection</h3>
      <p className="text-sm text-muted-foreground mb-3">
        {selectedElementIds.length} elements selected
      </p>
      <div className="space-y-2">
        <Button 
          variant="destructive" 
          size="sm" 
          className="w-full"
          onClick={deleteSelectedElements}
          data-testid="button-delete-selected"
        >
          Delete All Selected
        </Button>
      </div>
    </div>
  );

  const elementPropertiesContent = selectedElement && (
    <div className="glass-card rounded-2xl p-4 mb-4">
      <h3 className="font-semibold text-responsive-body mb-3">Element Properties</h3>
      
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Label className="text-responsive-small text-muted-foreground w-16">X:</Label>
          <Input
            type="number"
            value={selectedElement.x}
            onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
            className="h-8 w-20"
            data-testid="input-element-x"
          />
          <Label className="text-responsive-small text-muted-foreground w-16 ml-2">Y:</Label>
          <Input
            type="number"
            value={selectedElement.y}
            onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
            className="h-8 w-20"
            data-testid="input-element-y"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Label className="text-responsive-small text-muted-foreground w-16">Width:</Label>
          <Input
            type="number"
            value={selectedElement.width}
            onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
            className="h-8 w-20"
            data-testid="input-element-width"
          />
          <Label className="text-responsive-small text-muted-foreground w-16 ml-2">Height:</Label>
          <Input
            type="number"
            value={selectedElement.height}
            onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
            className="h-8 w-20"
            data-testid="input-element-height"
          />
        </div>

        {selectedElement.type === "text" && (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <Label className="text-responsive-small text-muted-foreground w-16">Size:</Label>
              <Slider
                value={[selectedElement.fontSize || 24]}
                onValueChange={(val) => updateElement(selectedElement.id, { fontSize: val[0] })}
                min={8}
                max={120}
                step={1}
                className="flex-1 min-w-[100px]"
                data-testid="slider-font-size"
              />
              <span className="text-xs w-8">{selectedElement.fontSize || 24}px</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Label className="text-responsive-small text-muted-foreground w-16">Color:</Label>
              <Input
                type="color"
                value={selectedElement.color || "#000000"}
                onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                className="w-8 h-8 p-0 border-0 rounded-full cursor-pointer"
                data-testid="input-text-color"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`
          hidden lg:flex flex-col h-full transition-all duration-300
          ${isRightPanelOpen ? "w-[280px] xl:w-[320px]" : "w-0 overflow-hidden opacity-0"}
        `}
      >
        <ScrollArea className="flex-1">
          <div className="p-1">
            {formatContent}
            {multiSelectionContent}
            {elementPropertiesContent}
            {backgroundContent}
          </div>
        </ScrollArea>
      </aside>

      <div className="fixed bottom-0 left-0 right-0 lg:hidden z-40">
        <Button
          variant="ghost"
          onClick={() => setIsBottomDrawerOpen(!isBottomDrawerOpen)}
          className="w-full h-10 rounded-none bg-background/80 backdrop-blur-sm border-t flex items-center justify-center gap-2"
          data-testid="button-toggle-bottom-drawer"
        >
          <Palette className="h-4 w-4" />
          <span className="text-sm">Properties</span>
          <ChevronUp className={`h-4 w-4 transition-transform ${isBottomDrawerOpen ? "rotate-180" : ""}`} />
        </Button>

        <div
          className={`
            bottom-drawer
            bg-background/95 backdrop-blur-lg
            border-t
            max-h-[60vh]
            overflow-hidden
            ${isBottomDrawerOpen ? "open" : ""}
          `}
        >
          <div className="flex items-center justify-between p-3 border-b">
            <span className="font-medium">Properties</span>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsBottomDrawerOpen(false)}
              data-testid="button-close-bottom-drawer"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <ScrollArea className="p-3 max-h-[calc(60vh-52px)]">
            {formatContent}
            {multiSelectionContent}
            {elementPropertiesContent}
            {backgroundContent}
          </ScrollArea>
        </div>
      </div>
    </>
  );
}
