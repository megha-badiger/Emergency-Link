/**
 * Dijkstra's Weighted Shortest-Path Routing Algorithm for EMERGENCY LINK.
 *
 * Strictly excludes BOTH failed links AND failed nodes.
 * Link routing cost considers base propagation delay, live utilization (congestion),
 * packet loss rate, and backup-link preference.
 */

export function computeLinkCost(link, options = {}) {
  const { ignoreCongestion = false } = options;
  const base = link.baseDelayMs || 10;
  const backupPenalty = link.isBackup ? 8 : 0;
  if (ignoreCongestion) return Number((base + backupPenalty).toFixed(2));

  const util = Math.max(0, Math.min(100, link.utilization || 0));
  const congestionPenalty = util >= 90 ? 45 : util >= 70 ? 18 : util * 0.15;
  const lossPenalty = (link.packetLossRate || 0) * 0.7;
  return Number((base + backupPenalty + congestionPenalty + lossPenalty).toFixed(2));
}

export function findShortestPath(nodes, links, sourceId, targetId, options = {}) {
  if (!sourceId || !targetId) {
    return { reachable: false, path: [], linkIds: [], hops: 0, totalCost: Infinity, totalDelayMs: Infinity, usedBackup: false };
  }
  if (sourceId === targetId) {
    return { reachable: true, path: [sourceId], linkIds: [], hops: 0, totalCost: 0, totalDelayMs: 0, usedBackup: false };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const srcNode = nodeMap.get(sourceId);
  const dstNode = nodeMap.get(targetId);
  if (!srcNode || !dstNode || srcNode.status === 'failed' || dstNode.status === 'failed') {
    return { reachable: false, path: [], linkIds: [], hops: 0, totalCost: Infinity, totalDelayMs: Infinity, usedBackup: false };
  }

  const excludeLinks = new Set(options.excludeLinkIds || []);
  const excludeNodes = new Set(options.excludeNodeIds || []);

  const adj = new Map();
  nodes.forEach((n) => {
    if (n.status !== 'failed' && !excludeNodes.has(n.id)) {
      adj.set(n.id, []);
    }
  });

  links.forEach((link) => {
    if (link.status === 'failed' || excludeLinks.has(link.id)) return;
    if (!adj.has(link.source) || !adj.has(link.target)) return;
    const cost = computeLinkCost(link, options);
    adj.get(link.source).push({ neighbor: link.target, link, cost });
    adj.get(link.target).push({ neighbor: link.source, link, cost });
  });

  const dist = new Map();
  const prev = new Map();
  const prevLink = new Map();
  const visited = new Set();

  for (const id of adj.keys()) dist.set(id, Infinity);
  if (!dist.has(sourceId) || !dist.has(targetId)) {
    return { reachable: false, path: [], linkIds: [], hops: 0, totalCost: Infinity, totalDelayMs: Infinity, usedBackup: false };
  }
  dist.set(sourceId, 0);

  while (visited.size < adj.size) {
    let u = null;
    let best = Infinity;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null || best === Infinity || u === targetId) break;
    visited.add(u);

    for (const edge of adj.get(u) || []) {
      if (visited.has(edge.neighbor)) continue;
      const alt = best + edge.cost;
      if (alt < dist.get(edge.neighbor)) {
        dist.set(edge.neighbor, alt);
        prev.set(edge.neighbor, u);
        prevLink.set(edge.neighbor, edge.link);
      }
    }
  }

  if (dist.get(targetId) === Infinity) {
    return { reachable: false, path: [], linkIds: [], hops: 0, totalCost: Infinity, totalDelayMs: Infinity, usedBackup: false };
  }

  const path = [];
  const linkIds = [];
  let usedBackup = false;
  let totalDelayMs = 0;
  let curr = targetId;

  while (curr !== undefined) {
    path.unshift(curr);
    const l = prevLink.get(curr);
    if (l) {
      linkIds.unshift(l.id);
      if (l.isBackup) usedBackup = true;
      totalDelayMs += (l.baseDelayMs || 10) + (l.queueDelayMs || 0);
    }
    curr = prev.get(curr);
  }

  return {
    reachable: true,
    path,
    linkIds,
    hops: Math.max(0, path.length - 1),
    totalCost: Number(dist.get(targetId).toFixed(2)),
    totalDelayMs: Number(totalDelayMs.toFixed(1)),
    usedBackup,
  };
}

export function analyzeFailureImpact(nodes, links, { failedLinkId = null, failedNodeId = null } = {}) {
  const keyPairs = [
    ['amb-1', 'hosp-1'],
    ['amb-2', 'hosp-2'],
    ['amb-1', 'ecc'],
    ['fire-1', 'ecc'],
    ['pol-1', 'hosp-1'],
    ['amb-1', 'pol-1'],
    ['fire-1', 'hosp-2'],
  ].filter(([a, b]) => a !== failedNodeId && b !== failedNodeId && nodes.some((n) => n.id === a) && nodes.some((n) => n.id === b));

  const healthyNodes = nodes.map((n) => (n.id === failedNodeId ? { ...n, status: 'failed' } : n));
  const healthyLinks = links.map((l) => (l.id === failedLinkId ? { ...l, status: 'active' } : l));

  const impacted = [];
  for (const [src, dst] of keyPairs) {
    const before = findShortestPath(healthyNodes, healthyLinks, src, dst, { ignoreCongestion: true });
    const hitLink = failedLinkId && before.linkIds.includes(failedLinkId);
    const hitNode = failedNodeId && before.path.includes(failedNodeId);
    if (before.reachable && (hitLink || hitNode)) {
      const after = findShortestPath(nodes, links, src, dst, { ignoreCongestion: false });
      impacted.push({ source: src, target: dst, before, after });
    }
  }
  return impacted;
}
