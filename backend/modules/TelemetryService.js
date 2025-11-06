/**
 * TELEMETRY SERVICE
 * Patent-worthy feature: Comprehensive behavioral event tracking
 * 
 * Captures fine-grained user interactions to feed the Cognitive Model
 * and Policy Engine for adaptive sandbox configuration.
 */

const mongoose = require('mongoose');

/**
 * Telemetry Event Schema
 * Stores all user interactions with timestamps and context
 */
const telemetryEventSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  sessionId: { type: String, required: true, index: true },
  problemId: { 
    type: mongoose.Schema.Types.Mixed, // Changed to Mixed to allow strings for testing
    ref: 'CodingProblem' 
  },
  
  // Event classification
  eventType: { 
    type: String, 
    required: true,
    enum: [
      'session_start',
      'session_end',
      'problem_viewed',
      'code_edit',
      'code_run',
      'code_submit',
      'hint_requested',
      'hint_viewed',
      'chat_message',
      'test_run',
      'test_passed',
      'test_failed',
      'visualization_opened',
      'visualization_step',
      'problem_solved',
      'problem_abandoned',
      'error_occurred',
      'anomaly_detected',
      'sandbox_violation'
    ]
  },
  
  // Event payload (flexible structure)
  eventData: {
    // For code_edit events
    editCount: Number,
    editRate: Number, // edits per minute
    codeLength: Number,
    deltaLength: Number,
    
    // For code_run/submit events
    language: String,
    executionTime: Number, // ms
    memoryUsed: Number, // bytes
    cpuUsed: Number, // percentage
    
    // For test events
    testsPassed: Number,
    totalTests: Number,
    failureReasons: [String],
    
    // For hint events
    hintLevel: Number, // 1-5 (progressive disclosure)
    hintType: String, // 'conceptual', 'algorithmic', 'code_snippet'
    timeBeforeRequest: Number, // seconds since problem start
    
    // For anomaly/violation events
    anomalyType: String,
    severity: String,
    details: mongoose.Schema.Types.Mixed,
    
    // General metadata
    metadata: mongoose.Schema.Types.Mixed
  },
  
  // Contextual information
  context: {
    difficulty: String,
    topic: String,
    attemptNumber: Number,
    timeSinceProblemStart: Number, // seconds
    hintsUsedSoFar: Number
  },
  
  // Code snapshot (optional, for significant events)
  codeSnapshot: String,
  
  // Derived metrics (calculated at ingestion time)
  metrics: {
    isAnomaly: { type: Boolean, default: false },
    struggleIndicator: Number, // 0-1
    progressIndicator: Number, // 0-1
    riskIndicator: Number // 0-1
  },
  
  timestamp: { type: Date, default: Date.now, index: true }
});

// Compound index for efficient queries
telemetryEventSchema.index({ userId: 1, sessionId: 1, timestamp: -1 });
telemetryEventSchema.index({ eventType: 1, timestamp: -1 });

const TelemetryEvent = mongoose.model('TelemetryEvent', telemetryEventSchema);

/**
 * TELEMETRY SERVICE CLASS
 * Handles event ingestion, analysis, and anomaly detection
 */
class TelemetryService {
  
  /**
   * Log a telemetry event
   */
  static async logEvent(userId, sessionId, eventType, eventData = {}, context = {}) {
    try {
      // Calculate derived metrics
      const metrics = this._calculateMetrics(eventType, eventData, context);
      
      // Check for anomalies
      const isAnomaly = await this._detectAnomaly(userId, eventType, eventData);
      metrics.isAnomaly = isAnomaly;
      
      // Create event document
      const event = new TelemetryEvent({
        userId,
        sessionId,
        problemId: context.problemId,
        eventType,
        eventData,
        context,
        metrics,
        codeSnapshot: eventData.codeSnapshot,
        timestamp: new Date()
      });
      
      await event.save();
      
      // If anomaly detected, trigger alert
      if (isAnomaly) {
        await this._handleAnomaly(userId, event);
      }
      
      return event;
    } catch (error) {
      console.error('Telemetry logging error:', error);
      // Don't throw - telemetry failures shouldn't break user experience
      return null;
    }
  }
  
  /**
   * Get user's session telemetry
   */
  static async getSessionEvents(userId, sessionId) {
    return await TelemetryEvent.find({ userId, sessionId })
      .sort({ timestamp: 1 })
      .lean();
  }
  
