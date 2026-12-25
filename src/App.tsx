import React from 'react';
import { BossCommandBar } from './components/BossCommandBar';
import { DoormanPopover } from './components/DoormanPopover';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HistoryDrawer } from './components/HistoryDrawer';
import { HRManagerPanel } from './components/HRManagerPanel';
import { IntercomToast } from './components/IntercomToast';
import { PreviewModal } from './components/PreviewModal';
import { ReceptionistPanel } from './components/ReceptionistPanel';
import { RoomSwitcherBar } from './components/RoomSwitcherBar';
import { SettingsModal } from './components/SettingsModal';
import { TopHud } from './components/TopHud';
import { WorkstationOS } from './components/WorkstationOS';
import { OfficeScene } from './scene/OfficeScene';

export function App() {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-100">
      <ErrorBoundary>
        <OfficeScene />
      </ErrorBoundary>

      <TopHud />
      <RoomSwitcherBar />
      <IntercomToast />
      <BossCommandBar />

      {/* Interactive role panels & full-screen overlays */}
      <DoormanPopover />
      <ReceptionistPanel />
      <HRManagerPanel />
      <HistoryDrawer />
      <SettingsModal />
      <PreviewModal />
      <WorkstationOS />
    </div>
  );
}

export default App;
