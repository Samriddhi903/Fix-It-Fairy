/**
 * COGNITIVE MODEL MODULE
 * Patent-worthy feature: Real-time adaptive student profiling
 * 
 * This module maintains per-user cognitive state vectors that evolve
 * based on telemetry data to enable personalized adaptive sandboxing.
 */

const mongoose = require('mongoose');

/**
 * Cognitive Profile Schema
 * Core attributes that define a student's learning state
 */
const cognitiveProfileSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  
  // === MASTERY METRICS ===
  // Overall mastery score (0-1): ability to solve problems independently
  masteryScore: { type: Number, default: 0.3, min: 0, max: 1 },
  
  // Per-topic mastery breakdown
  topicMastery: {
    arrays: { type: Number, default: 0.3 },
    linkedLists: { type: Number, default: 0.3 },
    trees: { type: Number, default: 0.3 },
    graphs: { type: Number, default: 0.3 },
    dynamicProgramming: { type: Number, default: 0.3 },
    strings: { type: Number, default: 0.3 },
    sorting: { type: Number, default: 0.3 }
  },
  
  // === HINT EFFICIENCY ===
  // How well hints work: ratio of problems solved after hints vs abandoned
  hintEfficiency: { type: Number, default: 0.5, min: 0, max: 1 },
  totalHintsRequested: { type: Number, default: 0 },
  hintsFollowedSuccessfully: { type: Number, default: 0 },
  
  // === STRUGGLE INDEX ===
  // Current struggle level: high = needs intervention, low = flowing
  struggleIndex: { type: Number, default: 0.2, min: 0, max: 1 },
  consecutiveFailures: { type: Number, default: 0 },
  avgTimeToSolve: { type: Number, default: 0 }, // in seconds
  
  // === RISK SCORE ===
  // Security risk: likelihood of malicious code execution
  riskScore: { type: Number, default: 0.1, min: 0, max: 1 },
  suspiciousPatterns: [{
    pattern: String,
    timestamp: Date,
    severity: Number
  }],
  
  // === BEHAVIORAL PATTERNS ===
  averageEditFrequency: { type: Number, default: 5 }, // edits per minute
  preferredLanguage: { type: String, default: 'python' },
  codeQualityScore: { type: Number, default: 0.5 }, // 0-1
  
  // === LEARNING TRAJECTORY ===
  learningVelocity: { type: Number, default: 0 }, // rate of mastery improvement
  sessionsCompleted: { type: Number, default: 0 },
  totalProblemsAttempted: { type: Number, default: 0 },
  totalProblemsSolved: { type: Number, default: 0 },
  
  // === INTERVENTION HISTORY ===
  lastInterventionType: String,
  lastInterventionTime: Date,
  interventionCount: { type: Number, default: 0 },
  
  // Metadata
  lastUpdated: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

const CognitiveProfile = mongoose.model('CognitiveProfile', cognitiveProfileSchema);

/**
 * COGNITIVE MODEL CLASS
 * Core engine for profile updates and adaptation
 */
class CognitiveModel {
  
  /**
   * Initialize or retrieve cognitive profile for a user
   */
  static async getOrCreateProfile(userId) {
    let profile = await CognitiveProfile.findOne({ userId });
    
    if (!profile) {
      profile = new CognitiveProfile({ userId });
      await profile.save();
    }
    
    return profile;
  }
  
