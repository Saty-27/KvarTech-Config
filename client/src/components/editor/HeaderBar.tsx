import { Menu, Undo2, Redo2, Cloud, Share2, Plus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { EditorStore } from "@/hooks/use-editor-store";

interface HeaderBarProps {
  store: EditorStore;
}

export function HeaderBar({ store }: HeaderBarProps) {
  const { setIsSidebarOpen, isSidebarOpen, setIsMobileMenuOpen } = store;

  const handleMenuClick = () => {
    if (window.innerWidth < 768) {
      setIsMobileMenuOpen(true);
    } else {
      setIsSidebarOpen(!isSidebarOpen);
    }
  };

  return (
    <header className="header-glass h-14 px-3 md:px-4 flex items-center justify-between gap-2 relative z-50">
      <div className="flex items-center gap-2 md:gap-3">
        <Button
          size="icon"
          variant="ghost"
          className="lg:flex touch-target"
          onClick={handleMenuClick}
          data-testid="button-toggle-sidebar"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-1" data-testid="logo-kvartech">
          <div className="w-6 h-6 md:w-8 md:h-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] md:border-l-[8px] border-r-[6px] md:border-r-[8px] border-b-[10px] md:border-b-[14px] border-l-transparent border-r-transparent border-b-red-500" />
            <div className="absolute bottom-0 left-0 w-0 h-0 border-l-[6px] md:border-l-[8px] border-r-[6px] md:border-r-[8px] border-t-[10px] md:border-t-[14px] border-l-transparent border-r-transparent border-t-yellow-500" />
            <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[6px] md:border-l-[8px] border-r-[6px] md:border-r-[8px] border-t-[10px] md:border-t-[14px] border-l-transparent border-r-transparent border-t-blue-500" />
          </div>
          <span className="hidden sm:inline font-semibold text-sm md:text-base text-foreground/80">
            KVARTech
          </span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-2">
        <Button variant="ghost" size="sm" className="text-sm" data-testid="button-file">
          File
        </Button>
        <Button variant="ghost" size="sm" className="text-sm" data-testid="button-resize">
          Resize
        </Button>
        <div className="flex items-center gap-1 ml-2">
          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid="button-undo">
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid="button-redo">
            <Redo2 className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" data-testid="button-cloud-save">
            <Cloud className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          className="share-gradient text-amber-900 dark:text-amber-100 font-semibold px-3 md:px-4 h-8 md:h-9 text-sm"
          data-testid="button-share"
        >
          <Share2 className="h-4 w-4 mr-1 md:mr-2" />
          <span className="hidden xs:inline">Share</span>
        </Button>

        <Avatar className="h-8 w-8 cursor-pointer" data-testid="avatar-user">
          <AvatarFallback className="bg-slate-700 text-white text-xs">
            MM
          </AvatarFallback>
        </Avatar>

        <Button
          size="icon"
          variant="ghost"
          className="hidden sm:flex h-7 w-7"
          data-testid="button-add-user"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
