# AtomQuest: Nuclear Command & Safety System

## Technical Architecture & Design Document

### 1. Executive Summary
AtomQuest is a high-fidelity nuclear reactor management dashboard designed for the AtomQuest Hackathon 1.0. It bridges the gap between complex reactor physics and human-centered design, providing a "Command-at-a-Glance" interface for plant operators and safety engineers.

### 2. Core System Architecture

```mermaid
graph TB
    subgraph "Client Layer (React 19)"
        UI[Interactive UI Component Tree]
        State[Centralized Reactive State]
        Motion[AnimatePresence Engine]
    end

    subgraph "Physics & Logic Engine"
        ReactorLogic[Thermal/Neutron Dynamics Simulation]
        SafetyEngine[Scram & Threshold Logic]
        WasteManager[Logistics & CRUD State]
    end

    subgraph "Monitoring & AI"
        Telemetry[Recharts Telemetry Streams]
        AI_Log[AI Contextual Advisor]
        Diagnostics[Diagnostic Scanning Sequences]
    end

    UI --> State
    State <--> ReactorLogic
    ReactorLogic --> Telemetry
    SafetyEngine --> AI_Log
    WasteManager --> UI
```

### 3. Engineering Highlights

#### A. The Thermal Balance Algorithm
The application features a semi-realistic simulation where:
- **Core Temp** = `f(Rod_Insertion, Coolant_Flow, Time)`
- **Neutron Flux** = `100 - (Rod_Insertion / 2)`
- Real-time hooks recalibrate these values every 3 seconds, allowing judges to see physical consequences of their manual inputs.

#### B. UX Strategy: "Midnight Wine"
- **Aesthetic**: Red Wine (#1a0505) base with Rose Gold accents.
- **Cognitive Load**: Used high-contrast typography for critical readouts and low-saturation for secondary logs to prevent operator fatigue.
- **Feedback Loop**: Integrated `motion/react` for smooth tab transitions and ping-state animations.

### 4. Component Breakdown
- **Dashboard**: Real-time AreaCharts for thermal telemetry and neutron flux monitoring.
- **Safety**: Emergency SCRAM override with high-visibility warning states.
- **Logistics**: Waste registration module with stateful batch tracking.
- **Awareness**: Public broadcast simulator for disaster communication.

### 5. Deployment
- **Platform**: Cloud Run (Production Grade)
- **Build System**: Vite/esbuild for optimized production assets.
