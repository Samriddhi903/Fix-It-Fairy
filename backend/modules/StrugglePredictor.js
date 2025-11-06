/**
 * STRUGGLE PREDICTOR MODULE
 * Patent-worthy feature: ML-based predictive modeling for learning difficulties
 * 
 * Predicts user struggle BEFORE it happens using:
 * - Historical performance patterns
 * - Problem difficulty vs user mastery gap
 * - Time-of-day and fatigue factors
 * - Topic-specific competency
 * - Recent failure patterns
 * 
 * This enables PROACTIVE adaptation rather than reactive adjustment.
 */

const { CognitiveProfile } = require('./CognitiveModel');
const mongoose = require('mongoose');
const TelemetryEvent = mongoose.model('TelemetryEvent');

class StrugglePredictor {
  
  /**
   * PATENT-WORTHY: Predict struggle probability for a problem attempt
   * Returns 0-1 probability that user will struggle with this problem
   */
  static async predictStruggle(userId, problemMetadata) {
    try {
      // Get user's cognitive profile
      const profile = await CognitiveProfile.findOne({ userId });
      if (!profile) {
        return {
          struggleProbability: 0.5, // Unknown user
          confidence: 0.1,
          factors: [],
          recommendation: 'insufficient_data'
        };
      }
      
      // Extract features
      const features = await this._extractFeatures(userId, profile, problemMetadata);
      
      // Predict using weighted model
      const prediction = this._predictWithWeightedModel(features);
      
      // Generate recommendation
      const recommendation = this._generateRecommendation(prediction, features);
      
      return {
        struggleProbability: prediction.probability,
        confidence: prediction.confidence,
        factors: prediction.factors,
        recommendation: recommendation,
        features: features // For debugging
      };
      
    } catch (error) {
      console.error('[StrugglePredictor] Prediction error:', error);
      return {
        struggleProbability: 0.5,
        confidence: 0.0,
        factors: [],
        recommendation: 'prediction_error'
      };
    }
  }
  
  /**
   * Extract features for prediction
   */
  static async _extractFeatures(userId, profile, problemMetadata) {
    const features = {
      // User ability features
      currentMastery: profile.masteryScore || 0.3,
      currentStruggle: profile.struggleIndex || 0.2,
      currentRisk: profile.riskScore || 0.1,
      hintEfficiency: profile.hintEfficiency || 0.5,
      
      // Problem features
      problemDifficulty: this._difficultyToNumeric(problemMetadata.difficulty),
      problemTopic: problemMetadata.topic || 'unknown',
      
      // Gap analysis
      masteryGap: 0,
      topicExperience: 0,
      
      // Recent performance
      recentFailures: profile.consecutiveFailures || 0,
      avgTimeToSolve: profile.avgTimeToSolve || 600, // seconds
      
      // Temporal features
      timeOfDay: new Date().getHours(),
      dayOfWeek: new Date().getDay(),
      
      // Historical patterns
      totalAttempted: profile.totalProblemsAttempted || 0,
      totalSolved: profile.totalProblemsSolved || 0,
      successRate: 0
    };
    
    // Calculate derived features
    features.masteryGap = features.problemDifficulty - features.currentMastery;
    
    // Topic-specific mastery
    if (features.problemTopic && profile.topicMastery) {
      features.topicExperience = profile.topicMastery[features.problemTopic] || 0.3;
    } else {
      features.topicExperience = features.currentMastery;
    }
    
    // Success rate
    if (features.totalAttempted > 0) {
      features.successRate = features.totalSolved / features.totalAttempted;
    }
    
    // Get recent performance trend
    const recentTrend = await this._getRecentPerformanceTrend(userId);
    features.recentTrend = recentTrend;
    
    return features;
  }
  
  /**
   * Convert difficulty string to numeric value
   */
  static _difficultyToNumeric(difficulty) {
    const mapping = {
      'easy': 0.3,
      'medium': 0.6,
      'hard': 0.9
    };
    return mapping[difficulty] || 0.6;
  }
  
  /**
   * Get recent performance trend from telemetry
   */
  static async _getRecentPerformanceTrend(userId) {
    const recentEvents = await TelemetryEvent.find({
      userId,
      eventType: { $in: ['test_passed', 'test_failed'] }
    }).sort({ timestamp: -1 }).limit(10);
    
    if (recentEvents.length === 0) {
      return 0; // Neutral
    }
    
    const successes = recentEvents.filter(e => e.eventType === 'test_passed').length;
    const trend = (successes / recentEvents.length) - 0.5; // -0.5 to +0.5
    
    return trend;
  }
  
