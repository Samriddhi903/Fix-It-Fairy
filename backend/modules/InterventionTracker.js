/**
 * INTERVENTION EFFECTIVENESS TRACKER MODULE
 * Patent-worthy feature: Learning outcome tracking for adaptive interventions
 * 
 * Tracks the effectiveness of different intervention strategies:
 * - Did the intervention lead to success?
 * - How long after the intervention did they succeed?
 * - Which intervention types work best for which users?
 * - Personalized intervention selection based on history
 * 
 * This enables continuous improvement of the adaptive system.
 */

const mongoose = require('mongoose');

/**
 * INTERVENTION OUTCOME SCHEMA
 * Tracks each intervention and its outcome
 */
const interventionOutcomeSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  sessionId: { type: String, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  
  // === INTERVENTION DETAILS ===
  interventionType: {
    type: String,
    enum: [
      'suggest_break',
      'suggest_different_approach',
      'require_explanation',
      'encourage_independent_work',
      'provide_worked_example',
      'celebrate_progress',
      'increase_timeout',
      'enable_auto_hint',
      'reduce_complexity',
      'none'
    ],
    required: true
  },
  
  trigger: {
    type: String,
    enum: [
      'stuck_loop',
      'random_guessing',
      'copy_paste_detected',
      'hint_abuse',
      'high_struggle_prediction',
      'security_risk',
      'breakthrough',
      'methodical_approach'
    ]
  },
  
  // === CONTEXT AT INTERVENTION TIME ===
  contextAtIntervention: {
    masteryScore: Number,
    struggleIndex: Number,
    riskScore: Number,
    consecutiveFailures: Number,
    problemDifficulty: String,
    timeSinceStarted: Number // minutes
  },
  
  // === OUTCOME TRACKING ===
  outcome: {
    success: { type: Boolean, default: null }, // null = pending, true = helped, false = didn't help
    timeToResolution: Number, // minutes from intervention to success
    nextAction: String, // What user did next
    resolved: { type: Boolean, default: false },
    resolvedAt: Date,
    followUpInterventions: Number, // How many more interventions needed
    userFeedback: String // Optional feedback from user
  },
  
  // === EFFECTIVENESS METRICS ===
  effectiveness: {
    score: { type: Number, default: null }, // 0-1, calculated after outcome
    immediateImpact: Boolean, // Did user immediately change behavior?
    longTermImpact: Boolean, // Did user show improved performance later?
    appropriateness: Number // 0-1, was this the right intervention?
  }
});

const InterventionOutcome = mongoose.model('InterventionOutcome', interventionOutcomeSchema);

class InterventionTracker {
  
  /**
   * PATENT-WORTHY: Record an intervention and start tracking its outcome
   */
  static async recordIntervention(userId, sessionId, interventionType, trigger, context) {
    try {
      const outcome = new InterventionOutcome({
        userId,
        sessionId,
        interventionType,
        trigger,
        contextAtIntervention: context
      });
      
      await outcome.save();
      
      console.log('[InterventionTracker] Recorded:', interventionType, 'triggered by:', trigger);
      
      return outcome;
      
    } catch (error) {
      console.error('[InterventionTracker] Error recording intervention:', error);
      return null;
    }
  }
  
  /**
   * PATENT-WORTHY: Update intervention outcome when user achieves success
   */
  static async recordOutcome(userId, sessionId, success, timeToResolution) {
    try {
      // Find most recent unresolved intervention for this session
      const intervention = await InterventionOutcome.findOne({
        userId,
        sessionId,
        'outcome.resolved': false
      }).sort({ timestamp: -1 });
      
      if (!intervention) {
        return null; // No pending intervention
      }
      
      // Update outcome
      intervention.outcome.success = success;
      intervention.outcome.timeToResolution = timeToResolution;
      intervention.outcome.resolved = true;
      intervention.outcome.resolvedAt = new Date();
      
      // Calculate effectiveness score
      intervention.effectiveness.score = this._calculateEffectivenessScore(
        intervention,
        success,
        timeToResolution
      );
      
      // Determine impacts
      if (timeToResolution < 5) {
        intervention.effectiveness.immediateImpact = true;
      }
      
      await intervention.save();
      
      console.log('[InterventionTracker] Outcome recorded:', 
                  intervention.interventionType, 
                  '- Success:', success,
                  '- Effectiveness:', intervention.effectiveness.score.toFixed(2));
      
      return intervention;
      
    } catch (error) {
      console.error('[InterventionTracker] Error recording outcome:', error);
      return null;
    }
  }
  
