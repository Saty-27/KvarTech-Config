import { X, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { EditorStore } from "@/hooks/use-editor-store";

interface MobilePageListProps {
  store: EditorStore;
}

export function MobilePageList({ store }: MobilePageListProps) {
  const { 
    project, 
    currentPage, 
    switchPage, 
    addPage, 
    deletePage,
    isPageListOpen, 
    setIsPageListOpen 
  } = store;

  if (!isPageListOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={() => setIsPageListOpen(false)}
      />

      <div className="fixed inset-x-0 bottom-24 z-50 lg:hidden px-3 pb-3">
        <div className="glass-card rounded-2xl max-h-[60vh] flex flex-col">
          <div className="flex items-center justify-between p-3 border-b">
            <h3 className="font-semibold">Pages</h3>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={addPage}
                data-testid="button-add-page-mobile"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsPageListOpen(false)}
                data-testid="button-close-page-list"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1 p-3 max-h-[50vh]">
            <div className="grid grid-cols-2 gap-3">
              {project.pages.map((page) => {
                const isActive = page.id === currentPage.id;

                return (
                  <div
                    key={page.id}
                    onClick={() => {
                      switchPage(page.id);
                      setIsPageListOpen(false);
                    }}
                    className={`
                      relative
                      page-card-gradient
                      rounded-xl p-3
                      cursor-pointer
                      transition-all duration-150
                      ${isActive ? "ring-2 ring-orange-400" : "hover:ring-1 hover:ring-orange-300/50"}
                    `}
                    data-testid={`mobile-page-card-${page.id}`}
                  >
                    <div
                      className="aspect-[9/16] rounded-lg mb-2 border border-white/50"
                      style={{ backgroundColor: page.backgroundColor }}
                    />
                    <span className="text-sm font-medium truncate block">{page.name}</span>

                    {project.pages.length > 1 && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePage(page.id);
                        }}
                        data-testid={`button-delete-page-mobile-${page.id}`}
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
      </div>
    </>
  );
}
