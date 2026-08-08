#!/usr/bin/env node
/**
 * Relays frames from an Android phone running the "IP Webcam" app to
 * GuardianAI's POST /api/frame endpoint — this is what stands in for a real
 * CCTV feed in the demo (spec: "use a mobile phone camera that continuously
 * streams video to the backend").
 *
 * Setup:
 *   1. Install "IP Webcam" (Android, free) from the Play Store.
 *   2. Connect the phone to the SAME WiFi network as this computer.
 *   3. Open the app, scroll down, tap "Start server".
 *   4. It shows a URL like http://192.168.1.42:8080 — that's PHONE_CAM_URL's host.
 *
 * Usage:
 *   node scripts/streamFromPhone.js <cameraId> [phoneCamUrl] [backendUrl] [intervalMs]
 *
 * Or via env vars:
 *   CAMERA_ID=<id> PHONE_CAM_URL=http://192.168.1.42:8080/shot.jpg \
 *   BACKEND_FRAME_URL=http://localhost:5000/api/frame INTERVAL_MS=1500 \
 *   node scripts/streamFromPhone.js
 *
 * Multiple cameras can run in one process with CAMERA_STREAMS as JSON:
 *   CAMERA_STREAMS='[{"cameraId":"id1","url":"http://192.168.1.42:8080/shot.jpg"},{"cameraId":"id2","url":"http://192.168.1.43:8080/shot.jpg"}]' node scripts/streamFromPhone.js
 *
 * Requires Node 18+ (uses the built-in fetch/FormData/Blob globals — no
 * extra dependency needed).
 */

// The stream relay runs as its own Node process, so it must load backend/.env
// explicitly; src/config/env.js is not imported by this script.
require('dotenv').config();

// const [, , argCameraId, argPhoneCamUrl, argBackendUrl, argIntervalMs] = process.argv;

const CAMERA_ID = process.env.CAMERA_ID || '6a6886d5a29fe0b438c11fe7';
const PHONE_CAM_URL = process.env.PHONE_CAM_URL || 'http://192.0.0.4:8080/shot.jpg';
const BACKEND_FRAME_URL =  process.env.BACKEND_FRAME_URL || 'http://localhost:5000/api/frame';
const INTERVAL_MS = Number(process.env.INTERVAL_MS || 3000);

let streams;
try {
  streams = process.env.CAMERA_STREAMS
    ? JSON.parse(process.env.CAMERA_STREAMS)
    : [{ cameraId: CAMERA_ID, url: PHONE_CAM_URL }];
} catch (error) {
  console.error(`Invalid CAMERA_STREAMS JSON: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(streams) || streams.length === 0 || streams.some((stream) => !stream.cameraId || !stream.url)) {
  console.error('Missing cameraId. Usage: node scripts/streamFromPhone.js <cameraId> [phoneCamUrl] [backendUrl] [intervalMs]');
  process.exit(1);
}

const captureAndForward = async (stream) => {
  if (stream.inFlight) return; // skip a tick rather than pile up requests
  stream.inFlight = true;

  try {
    const snapshotRes = await fetch(stream.url);
    if (!snapshotRes.ok) throw new Error(`Phone camera returned HTTP ${snapshotRes.status}`);

    const imageBlob = await snapshotRes.blob();

    const form = new FormData();
    form.append('cameraId', stream.cameraId);
    form.append('frame', imageBlob, 'frame.jpg');

    const uploadRes = await fetch(BACKEND_FRAME_URL, { method: 'POST', body: form });
    const body = await uploadRes.json();

    if (!uploadRes.ok) {
      console.error(`[frame rejected] ${uploadRes.status} ${body.message}`);
    } else if (body.data?.alertCreated) {
      console.log(`🚨 ALERT: ${body.data.aiResult.event} (risk ${body.data.aiResult.riskScore}/100)`);
    } else {
      console.log(`frame ok — rolling avg ${(body.data.rollingAverage * 100).toFixed(0)}%`);
    }
  } catch (error) {
    console.error(`[stream error: ${stream.cameraId}] ${error.message}`);
  } finally {
    stream.inFlight = false;
  }
};

streams.forEach((stream) => {
  console.log(`Streaming camera ${stream.cameraId} from ${stream.url} -> ${BACKEND_FRAME_URL} every ${INTERVAL_MS}ms`);
  setInterval(() => captureAndForward(stream), INTERVAL_MS);
  captureAndForward(stream);
});
