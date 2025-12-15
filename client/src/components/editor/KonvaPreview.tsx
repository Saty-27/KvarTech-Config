import { useRef, useEffect, useState } from "react";
import { Stage, Layer, Rect, Text, Image as KonvaImage, Group } from "react-konva";
import type { EditorPage, EditorElement } from "@shared/schema";
import Konva from "konva";

interface KonvaPreviewProps {
  page: EditorPage;
  viewportWidth: number;
  viewportHeight: number;
  onVideoPlay?: (src: string) => void;
  playingVideoSrc?: string | null;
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

function PreviewImageElement({ element }: { element: EditorElement }) {
  const image = useImage(element.src);
  
  return (
    <KonvaImage
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      image={image || undefined}
    />
  );
}

function PreviewTextElement({ element }: { element: EditorElement }) {
  return (
    <Group>
      {element.backgroundColor && (
        <Rect
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          fill={element.backgroundColor}
        />
      )}
      <Text
        x={element.x + 4}
        y={element.y + 4}
        width={element.width - 8}
        height={element.height - 8}
        text={element.content || "Text"}
        fontSize={element.fontSize || 16}
        fontFamily={element.fontFamily || "Inter"}
        fontStyle={element.fontWeight === "bold" ? "bold" : "normal"}
        fill={element.color || "#000"}
        align={element.textAlign || "left"}
        verticalAlign="middle"
      />
    </Group>
  );
}

function PreviewMarqueeElement({ element }: { element: EditorElement }) {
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
      x={element.x}
      y={element.y}
      clipWidth={element.width}
      clipHeight={element.height}
      clipX={0}
      clipY={0}
    >
      {element.backgroundColor && (
        <Rect
          width={element.width}
          height={element.height}
          fill={element.backgroundColor}
          listening={false}
        />
      )}
      <Text
        ref={textRef}
        x={offsetRef.current}
        y={element.height / 2 - (element.fontSize || 16) / 2}
        text={element.content || "Marquee"}
        fontSize={element.fontSize || 16}
        fontFamily={element.fontFamily || "Inter"}
        fontStyle={element.fontWeight === "bold" ? "bold" : "normal"}
        fill={element.color || "#000"}
        listening={false}
      />
    </Group>
  );
}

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

function PreviewVideoElement({ element, onVideoPlay, isPlaying }: { element: EditorElement; onVideoPlay?: (src: string) => void; isPlaying?: boolean }) {
  // Hide this video element if it's the one currently playing
  if (isPlaying) {
    return null;
  }

  const thumbnail = useVideoThumbnail(element.src);
  
  const handleClick = () => {
    if (onVideoPlay && element.src) {
      onVideoPlay(element.src);
    }
  };
  
  return (
    <Group
      x={element.x}
      y={element.y}
      onClick={handleClick}
      onTap={handleClick}
    >
      {thumbnail ? (
        <KonvaImage
          width={element.width}
          height={element.height}
          image={thumbnail}
        />
      ) : (
        <>
          <Rect
            width={element.width}
            height={element.height}
            fill="#1a1a2e"
          />
          <Text
            x={element.width / 2 - 20}
            y={element.height / 2 - 10}
            text="VIDEO"
            fontSize={14}
            fill="#888888"
          />
        </>
      )}
      <Text
        x={element.width / 2 - 30}
        y={element.height / 2 + 10}
        text="▶"
        fontSize={30}
        fill="rgba(255,255,255,0.7)"
      />
    </Group>
  );
}

export function KonvaPreview({ page, viewportWidth, viewportHeight, onVideoPlay, playingVideoSrc }: KonvaPreviewProps) {
  if (!page?.width || !page?.height) {
    return <div className="text-muted-foreground">No page data</div>;
  }
  
  const scale = Math.min(
    viewportWidth / page.width,
    viewportHeight / page.height,
    1
  );
  
  const stageWidth = page.width * scale;
  const stageHeight = page.height * scale;
  
  // Find the playing video element
  const playingVideoElement = playingVideoSrc 
    ? page.elements?.find(el => el.type === "video" && el.src === playingVideoSrc)
    : null;
  
  const renderElement = (element: EditorElement) => {
    switch (element.type) {
      case "text":
        return <PreviewTextElement key={element.id} element={element} />;
      case "image":
        return <PreviewImageElement key={element.id} element={element} />;
      case "video":
        return <PreviewVideoElement 
          key={element.id} 
          element={element} 
          onVideoPlay={onVideoPlay}
          isPlaying={playingVideoSrc === element.src}
        />;
      case "marquee":
        return <PreviewMarqueeElement key={element.id} element={element} />;
      default:
        return null;
    }
  };
  
  return (
    <div 
      className="relative border-4 border-border rounded-lg overflow-hidden bg-white dark:bg-slate-900"
      style={{ width: viewportWidth, height: viewportHeight }}
      data-testid="konva-preview-container"
    >
      <div 
        className="flex items-center justify-center w-full h-full"
        style={{ backgroundColor: "hsl(var(--muted))" }}
      >
        <Stage
          width={stageWidth}
          height={stageHeight}
          scaleX={scale}
          scaleY={scale}
        >
          <Layer>
            <Rect
              x={0}
              y={0}
              width={page.width}
              height={page.height}
              fill={page.backgroundColor}
            />
            
            {page.elements
              .slice()
              .sort((a, b) => a.zIndex - b.zIndex)
              .map(renderElement)}
          </Layer>
        </Stage>
        
        {playingVideoElement && playingVideoSrc && (
          <div
            style={{
              position: "absolute",
              left: playingVideoElement.x * scale,
              top: playingVideoElement.y * scale,
              width: playingVideoElement.width * scale,
              height: playingVideoElement.height * scale,
              backgroundColor: "#000",
              overflow: "hidden",
              zIndex: 10,
            }}
          >
            <video
              key={playingVideoSrc}
              controls
              autoPlay
              loop
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            >
              <source src={playingVideoSrc} type="video/mp4" />
              <source src={playingVideoSrc} type="video/webm" />
              <source src={playingVideoSrc} type="video/ogg" />
            </video>
          </div>
        )}
      </div>
    </div>
  );
}
