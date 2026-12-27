import assert from 'node:assert/strict';
import { NetworkSimulation } from './src/simulation.js';

const sim = new NetworkSimulation({ headless: true });

// Step 3: Select Ambulance 2 -> General Hospital
const snapPair = sim.setActiveRoutePair('amb-2', 'hosp-2');
assert.equal(snapPair.activePair.sourceId, 'amb-2');
assert.equal(snapPair.activePair.destinationId, 'hosp-2');
assert.equal(snapPair.activePair.reachable, true);
assert.ok(snapPair.activePair.linkIds.length >= 3);
console.log('PAIR:', snapPair.activePair.sourceName, '->', snapPair.activePair.destinationName);
console.log('ACTIVE ROUTE:', snapPair.activePair.routeNames.join(' -> '));
console.log('ACTIVE LINKS:', snapPair.activePair.linkIds.join(', '));

// Step 4: Send emergency message (6 packets) -> delivered to General Hospital
const send = sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true });
assert.equal(send.ok, true);
assert.equal(send.message.totalParts, 6);
for (let i = 0; i < 80; i++) sim.step(100);
assert.equal(send.message.status, 'DELIVERED');
console.log('STEP 4 PASS:', send.message.id, 'delivered to General Hospital in', send.message.delayMs, 'ms');

// Step 5 & 6: Traffic, congestion, priority scheduling
sim.setTrafficMode('heavy');
sim.setPriorityScheduling(false);
sim.startTraffic();
for (let i = 0; i < 45; i++) sim.step(100);
const congDrops = sim.counters.uniquePacketsDropped;
assert.ok(congDrops > 0, 'Heavy congestion must drop packets');
const cmp = sim.runPriorityComparison();
assert.ok(cmp.withPriority.queueWaitMs < cmp.withoutPriority.queueWaitMs);
console.log('STEPS 5-6 PASS: CongDrops=', congDrops, 'PriorityQueueWait=', cmp.withPriority.queueWaitMs, 'vs FIFO=', cmp.withoutPriority.queueWaitMs);

// Step 7-10: Link failure on an active router-to-router link of Ambulance 2 -> General Hospital
sim.stopTraffic();
sim.setTrafficMode('normal');
sim.setPriorityScheduling(true);
sim.setActiveRoutePair('amb-2', 'hosp-2');
const routeBefore = sim.getSnapshot().activePair;
const routerLink = routeBefore.linkIds.find((id) => {
  const l = sim.getLink(id);
  return l && sim.getNode(l.source)?.type === 'router' && sim.getNode(l.target)?.type === 'router';
});
assert.ok(routerLink, 'Active route must contain at least one router-to-router link');

// Send live packets right before failing the link so affected/rerouted counts are non-zero!
sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true });
for (let i = 0; i < 8; i++) sim.step(100);

const failRes = sim.failLink(routerLink, 'amb-2', 'hosp-2');
assert.equal(failRes.ok, true);
assert.equal(failRes.recovery.failedId, routerLink);
assert.equal(failRes.recovery.sourceId, 'amb-2');
assert.equal(failRes.recovery.destinationId, 'hosp-2');
assert.equal(failRes.recovery.reachable, true);
assert.ok(!failRes.recovery.alternativeLinkIds.includes(routerLink), 'Alternative route must NEVER use failed link');
console.log('STEPS 8-9 PASS: Failed', routerLink, '-> Affected:', failRes.recovery.affectedPackets, 'Rerouted:', failRes.recovery.reroutedPackets);
console.log('ORIGINAL:', failRes.recovery.originalRoute.join(' -> '));
console.log('ALT ROUTE:', failRes.recovery.alternativeRoute.join(' -> '), 'in', failRes.recovery.recoveryTimeSec, 's');

// Send verification message through the alternative route -> must reach General Hospital without using failed link
const postSend = sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true });
assert.equal(postSend.ok, true);
assert.ok(!postSend.message.linkIds.includes(routerLink), 'Post-recovery packet must NOT traverse failed link');
for (let i = 0; i < 90; i++) sim.step(100);
assert.equal(postSend.message.status, 'DELIVERED');
console.log('STEP 10 PASS: Post-recovery', postSend.message.id, 'delivered to General Hospital via alt route in', postSend.message.delayMs, 'ms');

// Single-link restore without resetting experiment counters
const prevGen = sim.counters.uniquePacketsGenerated;
const rest = sim.restoreLink(routerLink);
assert.equal(rest.ok, true);
assert.equal(sim.failedLinkIds.size, 0);
assert.equal(sim.counters.uniquePacketsGenerated, prevGen, 'Single-link restore must NOT reset experiment data');
console.log('RESTORE PASS:', routerLink, 'restored cleanly without resetting stats');

// Step 11: Performance evaluation across all 5 conditions
const bench = sim.runFullBenchmark();
assert.deepEqual(Object.keys(bench), ['normal', 'high', 'heavy', 'congestionPriority', 'afterRecovery']);
console.log('STEP 11 PASS: Performance evaluation table:');
console.table(Object.values(bench).map((r) => ({
  condition: r.label,
  delivery: r.deliveryRatio + '%',
  delay: r.avgDelayMs + 'ms',
  loss: r.packetLossPct + '%',
  recovery: r.id === 'afterRecovery' ? r.recoveryTimeSec + 's' : 'N/A',
  success: r.id === 'normal' ? 'N/A' : r.congestionSuccessRate + '%',
})));
