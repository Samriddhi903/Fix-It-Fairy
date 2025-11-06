/**
 * EXPLAINABILITY LAYER MODULE
 * Patent-worthy feature: Decision tracking and reasoning transparency
 * 
 * Tracks and explains ALL adaptive system decisions:
 * - Why was this sandbox configuration chosen?
 * - What factors contributed to mastery/struggle updates?
 * - Why was this hint level selected?
 * - What led to behavioral interventions?
 * 
 * This provides:
 * 1. Transparency for educational institutions
 * 2. Debugging for system administrators
 * 3. Research data for learning scientists
 * 4. Strong patent claims (explainable AI)
 */

const mongoose = require('mongoose');

/**
 * DECISION RECORD SCHEMA
 * Stores complete reasoning for each system decision
 */
const decisionRecordSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  sessionId: { type: String, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  
  // === DECISION METADATA ===
  decisionType: {
    type: String,
    enum: [
      'sandbox_configuration',
      'hint_generation',
      'cognitive_update',
      'behavioral_intervention',
      'struggle_prediction',
      'risk_assessment'
    ],
    required: true
  },
  
  // === DECISION OUTCOME ===
  decision: {
    action: String, // What was decided
    value: mongoose.Schema.Types.Mixed, // The actual decision value/object
    confidence: Number // 0-1 confidence in decision
  },
  
  // === CONTRIBUTING FACTORS ===
  factors: [{
    name: String,
    value: mongoose.Schema.Types.Mixed,
    weight: Number, // 0-1 importance weight
    contribution: Number, // Numerical contribution to final decision
    description: String
  }],
  
  // === REASONING ===
  reasoning: {
    summary: String, // Human-readable explanation
    method: String, // 'rule-based', 'ml-model', 'hybrid'
    alternativesConsidered: [{
      action: String,
      score: Number,
      rejectionReason: String
    }]
  },
  
  // === CONTEXT ===
  context: {
    problemId: String,
    problemDifficulty: String,
    userMastery: Number,
    userStruggle: Number,
    userRisk: Number,
    timeOfDay: Number,
    sessionDuration: Number
  },
  
  // === OUTCOME TRACKING ===
  outcome: {
    tracked: { type: Boolean, default: false },
    success: Boolean, // Did the decision lead to positive outcome?
    actualValue: mongoose.Schema.Types.Mixed, // What actually happened
    accuracyScore: Number // 0-1 how accurate was the prediction
  }
});

const DecisionRecord = mongoose.model('DecisionRecord', decisionRecordSchema);

class ExplainabilityLayer {
  
  /**
   * PATENT-WORTHY: Record a sandbox configuration decision
   */
  static async recordSandboxDecision(userId, sessionId, config, cognitiveProfile, strugglePrediction, problemMetadata) {
    try {
      const factors = [];
      
      // Factor 1: User Mastery
      factors.push({
        name: 'user_mastery',
        value: cognitiveProfile.masteryScore,
        weight: 0.35,
        contribution: this._calculateMasteryContribution(cognitiveProfile.masteryScore),
        description: `User mastery level: ${(cognitiveProfile.masteryScore * 100).toFixed(0)}%`
      });
      
      // Factor 2: Current Struggle
      factors.push({
        name: 'current_struggle',
        value: cognitiveProfile.struggleIndex,
        weight: 0.25,
        contribution: this._calculateStruggleContribution(cognitiveProfile.struggleIndex),
        description: `Current struggle index: ${(cognitiveProfile.struggleIndex * 100).toFixed(0)}%`
      });
      
      // Factor 3: Risk Score
      factors.push({
        name: 'security_risk',
        value: cognitiveProfile.riskScore,
        weight: 0.20,
        contribution: this._calculateRiskContribution(cognitiveProfile.riskScore),
        description: `Security risk level: ${(cognitiveProfile.riskScore * 100).toFixed(0)}%`
      });
      
      // Factor 4: Struggle Prediction (if available)
      if (strugglePrediction) {
        factors.push({
          name: 'predicted_struggle',
          value: strugglePrediction.struggleProbability,
          weight: 0.15,
          contribution: strugglePrediction.struggleProbability * 0.15,
          description: `Predicted struggle: ${(strugglePrediction.struggleProbability * 100).toFixed(0)}%`
        });
      }
      
      // Factor 5: Problem Difficulty
      if (problemMetadata?.difficulty) {
        const diffValue = this._difficultyToNumeric(problemMetadata.difficulty);
        factors.push({
          name: 'problem_difficulty',
          value: problemMetadata.difficulty,
          weight: 0.05,
          contribution: diffValue * 0.05,
          description: `Problem difficulty: ${problemMetadata.difficulty}`
        });
      }
      
      const reasoning = this._generateSandboxReasoning(config, factors, cognitiveProfile);
      
      const record = new DecisionRecord({
        userId,
        sessionId,
        decisionType: 'sandbox_configuration',
        decision: {
          action: 'configure_sandbox',
          value: {
            cpuQuota: config.cpuQuota,
            memoryLimit: config.memoryLimit,
            executionTimeout: config.executionTimeout,
            loggingLevel: config.loggingLevel
          },
          confidence: 0.85
        },
        factors,
        reasoning,
        context: {
          problemId: problemMetadata?._id,
          problemDifficulty: problemMetadata?.difficulty,
          userMastery: cognitiveProfile.masteryScore,
          userStruggle: cognitiveProfile.struggleIndex,
          userRisk: cognitiveProfile.riskScore,
          timeOfDay: new Date().getHours()
        }
      });
      
      await record.save();
      return record;
      
    } catch (error) {
      console.error('[Explainability] Error recording sandbox decision:', error);
      return null;
    }
  }
  
