import { useRef, useCallback, useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EditorStore } from "@/hooks/use-editor-store";
import type { EditorElement } from "@shared/schema";

interface EditingState {
  elementId: string | null;
  value: string;
}

interface CanvasAreaProps {
  store: EditorStore;
}

interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  elementStartX: number;
  elementStartY: number;
  hasMoved: boolean;
}

interface ResizeState {
  isResizing: boolean;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  corner: string;
}

export function CanvasArea({ store }: CanvasAreaProps) {
  const { 
    project, 
    currentPage, 
    selectedElementIds,
    toggleElementSelection,
    clearSelection,
    updateElement,
    deleteElement,
    deleteSelectedElements,
  } = store;

  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    elementStartX: 0,
    elementStartY: 0,
    hasMoved: false,
  });
  const [resizeState, setResizeState] = useState<ResizeState>({
    isResizing: false,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    corner: "",
  });
  const [activeElementId, setActiveElementId] = useState<string | null>(null);
  const [editingState, setEditingState] = useState<EditingState>({ elementId: null, value: "" });
  const editInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editingState.elementId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingState.elementId]);

  useEffect(() => {
    const updateScale = () => {
      if (!canvasRef.current) return;
      const container = canvasRef.current.parentElement;
      if (!container) return;
      if (!currentPage?.width || !currentPage?.height) return;

      const containerWidth = container.clientWidth - 32;
      const containerHeight = container.clientHeight - 32;
      
      const scaleX = containerWidth / currentPage.width;
      const scaleY = containerHeight / currentPage.height;
      const newScale = Math.min(scaleX, scaleY, 1);
      
      setScale(newScale);
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [currentPage?.width, currentPage?.height]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      if (editingState.elementId) {
        updateElement(editingState.elementId, { content: editingState.value });
        setEditingState({ elementId: null, value: "" });
      }
      clearSelection();
    }
  }, [clearSelection, editingState, updateElement]);

  const handleDoubleClick = useCallback((element: EditorElement) => {
    if (element.type === "text" || element.type === "marquee") {
      setEditingState({ 
        elementId: element.id, 
        value: element.content || "" 
      });
    }
  }, []);

  const handleEditKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setEditingState({ elementId: null, value: "" });
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (editingState.elementId) {
        updateElement(editingState.elementId, { content: editingState.value });
        setEditingState({ elementId: null, value: "" });
      }
    }
  }, [editingState, updateElement]);

  const handleEditBlur = useCallback(() => {
    if (editingState.elementId) {
      updateElement(editingState.elementId, { content: editingState.value });
      setEditingState({ elementId: null, value: "" });
    }
  }, [editingState, updateElement]);

  const handleElementMouseDown = useCallback((
    e: React.MouseEvent | React.TouchEvent,
    element: EditorElement
  ) => {
    e.stopPropagation();
    setActiveElementId(element.id);

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setDragState({
      isDragging: true,
      startX: clientX,
      startY: clientY,
      elementStartX: element.x,
      elementStartY: element.y,
      hasMoved: false,
    });
  }, []);

  const handleResizeMouseDown = useCallback((
    e: React.MouseEvent | React.TouchEvent,
    element: EditorElement,
    corner: string
  ) => {
    e.stopPropagation();

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setActiveElementId(element.id);
    setResizeState({
      isResizing: true,
      startX: clientX,
      startY: clientY,
      startWidth: element.width,
      startHeight: element.height,
      corner,
    });
  }, []);

  useEffect(() => {
    const DRAG_THRESHOLD = 3;
    
    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      if (dragState.isDragging && activeElementId) {
        const deltaX = (clientX - dragState.startX) / scale;
        const deltaY = (clientY - dragState.startY) / scale;
        
        const distance = Math.sqrt(
          Math.pow(clientX - dragState.startX, 2) + 
          Math.pow(clientY - dragState.startY, 2)
        );
        
        if (distance > DRAG_THRESHOLD) {
          if (!dragState.hasMoved) {
            setDragState(prev => ({ ...prev, hasMoved: true }));
            if (!selectedElementIds.includes(activeElementId)) {
              toggleElementSelection(activeElementId, false);
            }
          }
          
          updateElement(activeElementId, {
            x: Math.max(0, dragState.elementStartX + deltaX),
            y: Math.max(0, dragState.elementStartY + deltaY),
          });
        }
      }

      if (resizeState.isResizing && activeElementId) {
        const deltaX = (clientX - resizeState.startX) / scale;
        const deltaY = (clientY - resizeState.startY) / scale;

        let newWidth = resizeState.startWidth;
        let newHeight = resizeState.startHeight;

        if (resizeState.corner.includes("e")) {
          newWidth = Math.max(20, resizeState.startWidth + deltaX);
        }
        if (resizeState.corner.includes("s")) {
          newHeight = Math.max(20, resizeState.startHeight + deltaY);
        }
        if (resizeState.corner.includes("w")) {
          newWidth = Math.max(20, resizeState.startWidth - deltaX);
        }
        if (resizeState.corner.includes("n")) {
          newHeight = Math.max(20, resizeState.startHeight - deltaY);
        }

        updateElement(activeElementId, {
          width: newWidth,
          height: newHeight,
        });
      }
    };

    const handleMouseUp = (e: MouseEvent | TouchEvent) => {
      if (dragState.isDragging && activeElementId && !dragState.hasMoved) {
        const isShiftKey = "shiftKey" in e ? e.shiftKey : false;
        toggleElementSelection(activeElementId, isShiftKey);
      }
      
      setDragState(prev => ({ ...prev, isDragging: false, hasMoved: false }));
      setResizeState(prev => ({ ...prev, isResizing: false }));
      setActiveElementId(null);
    };

    if (dragState.isDragging || resizeState.isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      window.addEventListener("touchmove", handleMouseMove as any);
      window.addEventListener("touchend", handleMouseUp);

      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp as any);
        window.removeEventListener("touchmove", handleMouseMove as any);
        window.removeEventListener("touchend", handleMouseUp as any);
      };
    }
  }, [dragState, resizeState, activeElementId, scale, updateElement, toggleElementSelection, selectedElementIds]);

  const renderElement = (element: EditorElement) => {
    const isSelected = selectedElementIds.includes(element.id);
    const isSingleSelected = selectedElementIds.length === 1 && isSelected;

    return (
      <div
        key={element.id}
        className={`
          absolute cursor-move
          ${isSelected ? "ring-2 ring-primary ring-offset-2" : ""}
        `}
        style={{
          left: element.x,
          top: element.y,
          width: element.width,
          height: element.height,
          zIndex: element.zIndex,
        }}
        onMouseDown={(e) => handleElementMouseDown(e, element)}
        onTouchStart={(e) => handleElementMouseDown(e, element)}
        onDoubleClick={() => handleDoubleClick(element)}
        data-testid={`canvas-element-${element.id}`}
      >
        {element.type === "text" && (
          editingState.elementId === element.id ? (
            <textarea
              ref={editInputRef}
              value={editingState.value}
              onChange={(e) => setEditingState(prev => ({ ...prev, value: e.target.value }))}
              onKeyDown={handleEditKeyDown}
              onBlur={handleEditBlur}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="w-full h-full p-2 resize-none border-2 border-primary rounded-md focus:outline-none"
              style={{
                fontSize: element.fontSize,
                fontFamily: element.fontFamily,
                fontWeight: element.fontWeight,
                fontStyle: element.fontStyle,
                textAlign: element.textAlign as any,
                color: element.color,
                backgroundColor: element.backgroundColor || "white",
              }}
              data-testid={`textarea-edit-${element.id}`}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center p-2 overflow-hidden cursor-text"
              style={{
                fontSize: element.fontSize,
                fontFamily: element.fontFamily,
                fontWeight: element.fontWeight,
                fontStyle: element.fontStyle,
                textAlign: element.textAlign,
                textDecoration: element.textDecoration,
                color: element.color,
                backgroundColor: element.backgroundColor,
              }}
            >
              {element.content || "Double-click to edit"}
            </div>
          )
        )}

        {element.type === "image" && (
          element.src ? (
            <img 
              src={element.src} 
              alt="Element"
              className="w-full h-full object-cover rounded-md pointer-events-none"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center rounded-md border border-dashed">
              <span className="text-muted-foreground text-sm">Image</span>
            </div>
          )
        )}

        {element.type === "video" && (
          element.src ? (
            <video 
              src={element.src}
              className="w-full h-full object-cover rounded-md pointer-events-none"
              muted
              loop
              playsInline
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center rounded-md border border-dashed">
              <span className="text-muted-foreground text-sm">Video</span>
            </div>
          )
        )}

        {element.type === "marquee" && (
          editingState.elementId === element.id ? (
            <textarea
              ref={editInputRef}
              value={editingState.value}
              onChange={(e) => setEditingState(prev => ({ ...prev, value: e.target.value }))}
              onKeyDown={handleEditKeyDown}
              onBlur={handleEditBlur}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="w-full h-full p-2 resize-none border-2 border-primary rounded-md focus:outline-none bg-white dark:bg-slate-900"
              style={{
                fontSize: element.fontSize || 16,
                color: element.color || "#000",
              }}
              placeholder="Double-click to add text"
              data-testid={`textarea-edit-marquee-${element.id}`}
            />
          ) : (
            <div className="w-full h-full bg-white dark:bg-slate-900 flex items-center overflow-hidden rounded-md border border-border">
              {element.content ? (
                <div 
                  className={`marquee-scroll whitespace-nowrap animate-marquee-${element.direction === "right" ? "right" : "left"}`}
                  style={{
                    color: element.color || "#000",
                    fontSize: element.fontSize || 16,
                    fontFamily: element.fontFamily || "Inter",
                    fontWeight: element.fontWeight || "normal",
                  }}
                >
                  {element.content}
                </div>
              ) : (
                <span className="text-muted-foreground text-sm w-full text-center cursor-text">
                  Double-click to add text
                </span>
              )}
            </div>
          )
        )}

        {isSelected && (
          <>
            {isSingleSelected && (
              <>
                <div
                  className="absolute -top-2 -left-2 w-4 h-4 bg-primary rounded-full cursor-nw-resize touch-target"
                  onMouseDown={(e) => handleResizeMouseDown(e, element, "nw")}
                  onTouchStart={(e) => handleResizeMouseDown(e, element, "nw")}
                />
                <div
                  className="absolute -top-2 -right-2 w-4 h-4 bg-primary rounded-full cursor-ne-resize touch-target"
                  onMouseDown={(e) => handleResizeMouseDown(e, element, "ne")}
                  onTouchStart={(e) => handleResizeMouseDown(e, element, "ne")}
                />
                <div
                  className="absolute -bottom-2 -left-2 w-4 h-4 bg-primary rounded-full cursor-sw-resize touch-target"
                  onMouseDown={(e) => handleResizeMouseDown(e, element, "sw")}
                  onTouchStart={(e) => handleResizeMouseDown(e, element, "sw")}
                />
                <div
                  className="absolute -bottom-2 -right-2 w-4 h-4 bg-primary rounded-full cursor-se-resize touch-target"
                  onMouseDown={(e) => handleResizeMouseDown(e, element, "se")}
                  onTouchStart={(e) => handleResizeMouseDown(e, element, "se")}
                />
              </>
            )}

            <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1">
              <Button
                size="icon"
                variant="destructive"
                className="h-7 w-7 rounded-full"
                onClick={(e) => {
                  e.stopPropagation();
                  if (selectedElementIds.length > 1) {
                    deleteSelectedElements();
                  } else {
                    deleteElement(element.id);
                  }
                }}
                data-testid={`button-delete-element-${element.id}`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-4 overflow-hidden">
      <div className="text-center mb-2 md:mb-4">
        <h2 className="text-responsive-h2 font-semibold text-foreground/80">
          Editing Screen {currentPage.name} ({currentPage.width}x{currentPage.height})
        </h2>
      </div>

      <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
        <div
          ref={canvasRef}
          className="canvas-container rounded-2xl relative overflow-hidden"
          style={{
            width: currentPage.width * scale,
            height: currentPage.height * scale,
            backgroundColor: currentPage.backgroundColor,
            backgroundImage: currentPage.backgroundImage ? `url(${currentPage.backgroundImage})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          onClick={handleCanvasClick}
          data-testid="editor-canvas"
        >
          <div
            className="absolute inset-0 origin-top-left"
            style={{ transform: `scale(${scale})`, width: currentPage.width, height: currentPage.height }}
          >
            {currentPage.elements.map(renderElement)}
          </div>
        </div>
      </div>
    </div>
  );
}