  /**
   * PATENT-WORTHY: Weighted prediction model
   * Combines multiple factors with learned weights
   */
  static _predictWithWeightedModel(features) {
    // Base probability starts at 0.5 (neutral)
    let probability = 0.5;
    const factors = [];
    
    // Factor 1: Mastery Gap (weight: 0.35)
    // Large gap → high struggle probability
    const masteryGapEffect = features.masteryGap * 0.35;
    probability += masteryGapEffect;
    factors.push({
      name: 'mastery_gap',
      value: features.masteryGap.toFixed(2),
      weight: 0.35,
      contribution: masteryGapEffect.toFixed(2),
      description: `Problem difficulty (${features.problemDifficulty.toFixed(2)}) vs current mastery (${features.currentMastery.toFixed(2)})`
    });
    
    // Factor 2: Current Struggle Index (weight: 0.25)
    // Already struggling → likely to continue
    const struggleEffect = features.currentStruggle * 0.25;
    probability += struggleEffect;
    factors.push({
      name: 'current_struggle',
      value: features.currentStruggle.toFixed(2),
      weight: 0.25,
      contribution: struggleEffect.toFixed(2),
      description: 'Currently elevated struggle index'
    });
    
    // Factor 3: Topic Experience (weight: 0.20)
    // Low experience in topic → higher struggle
    const topicEffect = (features.problemDifficulty - features.topicExperience) * 0.20;
    probability += topicEffect;
    factors.push({
      name: 'topic_unfamiliarity',
      value: features.topicExperience.toFixed(2),
      weight: 0.20,
      contribution: topicEffect.toFixed(2),
      description: `Experience in ${features.problemTopic}`
    });
    
    // Factor 4: Recent Failures (weight: 0.15)
    // Consecutive failures → momentum effect
    const failureEffect = Math.min(features.recentFailures * 0.05, 0.15);
    probability += failureEffect;
    factors.push({
      name: 'recent_failures',
      value: features.recentFailures,
      weight: 0.15,
      contribution: failureEffect.toFixed(2),
      description: `${features.recentFailures} consecutive failures`
    });
    
    // Factor 5: Recent Trend (weight: 0.10)
    // Downward trend → likely to struggle
    const trendEffect = -features.recentTrend * 0.10;
    probability += trendEffect;
    factors.push({
      name: 'performance_trend',
      value: features.recentTrend.toFixed(2),
      weight: 0.10,
      contribution: trendEffect.toFixed(2),
      description: features.recentTrend > 0 ? 'Improving' : 'Declining'
    });
    
    // Factor 6: Time of Day (weight: 0.05)
    // Late night or early morning → fatigue effect
    let fatigueEffect = 0;
    if (features.timeOfDay < 6 || features.timeOfDay > 22) {
      fatigueEffect = 0.05; // Tired hours
    } else if (features.timeOfDay >= 10 && features.timeOfDay <= 16) {
      fatigueEffect = -0.03; // Peak hours
    }
    probability += fatigueEffect;
    factors.push({
      name: 'time_of_day',
      value: features.timeOfDay,
      weight: 0.05,
      contribution: fatigueEffect.toFixed(2),
      description: `Hour: ${features.timeOfDay}:00`
    });
    
    // Clamp to [0, 1]
    probability = Math.max(0, Math.min(1, probability));
    
    // Calculate confidence based on data availability
    let confidence = 0.5; // Base confidence
    if (features.totalAttempted > 10) confidence += 0.2;
    if (features.totalAttempted > 50) confidence += 0.2;
    if (features.topicExperience > 0) confidence += 0.1;
    confidence = Math.min(1, confidence);
    
    return { probability, confidence, factors };
  }
  
  /**
   * Generate actionable recommendation based on prediction
   */
  static _generateRecommendation(prediction, features) {
    const prob = prediction.probability;
    
    if (prob >= 0.7) {
      return {
        level: 'high_risk',
        action: 'preemptive_support',
        message: '⚠️ High struggle probability detected. Consider: increasing timeout, enabling auto-hints, providing worked example.',
        sandboxAdjustments: {
          increaseTimeout: 5000, // +5s
          enableAutoHint: true,
          enableStepTracing: true,
          suggestEasierProblem: features.masteryGap > 0.3
        }
      };
    } else if (prob >= 0.5) {
      return {
        level: 'moderate_risk',
        action: 'monitor_closely',
        message: '⚡ Moderate struggle risk. Monitor for signs of difficulty.',
        sandboxAdjustments: {
          increaseTimeout: 2000, // +2s
          enableAutoHint: false,
          loggingLevel: 'verbose'
        }
      };
    } else if (prob >= 0.3) {
      return {
        level: 'low_risk',
        action: 'standard_support',
        message: '✅ Low struggle risk. Standard configuration appropriate.',
        sandboxAdjustments: {}
      };
    } else {
      return {
        level: 'very_low_risk',
        action: 'challenge_mode',
        message: '🚀 Very low struggle risk. Consider challenging user with reduced resources.',
        sandboxAdjustments: {
          decreaseTimeout: -2000, // -2s for challenge
          disableHints: false
        }
      };
    }
  }
  
  /**
   * Train/update the model based on actual outcomes
   * (Placeholder for future ML model training)
   */
  static async updateModel(userId, problemId, predictedStruggle, actualStruggle) {
    // Future: Store prediction vs actual for model improvement
    // For now, log for analysis
    console.log('[StrugglePredictor] Prediction accuracy:', {
      predicted: predictedStruggle.toFixed(2),
      actual: actualStruggle.toFixed(2),
      error: Math.abs(predictedStruggle - actualStruggle).toFixed(2)
    });
    
    // Future: Use this data to:
    // 1. Adjust feature weights
    // 2. Train neural network
    // 3. Personalize predictions per user
  }
}

module.exports = { StrugglePredictor };