  /**
   * PATENT-WORTHY: Record a cognitive profile update decision
   */
  static async recordCognitiveUpdate(userId, sessionId, oldProfile, newProfile, submissionData) {
    try {
      const factors = [];
      
      // Factor 1: Test Success
      const testSuccess = submissionData.testsPassed / submissionData.totalTests;
      factors.push({
        name: 'test_success_rate',
        value: testSuccess,
        weight: 0.40,
        contribution: testSuccess * 0.40,
        description: `${submissionData.testsPassed}/${submissionData.totalTests} tests passed`
      });
      
      // Factor 2: Problem Difficulty
      const diffValue = this._difficultyToNumeric(submissionData.difficulty);
      factors.push({
        name: 'problem_difficulty',
        value: submissionData.difficulty,
        weight: 0.25,
        contribution: diffValue * 0.25,
        description: `Problem difficulty: ${submissionData.difficulty}`
      });
      
      // Factor 3: Hints Used
      factors.push({
        name: 'hints_used',
        value: submissionData.hintsUsed,
        weight: 0.20,
        contribution: -submissionData.hintsUsed * 0.02, // Negative contribution
        description: `${submissionData.hintsUsed} hints requested`
      });
      
      // Factor 4: Time Taken
      const timeScore = this._calculateTimeScore(submissionData.timeTaken);
      factors.push({
        name: 'time_efficiency',
        value: submissionData.timeTaken,
        weight: 0.15,
        contribution: timeScore * 0.15,
        description: `Completed in ${Math.round(submissionData.timeTaken)}s`
      });
      
      const masteryChange = newProfile.masteryScore - oldProfile.masteryScore;
      const struggleChange = newProfile.struggleIndex - oldProfile.struggleIndex;
      
      const reasoning = {
        summary: `Mastery ${masteryChange >= 0 ? 'increased' : 'decreased'} by ${Math.abs(masteryChange * 100).toFixed(1)}% based on ${submissionData.solved ? 'successful' : 'failed'} submission.`,
        method: 'rule-based',
        alternativesConsidered: []
      };
      
      const record = new DecisionRecord({
        userId,
        sessionId,
        decisionType: 'cognitive_update',
        decision: {
          action: 'update_cognitive_profile',
          value: {
            masteryChange,
            struggleChange,
            newMastery: newProfile.masteryScore,
            newStruggle: newProfile.struggleIndex
          },
          confidence: 0.80
        },
        factors,
        reasoning,
        context: {
          problemId: submissionData.problemId,
          problemDifficulty: submissionData.difficulty,
          userMastery: newProfile.masteryScore,
          userStruggle: newProfile.struggleIndex,
          userRisk: newProfile.riskScore,
          timeOfDay: new Date().getHours()
        }
      });
      
      await record.save();
      return record;
      
    } catch (error) {
      console.error('[Explainability] Error recording cognitive update:', error);
      return null;
    }
  }
  
