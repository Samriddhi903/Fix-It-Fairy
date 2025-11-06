/**
 * BEHAVIORAL ANALYZER MODULE
 * Patent-worthy feature: Real-time behavioral pattern detection
 * 
 * Detects learning patterns and anomalies through temporal analysis:
 * - Stuck patterns (spinning without progress)
 * - Random guessing (rapid trial-and-error)
 * - Copy-paste behavior (external source usage)
 * - Hint abuse (over-reliance on hints)
 * - Learning engagement patterns
 */

const mongoose = require('mongoose');
const TelemetryEvent = mongoose.model('TelemetryEvent');

/**
 * BEHAVIORAL PATTERN TYPES
 */
const PatternType = {
  STUCK_LOOP: 'stuck_loop',
  RANDOM_GUESSING: 'random_guessing',
  COPY_PASTE: 'copy_paste_detected',
  HINT_ABUSE: 'hint_abuse',
  RUSHED_SUBMISSION: 'rushed_submission',
  METHODICAL_APPROACH: 'methodical_approach',
  BREAKTHROUGH: 'breakthrough_moment',
  GIVING_UP: 'giving_up_pattern'
};

/**
 * INTERVENTION RECOMMENDATIONS
 */
const Intervention = {
  SUGGEST_BREAK: 'suggest_break',
  SUGGEST_DIFFERENT_APPROACH: 'suggest_different_approach',
  REQUIRE_EXPLANATION: 'require_explanation',
  ENCOURAGE_INDEPENDENT_WORK: 'encourage_independent_work',
  PROVIDE_WORKED_EXAMPLE: 'provide_worked_example',
  CELEBRATE_PROGRESS: 'celebrate_progress',
  NONE: 'none'
};

class BehavioralAnalyzer {
  
  /**
   * PATENT-WORTHY: Analyze behavioral patterns from telemetry events
   * Returns detected patterns and recommended interventions
   */
  static async analyzeSession(userId, sessionId, currentContext = {}) {
    try {
      // Get recent telemetry events for this session
      const events = await TelemetryEvent.find({
        userId,
        sessionId
      }).sort({ timestamp: -1 }).limit(100);
      
      if (events.length === 0) {
        return { patterns: [], interventions: [], analysis: {} };
      }
      
      const analysis = {
        editCount: 0,
        submissionCount: 0,
        hintRequestCount: 0,
        totalTime: 0,
        codeChanges: [],
        submissionGaps: [],
        patterns: [],
        interventions: []
      };
      
      // Extract metrics from events
      this._extractMetrics(events, analysis);
      
      // Detect patterns
      analysis.patterns = this._detectPatterns(analysis, currentContext);
      
      // Recommend interventions
      analysis.interventions = this._recommendInterventions(analysis.patterns, currentContext);
      
      return analysis;
      
    } catch (error) {
      console.error('[BehavioralAnalyzer] Error analyzing session:', error);
      return { patterns: [], interventions: [], analysis: {} };
    }
  }
  
  /**
   * Extract behavioral metrics from telemetry events
   */
  static _extractMetrics(events, analysis) {
    let lastCodeState = null;
    let lastSubmissionTime = null;
    let firstEventTime = events[events.length - 1]?.timestamp;
    let lastEventTime = events[0]?.timestamp;
    
    analysis.totalTime = lastEventTime - firstEventTime;
    
    for (const event of events.reverse()) {
      switch (event.eventType) {
        case 'code_edit':
          analysis.editCount++;
          
          // Calculate code change magnitude
          if (lastCodeState && event.metadata?.code) {
            const changeMagnitude = this._calculateCodeChangeMagnitude(
              lastCodeState,
              event.metadata.code
            );
            analysis.codeChanges.push({
              magnitude: changeMagnitude,
              timestamp: event.timestamp
            });
          }
          lastCodeState = event.metadata?.code;
          break;
          
        case 'code_run':
        case 'test_passed':
        case 'test_failed':
          analysis.submissionCount++;
          
          // Calculate time between submissions
          if (lastSubmissionTime) {
            const gap = (event.timestamp - lastSubmissionTime) / 1000; // seconds
            analysis.submissionGaps.push(gap);
          }
          lastSubmissionTime = event.timestamp;
          break;
          
        case 'hint_requested':
          analysis.hintRequestCount++;
          break;
      }
    }
    
    // Calculate averages
    analysis.avgSubmissionGap = analysis.submissionGaps.length > 0
      ? analysis.submissionGaps.reduce((a, b) => a + b, 0) / analysis.submissionGaps.length
      : 0;
      
    analysis.avgCodeChangeMagnitude = analysis.codeChanges.length > 0
      ? analysis.codeChanges.reduce((a, b) => a + b.magnitude, 0) / analysis.codeChanges.length
      : 0;
  }
  