  /**
   * PATENT-WORTHY: Update cognitive profile based on problem submission
   * This is the core adaptive algorithm
   */
  static async updateProfile(userId, problemId, submissionData) {
    const profile = await this.getOrCreateProfile(userId);
    
    const {
      solved,
      hintsUsed,
      timeTaken, // seconds
      attempts,
      language,
      codeLength,
      topic,
      difficulty,
      testsPassed,
      totalTests,
      codeQuality // optional: cyclomatic complexity, etc.
    } = submissionData;
    
    // === UPDATE MASTERY SCORE ===
    const masteryDelta = this._calculateMasteryDelta(
      solved, 
      difficulty, 
      hintsUsed, 
      attempts,
      testsPassed,
      totalTests
    );
    
    // Apply delta directly (it's already a change value, not a new value)
    const oldMastery = profile.masteryScore;
    profile.masteryScore = Math.max(0, Math.min(1, profile.masteryScore + masteryDelta));
    console.log(`[CognitiveModel] Mastery: ${oldMastery.toFixed(3)} ${masteryDelta >= 0 ? '+' : ''}${masteryDelta.toFixed(3)} → ${profile.masteryScore.toFixed(3)}`);
    
    // Update topic-specific mastery
    if (topic && profile.topicMastery[topic] !== undefined) {
      profile.topicMastery[topic] = Math.max(0, Math.min(1, 
        profile.topicMastery[topic] + masteryDelta
      ));
    }
    
    // === UPDATE HINT EFFICIENCY ===
    if (hintsUsed > 0) {
      profile.totalHintsRequested += hintsUsed;
      if (solved) {
        profile.hintsFollowedSuccessfully += hintsUsed;
      }
      profile.hintEfficiency = profile.hintsFollowedSuccessfully / profile.totalHintsRequested;
    }
    
    // === UPDATE STRUGGLE INDEX ===
    const oldStruggle = profile.struggleIndex;
    if (solved) {
      profile.consecutiveFailures = 0;
      // Decrease struggle if solved quickly with few hints
      const struggleDelta = hintsUsed > 2 ? 0.05 : -0.1;
      profile.struggleIndex = Math.max(0, Math.min(1, profile.struggleIndex + struggleDelta));
      console.log(`[CognitiveModel] Struggle: ${oldStruggle.toFixed(3)} ${struggleDelta >= 0 ? '+' : ''}${struggleDelta.toFixed(3)} → ${profile.struggleIndex.toFixed(3)} (SOLVED, ${hintsUsed} hints)`);
    } else {
      profile.consecutiveFailures += 1;
      // Increase struggle proportional to consecutive failures
      const struggleDelta = 0.15 * Math.min(profile.consecutiveFailures, 3);
      profile.struggleIndex = Math.max(0, Math.min(1, profile.struggleIndex + struggleDelta));
      console.log(`[CognitiveModel] Struggle: ${oldStruggle.toFixed(3)} +${struggleDelta.toFixed(3)} → ${profile.struggleIndex.toFixed(3)} (FAILED, ${profile.consecutiveFailures} in a row)`);
    }
    
    // Update average time to solve
    if (solved && timeTaken) {
      const alpha = 0.3;
      profile.avgTimeToSolve = profile.avgTimeToSolve === 0 
        ? timeTaken 
        : alpha * timeTaken + (1 - alpha) * profile.avgTimeToSolve;
    }
    
    // === UPDATE LEARNING VELOCITY ===
    const previousMastery = profile.masteryScore - masteryDelta;
    profile.learningVelocity = masteryDelta / (timeTaken / 60 || 1); // mastery per minute
    
    // === UPDATE COUNTERS ===
    profile.totalProblemsAttempted += 1;
    if (solved) {
      profile.totalProblemsSolved += 1;
    }
    // Note: sessionsCompleted should be incremented by session management, not here
    // profile.sessionsCompleted += 1;
    profile.preferredLanguage = language || profile.preferredLanguage;
    
    // === UPDATE CODE QUALITY ===
    if (codeQuality) {
      profile.codeQualityScore = this._applyExponentialSmoothing(
        profile.codeQualityScore,
        codeQuality,
        0.2
      );
    }
    
    profile.lastUpdated = new Date();
    await profile.save();
    
    return profile;
  }
  
