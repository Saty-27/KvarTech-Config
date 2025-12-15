import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import type { EditorStore } from "@/hooks/use-editor-store";

interface PageListProps {
  store: EditorStore;
}

export function PageList({ store }: PageListProps) {
  const { project, currentPage, switchPage, addPage, deletePage } = store;
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPages = useMemo(() => {
    return project.pages.filter(page =>
      page.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [project.pages, searchQuery]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <span className="text-sm font-medium text-muted-foreground">Pages</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={addPage}
          className="h-7 px-2"
          data-testid="button-add-page"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      <Input
        placeholder="Search pages..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="h-8 text-xs mb-2"
        data-testid="input-search-pages"
      />

      <ScrollArea className="flex-1 -mx-1 px-1">
        <div className="flex flex-col gap-2">
          {filteredPages.map((page) => {
            const isActive = page.id === currentPage.id;

            return (
              <div
                key={page.id}
                onClick={() => switchPage(page.id)}
                className={`
                  page-card-gradient
                  w-full px-3 py-2
                  flex items-center gap-3
                  rounded-full
                  cursor-pointer
                  transition-all duration-150
                  group
                  ${isActive ? "ring-2 ring-orange-400/70" : "hover:ring-1 hover:ring-orange-300/50"}
                `}
                data-testid={`page-card-${page.id}`}
              >
                <div 
                  className="w-8 h-5 md:w-10 md:h-6 rounded-lg bg-white/80 dark:bg-white/10 flex-shrink-0 border border-white/50"
                  style={{ backgroundColor: page.backgroundColor }}
                />
                <span className="text-responsive-small text-foreground/80 truncate flex-1">
                  {page.name}
                </span>
                {project.pages.length > 1 && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(page.id);
                    }}
                    data-testid={`button-delete-page-${page.id}`}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
