import { useEffect, useMemo, useState } from 'react';
import { type DivisionId } from './config/site';
import { useFirebase } from './contexts/FirebaseContext';
import { resolveSecretaryAvailability } from './utils/secretaryStatus';
import type { SearchAction } from './utils/siteSearch';
import { IconRail } from './components/IconRail';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DivisionsSection } from './components/DivisionsSection';
import { TestimonialCarousel } from './components/TestimonialCarousel';
import { ProcessAndPricing } from './components/ProcessAndPricing';
import { IntakeSection, type ConsoleMode } from './components/IntakeSection';
import { type ChatSubMode } from './components/GeminiChatPanel';
import { RapidDispatchModal } from './components/RapidDispatchModal';
import { CertificationsModal } from './components/CertificationsModal';
import { SystemStatusModal } from './components/SystemStatusModal';
import { Footer } from './components/Footer';

export default function App() {
  const { tickets, deskStatus } = useFirebase();
  const [consoleMode, setConsoleMode] = useState<ConsoleMode>('dispatch');
  const [chatSubMode, setChatSubMode] = useState<ChatSubMode>('text');
  const [activeTab, setActiveTab] = useState<DivisionId>('remote');
  const [activeRailItem, setActiveRailItem] = useState<'overview' | DivisionId>('overview');
  const [submitted, setSubmitted] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [subscriptionSignal, setSubscriptionSignal] = useState(0);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [certsModalOpen, setCertsModalOpen] = useState(false);
  const [initialCertId, setInitialCertId] = useState<string | undefined>(undefined);
  const [clockTick, setClockTick] = useState(() => Date.now());

  // Re-evaluate Tuscaloosa Central Time secretary availability once per minute
  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockTick(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const secretaryAvailability = useMemo(
    () => resolveSecretaryAvailability(deskStatus.mode, new Date(clockTick), deskStatus.statusNote),
    [deskStatus.mode, deskStatus.statusNote, clockTick],
  );

  function scrollToElement(elementId: string) {
    const target = document.getElementById(elementId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleOpenConsoleMode(mode: ConsoleMode, nextChatSubMode?: ChatSubMode) {
    setConsoleMode(mode);
    if (nextChatSubMode) {
      setChatSubMode(nextChatSubMode);
    }
    if (window.innerWidth < 1024) {
      scrollToElement('intake');
    } else if (mode === 'chat' && (nextChatSubMode ?? chatSubMode) === 'text') {
      requestAnimationFrame(() => {
        document.getElementById('gemini-chat-input')?.focus({ preventScroll: true });
      });
    }
  }

  function handleSelectDivisionAndFocusIntake(division: DivisionId) {
    if (submitted) {
      setResetSignal((n) => n + 1);
    }
    setConsoleMode('dispatch');
    setActiveTab(division);
    setActiveRailItem(division);
    setSubmitted(false);

    if (window.innerWidth < 1024) {
      scrollToElement('intake');
    } else {
      requestAnimationFrame(() => {
        document.getElementById('intake-full-name')?.focus({ preventScroll: true });
      });
    }
  }

  function handleSelectSubscription() {
    if (submitted) {
      setResetSignal((n) => n + 1);
    }
    setConsoleMode('dispatch');
    setSubmitted(false);
    setSubscriptionSignal((n) => n + 1);

    if (window.innerWidth < 1024) {
      scrollToElement('intake');
    } else {
      requestAnimationFrame(() => {
        document.getElementById('intake-full-name')?.focus({ preventScroll: true });
      });
    }
  }

  function handleRailSelectDivision(division: DivisionId) {
    if (submitted) {
      setResetSignal((n) => n + 1);
    }
    setActiveTab(division);
    setActiveRailItem(division);
    setSubmitted(false);
    scrollToElement(`division-${division}`);
  }

  function handleTabChange(division: DivisionId) {
    if (submitted) {
      setResetSignal((n) => n + 1);
    }
    setActiveTab(division);
    setActiveRailItem(division);
    setSubmitted(false);
  }

  function handleOpenCertifications(certId?: string) {
    setInitialCertId(certId);
    setCertsModalOpen(true);
  }

  function handleSelectSearchAction(action: SearchAction) {
    switch (action.type) {
      case 'division': {
        handleRailSelectDivision(action.divisionId);
        return;
      }
      case 'section': {
        if (action.divisionId) {
          setActiveTab(action.divisionId);
          setActiveRailItem(action.divisionId);
        }
        scrollToElement(action.sectionId);
        return;
      }
      case 'certification': {
        handleOpenCertifications(action.certId);
        return;
      }
      case 'status-modal': {
        setStatusModalOpen(true);
        return;
      }
      case 'connect-modal': {
        setConnectModalOpen(true);
        return;
      }
      case 'console': {
        if (action.divisionId) {
          setActiveTab(action.divisionId);
          setActiveRailItem(action.divisionId);
        }
        handleOpenConsoleMode(action.mode, action.chatSubMode);
        return;
      }
      case 'href': {
        window.location.href = action.href;
        return;
      }
    }
  }

  function handleAskAiFallback(_query: string) {
    handleOpenConsoleMode('chat', 'text');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0d1117] text-[#e6edf3] lg:grid lg:h-screen lg:grid-cols-[76px_minmax(0,1fr)_360px] lg:grid-rows-[60px_minmax(0,1fr)_40px] lg:overflow-hidden xl:grid-cols-[80px_minmax(0,1fr)_380px]">
      <IconRail
        activeRailItem={activeRailItem}
        consoleMode={consoleMode}
        ticketCount={tickets.length}
        onSelectOverview={() => {
          setActiveRailItem('overview');
          scrollToElement('top');
        }}
        onSelectDivision={handleRailSelectDivision}
        onOpenConsoleMode={handleOpenConsoleMode}
        onOpenCertifications={() => handleOpenCertifications()}
      />

      <Header
        secretaryAvailability={secretaryAvailability}
        onOpenStatusModal={() => setStatusModalOpen(true)}
        onOpenConnectModal={() => setConnectModalOpen(true)}
        onNavigateSection={(id) => {
          if (id === 'top') setActiveRailItem('overview');
          scrollToElement(id);
        }}
        onOpenConsoleMode={handleOpenConsoleMode}
        onSelectSearchAction={handleSelectSearchAction}
        onAskAiFallback={handleAskAiFallback}
      />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto lg:px-8 lg:py-8">
        <Hero onSelectDivision={handleSelectDivisionAndFocusIntake} />
        <DivisionsSection
          onSelectDivision={handleSelectDivisionAndFocusIntake}
          onOpenCertifications={handleOpenCertifications}
        />
        <TestimonialCarousel onSelectDivision={handleSelectDivisionAndFocusIntake} />
        <ProcessAndPricing
          onSelectDivision={handleSelectDivisionAndFocusIntake}
          onSelectSubscription={handleSelectSubscription}
        />
      </main>

      <IntakeSection
        consoleMode={consoleMode}
        onConsoleModeChange={setConsoleMode}
        chatSubMode={chatSubMode}
        onChatSubModeChange={setChatSubMode}
        secretaryLive={secretaryAvailability.isLive}
        onOpenStatusModal={() => setStatusModalOpen(true)}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        submitted={submitted}
        onSubmittedChange={setSubmitted}
        resetSignal={resetSignal}
        subscriptionSignal={subscriptionSignal}
        onOpenCertifications={() => handleOpenCertifications()}
      />

      <Footer />

      <RapidDispatchModal
        open={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        onSelectDivision={handleSelectDivisionAndFocusIntake}
      />

      <SystemStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        availability={secretaryAvailability}
        activeDivision={activeTab}
        onStartLiveVoice={() => handleOpenConsoleMode('chat', 'voice')}
      />

      <CertificationsModal
        open={certsModalOpen}
        initialCertId={initialCertId}
        onClose={() => setCertsModalOpen(false)}
      />
    </div>
  );
}
