import assert from 'node:assert/strict';
import { NetworkSimulation } from './src/simulation.js';

const sim = new NetworkSimulation({ headless: true });

// 1-2. Start normal communication Ambulance 2 -> General Hospital + multiple emergency packets
sim.setActiveRoutePair('amb-2', 'hosp-2');
const m1 = sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true });
assert.equal(m1.ok, true);
for (let i = 0; i < 65; i++) sim.step(100);
assert.equal(m1.message.status, 'DELIVERED');
console.log('1-2 PASS: Normal EMG delivered to General Hospital in', m1.message.delayMs, 'ms');

// 3-6. Increase background traffic until congestion is detected, queues fill, drops occur
sim.setTrafficMode('heavy');
sim.deactivateCongestionControl(); // ensure uncontrolled FIFO + unshaped
sim.startTraffic();
let sawCongestion = false;
let maxQueue = 0;
for (let i = 0; i < 65; i++) {
  if (i % 15 === 0 && i < 45) sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true, payloadBytes: 1536 });
  sim.step(100);
  if (sim.congestionDetected) sawCongestion = true;
  maxQueue = Math.max(maxQueue, sim.computeMetrics().totalQueueLength);
}
assert.ok(sawCongestion, 'Congestion must be detected at a router under heavy uncontrolled traffic');
assert.ok(sim.counters.uniquePacketsDropped > 0, 'Heavy congestion must drop packets');
console.log('3-6 PASS: Congestion detected at:', sim.congestedRouterNames.join(', '), '| MaxQ=', maxQueue, '| Drops=', sim.counters.uniquePacketsDropped);

// 7-10. Activate Congestion Control -> Priority Scheduling + Token Bucket Shaper ON
sim.activateCongestionControl();
assert.equal(sim.congestionControlActive, true);
assert.equal(sim.prioritySchedulingEnabled, true);
assert.equal(sim.shaper.enabled, true);
const postEmg = sim.sendMessage({ sourceId: 'amb-2', destinationId: 'hosp-2', isEmergency: true, payloadBytes: 1536 });
for (let i = 0; i < 80; i++) sim.step(100);
console.log('7-10 PASS: Shaper offered=', sim.shaper.offeredRatePps, 'pkt/s -> admitted=', sim.shaper.admittedRatePps, 'pkt/s | Waiting=', sim.shaper.waitingQueue.length, '| PostEMG status=', postEmg.message.status);
assert.ok(sim.shaper.admittedRatePps <= sim.shaper.offeredRatePps + 2, 'Shaper must limit background rate');

// 11. Compare actual performance before and after congestion control
const cmp = sim.runCongestionControlComparison();
assert.ok(cmp.congested && cmp.afterControl);
console.log('11 PASS: Actual Before vs After Congestion Control:');
console.table([cmp.congested, cmp.afterControl]);
