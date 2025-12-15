import type { EditorPage } from "@shared/schema";

interface PreviewRendererProps {
  page: EditorPage;
  viewportWidth: number;
  viewportHeight: number;
}

export function PreviewRenderer({ page, viewportWidth, viewportHeight }: PreviewRendererProps) {
  const scale = Math.min(
    viewportWidth / page.width,
    viewportHeight / page.height,
    1
  );

  const renderElement = (element: any) => {
    const baseStyle: React.CSSProperties = {
      position: "absolute",
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      zIndex: element.zIndex,
      fontSize: element.fontSize || 16,
      fontFamily: element.fontFamily || "Inter",
      fontWeight: element.fontWeight || "normal",
      color: element.color || "#000",
      backgroundColor: element.backgroundColor,
      textAlign: element.textAlign as "left" | "center" | "right" | undefined,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "8px",
      overflow: "hidden",
      borderRadius: "4px",
    };

    const videoStyle: React.CSSProperties = {
      width: "100%",
      height: "100%",
      objectFit: "contain",
    };

    if (element.type === "text") {
      return (
        <div key={element.id} style={baseStyle}>
          {element.content || "Text"}
        </div>
      );
    }

    if (element.type === "image") {
      return (
        <div key={element.id} style={baseStyle}>
          {element.src ? (
            <img
              src={element.src}
              alt="preview"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div style={{ color: "#999", fontSize: "12px" }}>Image</div>
          )}
        </div>
      );
    }

    if (element.type === "video") {
      return (
        <div key={element.id} style={baseStyle}>
          {element.src ? (
            <video
              autoPlay
              loop
              muted
              style={videoStyle}
            >
              <source src={element.src} type="video/mp4" />
              <source src={element.src} type="video/webm" />
              <source src={element.src} type="video/ogg" />
            </video>
          ) : (
            <div style={{ color: "#999", fontSize: "12px" }}>Video</div>
          )}
        </div>
      );
    }

    if (element.type === "marquee") {
      return (
        <div
          key={element.id}
          style={{
            ...baseStyle,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            className={`whitespace-nowrap animate-marquee-${element.direction === "right" ? "right" : "left"}`}
            style={{
              color: element.color || "#000",
              fontSize: element.fontSize || 16,
              fontFamily: element.fontFamily || "Inter",
              fontWeight: element.fontWeight || "normal",
            }}
          >
            {element.content || "Marquee Text"}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="relative bg-white dark:bg-slate-900 rounded-lg overflow-hidden border-4 border-border"
      style={{
        width: viewportWidth,
        height: viewportHeight,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: page.width,
          height: page.height,
          backgroundColor: page.backgroundColor,
          backgroundImage: page.backgroundImage ? `url(${page.backgroundImage})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          overflow: "visible",
        }}
      >
        {page.elements.map(renderElement)}
      </div>
    </div>
  );
}
