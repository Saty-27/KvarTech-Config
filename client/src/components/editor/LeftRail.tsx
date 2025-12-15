import { LayoutGrid, Shapes, Type, Bookmark, Upload } from "lucide-react";
import type { EditorStore } from "@/hooks/use-editor-store";

const RAIL_TABS = [
  { id: "design", label: "Design", icon: LayoutGrid, color: "bg-rail-design" },
  { id: "elements", label: "Elements", icon: Shapes, color: "bg-rail-elements" },
  { id: "text", label: "Text", icon: Type, color: "bg-rail-text" },
  { id: "brand", label: "Brand", icon: Bookmark, color: "bg-rail-brand" },
  { id: "uploads", label: "Uploads", icon: Upload, color: "bg-rail-uploads" },
];

interface LeftRailProps {
  store: EditorStore;
  compact?: boolean;
}

export function LeftRail({ store, compact = false }: LeftRailProps) {
  const { activeLeftTab, setActiveLeftTab } = store;

  return (
    <div className="flex flex-col gap-2">
      {RAIL_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeLeftTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveLeftTab(tab.id)}
            className={`
              ${tab.color} 
              ${compact ? "w-12 h-12 p-2" : "w-14 lg:w-16 px-2 py-2.5"} 
              rounded-xl 
              text-white 
              font-semibold 
              text-left 
              rail-shadow
              transition-all duration-150
              ${isActive ? "opacity-100 scale-105" : "opacity-85 hover:opacity-95"}
              touch-target
              flex flex-col items-center justify-center gap-1
            `}
            data-testid={`rail-button-${tab.id}`}
          >
            <Icon className={compact ? "h-5 w-5" : "h-4 w-4 lg:h-5 lg:w-5"} />
            {!compact && (
              <span className="text-[10px] lg:text-xs truncate w-full text-center">
                {tab.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