  /**
   * Get aggregated telemetry statistics for a user
   */
  static async getUserStatistics(userId, timeWindow = 7 * 24 * 60 * 60 * 1000) {
    const since = new Date(Date.now() - timeWindow);
    
    const events = await TelemetryEvent.find({
      userId,
      timestamp: { $gte: since }
    }).lean();
    
    return {
      totalEvents: events.length,
      eventBreakdown: this._groupBy(events, 'eventType'),
      problemsAttempted: new Set(events.map(e => e.problemId?.toString()).filter(Boolean)).size,
      problemsSolved: events.filter(e => e.eventType === 'problem_solved').length,
      hintsRequested: events.filter(e => e.eventType === 'hint_requested').length,
      anomaliesDetected: events.filter(e => e.metrics?.isAnomaly).length,
      avgEditRate: this._calculateAverage(
        events.filter(e => e.eventData?.editRate).map(e => e.eventData.editRate)
      ),
      avgExecutionTime: this._calculateAverage(
        events.filter(e => e.eventData?.executionTime).map(e => e.eventData.executionTime)
      ),
      strugglingPeriods: events.filter(e => e.metrics?.struggleIndicator > 0.7).length,
      recentActivity: this._getActivityTimeline(events)
    };
  }
  
  /**
   * PATENT-WORTHY: Detect behavioral anomalies
   * Uses statistical analysis and pattern recognition
   */
  static async _detectAnomaly(userId, eventType, eventData) {
    // Get user's recent history
    const recentEvents = await TelemetryEvent.find({
      userId,
      eventType,
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // last 24h
    }).limit(100).lean();
    
    if (recentEvents.length < 10) {
      return false; // Not enough data for anomaly detection
    }
    
    let isAnomaly = false;
    
    // Anomaly detection rules
    switch (eventType) {
      case 'code_edit':
        // Detect abnormally high edit rate (possible bot)
        const avgEditRate = this._calculateAverage(
          recentEvents.map(e => e.eventData?.editRate).filter(Boolean)
        );
        const stdEditRate = this._calculateStdDev(
          recentEvents.map(e => e.eventData?.editRate).filter(Boolean)
        );
        
        if (eventData.editRate > avgEditRate + 3 * stdEditRate) {
          isAnomaly = true;
        }
        break;
        
      case 'code_run':
        // Detect suspicious execution patterns
        if (eventData.executionTime && eventData.executionTime > 9000) {
          isAnomaly = true; // Near timeout - possible infinite loop
        }
        
        if (eventData.memoryUsed && eventData.memoryUsed > 500 * 1024 * 1024) {
          isAnomaly = true; // >500MB - excessive memory
        }
        break;
        
      case 'hint_requested':
        // Detect hint abuse (too many too fast)
        const recentHints = recentEvents.filter(e => 
          e.timestamp > new Date(Date.now() - 5 * 60 * 1000) // last 5 minutes
        );
        
        if (recentHints.length > 10) {
          isAnomaly = true;
        }
        break;
    }
    
    return isAnomaly;
  }
  
  /**
   * Handle detected anomaly
   */
  static async _handleAnomaly(userId, event) {
    // Log to separate collection for review
    console.warn(`Anomaly detected for user ${userId}:`, {
      eventType: event.eventType,
      metrics: event.metrics,
      timestamp: event.timestamp
    });
    
    // Could trigger alerts, rate limiting, or sandbox restrictions here
    // For now, just log
  }
  
  /**
   * Calculate derived metrics from event
   */
  static _calculateMetrics(eventType, eventData, context) {
    const metrics = {
      struggleIndicator: 0,
      progressIndicator: 0,
      riskIndicator: 0
    };
    
    switch (eventType) {
      case 'hint_requested':
        // Requesting hints early = struggling
        if (context.timeSinceProblemStart < 300) { // < 5 minutes
          metrics.struggleIndicator = 0.7;
        } else if (context.timeSinceProblemStart < 600) { // 5-10 minutes
          metrics.struggleIndicator = 0.4;
        }
        break;
        
      case 'test_passed':
        // Passing tests = progress
        if (eventData.testsPassed && eventData.totalTests && eventData.totalTests > 0) {
          const passRate = eventData.testsPassed / eventData.totalTests;
          metrics.progressIndicator = isNaN(passRate) ? 0 : passRate;
        }
        break;
        
      case 'test_failed':
        // Failing tests = struggle
        if (eventData.testsPassed !== undefined && eventData.totalTests && eventData.totalTests > 0) {
          const failRate = 1 - (eventData.testsPassed / eventData.totalTests);
          metrics.struggleIndicator = isNaN(failRate) ? 0 : failRate * 0.5;
        }
        break;
        
      case 'problem_solved':
        metrics.progressIndicator = 1.0;
        break;
        
      case 'sandbox_violation':
        metrics.riskIndicator = 0.8;
        break;
        
      case 'anomaly_detected':
        metrics.riskIndicator = 0.6;
        break;
    }
    
    // Ensure no NaN values
    metrics.struggleIndicator = isNaN(metrics.struggleIndicator) ? 0 : metrics.struggleIndicator;
    metrics.progressIndicator = isNaN(metrics.progressIndicator) ? 0 : metrics.progressIndicator;
    metrics.riskIndicator = isNaN(metrics.riskIndicator) ? 0 : metrics.riskIndicator;
    
    return metrics;
  }
  
