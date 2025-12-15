import { useRef, useEffect, useState, useCallback } from "react";
import { Stage, Layer, Rect, Text, Image as KonvaImage, Transformer, Group } from "react-konva";
import type { EditorStore } from "@/hooks/use-editor-store";
import type { EditorElement } from "@shared/schema";
import Konva from "konva";

function useVideoThumbnail(src: string | undefined) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  
  useEffect(() => {
    if (!src) {
      setImage(null);
      return;
    }
    
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.preload = "metadata";
    video.src = src;
    
    const captureFrame = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 200;
      canvas.height = video.videoHeight || 200;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = new window.Image();
        img.src = canvas.toDataURL();
        img.onload = () => setImage(img);
      }
    };
    
    const onLoadedMetadata = () => {
      video.currentTime = 0.1;
    };
    
    const onSeeked = () => {
      captureFrame();
    };
    
    video.addEventListener("loadedmetadata", onLoadedMetadata, { once: true });
    video.addEventListener("seeked", onSeeked, { once: true });
    video.load();
    
    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("seeked", onSeeked);
    };
  }, [src]);
  
  return image;
}

interface KonvaCanvasProps {
  store: EditorStore;
}

function useImage(src: string | undefined) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  
  useEffect(() => {
    if (!src) {
      setImage(null);
      return;
    }
    
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img.onload = () => setImage(img);
    img.onerror = () => setImage(null);
  }, [src]);
  
  return image;
}

function ImageElement({ 
  element, 
  isSelected,
  onSelect,
  onChange,
}: {
  element: EditorElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updates: Partial<EditorElement>) => void;
}) {
  const image = useImage(element.src);
  const shapeRef = useRef<Konva.Image>(null);
  
  return (
    <Group
      id={`element-${element.id}`}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        
        const newWidth = Math.round(Math.max(20, element.width * scaleX));
        const newHeight = Math.round(Math.max(20, element.height * scaleY));
        
        node.scaleX(1);
        node.scaleY(1);
        node.width(newWidth);
        node.height(newHeight);
        
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: newWidth,
          height: newHeight,
        });
      }}
    >
      <KonvaImage
        ref={shapeRef}
        width={element.width}
        height={element.height}
        image={image || undefined}
        stroke={isSelected ? "#3b82f6" : undefined}
        strokeWidth={isSelected ? 2 : 0}
      />
    </Group>
  );
}

function TextElement({
  element,
  isSelected,
  onSelect,
  onChange,
}: {
  element: EditorElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updates: Partial<EditorElement>) => void;
}) {
  const shapeRef = useRef<Konva.Text>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const handleDblClick = useCallback(() => {
    setIsEditing(true);
    const textNode = shapeRef.current;
    if (!textNode) return;
    
    const stage = textNode.getStage();
    if (!stage) return;
    
    const textPosition = textNode.absolutePosition();
    const stageBox = stage.container().getBoundingClientRect();
    const scale = stage.scaleX();
    
    const areaPosition = {
      x: stageBox.left + textPosition.x * scale,
      y: stageBox.top + textPosition.y * scale,
    };
    
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);
    
    textarea.value = element.content || "";
    textarea.style.position = "fixed";
    textarea.style.top = `${areaPosition.y}px`;
    textarea.style.left = `${areaPosition.x}px`;
    textarea.style.width = `${element.width * scale}px`;
    textarea.style.height = `${element.height * scale}px`;
    textarea.style.fontSize = `${(element.fontSize || 16) * scale}px`;
    textarea.style.fontFamily = element.fontFamily || "Inter";
    textarea.style.fontWeight = element.fontWeight || "normal";
    textarea.style.color = element.color || "#000";
    textarea.style.border = "2px solid #3b82f6";
    textarea.style.padding = "4px";
    textarea.style.margin = "0";
    textarea.style.overflow = "hidden";
    textarea.style.background = "white";
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.lineHeight = "1.2";
    textarea.style.zIndex = "10000";
    
    textarea.focus();
    
    const handleBlur = () => {
      onChange({ content: textarea.value });
      document.body.removeChild(textarea);
      setIsEditing(false);
    };
    
    textarea.addEventListener("blur", handleBlur);
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        textarea.blur();
      }
      if (e.key === "Escape") {
        document.body.removeChild(textarea);
        setIsEditing(false);
      }
    });
  }, [element, onChange]);
  
  return (
    <Group
      id={`element-${element.id}`}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        
        const newWidth = Math.round(Math.max(20, element.width * scaleX));
        const newHeight = Math.round(Math.max(20, element.height * scaleY));
        
        node.scaleX(1);
        node.scaleY(1);
        node.width(newWidth);
        node.height(newHeight);
        
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: newWidth,
          height: newHeight,
        });
      }}
    >
      <Rect
        width={element.width}
        height={element.height}
        fill={element.backgroundColor || "transparent"}
        stroke={isSelected ? "#3b82f6" : "transparent"}
        strokeWidth={isSelected ? 2 : 0}
      />
      <Text
        ref={shapeRef}
        x={4}
        y={4}
        width={element.width - 8}
        height={element.height - 8}
        text={element.content || "Double-click to edit"}
        fontSize={element.fontSize || 16}
        fontFamily={element.fontFamily || "Inter"}
        fontStyle={element.fontWeight === "bold" ? "bold" : "normal"}
        fill={element.color || "#000"}
        align={element.textAlign || "left"}
        verticalAlign="middle"
        onDblClick={handleDblClick}
        onDblTap={handleDblClick}
        visible={!isEditing}
      />
    </Group>
  );
}