  /**
   * PATENT-WORTHY: Detect behavioral patterns through temporal analysis
   */
  static _detectPatterns(analysis, context) {
    const patterns = [];
    const sessionMinutes = analysis.totalTime / (1000 * 60);
    
    // Pattern 1: STUCK LOOP
    // Many edits but little progress over extended time
    if (analysis.editCount > 20 && 
        analysis.avgCodeChangeMagnitude < 0.05 && 
        sessionMinutes > 10 &&
        analysis.submissionCount < 3) {
      patterns.push({
        type: PatternType.STUCK_LOOP,
        confidence: 0.85,
        evidence: {
          editCount: analysis.editCount,
          avgChange: analysis.avgCodeChangeMagnitude,
          timeSpent: sessionMinutes
        },
        description: 'User is making many edits but not making significant progress. Likely stuck or spinning.'
      });
    }
    
    // Pattern 2: RANDOM GUESSING
    // Rapid submissions with minimal thought
    if (analysis.submissionCount >= 5 && 
        analysis.avgSubmissionGap < 30 &&
        analysis.editCount < analysis.submissionCount * 2) {
      patterns.push({
        type: PatternType.RANDOM_GUESSING,
        confidence: 0.75,
        evidence: {
          submissions: analysis.submissionCount,
          avgGap: analysis.avgSubmissionGap,
          editsPerSubmission: analysis.editCount / analysis.submissionCount
        },
        description: 'User is submitting rapidly without adequate time for thoughtful editing. Possible random guessing.'
      });
    }
    
    // Pattern 3: COPY-PASTE DETECTION
    // Large, sudden code changes
    const largeSuddenChanges = analysis.codeChanges.filter(c => c.magnitude > 0.7);
    if (largeSuddenChanges.length > 0) {
      patterns.push({
        type: PatternType.COPY_PASTE,
        confidence: 0.65,
        evidence: {
          largeChanges: largeSuddenChanges.length,
          maxMagnitude: Math.max(...largeSuddenChanges.map(c => c.magnitude))
        },
        description: 'Detected large, sudden code changes suggesting copy-paste from external source.'
      });
    }
    
    // Pattern 4: HINT ABUSE
    // Over-reliance on hints without attempting independent work
    if (analysis.hintRequestCount > 5 && 
        analysis.editCount < analysis.hintRequestCount * 3 &&
        analysis.submissionCount < 2) {
      patterns.push({
        type: PatternType.HINT_ABUSE,
        confidence: 0.70,
        evidence: {
          hints: analysis.hintRequestCount,
          edits: analysis.editCount,
          submissions: analysis.submissionCount
        },
        description: 'User is requesting many hints without attempting independent work first.'
      });
    }
    
    // Pattern 5: RUSHED SUBMISSION
    // Submitting too quickly without adequate exploration
    if (sessionMinutes < 2 && analysis.submissionCount > 0) {
      patterns.push({
        type: PatternType.RUSHED_SUBMISSION,
        confidence: 0.60,
        evidence: {
          timeSpent: sessionMinutes,
          submissions: analysis.submissionCount
        },
        description: 'User submitted solution very quickly, may not have fully understood the problem.'
      });
    }
    
    // Pattern 6: METHODICAL APPROACH (POSITIVE)
    // Good editing-to-submission ratio with adequate time
    if (analysis.editCount >= 10 && 
        analysis.submissionCount >= 2 &&
        analysis.editCount / analysis.submissionCount >= 5 &&
        analysis.avgSubmissionGap >= 60) {
      patterns.push({
        type: PatternType.METHODICAL_APPROACH,
        confidence: 0.80,
        evidence: {
          edits: analysis.editCount,
          submissions: analysis.submissionCount,
          avgGap: analysis.avgSubmissionGap
        },
        description: 'User is taking a methodical, thoughtful approach with good edit-to-submission ratio.'
      });
    }
    
    // Pattern 7: BREAKTHROUGH MOMENT
    // Sudden progress after period of struggle
    if (context.previouslyStuck && analysis.submissionCount > 0 && sessionMinutes < 5) {
      patterns.push({
        type: PatternType.BREAKTHROUGH,
        confidence: 0.70,
        evidence: {
          previousStruggle: true,
          quickResolution: true
        },
        description: 'User had a breakthrough moment after previous struggle.'
      });
    }
    
    // Pattern 8: GIVING UP
    // Long inactivity or many failures followed by abandonment
    if (context.consecutiveFailures >= 3 && 
        analysis.editCount === 0 && 
        sessionMinutes < 1) {
      patterns.push({
        type: PatternType.GIVING_UP,
        confidence: 0.75,
        evidence: {
          failures: context.consecutiveFailures,
          recentActivity: 'minimal'
        },
        description: 'User appears to be giving up after multiple failures.'
      });
    }
    
    return patterns;
  }
  
