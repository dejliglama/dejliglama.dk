# DejligLama.dk Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from cutting-edge tech portfolios and AI-inspired interfaces (Linear's typography precision + Stripe's restrained color use + experimental digital art aesthetics), while deliberately breaking conventional patterns to showcase someone living on the edge of digitalization.

## Core Design Principles

1. **Temporal Fusion**: Blend retro-digital aesthetics (1999 web nostalgia) with modern AI/futuristic elements
2. **Unconventional Layouts**: Break traditional grid patterns while maintaining usability
3. **Dynamic Authenticity**: Mix hand-drawn elements with high-tech digital interfaces
4. **Bold Experimentation**: Use glitch effects, terminal typography, and neural network visualizations strategically

## Color Palette

**Dark Mode Primary** (main background):
- Deep space black: 240 8% 8%
- Rich charcoal: 240 6% 12%

**Brand Colors**:
- DejligLama Orange (from logo): 25 95% 55% - use sparingly for CTAs and accents
- Neon Cyan (AI/digital accent): 180 100% 50%
- Electric Purple (retro-tech): 270 80% 60%

**Text & UI**:
- Primary text: 0 0% 95%
- Secondary text: 240 5% 65%
- Muted elements: 240 4% 45%

## Typography

**Primary Font**: Space Grotesk (Google Fonts) - modern, geometric, tech-forward
- Hero/H1: 64px-96px, weight 700, tight letter-spacing (-0.02em)
- Section Headers/H2: 40px-56px, weight 600
- Body/Paragraphs: 16px-18px, weight 400, line-height 1.7

**Accent Font**: JetBrains Mono (monospace, for terminal/code aesthetics)
- Use for dates, technical labels, data points
- Sizes: 14px-16px, weight 400-500

## Layout System

**Spacing Primitives**: Use Tailwind units of 4, 6, 8, 12, 16, 20, 24, 32 (p-4, h-8, m-12, py-20, etc.)

**Breakpoints Strategy**:
- Mobile (base): Single column, stacked sections, py-12 spacing
- Tablet (md): 2-column max, py-16 spacing
- Desktop (lg): Multi-column creative layouts, py-24-32 spacing

**Max Widths**:
- Full-width sections: w-full with inner max-w-7xl
- Content sections: max-w-6xl
- Text-heavy areas: max-w-4xl

## Page Structure & Sections

### 1. Hero Section (80vh)
- Animated neural network/matrix-style background with subtle motion
- Large typographic treatment: "Kåre Mulvad Steffensen" with glitch effect on hover
- Tagline: "25+ Years Pioneering Digital Platforms" in terminal-style mono font
- Subtle scan-line overlay for retro CRT effect
- Personal photo integrated asymmetrically (not centered)
- DejligLama orange logo positioned strategically

### 2. Timeline Visualization (non-linear layout)
- Interactive timeline from 1999-2025
- Key milestones displayed in unconventional diagonal/zigzag pattern
- Nodes with hover states revealing project details
- Use mix of imagery: hand-drawn GDPR sketch, project screenshots
- Connecting lines with animated glow effects (cyan/purple gradient)

### 3. Featured Work/Achievements
- Asymmetric card grid showcasing major projects
- GDPR WordPress Core work highlighted prominently with hand-drawn sketch
- dba.dk, WordPress evangelism, consulting work
- Cards with subtle gradient borders, dark glass-morphism effect
- Terminal-style metadata (dates, technologies in JetBrains Mono)

### 4. Expertise Matrix
- Skills displayed in cascading matrix-style layout
- Categories: WordPress Core, Digital Strategy, GDPR, Product Management
- Animated text reveal on scroll (no parallax, subtle fade-in)
- Glitch transitions between skill categories

### 5. Experience Snapshot
- Selected roles in clean, structured format
- Company logos/icons when relevant
- Dates in monospace, descriptions in Space Grotesk
- 2-column layout on desktop, single column mobile

### 6. About/Personal Section
- Personal photos showcasing different contexts (WordCamp presentation, thoughtful portraits)
- Brief narrative about 25-year journey
- Humanizing content contrasting with tech aesthetic

### 7. Contact/CTA Section
- core@dejliglama.dk prominently displayed
- Links to LinkedIn, Kuto.dk, DejligLama
- Simple, bold CTA with orange accent
- Dark background with subtle grid pattern

## Component Library

**Buttons**:
- Primary: Orange (25 95% 55%) with dark text, rounded corners (8px)
- Secondary: Outline cyan with blur backdrop when over images
- Sizes: px-6 py-3 (base), px-8 py-4 (large)

**Cards**:
- Dark glass-morphism: bg-opacity 10-20%, backdrop-blur
- Subtle gradient borders (cyan to purple, 1px)
- Padding: p-6 to p-8
- Rounded corners: 12px-16px

**Links**:
- Underline on hover with cyan color
- Transition: 200ms ease

**Images**:
- Subtle border glow effect on hover
- Rounded corners: 8px-12px
- Grayscale filter with color on hover for some contexts

## Images & Visual Assets

**Hero**: Use personal photo (contemplative profile or passionate presentation shot) with AI-inspired overlay/treatment

**Timeline**: Integrate multiple assets - GDPR hand-drawn sketch, project screenshots, personal photos at key milestones

**About Section**: Use 2-3 personal photos showing different professional contexts

**Brand**: DejligLama orange llama logo in header/footer

**Background Patterns**: Neural network visualization, matrix-style cascading code, subtle grid overlays

## Animations & Interactions

**Use Sparingly**:
- Glitch effect on hero text (trigger on page load, subtle)
- Matrix-style text cascade for skills section (one-time on scroll into view)
- Subtle glow pulse on timeline nodes
- Smooth fade-in for content sections (no parallax)
- Hover states: scale 1.02-1.05, glow effects

**Avoid**: Continuous animations, parallax scrolling, excessive movement

## Special Design Elements

1. **Terminal Aesthetic**: Use JetBrains Mono for metadata, dates, technical labels with green cursor blink effect
2. **Retro CRT**: Subtle scan-line overlay on hero (5% opacity)
3. **Hand-Drawn Integration**: GDPR sketch prominently featured with digital frame/treatment
4. **Asymmetric Layouts**: Break grid patterns intentionally, diagonal elements, zigzag timeline
5. **Glass-morphism**: Dark glass cards with blur and subtle transparency
6. **Neon Accents**: Cyan/purple glow effects on interactive elements