function MarqueeElement({
  element,
  isSelected,
  onSelect,
  onChange,
}: {
  element: EditorElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updates: Partial<EditorElement>) => void;
}) {
  const textRef = useRef<Konva.Text>(null);
  const offsetRef = useRef(0);
  const animRef = useRef<Konva.Animation | null>(null);
  
  useEffect(() => {
    const text = textRef.current;
    if (!text) return;
    
    if (animRef.current) {
      animRef.current.stop();
    }
    
    offsetRef.current = element.direction === "right" ? -300 : element.width;
    
    const anim = new Konva.Animation(() => {
      const speed = element.direction === "right" ? 2 : -2;
      offsetRef.current += speed;
      
      const textWidth = text.width() || 100;
      if (element.direction === "left" && offsetRef.current < -textWidth) {
        offsetRef.current = element.width;
      }
      if (element.direction === "right" && offsetRef.current > element.width) {
        offsetRef.current = -textWidth;
      }
      
      text.x(offsetRef.current);
    });
    
    anim.start();
    animRef.current = anim;
    
    return () => {
      anim.stop();
    };
  }, [element.direction, element.width]);
  
  return (
    <Group
      id={`element-${element.id}`}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      clipWidth={element.width}
      clipHeight={element.height}
      clipX={0}
      clipY={0}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        
        const newWidth = Math.round(Math.max(20, element.width * scaleX));
        const newHeight = Math.round(Math.max(20, element.height * scaleY));
        
        node.scaleX(1);
        node.scaleY(1);
        node.width(newWidth);
        node.height(newHeight);
        
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: newWidth,
          height: newHeight,
        });
      }}
    >
      <Rect
        width={element.width}
        height={element.height}
        fill="rgba(0,0,0,0.001)"
        stroke={isSelected ? "#3b82f6" : "transparent"}
        strokeWidth={isSelected ? 2 : 0}
        listening={true}
      />
      <Text
        ref={textRef}
        x={offsetRef.current}
        y={element.height / 2 - (element.fontSize || 16) / 2}
        text={element.content || "Marquee Text"}
        fontSize={element.fontSize || 16}
        fontFamily={element.fontFamily || "Inter"}
        fontStyle={element.fontWeight === "bold" ? "bold" : "normal"}
        fill={element.color || "#000000"}
        listening={false}
      />
    </Group>
  );
}

function VideoElement({
  element,
  isSelected,
  onSelect,
  onChange,
  onVideoPlay,
}: {
  element: EditorElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (updates: Partial<EditorElement>) => void;
  onVideoPlay?: (src: string) => void;
}) {
  const thumbnail = useVideoThumbnail(element.src);
  const shapeRef = useRef<Konva.Image>(null);
  
  const handleDblClick = useCallback(() => {
    if (onVideoPlay && element.src) {
      onVideoPlay(element.src);
    }
  }, [element.src, onVideoPlay]);
  
  return (
    <Group
      id={`element-${element.id}`}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onChange({
          x: Math.round(e.target.x()),
          y: Math.round(e.target.y()),
        });
      }}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        
        const newWidth = Math.round(Math.max(20, element.width * scaleX));
        const newHeight = Math.round(Math.max(20, element.height * scaleY));
        
        node.scaleX(1);
        node.scaleY(1);
        node.width(newWidth);
        node.height(newHeight);
        
        onChange({
          x: Math.round(node.x()),
          y: Math.round(node.y()),
          width: newWidth,
          height: newHeight,
        });
      }}
    >
      {thumbnail ? (
        <>
          <KonvaImage
            ref={shapeRef}
            width={element.width}
            height={element.height}
            image={thumbnail}
            stroke={isSelected ? "#3b82f6" : undefined}
            strokeWidth={isSelected ? 2 : 0}
          />
          <Rect
            width={element.width}
            height={element.height}
            fill="rgba(0,0,0,0.2)"
            stroke={isSelected ? "#3b82f6" : undefined}
            strokeWidth={isSelected ? 2 : 0}
            onDblClick={handleDblClick}
            onDblTap={handleDblClick}
          />
          <Text
            x={element.width / 2 - 30}
            y={element.height / 2 + 5}
            text="▶"
            fontSize={40}
            fill="rgba(255,255,255,0.8)"
            listening={false}
          />
        </>
      ) : (
        <>
          <Rect
            width={element.width}
            height={element.height}
            fill="#1a1a1a"
            stroke={isSelected ? "#3b82f6" : undefined}
            strokeWidth={isSelected ? 2 : 0}
            onDblClick={handleDblClick}
            onDblTap={handleDblClick}
          />
          <Text
            x={element.width / 2 - 35}
            y={element.height / 2 - 15}
            text="Loading..."
            fontSize={14}
            fill="#888888"
            listening={false}
          />
        </>
      )}
    </Group>
  );
}