  /**
   * PATENT-WORTHY: Recommend interventions based on detected patterns
   */
  static _recommendInterventions(patterns, context) {
    const interventions = [];
    
    for (const pattern of patterns) {
      let intervention = null;
      
      switch (pattern.type) {
        case PatternType.STUCK_LOOP:
          intervention = {
            type: Intervention.SUGGEST_DIFFERENT_APPROACH,
            priority: 'high',
            message: "It looks like you're stuck. Would you like to try a different approach? I can show you an alternative way to think about this problem.",
            action: 'show_alternative_approach',
            timing: 'immediate'
          };
          break;
          
        case PatternType.RANDOM_GUESSING:
          intervention = {
            type: Intervention.REQUIRE_EXPLANATION,
            priority: 'high',
            message: "Before submitting again, can you explain your reasoning? Understanding why your approach should work is important for learning.",
            action: 'request_explanation',
            timing: 'before_next_submission'
          };
          break;
          
        case PatternType.COPY_PASTE:
          intervention = {
            type: Intervention.ENCOURAGE_INDEPENDENT_WORK,
            priority: 'medium',
            message: "I notice some large code changes. Make sure you understand every line you write - that's how you learn best!",
            action: 'educational_reminder',
            timing: 'immediate'
          };
          break;
          
        case PatternType.HINT_ABUSE:
          intervention = {
            type: Intervention.ENCOURAGE_INDEPENDENT_WORK,
            priority: 'medium',
            message: "You've asked for several hints. Try working on your own for a bit - you might surprise yourself! I'll be here if you get stuck.",
            action: 'delay_next_hint',
            timing: 'immediate'
          };
          break;
          
        case PatternType.RUSHED_SUBMISSION:
          intervention = {
            type: Intervention.SUGGEST_BREAK,
            priority: 'low',
            message: "Take your time! Read through the problem carefully and think about your approach before coding.",
            action: 'educational_reminder',
            timing: 'immediate'
          };
          break;
          
        case PatternType.GIVING_UP:
          intervention = {
            type: Intervention.PROVIDE_WORKED_EXAMPLE,
            priority: 'high',
            message: "This problem is challenging! Would you like to see a worked example to help you get unstuck?",
            action: 'offer_worked_example',
            timing: 'immediate'
          };
          break;
          
        case PatternType.METHODICAL_APPROACH:
          intervention = {
            type: Intervention.CELEBRATE_PROGRESS,
            priority: 'low',
            message: "Great approach! You're thinking through the problem systematically. Keep it up!",
            action: 'positive_reinforcement',
            timing: 'immediate'
          };
          break;
          
        case PatternType.BREAKTHROUGH:
          intervention = {
            type: Intervention.CELEBRATE_PROGRESS,
            priority: 'low',
            message: "Excellent! You pushed through and figured it out. That's real learning!",
            action: 'celebrate_success',
            timing: 'immediate'
          };
          break;
      }
      
      if (intervention) {
        intervention.patternType = pattern.type;
        intervention.confidence = pattern.confidence;
        intervention.evidence = pattern.evidence;
        interventions.push(intervention);
      }
    }
    
    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    interventions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    
    return interventions;
  }
  
  /**
   * Calculate magnitude of code change between two versions
   * Returns 0-1 where 1 = complete rewrite
   */
  static _calculateCodeChangeMagnitude(oldCode, newCode) {
    if (!oldCode || !newCode) return 0;
    
    const oldLength = oldCode.length;
    const newLength = newCode.length;
    
    if (oldLength === 0) return 1;
    
    // Simple Levenshtein distance approximation
    const lengthDiff = Math.abs(oldLength - newLength);
    const maxLength = Math.max(oldLength, newLength);
    
    // Count character differences
    let differences = 0;
    const minLength = Math.min(oldLength, newLength);
    for (let i = 0; i < minLength; i++) {
      if (oldCode[i] !== newCode[i]) differences++;
    }
    
    const totalDifferences = differences + lengthDiff;
    return Math.min(1, totalDifferences / maxLength);
  }
  
  /**
   * Get real-time behavioral status for a user
   */
  static async getCurrentBehavioralStatus(userId, sessionId) {
    const analysis = await this.analyzeSession(userId, sessionId);
    
    return {
      isStuck: analysis.patterns.some(p => p.type === PatternType.STUCK_LOOP),
      isGuessing: analysis.patterns.some(p => p.type === PatternType.RANDOM_GUESSING),
      isMethodical: analysis.patterns.some(p => p.type === PatternType.METHODICAL_APPROACH),
      needsIntervention: analysis.interventions.filter(i => i.priority === 'high').length > 0,
      recommendedIntervention: analysis.interventions[0] || null,
      patterns: analysis.patterns,
      metrics: {
        editCount: analysis.editCount,
        submissionCount: analysis.submissionCount,
        hintRequestCount: analysis.hintRequestCount,
        sessionTime: analysis.totalTime / (1000 * 60) // minutes
      }
    };
  }
}

module.exports = { BehavioralAnalyzer, PatternType, Intervention };