  /**
   * PATENT-WORTHY: Update risk score based on code analysis
   * Detects suspicious patterns in submitted code
   */
  static async updateRiskScore(userId, codeAnalysis) {
    const profile = await this.getOrCreateProfile(userId);
    
    const {
      hasSyscalls,
      hasNetworkCalls,
      hasFileOperations,
      hasInfiniteLoop,
      hasExcessiveMemory,
      hasObfuscation,
      complexity
    } = codeAnalysis;
    
    let riskDelta = 0;
    
    // Suspicious pattern detection
    if (hasSyscalls) {
      riskDelta += 0.3;
      profile.suspiciousPatterns.push({
        pattern: 'syscall_detected',
        timestamp: new Date(),
        severity: 0.3
      });
    }
    
    if (hasNetworkCalls) {
      riskDelta += 0.4;
      profile.suspiciousPatterns.push({
        pattern: 'network_call_detected',
        timestamp: new Date(),
        severity: 0.4
      });
    }
    
    if (hasFileOperations) {
      riskDelta += 0.2;
    }
    
    if (hasInfiniteLoop) {
      riskDelta += 0.2;
    }
    
    if (hasExcessiveMemory) {
      riskDelta += 0.25;
    }
    
    if (hasObfuscation) {
      riskDelta += 0.35;
    }
    
    // Apply risk decay over time (innocent users' scores decay)
    const timeSinceLastUpdate = (Date.now() - profile.lastUpdated) / (1000 * 60 * 60); // hours
    const decayFactor = Math.exp(-0.1 * timeSinceLastUpdate); // decay half-life ~7 hours
    
    const oldRisk = profile.riskScore;
    profile.riskScore = Math.max(0, Math.min(1, 
      profile.riskScore * decayFactor + riskDelta
    ));
    
    console.log(`[CognitiveModel] Risk: ${oldRisk.toFixed(3)} ${riskDelta >= 0 ? '+' : ''}${riskDelta.toFixed(3)} (decay: ${decayFactor.toFixed(3)}) → ${profile.riskScore.toFixed(3)}`);
    
    // Keep only recent suspicious patterns (last 10)
    if (profile.suspiciousPatterns.length > 10) {
      profile.suspiciousPatterns = profile.suspiciousPatterns.slice(-10);
    }
    
    profile.lastUpdated = new Date();
    await profile.save();
    
    return profile;
  }
  
  /**
   * Record telemetry event and update relevant cognitive metrics
   */
  static async recordTelemetryEvent(userId, eventType, eventData) {
    const profile = await this.getOrCreateProfile(userId);
    
    switch (eventType) {
      case 'code_edit':
        // Update edit frequency
        const alpha = 0.3;
        profile.averageEditFrequency = alpha * eventData.editRate + 
                                       (1 - alpha) * profile.averageEditFrequency;
        break;
        
      case 'hint_requested':
        // Already tracked in updateProfile
        break;
        
      case 'test_run':
        // Could update intermediate metrics
        break;
        
      case 'problem_abandoned':
        profile.struggleIndex = Math.min(1, profile.struggleIndex + 0.1);
        profile.consecutiveFailures += 1;
        break;
        
      case 'visualization_used':
        // Positive signal - user is engaging with learning tools
        profile.struggleIndex = Math.max(0, profile.struggleIndex - 0.05);
        break;
    }
    
    await profile.save();
    return profile;
  }
  
  /**
   * Get recommended intervention based on cognitive state
   */
  static async getRecommendedIntervention(userId) {
    const profile = await this.getOrCreateProfile(userId);
    
    const interventions = [];
    
    // High struggle → suggest easier problem or video tutorial
    if (profile.struggleIndex > 0.7) {
      interventions.push({
        type: 'suggest_easier_problem',
        priority: 'high',
        message: 'You seem to be struggling. Try an easier problem first to build confidence.'
      });
    }
    
    // Low hint efficiency → offer different hint style
    if (profile.hintEfficiency < 0.3 && profile.totalHintsRequested > 5) {
      interventions.push({
        type: 'change_hint_style',
        priority: 'medium',
        message: 'Hints don\'t seem to be helping. Would you like more visual explanations?'
      });
    }
    
    // High mastery but high struggle → problem might be too hard
    if (profile.masteryScore > 0.7 && profile.struggleIndex > 0.6) {
      interventions.push({
        type: 'suggest_break',
        priority: 'medium',
        message: 'You\'re doing well overall. Consider taking a short break and returning fresh.'
      });
    }
    
    // Consecutive failures → offer worked example
    if (profile.consecutiveFailures >= 3) {
      interventions.push({
        type: 'offer_worked_example',
        priority: 'high',
        message: 'Would you like to see a worked example for this problem type?'
      });
    }
    
    return interventions;
  }
  
