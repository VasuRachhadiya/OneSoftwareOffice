import React, { useCallback, useEffect, useState } from 'react';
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
import { AiFirstRunDisclosure } from './compliance/AiDisclosure';
import { LEGAL_ROUTES, type LegalRoutePath } from './compliance/compliance.config';
import { ConsentBanner } from './compliance/ConsentBanner';
import {
  applyConsentEffects,
  loadConsentState,
  saveConsentState,
  type ConsentState,
} from './compliance/consentManager';
import { LegalPages } from './compliance/LegalPages';
import { PrivacyChoicesModal } from './compliance/PrivacyChoicesModal';
import { OfficeScene } from './scene/OfficeScene';

const LEGAL_PATHS = new Set<string>(LEGAL_ROUTES.map((r) => r.path));

const getCurrentLegalPath = (): LegalRoutePath | null => {
  if (typeof window === 'undefined') return null;
  const p = window.location.pathname.replace(/\/+$/, '') || '/';
  return LEGAL_PATHS.has(p) ? (p as LegalRoutePath) : null;
};

export function App() {
  const [legalPath, setLegalPath] = useState<LegalRoutePath | null>(() => getCurrentLegalPath());
  const [consent, setConsent] = useState<ConsentState>(() => loadConsentState());
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    applyConsentEffects(consent);
  }, [consent]);

  useEffect(() => {
    const onPopState = () => setLegalPath(getCurrentLegalPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setLegalPath(LEGAL_PATHS.has(path) ? (path as LegalRoutePath) : null);
    window.scrollTo({ top: 0 });
  }, []);

  const handleSaveConsent = useCallback(
    (next: { decided: boolean; externalFonts: boolean; externalAiProcessing: boolean }) => {
      setConsent(saveConsentState(next));
    },
    []
  );

  if (legalPath) {
    return (
      <>
        <LegalPages
          path={legalPath}
          onNavigate={navigate}
          onBackToOffice={() => navigate('/')}
          onOpenPrivacyChoices={() => setPrivacyOpen(true)}
        />
        <PrivacyChoicesModal
          open={privacyOpen}
          consent={consent}
          onClose={() => setPrivacyOpen(false)}
          onSave={handleSaveConsent}
          onNavigate={navigate}
        />
      </>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-100 select-none">
      <main aria-label="OneSoftwareOffice interactive 3D studio" className="h-full w-full">
        <ErrorBoundary>
          <OfficeScene />
        </ErrorBoundary>
      </main>

      <TopHud />
      <RoomSwitcherBar />
      <AiFirstRunDisclosure onOpenPrivacy={() => navigate('/privacy-policy')} />
      <IntercomToast />
      <BossCommandBar
        onNavigateLegal={navigate}
        onOpenPrivacyChoices={() => setPrivacyOpen(true)}
      />

      {/* Interactive role panels & full-screen overlays */}
      <DoormanPopover />
      <ReceptionistPanel />
      <HRManagerPanel />
      <HistoryDrawer />
      <SettingsModal onOpenPrivacyChoices={() => setPrivacyOpen(true)} />
      <PreviewModal />
      <WorkstationOS />

      {/* Compliance consent controls */}
      <ConsentBanner
        consent={consent}
        onSave={handleSaveConsent}
        onNavigate={navigate}
      />
      <PrivacyChoicesModal
        open={privacyOpen}
        consent={consent}
        onClose={() => setPrivacyOpen(false)}
        onSave={handleSaveConsent}
        onNavigate={navigate}
      />
    </div>
  );
}

export default App;
