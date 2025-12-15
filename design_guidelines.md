# Responsive Design Guidelines for Multi-Page Editor

## Design Approach
**Reference-Based**: Following Canva's adaptive editor pattern with influences from Figma's responsive canvas and Notion's collapsible sidebar approach.

## Core Visual Identity
**Aesthetic**: Soft pastel gradient background (peach #fde4cf → pink #f8d4ff → cream #ffe9d2) with frosted glass cards featuring 20px border radius, subtle shadows (0 8px 24px rgba(0,0,0,0.06)), and backdrop blur effects.

## Responsive Breakpoints Strategy

### Desktop (1440px+): Full Three-Column Layout
- **Grid**: 260px left sidebar | flexible center | 320px right format bar
- Left: Vertical colored rail (60px) + page list card
- Center: Full toolbar + canvas area
- Right: Complete formatting panel with all controls visible

### Tablet Landscape (1024px - 1439px): Condensed Three-Column
- **Grid**: 220px left | flexible center | 280px right
- Reduce left sidebar to 220px, compress rail button labels
- Maintain three-column structure but tighter spacing
- Toolbar buttons reduce padding, icon-focused

### Tablet Portrait (768px - 1023px): Two-Column Adaptive
- **Grid**: Collapsible 260px left drawer | flexible center + bottom format drawer
- Left sidebar becomes slide-out drawer (hamburger menu trigger in header)
- Right format bar transforms to bottom sheet/drawer that slides up
- Canvas takes full available width when sidebars collapsed
- Toolbar remains top-fixed with essential tools only

### Mobile (320px - 767px): Single-Column Stack
- **Layout**: Full-screen canvas with floating controls
- Header condenses: Logo + hamburger only, share button → overflow menu
- Left rail transforms to bottom navigation tabs (Design/Elements/Text/Brand/Uploads)
- Page list accessible via bottom sheet modal
- Format controls in contextual bottom drawer that appears on element selection
- Canvas toolbar becomes floating action button cluster (FAB) in bottom-right

## Component Adaptations

### Header Bar
- **Desktop**: Full horizontal layout (logo | center menus | share + profile)
- **Tablet**: Compress center menus to icons only, maintain share button
- **Mobile**: Logo + hamburger left | share icon right | all else in drawer menu

### Left Sidebar
- **Desktop/Tablet-L**: Always visible, vertical rail + page list side-by-side
- **Tablet-P**: Slide-out drawer triggered by hamburger, overlays canvas
- **Mobile**: Bottom navigation strip (5 icon tabs) + separate page list modal

### Canvas Area
- **All sizes**: Maintains aspect ratio, scales proportionally with container
- **Desktop**: Maximum comfortable editing size with padding
- **Tablet**: Slightly reduced margins, more canvas real estate
- **Mobile**: Edge-to-edge canvas with minimal 8px padding, pinch-to-zoom enabled

### Toolbar (above canvas)
- **Desktop**: Full pill-button layout with text labels and colors (Text blue, Image green, Video purple, etc.)
- **Tablet**: Icons + abbreviated text, reduced button size
- **Mobile**: Icon-only circular FABs, primary 4-5 tools visible, rest in "More" menu

### Right Format Bar
- **Desktop**: Full vertical panel, all formatting controls visible
- **Tablet-L**: Slightly compressed, maintains vertical orientation
- **Tablet-P/Mobile**: Bottom drawer that slides up on element selection, contextual controls only

### Page List Cards
- **Desktop**: Horizontal pill cards, 40px thumbnail + label
- **Tablet**: Same style, slightly smaller (32px thumbnails)
- **Mobile**: Grid view in modal, 2 columns, larger touch targets (56px thumbnails)

## Typography & Spacing

### Responsive Font Sizes (using clamp())
- **Heading 1**: clamp(24px, 4vw, 32px)
- **Heading 2**: clamp(18px, 3vw, 24px)
- **Body**: clamp(14px, 2vw, 16px)
- **Small**: clamp(12px, 1.5vw, 14px)

### Spacing Scale (Tailwind units)
- **Desktop**: p-4, p-6, p-8, gap-4, gap-6
- **Tablet**: p-3, p-4, p-6, gap-3, gap-4
- **Mobile**: p-2, p-3, p-4, gap-2, gap-3

## Touch Optimization (Mobile/Tablet)

### Interactive Elements
- **Minimum touch target**: 44px × 44px (WCAG AAA)
- **Drag handles**: 56px × 56px with clear visual affordance
- **Resize corners**: 48px tap zones with overlap prevention
- **Buttons**: Pill shape with 12px padding minimum

### Gestures
- **Canvas**: Pinch-to-zoom, two-finger pan
- **Elements**: Single-finger drag, pinch-resize
- **Sidebar drawers**: Swipe to dismiss
- **Page switching**: Horizontal swipe on canvas

## Performance Considerations
- Hide non-essential animations below 768px
- Lazy load page thumbnails in list
- Reduce backdrop blur complexity on mobile (blur(6px) vs blur(12px))
- Minimize shadow complexity on smaller screens

## Images
No hero images required for this editor application. All visual interest comes from the pastel gradient background, frosted glass cards, and the canvas content itself. The left rail uses solid colored buttons as visual anchors.