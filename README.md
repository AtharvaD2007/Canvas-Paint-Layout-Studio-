# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



# Canvas Paint Studio

A modern browser-based digital drawing application built with React and HTML5 Canvas. The application provides a smooth drawing experience with multiple tools, customizable brushes, layers, undo/redo functionality, canvas recording, PNG export, and real-time performance telemetry.

---

## 📖 Project Description

Canvas Paint Studio is a lightweight digital painting application that allows users to create artwork directly in the browser. The application supports multiple drawing tools, customizable brush settings, layer-based editing, recording of drawing sessions, and exporting artwork as PNG images.

The project demonstrates the use of React state management, Canvas API, MediaRecorder API, and modern frontend development practices.

---

##  Features

### Drawing Tools

* Pen Tool
* Airbrush Tool
* Eraser Tool
* Line Tool

### Brush Customization

* Adjustable brush size
* Custom brush color selection
* Brush opacity control

### Grid System

* Multiple grid types
* Adjustable grid size
* Customizable grid color

### Layer Management

* Separate background and drawing layers
* Clear active layer functionality
* Layer-based editing workflow

### Undo / Redo

* Canvas snapshot-based undo
* Canvas snapshot-based redo
* History stack management

### Recording System

* Record drawing sessions
* Pause recording
* Resume recording
* Stop recording
* Download recorded video

### Exporting

* Export artwork as PNG
* Automatic file naming with timestamps

### Workspace Controls

* Custom canvas resolutions
* Reset workspace functionality
* Local storage persistence

### Performance Monitoring

* Real-time FPS tracking
* Stroke counter
* Recording status display

---

##  Tech Stack

### Frontend

* React 19
* JavaScript (ES6+)
* HTML5 Canvas API
* CSS3

### Build Tool

* Vite

### Browser APIs

* Canvas API
* MediaRecorder API
* Local Storage API
* requestAnimationFrame API

### Development Tools

* ESLint

---

##  Project Structure

```text
src/
│
├── App.jsx
│
├── components/
│   ├── Toolbar.jsx
│   ├── CanvasWorkspace.jsx
│   ├── RightSidebar.jsx
│   └── Telemetry.jsx
│
├── main.jsx
└── index.css
```

---

## Screenshots
<img width="1470" height="956" alt="Screenshot 2026-06-22 at 6 16 27 PM" src="https://github.com/user-attachments/assets/fdfa4e70-6a16-4e35-a13c-25faba23d15f" />
<img width="1470" height="956" alt="Screenshot 2026-06-22 at 6 16 13 PM" src="https://github.com/user-attachments/assets/d24eda4f-d315-4785-a379-bb75e3c79f3a" />
<img width="1470" height="956" alt="Screenshot 2026-06-22 at 6 14 15 PM" src="https://github.com/user-attachments/assets/91c02e88-9a68-42c6-913c-72ce6f7742c6" />
<img width="1470" height="956" alt="Screenshot 2026-06-22 at 6 13 04 PM" src="https://github.com/user-attachments/assets/34913e70-a3b9-4079-9cbf-31f4e5a52b96" />


##  Setup Instructions

### 1. Clone Repository

```bash
git clone https://github.com/your-username/canvas-paint-studio.git
```

### 2. Navigate to Project Folder

```bash
cd canvas-paint-studio
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

### 5. Open Browser

```text
http://localhost:5173
```

---

## Build for Production

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

---

##  Learning Outcomes

This project demonstrates:

* React Functional Components
* React Hooks (useState, useEffect, useRef)
* State Management
* HTML5 Canvas Manipulation
* Undo/Redo Implementation using Stacks
* MediaRecorder API Integration
* Browser Storage using LocalStorage
* Component-Based Architecture
* Event Handling and Keyboard Shortcuts

---

## Live Demo

**Live Demo:** https://canvas-paint-layout-studio.vercel.app/


---



