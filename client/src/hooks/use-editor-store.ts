import { useState, useCallback, useMemo, useEffect } from "react";
import type { EditorProject, EditorPage, EditorElement, ElementType } from "@shared/schema";
import { saveProject, loadLatestProject } from "@/lib/indexedDB";

const generateId = () => Math.random().toString(36).substring(2, 11);

const createDefaultPage = (order: number): EditorPage => ({
  id: generateId(),
  name: `Page ${order}`,
  order,
  duration: 5,
  width: 720,
  height: 1280,
  backgroundColor: "#ffffff",
  elements: [],
});

const createDefaultProject = (): EditorProject => {
  const firstPage = createDefaultPage(1);
  return {
    id: generateId(),
    name: "Untitled Project",
    pages: [firstPage],
    currentPageId: firstPage.id,
  };
};

export function useEditorStore() {
  const [project, setProject] = useState<EditorProject>(createDefaultProject);
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [activeLeftTab, setActiveLeftTab] = useState<string>("design");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [isBottomDrawerOpen, setIsBottomDrawerOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPageListOpen, setIsPageListOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    loadLatestProject().then((savedProject) => {
      if (savedProject) {
        setProject(savedProject);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      saveProject(project).then(() => {
        setLastSaved(new Date());
      }).catch(console.error);
    }, 2000);

    return () => clearTimeout(timer);
  }, [project]);

  const currentPage = useMemo(() => 
    project.pages.find(p => p.id === project.currentPageId) || project.pages[0],
    [project.pages, project.currentPageId]
  );

  const selectedElement = useMemo(() => 
    selectedElementIds.length === 1 
      ? currentPage?.elements.find(e => e.id === selectedElementIds[0]) || null
      : null,
    [currentPage, selectedElementIds]
  );

  const selectedElements = useMemo(() => 
    currentPage?.elements.filter(e => selectedElementIds.includes(e.id)) || [],
    [currentPage, selectedElementIds]
  );

  const setSelectedElementId = useCallback((id: string | null) => {
    setSelectedElementIds(id ? [id] : []);
  }, []);

  const toggleElementSelection = useCallback((id: string, addToSelection: boolean) => {
    setSelectedElementIds(prev => {
      if (addToSelection) {
        if (prev.includes(id)) {
          return prev.filter(x => x !== id);
        }
        return [...prev, id];
      }
      return [id];
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedElementIds([]);
  }, []);

  const switchPage = useCallback((pageId: string) => {
    setProject(prev => ({ ...prev, currentPageId: pageId }));
    setSelectedElementIds([]);
  }, []);

  const addPage = useCallback(() => {
    const newPage = createDefaultPage(project.pages.length + 1);
    setProject(prev => ({
      ...prev,
      pages: [...prev.pages, newPage],
      currentPageId: newPage.id,
    }));
    setSelectedElementIds([]);
  }, [project.pages.length]);

  const deletePage = useCallback((pageId: string) => {
    if (project.pages.length <= 1) return;
    
    setProject(prev => {
      const newPages = prev.pages.filter(p => p.id !== pageId);
      const newCurrentId = prev.currentPageId === pageId 
        ? newPages[0].id 
        : prev.currentPageId;
      return {
        ...prev,
        pages: newPages.map((p, i) => ({ ...p, order: i + 1, name: `Page ${i + 1}` })),
        currentPageId: newCurrentId,
      };
    });
    setSelectedElementIds([]);
  }, [project.pages.length]);

  const updatePage = useCallback((pageId: string, updates: Partial<EditorPage>) => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === pageId ? { ...p, ...updates } : p
      ),
    }));
  }, []);

  const addElement = useCallback((type: ElementType) => {
    const newElement: EditorElement = {
      id: generateId(),
      type,
      x: 50,
      y: 50,
      width: 200,
      height: type === "marquee" ? 40 : type === "text" ? 50 : 150,
      content: type === "text" ? "New Text" : type === "marquee" ? "Scroll Text" : undefined,
      fontSize: (type === "text" || type === "marquee") ? 24 : undefined,
      fontFamily: (type === "text" || type === "marquee") ? "Inter" : undefined,
      fontWeight: "normal",
      textAlign: "left",
      color: (type === "text" || type === "marquee") ? "#000000" : undefined,
      direction: type === "marquee" ? "left" : undefined,
      zIndex: currentPage.elements.length,
    };

    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? { ...p, elements: [...p.elements, newElement] }
          : p
      ),
    }));
    setSelectedElementId(newElement.id);
  }, [currentPage]);

  const addElementWithMedia = useCallback((type: ElementType, mediaUrl: string) => {
    const newElement: EditorElement = {
      id: generateId(),
      type,
      x: 50,
      y: 50,
      width: 200,
      height: type === "video" ? 150 : 200,
      src: mediaUrl,
      zIndex: currentPage.elements.length,
    };

    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? { ...p, elements: [...p.elements, newElement] }
          : p
      ),
    }));
    setSelectedElementId(newElement.id);
  }, [currentPage]);

  const updateElement = useCallback((elementId: string, updates: Partial<EditorElement>) => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? {
              ...p,
              elements: p.elements.map(e => 
                e.id === elementId ? { ...e, ...updates } : e
              ),
            }
          : p
      ),
    }));
  }, []);

  const deleteElement = useCallback((elementId: string) => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? { ...p, elements: p.elements.filter(e => e.id !== elementId) }
          : p
      ),
    }));
    setSelectedElementIds(prev => prev.filter(id => id !== elementId));
  }, []);

  const deleteSelectedElements = useCallback(() => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? { ...p, elements: p.elements.filter(e => !selectedElementIds.includes(e.id)) }
          : p
      ),
    }));
    setSelectedElementIds([]);
  }, [selectedElementIds]);

  const clearPage = useCallback(() => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p => 
        p.id === prev.currentPageId 
          ? { ...p, elements: [] }
          : p
      ),
    }));
    setSelectedElementIds([]);
  }, []);

  const updateCanvasSize = useCallback((width: number, height: number) => {
    setProject(prev => ({
      ...prev,
      pages: prev.pages.map(p =>
        p.id === prev.currentPageId
          ? { ...p, width, height }
          : p
      ),
    }));
  }, []);

  const saveNow = useCallback(async () => {
    setIsSaving(true);
    try {
      await saveProject(project);
      setLastSaved(new Date());
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setIsSaving(false);
    }
  }, [project]);

  const selectedElementId = selectedElementIds.length === 1 ? selectedElementIds[0] : null;

  return {
    project,
    setProject,
    currentPage,
    selectedElement,
    selectedElements,
    selectedElementId,
    selectedElementIds,
    setSelectedElementId,
    setSelectedElementIds,
    toggleElementSelection,
    clearSelection,
    activeLeftTab,
    setActiveLeftTab,
    isSidebarOpen,
    setIsSidebarOpen,
    isRightPanelOpen,
    setIsRightPanelOpen,
    isBottomDrawerOpen,
    setIsBottomDrawerOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isPageListOpen,
    setIsPageListOpen,
    isSaving,
    lastSaved,
    switchPage,
    addPage,
    deletePage,
    updatePage,
    addElement,
    addElementWithMedia,
    updateElement,
    deleteElement,
    deleteSelectedElements,
    clearPage,
    saveNow,
    updateCanvasSize,
  };
}

export type EditorStore = ReturnType<typeof useEditorStore>;
