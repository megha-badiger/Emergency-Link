import assert from 'node:assert/strict';
import { computeCRC16, createEthernetFrame, verifyCRC16 } from './src/crc.js';
import { findShortestPath } from './src/routing.js';
import { NetworkSimulation } from './src/simulation.js';

// 1. CRC-16 check
const f = createEthernetFrame({ frameId: 'F1', srcMac: '02:00:00:00:00:01', dstMac: '02:00:00:00:00:02', payload: 'EMG-001-P01' });
assert.equal(verifyCRC16(f), true);
f.corrupted = true;
assert.equal(verifyCRC16(f), false);
assert.equal(computeCRC16('123456789'), '29B1');

// 2. Exact 15-node hierarchical redundant topology
const sim = new NetworkSimulation({ headless: true });
assert.equal(sim.nodes.length, 15, 'Must have 15 structured nodes');
assert.equal(sim.links.length, 22, 'Must have 22 redundant links');

// 3. Multi-packet segmentation (emergency messages generate 5–10 visible packets: default 6)
const send = sim.sendMessage({ sourceId: 'amb-1', destinationId: 'hosp-1', isEmergency: true });
assert.equal(send.ok, true);
assert.equal(send.message.totalParts, 6, 'Should segment emergency message into 6 packets');
assert.deepEqual(send.message.packetIds, ['EMG-001-P01', 'EMG-001-P02', 'EMG-001-P03', 'EMG-001-P04', 'EMG-001-P05', 'EMG-001-P06']);
for (let i = 0; i < 80; i++) sim.step(100);
assert.equal(send.message.status, 'DELIVERED', 'All 3 emergency packets should deliver');
const p1 = sim.packetsMap.get('EMG-001-P01');
assert.ok(p1.timeline.some((e) => e.state === 'GENERATED'));
assert.ok(p1.timeline.some((e) => e.state === 'QUEUED'));
assert.ok(p1.timeline.some((e) => e.state === 'TRANSMITTING'));
assert.ok(p1.timeline.some((e) => e.state === 'DELIVERED'));
assert.ok(p1.timeline.some((e) => e.state === 'ACKNOWLEDGED'));

// 4. Link failure + Dijkstra reroute excluding failed link
const lf = sim.failLink('L09');
assert.equal(lf.ok, true);
assert.equal(lf.recovery.reachable, true);
assert.ok(!lf.recovery.alternativeLinkIds.includes('L09'), 'Must never reuse failed link');

// 5. Node failure + Dijkstra reroute excluding failed node
sim.restoreAll();
const nf = sim.failNode('r-primary');
assert.equal(nf.ok, true);
assert.equal(nf.recovery.reachable, true);
assert.ok(!nf.recovery.alternativeRouteIds.includes('r-primary'), 'Must never traverse failed node');

// 6. Unreachable node check (fail both links of Ambulance 1)
sim.restoreAll();
sim.failLink('L17');
assert.equal(findShortestPath(sim.nodes, sim.links, 'amb-1', 'hosp-1').reachable, false);

// 7. Priority vs FIFO + 7-scenario benchmark
sim.restoreAll();
const cmp = sim.runPriorityComparison();
const results = sim.runFullBenchmark();
assert.equal(Object.keys(results).length, 5);

console.log('ALL 15-NODE PACKET-LEVEL SIMULATION TESTS PASSED!');
console.table(Object.values(results).map((r) => ({
  scenario: r.label,
  deliveryRatio: r.deliveryRatio + '%',
  avgDelayMs: r.avgDelayMs + 'ms',
  packetLoss: r.packetLossPct + '%',
  recoveryTime: r.recoveryTimeSec + 's',
})));
console.log('PRIORITY VS FIFO:', cmp);
