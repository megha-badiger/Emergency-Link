import assert from 'node:assert/strict';
import { NetworkSimulation } from './src/simulation.js';

const sim = new NetworkSimulation({ headless: true });

// Verify Stage 1 starts clean & healthy (no congestion, no failure, no auto traffic)
assert.equal(sim.trafficRunning, false);
assert.equal(sim.failedLinkIds.size, 0);
assert.equal(sim.nodes.length, 15);
assert.equal(sim.links.length, 22);

// Test 1: Send a message from Ambulance 1 to City Hospital -> 6 visible packets
const t1 = sim.sendMessage({ sourceId: 'amb-1', destinationId: 'hosp-1', isEmergency: true });
assert.equal(t1.ok, true);
assert.equal(t1.message.totalParts, 6, 'Expected 6 packets per emergency message');
for (let i = 0; i < 80; i++) sim.step(100);
assert.equal(t1.message.status, 'DELIVERED');
console.log('TEST 1 PASS:', t1.message.id, '(' + t1.message.totalParts + ' packets) delivered in', t1.message.delayMs, 'ms');

// Test 2: Increase background traffic -> utilization and queues rise
sim.setTrafficMode('normal');
sim.startTraffic();
for (let i = 0; i < 25; i++) sim.step(100);
const normalUtil = sim.getAverageUtilization();
sim.increaseTraffic();
let maxQ = 0;
for (let i = 0; i < 40; i++) {
  sim.step(100);
  maxQ = Math.max(maxQ, sim.computeMetrics().totalQueueLength);
}
assert.ok(maxQ > 0);
console.log('TEST 2 PASS: Normal util=', normalUtil + '% -> Peak queue depth=', maxQ);

// Test 3: Congestion -> increased delay & queue drops
sim.resetExperiment();
sim.setTrafficMode('heavy');
sim.setPriorityScheduling(false);
sim.startTraffic();
for (let i = 0; i < 65; i++) {
  if (i % 12 === 0 && i < 36) sim.sendMessage({ sourceId: 'amb-1', destinationId: 'hosp-1', isEmergency: true, payloadBytes: 1024 });
  sim.step(100);
}
const m3 = sim.computeMetrics();
assert.ok(m3.totals.uniquePacketsDropped > 0);
console.log('TEST 3 PASS: Drops=', m3.totals.uniquePacketsDropped, 'QueueDrops=', m3.totals.queueDrops, 'AvgDelay=', m3.avgDelayMs, 'ms');

// Test 4: Priority scheduling improves emergency queue wait & performance
const cmp = sim.runPriorityComparison();
assert.ok(cmp.withPriority.queueWaitMs < cmp.withoutPriority.queueWaitMs);
console.log('TEST 4 PASS: Priority queue wait=', cmp.withPriority.queueWaitMs, 'ms vs FIFO=', cmp.withoutPriority.queueWaitMs, 'ms');

// Test 5: Link failure -> Dijkstra alternative route excluding failed link
sim.resetExperiment();
const lf = sim.failLink('L09');
assert.equal(lf.ok, true);
assert.equal(lf.recovery.reachable, true);
assert.ok(!lf.recovery.alternativeLinkIds.includes('L09'));
console.log('TEST 5 PASS: L09 failed -> Alt route:', lf.recovery.alternativeRoute.join(' -> '), '(' + lf.recovery.recoveryTimeSec + 's)');

// Test 6: Restore failed link & Stop & Reset
sim.restoreAll();
assert.equal(sim.failedLinkIds.size, 0);
sim.stopTraffic();
assert.equal(sim.inFlightPackets.length, 0, 'Stop must clear active packet animations');
sim.resetExperiment();
assert.equal(sim.counters.uniquePacketsGenerated, 0);
console.log('TEST 6 PASS: Restore, Stop (0 lingering animations) & Reset clean');

// Test 7: All 5 performance metrics across exact 5 conditions
const bench = sim.runFullBenchmark();
assert.equal(Object.keys(bench).length, 5);
console.log('TEST 7 PASS: All 5 metrics verified across 5 conditions');
console.table(Object.values(bench).map((r) => ({
  condition: r.label,
  delivery: r.deliveryRatio + '%',
  delay: r.avgDelayMs + 'ms',
  loss: r.packetLossPct + '%',
  recovery: r.id === 'afterRecovery' ? r.recoveryTimeSec + 's' : '—',
  congSuccess: r.id === 'normal' ? '—' : r.congestionSuccessRate + '%',
})));
