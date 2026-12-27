/**
 * Real CRC-16-CCITT (polynomial 0x1021) error detection module
 * used at the simulated Data Link Layer (Ethernet frame FCS).
 */

export function computeCRC16(input) {
  const str = typeof input === 'string' ? input : JSON.stringify(input);
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function verifyCRC16(frame) {
  if (!frame || !frame.crc16) return false;
  if (frame.corrupted) return false;
  const computed = computeCRC16(frame.fcsPayload);
  return computed === frame.crc16;
}

export function createEthernetFrame({ frameId, srcMac, dstMac, payload }) {
  const fcsPayload = `${frameId}|${srcMac}|${dstMac}|${typeof payload === 'string' ? payload : JSON.stringify(payload)}`;
  return {
    frameId,
    srcMac,
    dstMac,
    etherType: '0x0800', // IPv4
    fcsPayload,
    crc16: computeCRC16(fcsPayload),
    corrupted: false,
  };
}
