# OneSoftwareOffice

An interactive, sunlit **360° 3D Agentic AI Software Studio** built with React, TypeScript, Tailwind CSS, Three.js (`@react-three/fiber` + `@react-three/drei`), Zustand, CodeMirror, JSZip, and the **Google Gemini API** (`@google/genai`).

## Features
- **360° Interactive 3D Office:** Left-drag to orbit, right-drag (or Pan mode) to glide, scroll/pinch to zoom, plus one-click smooth glides via the **Room Switcher Bar** (*Full Office*, *Boss Office POV*, *Workstation Floor*, *HR & Manager Cabin*, *Reception & Entrance*, *Conference Room*, *Cafe & Gaming Lounge*).
- **Real-Time Local Lighting & Wall Art:** Sky dome, drifting clouds, outdoor trees/skyline synced with local time of day (*Auto*, *Crisp Daylight*, *Golden Hour*, *Evening Studio*), **LED Digital Wall Clock** updating every second, **Minecraft-inspired voxel landscape painting**, Kanban sticky-note whiteboard, backlit **OneSoftwareOffice** logo, and instanced pendant lights.
- **9 Interconnected Office Zones:** Open workstation floor (2 connected side-by-side & back-to-back desk clusters), Boss's executive suite, HR & Manager cabin, main entrance & reception lobby, Conference/War Room with live blueprint pipeline screen, Coffee Bar & lunch cafeteria, Gaming & relaxation lounge, washroom zone, and mini server room with blinking LEDs.
- **13 Distinct 3D Employees:** 10 auto-orchestrated software builders (Research, Architect, Designer, Frontend, Backend, Database, Copywriter/SEO, QA, Security, DevOps) plus HR & Project Manager, Front Desk Receptionist, and Main Entrance Doorman — each with unique appearance, expressive canvas faces, living idle/break autonomy, and glowing handoff data pulses.
- **Workstation OS, Voice Boss Bar, Live Preview & Export:**
  - Click any employee or PC monitor to open a full-screen **Workstation OS** with CodeMirror editor, streaming thought log, and 1-on-1 direct command input.
  - Floating **Boss Command Bar** with Web Speech API voice toggle and 5 quick-start templates (*SaaS Platform*, *E-Commerce Store*, *Portfolio*, *Admin Dashboard*, *Restaurant Website*).
  - **View Built Website** live sandboxed preview (Desktop/Tablet/Mobile viewports), file inspector, `JSZip` project `.zip` download, and `localStorage` project history.
  - **Gemini API + Demo Mode:** Works out of the box with Simulation Mode or connect your own Gemini API key via **Settings** (stored strictly in `localStorage`).
  - **Graphics Quality Toggle:** Switch between `Performance`, `Balanced`, and `Ultra`.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
