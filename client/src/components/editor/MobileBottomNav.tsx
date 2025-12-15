import { LayoutGrid, Shapes, Type, Bookmark, Upload, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EditorStore } from "@/hooks/use-editor-store";

const NAV_ITEMS = [
  { id: "design", label: "Design", icon: LayoutGrid },
  { id: "elements", label: "Elements", icon: Shapes },
  { id: "text", label: "Text", icon: Type },
  { id: "brand", label: "Brand", icon: Bookmark },
  { id: "uploads", label: "Uploads", icon: Upload },
];

interface MobileBottomNavProps {
  store: EditorStore;
}

export function MobileBottomNav({ store }: MobileBottomNavProps) {
  const { activeLeftTab, setActiveLeftTab, setIsPageListOpen, isPageListOpen } = store;

  return (
    <nav className="fixed bottom-10 left-0 right-0 z-30 lg:hidden">
      <div className="mx-2 glass-card rounded-2xl px-1 py-1">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeLeftTab === item.id;

            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => setActiveLeftTab(item.id)}
                className={`
                  flex-1 flex-col h-14 gap-0.5 rounded-xl
                  ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"}
                `}
                data-testid={`mobile-nav-${item.id}`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px]">{item.label}</span>
              </Button>
            );
          })}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPageListOpen(!isPageListOpen)}
            className={`
              flex-1 flex-col h-14 gap-0.5 rounded-xl
              ${isPageListOpen ? "bg-primary/10 text-primary" : "text-muted-foreground"}
            `}
            data-testid="mobile-nav-pages"
          >
            <Layers className="h-5 w-5" />
            <span className="text-[10px]">Pages</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