  /**
   * PATENT-WORTHY: Get personalized intervention recommendation
   * Based on user's historical response to different interventions
   */
  static async getPersonalizedRecommendation(userId, currentContext, availableInterventions) {
    try {
      // Get user's historical intervention outcomes
      const history = await InterventionOutcome.find({
        userId,
        'outcome.resolved': true
      }).sort({ timestamp: -1 }).limit(50);
      
      if (history.length < 3) {
        // Not enough data, return most common intervention
        return this._getDefaultRecommendation(currentContext, availableInterventions);
      }
      
      // Calculate success rate for each intervention type
      const effectivenessMap = new Map();
      
      for (const outcome of history) {
        const type = outcome.interventionType;
        if (!effectivenessMap.has(type)) {
          effectivenessMap.set(type, { total: 0, successes: 0, avgScore: 0 });
        }
        
        const stats = effectivenessMap.get(type);
        stats.total++;
        if (outcome.outcome.success) stats.successes++;
        stats.avgScore += (outcome.effectiveness.score || 0);
      }
      
      // Calculate effectiveness for each type
      const rankings = [];
      for (const [type, stats] of effectivenessMap.entries()) {
        const successRate = stats.successes / stats.total;
        const avgEffectiveness = stats.avgScore / stats.total;
        const combinedScore = (successRate * 0.6) + (avgEffectiveness * 0.4);
        
        rankings.push({
          type,
          score: combinedScore,
          successRate,
          sampleSize: stats.total
        });
      }
      
      // Sort by score
      rankings.sort((a, b) => b.score - a.score);
      
      // Return top recommendation that's available
      for (const ranking of rankings) {
        if (availableInterventions.includes(ranking.type)) {
          console.log('[InterventionTracker] Personalized recommendation:', ranking.type,
                      '- Success rate:', (ranking.successRate * 100).toFixed(0) + '%',
                      '- Sample size:', ranking.sampleSize);
          return ranking;
        }
      }
      
      // Fallback
      return this._getDefaultRecommendation(currentContext, availableInterventions);
      
    } catch (error) {
      console.error('[InterventionTracker] Error getting recommendation:', error);
      return this._getDefaultRecommendation(currentContext, availableInterventions);
    }
  }
  
  /**
   * Get aggregate intervention statistics for all users
   */
  static async getGlobalStatistics() {
    try {
      const stats = await InterventionOutcome.aggregate([
        {
          $match: { 'outcome.resolved': true }
        },
        {
          $group: {
            _id: '$interventionType',
            totalUsed: { $sum: 1 },
            successCount: {
              $sum: { $cond: ['$outcome.success', 1, 0] }
            },
            avgEffectiveness: { $avg: '$effectiveness.score' },
            avgTimeToResolution: { $avg: '$outcome.timeToResolution' }
          }
        },
        {
          $sort: { avgEffectiveness: -1 }
        }
      ]);
      
      return stats.map(s => ({
        interventionType: s._id,
        totalUsed: s.totalUsed,
        successRate: (s.successCount / s.totalUsed).toFixed(2),
        avgEffectiveness: s.avgEffectiveness.toFixed(2),
        avgTimeToResolution: Math.round(s.avgTimeToResolution) + ' min'
      }));
      
    } catch (error) {
      console.error('[InterventionTracker] Error getting statistics:', error);
      return [];
    }
  }
  
  /**
   * Get intervention history for a user
   */
  static async getUserInterventionHistory(userId, limit = 10) {
    try {
      const history = await InterventionOutcome.find({ userId })
        .sort({ timestamp: -1 })
        .limit(limit);
      
      return history.map(h => ({
        id: h._id,
        type: h.interventionType,
        trigger: h.trigger,
        timestamp: h.timestamp,
        success: h.outcome.success,
        effectiveness: h.effectiveness.score,
        timeToResolution: h.outcome.timeToResolution
      }));
      
    } catch (error) {
      console.error('[InterventionTracker] Error getting history:', error);
      return [];
    }
  }
  
  // === HELPER METHODS ===
  
  /**
   * Calculate effectiveness score for an intervention
   */
  static _calculateEffectivenessScore(intervention, success, timeToResolution) {
    let score = 0;
    
    // Factor 1: Did it lead to success? (60%)
    if (success) {
      score += 0.6;
    }
    
    // Factor 2: How quickly? (30%)
    if (success && timeToResolution) {
      // Fast resolution = higher score
      // 0-5 min: full points, 5-15 min: partial, 15+ min: minimal
      if (timeToResolution < 5) {
        score += 0.3;
      } else if (timeToResolution < 15) {
        score += 0.2;
      } else {
        score += 0.1;
      }
    }
    
    // Factor 3: Appropriateness for context (10%)
    // Check if intervention matched the problem severity
    const contextSeverity = intervention.contextAtIntervention.struggleIndex || 0.5;
    const interventionSeverity = this._getInterventionSeverity(intervention.interventionType);
    
    const match = 1 - Math.abs(contextSeverity - interventionSeverity);
    score += match * 0.1;
    
    return Math.min(1, Math.max(0, score));
  }
  
  /**
   * Get severity level of intervention (0-1)
   */
  static _getInterventionSeverity(type) {
    const severityMap = {
      'celebrate_progress': 0.1,
      'suggest_break': 0.3,
      'encourage_independent_work': 0.4,
      'require_explanation': 0.5,
      'suggest_different_approach': 0.6,
      'increase_timeout': 0.7,
      'enable_auto_hint': 0.8,
      'provide_worked_example': 0.9,
      'reduce_complexity': 1.0
    };
    
    return severityMap[type] || 0.5;
  }
  
  /**
   * Get default recommendation when no historical data
   */
  static _getDefaultRecommendation(context, availableInterventions) {
    // Map struggle level to intervention
    const struggleIndex = context.struggleIndex || 0.5;
    
    let recommended = 'suggest_different_approach'; // Default
    
    if (struggleIndex < 0.3) {
      recommended = 'celebrate_progress';
    } else if (struggleIndex < 0.5) {
      recommended = 'encourage_independent_work';
    } else if (struggleIndex < 0.7) {
      recommended = 'suggest_different_approach';
    } else {
      recommended = 'provide_worked_example';
    }
    
    // Ensure it's available
    if (!availableInterventions.includes(recommended) && availableInterventions.length > 0) {
      recommended = availableInterventions[0];
    }
    
    return {
      type: recommended,
      score: 0.5,
      successRate: 0.5,
      sampleSize: 0
    };
  }
}

module.exports = { InterventionTracker, InterventionOutcome };

