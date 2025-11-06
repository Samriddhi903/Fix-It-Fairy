/**
 * TELEMETRY HOOK
 * React hook for tracking user interactions and sending telemetry data
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/**
 * Custom hook for telemetry tracking
 */
export const useTelemetry = (userId, problemId) => {
  const sessionIdRef = useRef(null);
  const [isTracking, setIsTracking] = useState(false);
  const editCountRef = useRef(0);
  const lastEditTimeRef = useRef(Date.now());
  const problemStartTimeRef = useRef(Date.now());

  // Initialize session on mount
  useEffect(() => {
    if (userId) {
      startSession();
    }

    return () => {
      if (sessionIdRef.current) {
        endSession();
      }
    };
  }, [userId]);

  /**
   * Start a new telemetry session
   */
  const startSession = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/adaptive/session/start`, {
        userId
      });

      if (response.data.success) {
        sessionIdRef.current = response.data.sessionId;
        problemStartTimeRef.current = Date.now();
        setIsTracking(true);

        // Log problem viewed event
        if (problemId) {
          logEvent('problem_viewed', {}, { problemId });
        }
      }
    } catch (error) {
      console.error('Failed to start telemetry session:', error);
    }
  };

  /**
   * End telemetry session
   */
  const endSession = async () => {
    if (!sessionIdRef.current) return;

    try {
      await axios.post(`${API_URL}/api/adaptive/session/end`, {
        userId,
        sessionId: sessionIdRef.current
      });

      setIsTracking(false);
    } catch (error) {
      console.error('Failed to end telemetry session:', error);
    }
  };

  /**
   * Log a telemetry event
   */
  const logEvent = useCallback(async (eventType, eventData = {}, context = {}) => {
    if (!sessionIdRef.current || !userId) return;

    try {
      // Don't await - fire and forget for better UX
      axios.post(`${API_URL}/api/adaptive/telemetry`, {
        userId,
        sessionId: sessionIdRef.current,
        eventType,
        eventData,
        context: {
          ...context,
          problemId,
          timeSinceProblemStart: (Date.now() - problemStartTimeRef.current) / 1000
        }
      });
    } catch (error) {
      // Silent fail - telemetry shouldn't disrupt UX
      console.debug('Telemetry event failed:', error);
    }
  }, [userId, problemId]);

  /**
   * Track code edit
   */
  const trackCodeEdit = useCallback((code, deltaLength) => {
    editCountRef.current += 1;
    const now = Date.now();
    const timeSinceLastEdit = (now - lastEditTimeRef.current) / 1000; // seconds
    lastEditTimeRef.current = now;

    // Calculate edit rate (edits per minute)
    const editRate = timeSinceLastEdit > 0 ? (60 / timeSinceLastEdit) : 0;

    logEvent('code_edit', {
      editCount: editCountRef.current,
      editRate: Math.min(editRate, 100), // Cap at 100 to avoid outliers
      codeLength: code.length,
      deltaLength
    });
  }, [logEvent]);

  /**
   * Track code execution
   */
  const trackCodeRun = useCallback((language, executionTime, success) => {
    logEvent('code_run', {
      language,
      executionTime,
      success
    });
  }, [logEvent]);

  /**
   * Track test run
   */
  const trackTestRun = useCallback((testsPassed, totalTests, failureReasons = []) => {
    const eventType = testsPassed === totalTests ? 'test_passed' : 'test_failed';

    logEvent(eventType, {
      testsPassed,
      totalTests,
      failureReasons
    });
  }, [logEvent]);

  /**
   * Track hint request
   */
  const trackHintRequest = useCallback((hintLevel, hintType) => {
    const timeSinceProblemStart = (Date.now() - problemStartTimeRef.current) / 1000;

    logEvent('hint_requested', {
      hintLevel,
      hintType,
      timeBeforeRequest: timeSinceProblemStart
    });
  }, [logEvent]);

  /**
   * Track visualization usage
   */
  const trackVisualization = useCallback((action) => {
    const eventType = action === 'open' ? 'visualization_opened' : 'visualization_step';

    logEvent(eventType, {
      action
    });
  }, [logEvent]);

  /**
   * Track problem submission
   */
  const trackSubmission = useCallback((solved, testResults) => {
    logEvent('code_submit', {
      solved,
      testsPassed: testResults.filter(t => t.passed).length,
      totalTests: testResults.length
    });
  }, [logEvent]);

  /**
   * Track problem solved
   */
  const trackProblemSolved = useCallback((timeTaken, hintsUsed, attempts) => {
    logEvent('problem_solved', {
      timeTaken,
      hintsUsed,
      attempts
    });
  }, [logEvent]);

  /**
   * Track problem abandoned
   */
  const trackProblemAbandoned = useCallback(() => {
    logEvent('problem_abandoned', {
      timeSinceProblemStart: (Date.now() - problemStartTimeRef.current) / 1000,
      editsBeforeAbandoning: editCountRef.current
    });
  }, [logEvent]);

  /**
   * Get real-time feedback
   */
  const getRealTimeFeedback = useCallback(async () => {
    if (!sessionIdRef.current || !userId) return null;

    try {
      const response = await axios.get(
        `${API_URL}/api/adaptive/feedback/${userId}/${sessionIdRef.current}`
      );

      return response.data.feedback;
    } catch (error) {
      console.error('Failed to get real-time feedback:', error);
      return null;
    }
  }, [userId]);

  return {
    sessionId: sessionIdRef.current,
    isTracking,
    trackCodeEdit,
    trackCodeRun,
    trackTestRun,
    trackHintRequest,
    trackVisualization,
    trackSubmission,
    trackProblemSolved,
    trackProblemAbandoned,
    getRealTimeFeedback,
    logEvent
  };
};

export default useTelemetry;

