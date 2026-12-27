import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Radio, RotateCcw } from 'lucide-react';
import { HomeScreen } from './components/HomeScreen.jsx';
import { NetworkTopology } from './components/NetworkTopology.jsx';
import { PacketMonitor } from './components/PacketMonitor.jsx';
import { STAGES } from './lib/constants.js';
import { apiRequest, getSocket } from './lib/socket.js';
import { CommunicationPanel } from './views/CommunicationPanel.jsx';
import { EvaluationView } from './views/EvaluationView.jsx';
import { FailurePanel } from './views/FailurePanel.jsx';
import { SetupPanel } from './views/SetupPanel.jsx';
import { TrafficPanel } from './views/TrafficPanel.jsx';

export default function App() {
  const [stage, setStage] = useState(0); // 0 = Landing Page, 1..5 = Guided Stages
  const [visited, setVisited] = useState(new Set([0]));
  const [snapshot, setSnapshot] = useState(null);
  const [connected, setConnected] = useState(false);
  const [sourceId, setSourceId] = useState('amb-1');
  const [destinationId, setDestinationId] = useState('hosp-1');
  const [selectedNodeId, setSelectedNodeId] = useState('r-primary');
  const [selectedLinkId, setSelectedLinkId] = useState(null);
  const [selectedPacketId, setSelectedPacketId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, kind = 'info') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    const socket = getSocket();
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('state:snapshot', (data) => setSnapshot(data));
    apiRequest('/api/state')
      .then((data) => {
        setSnapshot(data);
        if (data.activePair?.sourceId) setSourceId(data.activePair.sourceId);
        if (data.activePair?.destinationId) setDestinationId(data.activePair.destinationId);
      })
      .catch(() => {});
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('state:snapshot');
    };
  }, []);

  const syncRoutePair = async (newSrc, newDst) => {
    setSourceId(newSrc);
    setDestinationId(newDst);
    setSelectedLinkId(null); // reset so Stage 4 auto-picks from the new active route
    try {
      const res = await apiRequest('/api/route/select', {
        method: 'POST',
        body: JSON.stringify({ sourceId: newSrc, destinationId: newDst }),
      });
      setSnapshot(res.snapshot);
    } catch {}
  };

  const goStage = (num) => {
    setStage(num);
    setVisited((prev) => new Set([...prev, num]));
  };

  const handleSelectNode = (nodeOrId) => {
    const id = typeof nodeOrId === 'string' ? nodeOrId : nodeOrId.id;
    setSelectedNodeId(id);
    setSelectedLinkId(null);
  };

  const handleSelectLink = (linkOrId) => {
    const id = typeof linkOrId === 'string' ? linkOrId : linkOrId.id;
    setSelectedLinkId(id);
    setSelectedNodeId(null);
  };

  const handleSendMessage = async (payload) => {
    try {
      const res = await apiRequest('/api/messages', { method: 'POST', body: JSON.stringify(payload) });
      setSnapshot(res.snapshot);
      showToast(
        res.ok ? `${res.message?.id} (${res.message?.totalParts} packets) sent` : res.error || 'Unreachable',
        res.ok ? 'success' : 'error'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStartCommunication = async () => {
    await syncRoutePair(sourceId, destinationId);
    goStage(2);
    await handleSendMessage({
      sourceId,
      destinationId,
      description: 'Initial emergency communication test',
      isEmergency: true,
      protocol: 'UDP',
    });
  };

  const handleSetMode = async (mode) => {
    const res = await apiRequest('/api/traffic/mode', { method: 'POST', body: JSON.stringify({ mode }) });
    setSnapshot(res.snapshot);
    showToast(`Traffic set to ${mode.toUpperCase()}.`, mode === 'heavy' ? 'error' : mode === 'high' ? 'warning' : 'success');
  };

  const handleTrafficAction = async (action) => {
    const res = await apiRequest(`/api/traffic/${action}`, { method: 'POST' });
    setSnapshot(res.snapshot);
  };

  const handleActivateCC = async () => {
    const res = await apiRequest('/api/congestion-control/activate', { method: 'POST' });
    setSnapshot(res.snapshot);
    showToast('Congestion Control activated (Priority + Token Bucket + Alt Routing).', 'success');
  };

  const handleDeactivateCC = async () => {
    const res = await apiRequest('/api/congestion-control/deactivate', { method: 'POST' });
    setSnapshot(res.snapshot);
    showToast('Congestion Control disabled (FIFO, unshaped).', 'warning');
  };

  const handleCompareCC = async () => {
    const res = await apiRequest('/api/congestion-control/compare', { method: 'POST' });
    setSnapshot(res.snapshot);
    showToast('Before vs After congestion control comparison ready.', 'success');
  };

  const handleFailLink = async (linkId) => {
    try {
      const res = await apiRequest('/api/failure/link', {
        method: 'POST',
        body: JSON.stringify({ linkId, sourceId, destinationId }),
      });
      setSnapshot(res.snapshot);
      setSelectedLinkId(linkId);
      showToast(`Link ${linkId} failed — recalculating route for ${snapshot?.activePair?.sourceName} → ${snapshot?.activePair?.destinationName}!`, 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRestoreLink = async (linkId) => {
    const res = await apiRequest('/api/recovery/restore', {
      method: 'POST',
      body: JSON.stringify(linkId ? { linkId } : {}),
    });
    setSnapshot(res.snapshot);
    showToast(`Link ${linkId || ''} restored cleanly.`, 'success');
  };

  const handleRunBenchmark = async () => {
    const res = await apiRequest('/api/benchmark/run', { method: 'POST' });
    setSnapshot(res.snapshot);
    showToast('All 5 performance experiments completed!', 'success');
  };

  const handleReset = async () => {
    const res = await apiRequest('/api/reset', { method: 'POST', body: JSON.stringify({}) });
    setSnapshot(res.snapshot);
    setSelectedPacketId(null);
    setSelectedLinkId(null);
    showToast('Network reset to healthy initial state.', 'info');
  };

  const selectedPacket = selectedPacketId
    ? (snapshot?.packets || []).find((p) => p.id === selectedPacketId) || null
    : null;

  const activePair = snapshot?.activePair;
  const netStatus = snapshot?.networkStatus || 'NORMAL — All Links Healthy';
  const statusCls = netStatus.includes('FAILED') || netStatus.includes('FAILURE')
    ? 'err'
    : netStatus.includes('RECOVERED')
      ? 'cyan'
      : netStatus.includes('CONGESTION') || netStatus.includes('HIGH')
        ? 'warn'
        : 'ok';

  // Stage 0: Full-Viewport Home / Landing Page
  if (stage === 0) {
    return (
      <div className="app-shell">
        <HomeScreen onStart={() => goStage(1)} />
      </div>
    );
  }

  return (
    <div className={`app-shell ${stage === 5 ? '' : 'sim-locked'}`}>
      <header className="topbar">
        <button className="brand-btn" onClick={() => goStage(0)} title="Back to Landing Page">
          <span className="brand-dot"><Radio size={14} /></span>
          <span>EMERGENCY LINK</span>
        </button>

        <nav className="stepper" aria-label="Stages">
          {STAGES.map((s) => {
            const active = stage === s.id;
            const done = visited.has(s.id) && !active && s.id < stage;
            return (
              <button
                key={s.id}
                className={`step-pill ${active ? 'active' : done ? 'done' : ''}`}
                onClick={() => goStage(s.id)}
              >
                <span className="step-num">{s.id}</span>
                <span>{s.short}</span>
              </button>
            );
          })}
        </nav>

        <div className="topbar-right">
          <span className={`status-dot-chip ${connected ? statusCls : 'err'}`}>
            <span className="pulse-led" />
            {connected ? netStatus : 'Offline'}
          </span>
        </div>
      </header>

      {stage <= 4 ? (
        <>
          <div className="sim-middle">
            <div className="sim-topo-slot">
              {/* Persistent Selected Communication Pair Banner */}
              <div className="active-route-bar">
                <span>
                  Active Communication:{' '}
                  <strong>{activePair?.sourceName || sourceId} → {activePair?.destinationName || destinationId}</strong>
                </span>
                <span className="route-chain">
                  {activePair?.reachable
                    ? `Route: ${activePair.routeNames.join(' → ')} (${activePair.hops} hops)`
                    : 'No available route'}
                </span>
              </div>

              <NetworkTopology
                snapshot={snapshot}
                selectedNodeId={selectedNodeId}
                selectedLinkId={selectedLinkId}
                onSelectNode={handleSelectNode}
                onSelectLink={handleSelectLink}
                showTrafficLabels={stage >= 3}
              />
            </div>

            <aside className="sim-right-slot">
              {stage === 1 && (
                <SetupPanel
                  snapshot={snapshot}
                  selectedNodeId={selectedNodeId}
                  selectedLinkId={selectedLinkId}
                  onSelectNode={handleSelectNode}
                  sourceId={sourceId}
                  destinationId={destinationId}
                  onChangeSource={(val) => syncRoutePair(val, destinationId)}
                  onChangeDestination={(val) => syncRoutePair(sourceId, val)}
                  onStartCommunication={handleStartCommunication}
                />
              )}
              {stage === 2 && (
                <CommunicationPanel
                  snapshot={snapshot}
                  sourceId={sourceId}
                  destinationId={destinationId}
                  onChangeSource={(val) => syncRoutePair(val, destinationId)}
                  onChangeDestination={(val) => syncRoutePair(sourceId, val)}
                  onSendMessage={handleSendMessage}
                  onTrafficAction={handleTrafficAction}
                />
              )}
              {stage === 3 && (
                <TrafficPanel
                  snapshot={snapshot}
                  onSetMode={handleSetMode}
                  onTrafficAction={handleTrafficAction}
                  onActivateCC={handleActivateCC}
                  onDeactivateCC={handleDeactivateCC}
                  onCompareCC={handleCompareCC}
                  onSendEmergency={() => handleSendMessage({ sourceId, destinationId, description: 'Emergency packet under congestion', isEmergency: true, protocol: 'UDP' })}
                />
              )}
              {stage === 4 && (
                <FailurePanel
                  snapshot={snapshot}
                  selectedLinkId={selectedLinkId}
                  onSelectLink={handleSelectLink}
                  onFailLink={handleFailLink}
                  onRestoreLink={handleRestoreLink}
                />
              )}
            </aside>
          </div>

          <div className="sim-bottom">
            <div className="bottom-split">
              <PacketMonitor
                snapshot={snapshot}
                packets={snapshot?.packets || []}
                selectedPacket={selectedPacket}
                onSelectPacket={(p) => setSelectedPacketId(p.id)}
                onCloseModal={() => setSelectedPacketId(null)}
              />
              <div className="event-strip">
                <div className="packet-strip-head"><strong>Network Event Log</strong></div>
                <div className="event-scroll">
                  {(snapshot?.events || []).slice(0, 22).map((ev) => (
                    <div key={ev.id} className={`evt-row ${ev.level}`}>
                      <span className="mono" style={{ fontSize: 9.5, opacity: 0.72 }}>{ev.time}</span> {ev.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <main style={{ flex: 1 }}>
          <EvaluationView snapshot={snapshot} onRunBenchmark={handleRunBenchmark} />
        </main>
      )}

      <footer className="footerbar">
        <button className="btn btn-outline btn-sm" onClick={() => goStage(stage === 1 ? 0 : stage - 1)}>
          <ArrowLeft size={14} /> {stage === 1 ? 'Home' : 'Back'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={handleReset}>
            <RotateCcw size={13} /> Reset Network
          </button>
          {stage < 5 && (
            <button className="btn btn-primary btn-sm" onClick={() => goStage(stage + 1)}>
              Next: {STAGES[stage]?.short} <ArrowRight size={14} />
            </button>
          )}
        </div>
      </footer>

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 52,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 80,
            padding: '7px 15px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            color: '#fff',
            background: toast.kind === 'error' ? '#DC2626' : toast.kind === 'success' ? '#16A34A' : toast.kind === 'warning' ? '#EA580C' : '#0F2744',
            boxShadow: '0 8px 20px rgba(15, 39, 68, 0.24)',
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