  /**
   * Generate real-time feedback based on recent telemetry
   */
  static async generateRealTimeFeedback(userId, sessionId) {
    const recentEvents = await TelemetryEvent.find({
      userId,
      sessionId,
      timestamp: { $gte: new Date(Date.now() - 15 * 60 * 1000) } // last 15 min
    }).sort({ timestamp: -1 }).limit(50).lean();
    
    const feedback = {
      status: 'normal',
      messages: [],
      suggestions: []
    };
    
    // Analyze recent patterns
    const hintsInLast5Min = recentEvents.filter(e => 
      e.eventType === 'hint_requested' && 
      e.timestamp > new Date(Date.now() - 5 * 60 * 1000)
    ).length;
    
    if (hintsInLast5Min > 3) {
      feedback.status = 'struggling';
      feedback.messages.push('You\'ve requested several hints recently. Consider taking a step back and reviewing the problem statement.');
      feedback.suggestions.push('Try drawing out the problem on paper');
      feedback.suggestions.push('Look at similar solved examples');
    }
    
    const testFailures = recentEvents.filter(e => e.eventType === 'test_failed').length;
    const testSuccesses = recentEvents.filter(e => e.eventType === 'test_passed').length;
    
    if (testFailures > 5 && testSuccesses === 0) {
      feedback.status = 'stuck';
      feedback.messages.push('It looks like you might be stuck. Would you like to try a different approach?');
      feedback.suggestions.push('Request a conceptual hint');
      feedback.suggestions.push('View the visualization for this problem');
    }
    
    const avgStruggle = this._calculateAverage(
      recentEvents.map(e => e.metrics?.struggleIndicator).filter(Boolean)
    );
    
    if (avgStruggle > 0.7) {
      feedback.status = 'high_struggle';
      feedback.messages.push('This problem seems challenging for your current level. That\'s okay - struggling is part of learning!');
    }
    
    return feedback;
  }
  
  /**
   * Get code editing patterns for analysis
   */
  static async getEditingPatterns(userId, problemId) {
    const events = await TelemetryEvent.find({
      userId,
      problemId,
      eventType: 'code_edit'
    }).sort({ timestamp: 1 }).lean();
    
    if (events.length < 2) {
      return null;
    }
    
    const patterns = {
      totalEdits: events.length,
      editingDuration: events[events.length - 1].timestamp - events[0].timestamp,
      avgEditInterval: 0,
      editBursts: [], // periods of rapid editing
      pausePeriods: [], // periods of no editing (thinking/reading)
      codeLengthTrend: []
    };
    
    // Analyze edit intervals
    const intervals = [];
    for (let i = 1; i < events.length; i++) {
      const interval = events[i].timestamp - events[i - 1].timestamp;
      intervals.push(interval);
      
      // Detect bursts (< 5 seconds between edits)
      if (interval < 5000) {
        if (patterns.editBursts.length === 0 || 
            patterns.editBursts[patterns.editBursts.length - 1].end < events[i - 1].timestamp) {
          patterns.editBursts.push({
            start: events[i - 1].timestamp,
            end: events[i].timestamp,
            count: 2
          });
        } else {
          patterns.editBursts[patterns.editBursts.length - 1].end = events[i].timestamp;
          patterns.editBursts[patterns.editBursts.length - 1].count++;
        }
      }
      
      // Detect pauses (> 60 seconds between edits)
      if (interval > 60000) {
        patterns.pausePeriods.push({
          start: events[i - 1].timestamp,
          end: events[i].timestamp,
          duration: interval
        });
      }
    }
    
    patterns.avgEditInterval = this._calculateAverage(intervals);
    
    // Track code length over time
    patterns.codeLengthTrend = events.map(e => ({
      timestamp: e.timestamp,
      length: e.eventData?.codeLength || 0
    }));
    
    return patterns;
  }
  
  // === HELPER METHODS ===
  
  static _groupBy(array, key) {
    return array.reduce((result, item) => {
      const group = item[key];
      result[group] = (result[group] || 0) + 1;
      return result;
    }, {});
  }
  
  static _calculateAverage(numbers) {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
  }
  
  static _calculateStdDev(numbers) {
    if (numbers.length === 0) return 0;
    const avg = this._calculateAverage(numbers);
    const squaredDiffs = numbers.map(n => Math.pow(n - avg, 2));
    return Math.sqrt(this._calculateAverage(squaredDiffs));
  }
  
  static _getActivityTimeline(events) {
    // Group events by hour for timeline visualization
    const hourlyActivity = {};
    
    events.forEach(event => {
      const hour = new Date(event.timestamp).toISOString().slice(0, 13);
      hourlyActivity[hour] = (hourlyActivity[hour] || 0) + 1;
    });
    
    return Object.entries(hourlyActivity)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([hour, count]) => ({ hour, count }));
  }
}

module.exports = { TelemetryService, TelemetryEvent };