  // === HELPER METHODS ===
  
  /**
   * Calculate mastery delta from problem submission
   * Returns value between -0.3 and +0.3
   */
  static _calculateMasteryDelta(solved, difficulty, hintsUsed, attempts, testsPassed, totalTests) {
    let delta = 0;
    
    // Base delta from solving
    if (solved) {
      const difficultyMultiplier = {
        easy: 0.05,
        medium: 0.1,
        hard: 0.2
      };
      delta = difficultyMultiplier[difficulty] || 0.1;
      
      // Reduce if many hints used
      const hintPenalty = Math.min(0.7, hintsUsed * 0.1);
      delta *= (1 - hintPenalty);
      
      // Reduce if many attempts
      const attemptPenalty = Math.min(0.5, (attempts - 1) * 0.1);
      delta *= (1 - attemptPenalty);
      
    } else {
      // Negative delta for failure
      delta = -0.05;
      
      // But partial credit for passing some tests
      if (testsPassed > 0 && totalTests > 0) {
        const partialCredit = (testsPassed / totalTests) * 0.03;
        delta += partialCredit;
      }
    }
    
    return Math.max(-0.3, Math.min(0.3, delta));
  }
  
  /**
   * Exponential smoothing for metric updates
   */
  static _applyExponentialSmoothing(currentValue, newValue, alpha) {
    return Math.max(0, Math.min(1, alpha * newValue + (1 - alpha) * currentValue));
  }
  
  /**
   * Get cognitive profile summary for display
   */
  static async getProfileSummary(userId) {
    const profile = await this.getOrCreateProfile(userId);
    
    return {
      masteryLevel: this._getMasteryLevel(profile.masteryScore),
      strugglingStatus: this._getStruggleStatus(profile.struggleIndex),
      riskLevel: this._getRiskLevel(profile.riskScore),
      topStrengths: this._getTopStrengths(profile.topicMastery),
      topWeaknesses: this._getTopWeaknesses(profile.topicMastery),
      recommendedDifficulty: this._getRecommendedDifficulty(profile),
      stats: {
        problemsSolved: profile.totalProblemsSolved,
        problemsAttempted: profile.totalProblemsAttempted,
        successRate: profile.totalProblemsAttempted > 0 
          ? (profile.totalProblemsSolved / profile.totalProblemsAttempted * 100).toFixed(1)
          : 0,
        avgTimeToSolve: profile.avgTimeToSolve,
        hintEfficiency: (profile.hintEfficiency * 100).toFixed(1)
      }
    };
  }
  
  static _getMasteryLevel(score) {
    if (score < 0.3) return 'Beginner';
    if (score < 0.6) return 'Intermediate';
    if (score < 0.8) return 'Advanced';
    return 'Expert';
  }
  
  static _getStruggleStatus(index) {
    if (index < 0.3) return 'Flowing';
    if (index < 0.6) return 'Moderate Challenge';
    return 'Struggling';
  }
  
  static _getRiskLevel(score) {
    if (score < 0.2) return 'Low';
    if (score < 0.5) return 'Medium';
    return 'High';
  }
  
  static _getTopStrengths(topicMastery) {
    return Object.entries(topicMastery)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic, score]) => ({ topic, score: (score * 100).toFixed(0) }));
  }
  
  static _getTopWeaknesses(topicMastery) {
    return Object.entries(topicMastery)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .map(([topic, score]) => ({ topic, score: (score * 100).toFixed(0) }));
  }
  
  static _getRecommendedDifficulty(profile) {
    if (profile.masteryScore < 0.4) return 'easy';
    if (profile.masteryScore < 0.7) return 'medium';
    return 'hard';
  }
}

module.exports = { CognitiveModel, CognitiveProfile };

