import { Search, ChevronDown, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageList } from "./PageList";
import type { EditorStore } from "@/hooks/use-editor-store";

interface LeftSidebarProps {
  store: EditorStore;
}

export function LeftSidebar({ store }: LeftSidebarProps) {
  const { isSidebarOpen, setIsSidebarOpen, isMobileMenuOpen, setIsMobileMenuOpen } = store;

  const sidebarContent = (
    <div className="glass-card rounded-2xl flex-1 p-3 flex flex-col min-h-0 overflow-hidden w-full">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <div className="relative flex-1 min-w-[140px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for images"
              className="pl-9 pr-3 h-9 rounded-full bg-white/80 dark:bg-white/10 border-0 text-sm"
              data-testid="input-search-images"
            />
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full bg-white/90 dark:bg-white/10 flex-shrink-0"
            data-testid="button-search"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>

        <Button
          variant="ghost"
          className="h-7 px-3 rounded-full bg-white/90 dark:bg-white/10 text-xs text-muted-foreground justify-start w-fit mb-3"
          data-testid="button-filter"
        >
          All | Images
          <ChevronDown className="h-3 w-3 ml-1" />
        </Button>

        <PageList store={store} />
      </div>
  );

  return (
    <>
      <aside
        className={`
          hidden lg:flex gap-2 lg:gap-3 h-full transition-all duration-300
          ${isSidebarOpen ? "w-[220px] lg:w-[260px]" : "w-0 overflow-hidden opacity-0"}
        `}
      >
        {sidebarContent}
      </aside>

      {(isMobileMenuOpen || isSidebarOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => {
            setIsMobileMenuOpen(false);
            if (window.innerWidth < 1024) setIsSidebarOpen(false);
          }}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 lg:hidden
          w-[280px] max-w-[85vw]
          flex gap-2 p-3
          editor-gradient
          sidebar-drawer
          ${isMobileMenuOpen || isSidebarOpen ? "open" : ""}
        `}
      >
        <Button
          size="icon"
          variant="ghost"
          className="absolute top-3 right-3 z-10"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsSidebarOpen(false);
          }}
          data-testid="button-close-mobile-menu"
        >
          <X className="h-5 w-5" />
        </Button>
        <div className="flex gap-2 w-full pt-10">
          {sidebarContent}
        </div>
      </aside>
    </>
  );
}