interface KonvaCanvasProps {
  store: EditorStore;
  onVideoPlay?: (src: string) => void;
}

export function KonvaCanvas({ store, onVideoPlay }: KonvaCanvasProps) {
  const { 
    currentPage, 
    selectedElementIds, 
    toggleElementSelection,
    clearSelection,
    updateElement,
  } = store;
  
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      if (!currentPage?.width || !currentPage?.height) return;
      
      const containerWidth = containerRef.current.clientWidth - 32;
      const containerHeight = containerRef.current.clientHeight - 32;
      
      const scaleX = containerWidth / currentPage.width;
      const scaleY = containerHeight / currentPage.height;
      const newScale = Math.min(scaleX, scaleY, 1);
      
      setScale(newScale);
      setStageSize({
        width: currentPage.width * newScale,
        height: currentPage.height * newScale,
      });
    };
    
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [currentPage?.width, currentPage?.height]);
  
  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return;
    
    const selectedNodes = selectedElementIds
      .map(id => stageRef.current?.findOne(`#element-${id}`))
      .filter(Boolean) as Konva.Node[];
    
    transformerRef.current.nodes(selectedNodes);
    transformerRef.current.getLayer()?.batchDraw();
  }, [selectedElementIds]);
  
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      clearSelection();
    }
  }, [clearSelection]);
  
  const renderElement = (element: EditorElement) => {
    const isSelected = selectedElementIds.includes(element.id);
    const handleSelect = () => toggleElementSelection(element.id, false);
    const handleChange = (updates: Partial<EditorElement>) => updateElement(element.id, updates);
    
    if (element.type === "text") {
      return (
        <TextElement
          key={element.id}
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
        />
      );
    }
    
    if (element.type === "image") {
      return (
        <ImageElement
          key={element.id}
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
        />
      );
    }
    
    if (element.type === "marquee") {
      return (
        <MarqueeElement
          key={element.id}
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
        />
      );
    }
    
    if (element.type === "video") {
      return (
        <VideoElement
          key={element.id}
          element={element}
          isSelected={isSelected}
          onSelect={handleSelect}
          onChange={handleChange}
          onVideoPlay={onVideoPlay}
        />
      );
    }
    
    return (
      <Rect
        key={element.id}
        id={`element-${element.id}`}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        fill={element.backgroundColor || "#cccccc"}
        stroke={isSelected ? "#3b82f6" : undefined}
        strokeWidth={isSelected ? 2 : 0}
        draggable
        onClick={handleSelect}
        onTap={handleSelect}
        onDragEnd={(e) => {
          handleChange({
            x: Math.round(e.target.x()),
            y: Math.round(e.target.y()),
          });
        }}
      />
    );
  };
  
  return (
    <div ref={containerRef} className="flex-1 flex flex-col items-center justify-center p-2 md:p-4 overflow-hidden">
      <div className="text-center mb-2 md:mb-4">
        <h2 className="text-responsive-h2 font-semibold text-foreground/80">
          {currentPage.name} ({currentPage.width} x {currentPage.height} px)
        </h2>
      </div>
      
      <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
        <div 
          className="canvas-container rounded-2xl overflow-hidden shadow-lg"
          style={{ 
            width: stageSize.width, 
            height: stageSize.height,
            backgroundColor: currentPage.backgroundColor,
            clipPath: "inset(0 round 1rem)",
          }}
          data-testid="konva-canvas-container"
        >
          <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: "fit-content", height: "fit-content" }}>
            <Stage
              ref={stageRef}
              width={currentPage.width}
              height={currentPage.height}
              onClick={handleStageClick}
              onTap={handleStageClick}
            >
            <Layer>
              <Rect
                x={0}
                y={0}
                width={currentPage.width}
                height={currentPage.height}
                fill={currentPage.backgroundColor}
              />
              
              {currentPage.elements
                .slice()
                .sort((a, b) => a.zIndex - b.zIndex)
                .map(renderElement)}
              
              <Transformer
                ref={transformerRef}
                boundBoxFunc={(oldBox, newBox) => {
                  if (newBox.width < 20 || newBox.height < 20) {
                    return oldBox;
                  }
                  return newBox;
                }}
              />
            </Layer>
          </Stage>
          </div>
        </div>
      </div>
    </div>
  );
}
