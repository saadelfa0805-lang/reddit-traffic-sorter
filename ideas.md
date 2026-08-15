# Reddit Traffic Sorter — Design Direction

## Three stylistic approaches

### Theme Name: Editorial Signal
Very light, paper-like workspace with ink-black typography, warm coral accents, and a research-notebook feel. The product should feel like a focused analyst's desk rather than a generic dashboard.

**Probability:** 0.07

### Theme Name: Quiet Instrument
Cool neutral interface with restrained blue-gray accents, dense information hierarchy, and a calm monitoring-tool mood. The visual language emphasizes precision, repeatability, and low cognitive load.

**Probability:** 0.03

### Theme Name: Carbon Beacon
Dark charcoal workspace with controlled amber status lights and subtle glow accents. It frames traffic discovery as a signal-hunting console without drifting into a game-like cyberpunk aesthetic.

**Probability:** 0.08

## Selected approach: Editorial Signal

### Design Movement
Contemporary editorial design with Swiss-influenced information hierarchy and tactile research-notebook cues.

### Core Principles
1. **Evidence first:** traffic estimates and source links are visually prioritized over decorative UI.
2. **Human-scale scanning:** generous whitespace, strong labels, and clear rank markers make tables easy to read.
3. **Tactile restraint:** use thin rules, paper tones, and small annotations instead of heavy cards and excessive rounded containers.
4. **Focused action:** the keyword search is the single primary interaction; everything else supports interpretation.

### Color Philosophy
Warm ivory is the working surface, deep ink provides authority and legibility, and signal coral marks action, ranking, and freshness. Muted sage and sand tones separate states without making the interface feel like a financial terminal.

### Layout Paradigm
A left editorial rail carries brand context and a compact workflow checklist, while the main canvas uses an asymmetric header, a wide search instrument, and a ranked results ledger. Avoid a centered marketing hero; the page should feel like an open research sheet.

### Signature Elements
- Coral vertical rank bars and ink-over-ivory score badges.
- Small uppercase annotations that feel like catalog metadata.
- A faint ruled-paper texture behind the workspace.

### Interaction Philosophy
Every interaction should clarify the state of the research run. Search controls become a live instrument while loading, result rows reveal their source on hover, and sorting changes are immediate and calm.

### Animation
Use 160–220ms ease-out transitions for controls and row hover states. Stagger result rows by 35ms when they first appear. Never animate layout dimensions; use opacity and translateY only. Respect reduced-motion preferences.

### Typography System
Use **DM Serif Display** for the product name and major editorial headings. Use **IBM Plex Sans** for controls, labels, metadata, and table content. Headings are sentence case with selective italic emphasis; metadata is uppercase with generous tracking.

### Brand Essence
A practical research desk for finding high-traffic Reddit conversations from any keyword and turning them into an ordered opportunity list.

**Personality:** analytical, tactile, decisive.

### Brand Voice
Headlines are direct and observant. CTAs sound like confident research actions, not growth-hack hype.

- Example headline: “Find the conversations already earning attention.”
- Example CTA: “Run the signal scan.”

### Wordmark & Logo
A custom-looking “R/” monogram made from a split vertical rule and a forward slash, suggesting both Reddit and ranked results. The wordmark pairs DM Serif Display with a small uppercase descriptor.

### Signature Brand Color
**Signal Coral — #EE6B5A**, used sparingly for primary actions, rank indicators, and active state cues.

## Style Decisions
- Use the Editorial Signal direction consistently across the app.
- Prefer ruled surfaces, thin borders, warm neutrals, serif display type, and coral accents.
- Keep the interface compact enough for research work but spacious enough to scan.