  /**
   * PATENT-WORTHY: Record a behavioral intervention decision
   */
  static async recordBehavioralIntervention(userId, sessionId, patterns, intervention) {
    try {
      const factors = patterns.map(pattern => ({
        name: pattern.type,
        value: pattern.confidence,
        weight: 0.5 / patterns.length, // Distribute evenly
        contribution: pattern.confidence * (0.5 / patterns.length),
        description: pattern.description
      }));
      
      const reasoning = {
        summary: `Detected ${patterns.length} behavioral pattern(s): ${patterns.map(p => p.type).join(', ')}. Recommending: ${intervention?.type || 'none'}`,
        method: 'rule-based',
        alternativesConsidered: []
      };
      
      const record = new DecisionRecord({
        userId,
        sessionId,
        decisionType: 'behavioral_intervention',
        decision: {
          action: intervention?.type || 'none',
          value: intervention,
          confidence: Math.max(...patterns.map(p => p.confidence))
        },
        factors,
        reasoning,
        context: {
          timeOfDay: new Date().getHours()
        }
      });
      
      await record.save();
      return record;
      
    } catch (error) {
      console.error('[Explainability] Error recording behavioral intervention:', error);
      return null;
    }
  }
  
  /**
   * PATENT-WORTHY: Record a struggle prediction
   */
  static async recordStrugglePrediction(userId, sessionId, prediction, problemMetadata) {
    try {
      const record = new DecisionRecord({
        userId,
        sessionId,
        decisionType: 'struggle_prediction',
        decision: {
          action: 'predict_struggle',
          value: {
            probability: prediction.struggleProbability,
            recommendation: prediction.recommendation.level
          },
          confidence: prediction.confidence
        },
        factors: prediction.factors,
        reasoning: {
          summary: prediction.recommendation.message,
          method: 'ml-model',
          alternativesConsidered: []
        },
        context: {
          problemId: problemMetadata?._id,
          problemDifficulty: problemMetadata?.difficulty,
          timeOfDay: new Date().getHours()
        }
      });
      
      await record.save();
      return record;
      
    } catch (error) {
      console.error('[Explainability] Error recording struggle prediction:', error);
      return null;
    }
  }
  
  /**
   * Get human-readable explanation for a decision
   */
  static async getDecisionExplanation(decisionId) {
    try {
      const record = await DecisionRecord.findById(decisionId);
      if (!record) return null;
      
      const explanation = {
        type: record.decisionType,
        decision: record.decision.action,
        summary: record.reasoning.summary,
        confidence: `${(record.decision.confidence * 100).toFixed(0)}%`,
        topFactors: record.factors
          .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
          .slice(0, 3)
          .map(f => ({
            name: f.name,
            description: f.description,
            impact: `${(Math.abs(f.contribution) * 100).toFixed(1)}%`
          })),
        timestamp: record.timestamp
      };
      
      return explanation;
      
    } catch (error) {
      console.error('[Explainability] Error getting explanation:', error);
      return null;
    }
  }
  
  /**
   * Get decision history for a user
   */
  static async getUserDecisionHistory(userId, limit = 20) {
    try {
      const records = await DecisionRecord.find({ userId })
        .sort({ timestamp: -1 })
        .limit(limit);
      
      return records.map(r => ({
        id: r._id,
        type: r.decisionType,
        action: r.decision.action,
        summary: r.reasoning.summary,
        confidence: r.decision.confidence,
        timestamp: r.timestamp
      }));
      
    } catch (error) {
      console.error('[Explainability] Error getting decision history:', error);
      return [];
    }
  }
  
  // === HELPER METHODS ===
  
  static _calculateMasteryContribution(mastery) {
    // Low mastery = more resources needed
    return (1 - mastery) * 0.35;
  }
  
  static _calculateStruggleContribution(struggle) {
    return struggle * 0.25;
  }
  
  static _calculateRiskContribution(risk) {
    return risk * 0.20;
  }
  
  static _calculateTimeScore(timeTaken) {
    // Fast = 1.0, slow = 0.0
    const optimalTime = 300; // 5 minutes
    return Math.max(0, 1 - (timeTaken / optimalTime) * 0.5);
  }
  
  static _difficultyToNumeric(difficulty) {
    const mapping = { 'easy': 0.3, 'medium': 0.6, 'hard': 0.9 };
    return mapping[difficulty] || 0.6;
  }
  
  static _generateSandboxReasoning(config, factors, profile) {
    let summary = `Sandbox configured with ${config.executionTimeout}ms timeout, ${config.memoryLimit}MB memory. `;
    
    // Explain why
    if (profile.masteryScore < 0.4) {
      summary += 'Generous resources provided due to low mastery level. ';
    } else if (profile.masteryScore > 0.7) {
      summary += 'Standard resources appropriate for experienced user. ';
    }
    
    if (profile.struggleIndex > 0.7) {
      summary += 'Extended timeout due to high struggle index. ';
    }
    
    if (profile.riskScore > 0.5) {
      summary += 'Enhanced security restrictions due to elevated risk. ';
    }
    
    return {
      summary,
      method: 'rule-based',
      alternativesConsidered: []
    };
  }
}

module.exports = { ExplainabilityLayer, DecisionRecord };

