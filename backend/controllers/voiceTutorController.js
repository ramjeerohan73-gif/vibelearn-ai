import {
  endVoiceTutorSession,
  getVoiceTutorNotebook,
  getVoiceTutorSettings,
  processVoiceTutorTurn,
  startVoiceTutorSession,
  updateVoiceTutorSettings
} from '../services/voiceTutor/voiceTutorEngine.js';
import { incrementUsage } from '../middleware/premiumCheck.js';

function resolveStudentId(req) {
  return (
    req.user?.id ||
    req.body?.studentId ||
    req.query?.studentId ||
    req.headers['x-student-id'] ||
    'guest-student'
  );
}

function parseSettings(req) {
  if (typeof req.body?.settings === 'string') {
    try {
      return JSON.parse(req.body.settings);
    } catch {
      return {};
    }
  }
  return req.body?.settings || {};
}

export async function getSettings(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const settings = await getVoiceTutorSettings(studentId);
    res.json({ success: true, data: { studentId, settings } });
  } catch (error) {
    console.error('Voice tutor settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to load voice tutor settings' });
  }
}

export async function updateSettings(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const settings = await updateVoiceTutorSettings(studentId, req.body || {});
    res.json({ success: true, data: { studentId, settings } });
  } catch (error) {
    console.error('Voice tutor settings update error:', error);
    res.status(500).json({ success: false, error: 'Failed to save voice tutor settings' });
  }
}

export async function startSession(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const result = await startVoiceTutorSession({
      studentId,
      mode: req.body?.mode || 'general',
      settings: req.body?.settings || {}
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Voice tutor start error:', error);
    res.status(500).json({ success: false, error: 'Failed to start voice tutor session' });
  }
}

export async function processTurn(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const transcript = req.body?.transcript || '';
    const sessionId = req.body?.sessionId || req.params?.sessionId;

    console.log("========== VOICE TUTOR TURN REQUEST ==========");
    console.log("STUDENT ID:", studentId);
    console.log("SESSION ID:", sessionId);
    console.log("TRANSCRIPT:", transcript);
    console.log("SETTINGS:", parseSettings(req));
    console.log("==============================================");

    if (!sessionId) {
      return res.status(400).json({ success: false, error: 'sessionId is required' });
    }

    const result = await processVoiceTutorTurn({
      studentId,
      sessionId,
      transcript,
      settings: parseSettings(req),
      audioFile: req.file || null
    });

    console.log("========== VOICE TUTOR TURN RESPONSE ==========");
    console.log("RESULT:", result);
    console.log("================================================");

    if (result.error === 'EMPTY_TRANSCRIPT') {
      return res.status(400).json({ success: false, error: result.message, code: result.error });
    }

    // Increment usage only after successful AI request
    await incrementUsage(req, res, () => {});

    res.json({ success: true, data: result });
  } catch (error) {
    console.error("========== VOICE TUTOR TURN ERROR ==========");
    console.error("ERROR NAME:", error.name);
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR STACK:", error.stack);
    console.error("FULL ERROR:", error);
    console.error("==============================================");

    res.status(500).json({
      success: false,
      error: error.message || 'The AI teacher had trouble answering. Please try again.',
      details: {
        name: error.name,
        stack: error.stack
      }
    });
  }
}

export async function endSession(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const sessionId = req.body?.sessionId || req.params?.sessionId;

    if (!sessionId) {
      return res.status(400).json({ success: false, error: 'sessionId is required' });
    }

    const result = await endVoiceTutorSession({ studentId, sessionId });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Voice tutor end error:', error);
    res.status(500).json({ success: false, error: 'Failed to end voice tutor session' });
  }
}

export async function getNotebook(req, res) {
  try {
    const studentId = resolveStudentId(req);
    const notebook = await getVoiceTutorNotebook(studentId);
    res.json({ success: true, data: { studentId, notebook } });
  } catch (error) {
    console.error('Voice tutor notebook error:', error);
    res.status(500).json({ success: false, error: 'Failed to load lifelong notebook' });
  }
}
