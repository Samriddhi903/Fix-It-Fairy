/**
 * POLICY ENGINE
 * Patent-worthy feature: Cognitive-driven adaptive sandbox configuration
 * 
 * Maps user cognitive profiles to dynamic sandbox parameters using
 * rule-based policies with hysteresis to prevent rapid oscillation.
 */

const { CognitiveModel } = require('./CognitiveModel');
const { StrugglePredictor } = require('./StrugglePredictor');

/**
 * SANDBOX CONFIGURATION SCHEMA
 * Defines all controllable parameters of the execution environment
 */
class SandboxConfig {
  constructor() {
    // Resource limits
    this.cpuQuota = 50; // percentage: 10-100
    this.memoryLimit = 256; // MB: 128-512
    this.executionTimeout = 10000; // ms: 5000-30000
    this.diskQuota = 10; // MB: 5-50
    
    // Security restrictions
    this.allowNetworkAccess = false;
    this.allowFileSystem = false;
    this.allowSyscalls = ['read', 'write', 'exit']; // whitelist
    this.allowedLibraries = ['stdio', 'stdlib', 'string', 'vector', 'algorithm'];
    
    // Monitoring & logging
    this.loggingLevel = 'normal'; // 'minimal', 'normal', 'verbose', 'debug'
    this.enableProfiler = false;
    this.snapshotInterval = 1000; // ms between state snapshots
    this.enableMemoryTracking = true;
    this.enableCPUTracking = true;
    
    // Instrumentation
    this.enableStepTracing = false; // line-by-line execution tracking
    this.enableVariableTracking = false; // track variable values
    this.enableCallStackTracking = false;
    
    // Intervention settings
    this.earlyTerminationOnAnomaly = true;
    this.autoHintOnTimeout = false;
    this.enableInteractiveDebugging = false;
    
    // Sandboxing method (extensible)
    this.isolationLevel = 'process'; // 'process', 'container', 'vm'
    this.useSeccomp = true; // syscall filtering (Linux)
    this.useCgroups = true; // resource limiting (Linux)
  }
}

/**
 * POLICY ENGINE CLASS
 * Core decision-making logic for adaptive sandbox configuration
 */
class PolicyEngine {
  
  constructor() {
    // Hysteresis thresholds to prevent rapid policy changes
    // Reduced for better responsiveness
    this.hysteresis = {
      mastery: 0.08,     // Must change by 8% to trigger policy update
      struggle: 0.12,    // Must change by 12% to trigger policy update
      risk: 0.15
    };
    
    // Cache for recent configurations to detect changes
    this.configCache = new Map();
  }
  
  /**
   * PATENT-WORTHY: Generate sandbox configuration from cognitive profile
   * This is the core adaptive algorithm
   */
  async getSandboxConfig(userId, problemMetadata, context = {}) {
    // Get user's cognitive profile
    const profile = await CognitiveModel.getOrCreateProfile(userId);
    
    // 🎯 PATENT-WORTHY: Predict struggle probability BEFORE execution
    const strugglePrediction = await StrugglePredictor.predictStruggle(userId, problemMetadata);
    
    if (strugglePrediction.struggleProbability > 0.6) {
      console.log('[PolicyEngine] 🔮 Predicted struggle:', 
                  (strugglePrediction.struggleProbability * 100).toFixed(0) + '%',
                  '- Recommendation:', strugglePrediction.recommendation.level);
    }
    
    // Initialize configuration
    const config = new SandboxConfig();
    
    // === RESOURCE ALLOCATION BASED ON MASTERY & STRUGGLE ===
    
    // Low mastery → More resources for exploration
    // High mastery → Standard resources
    if (profile.masteryScore < 0.4) {
      config.cpuQuota = 80;
      config.memoryLimit = 384;
      config.executionTimeout = 15000;
    } else if (profile.masteryScore < 0.7) {
      config.cpuQuota = 60;
      config.memoryLimit = 256;
      config.executionTimeout = 10000;
    } else {
      config.cpuQuota = 50;
      config.memoryLimit = 256;
      config.executionTimeout = 8000;
    }
    
    // 🎯 PATENT-WORTHY: Apply predictive adjustments PROACTIVELY
    if (strugglePrediction.recommendation.sandboxAdjustments) {
      const adj = strugglePrediction.recommendation.sandboxAdjustments;
      
      if (adj.increaseTimeout) {
        config.executionTimeout += adj.increaseTimeout;
        console.log('[PolicyEngine] 🔮 Predictive adjustment: +', adj.increaseTimeout, 'ms timeout');
      }
      
      if (adj.enableAutoHint) {
        config.autoHintOnTimeout = true;
        console.log('[PolicyEngine] 🔮 Predictive adjustment: Auto-hints enabled');
      }
      
      if (adj.enableStepTracing) {
        config.enableStepTracing = true;
        config.loggingLevel = 'debug';
      }
    }
    
    // High struggle → Slower execution for better monitoring
    if (profile.struggleIndex > 0.7) {
      config.cpuQuota = Math.max(30, config.cpuQuota - 20);
      config.executionTimeout += 5000;
      config.snapshotInterval = 500; // More frequent snapshots
      config.autoHintOnTimeout = true;
    }
    
    // === SECURITY RESTRICTIONS BASED ON RISK SCORE ===
    
    if (profile.riskScore < 0.2) {
      // Low risk - relaxed sandbox
      config.allowFileSystem = true; // Read-only access
      config.allowedLibraries.push('fstream', 'sstream', 'map', 'set', 'queue', 'stack');
      config.useSeccomp = false;
    } else if (profile.riskScore < 0.5) {
      // Medium risk - standard sandbox
      config.allowFileSystem = false;
      config.allowedLibraries = ['stdio', 'stdlib', 'string', 'vector', 'algorithm'];
      config.useSeccomp = true;
    } else {
      // High risk - strict sandbox
      config.allowFileSystem = false;
      config.allowNetworkAccess = false;
      config.allowSyscalls = ['read', 'write', 'exit', 'brk'];
      config.earlyTerminationOnAnomaly = true;
      config.useSeccomp = true;
      config.isolationLevel = 'container'; // Stronger isolation
    }
    
    // === MONITORING BASED ON COGNITIVE STATE ===
    
    // High struggle → More verbose monitoring for hints
    if (profile.struggleIndex > 0.6) {
      config.loggingLevel = 'verbose';
      config.enableStepTracing = true;
      config.enableVariableTracking = true;
      config.enableCallStackTracking = true;
    } else if (profile.struggleIndex > 0.3) {
      config.loggingLevel = 'normal';
      config.enableStepTracing = false;
      config.enableVariableTracking = true;
    } else {
      config.loggingLevel = 'minimal';
      config.enableStepTracing = false;
      config.enableVariableTracking = false;
    }
    
    // Low hint efficiency → Enable more tracking to generate better hints
    if (profile.hintEfficiency < 0.3 && profile.totalHintsRequested > 5) {
      config.enableStepTracing = true;
      config.enableVariableTracking = true;
      config.enableCallStackTracking = true;
    }
    
    // === PROBLEM-SPECIFIC ADJUSTMENTS ===
    
    if (problemMetadata) {
      // Adjust for problem difficulty
      if (problemMetadata.difficulty === 'hard') {
        config.executionTimeout += 5000;
        config.memoryLimit = Math.min(512, config.memoryLimit + 128);
      } else if (problemMetadata.difficulty === 'easy') {
        config.executionTimeout = Math.max(5000, config.executionTimeout - 2000);
      }
      
      // Adjust for problem type
      if (problemMetadata.topic === 'dynamicProgramming' || 
          problemMetadata.topic === 'graphs') {
        config.memoryLimit = Math.min(512, config.memoryLimit + 128);
        config.executionTimeout += 3000;
      }
      
      // Graph problems might need more memory
      if (problemMetadata.requiresLargeDataStructures) {
        config.memoryLimit = 512;
      }
    }
    
    // === CONTEXT-BASED ADJUSTMENTS ===
    
    if (context.isRetry && context.previousAttempts > 3) {
      // Multiple retries → Provide more help
      config.autoHintOnTimeout = true;
      config.enableStepTracing = true;
      config.executionTimeout += 5000;
    }
    
    if (context.hintsUsedInSession > 5) {
      // Many hints used → Enable detailed tracking
      config.loggingLevel = 'verbose';
      config.enableStepTracing = true;
    }
    
    // === HYSTERESIS CHECK ===
    
    const cachedConfig = this.configCache.get(userId);
    if (cachedConfig) {
      const shouldUpdate = this._checkHysteresis(cachedConfig, config, profile);
      if (!shouldUpdate) {
        // Return cached config to prevent oscillation
        return cachedConfig;
      }
    }
    
    // Cache new configuration
    this.configCache.set(userId, config);
    
    // Add metadata
    config.generatedAt = new Date();
    config.userId = userId;
    config.profileSnapshot = {
      mastery: profile.masteryScore,
      struggle: profile.struggleIndex,
      risk: profile.riskScore
    };
    
    console.log(`[PolicyEngine] 🎯 Generated sandbox config - Timeout: ${config.executionTimeout}ms, Memory: ${config.memoryLimit}MB, CPU: ${config.cpuQuota}%, Logging: ${config.loggingLevel}`);
    console.log(`[PolicyEngine] 📊 Profile snapshot - Mastery: ${profile.masteryScore.toFixed(3)}, Struggle: ${profile.struggleIndex.toFixed(3)}, Risk: ${profile.riskScore.toFixed(3)}`);
    
    return config;
  }
  
  /**
   * Check if configuration should update based on hysteresis thresholds
   */
  _checkHysteresis(oldConfig, newConfig, profile) {
    // If risk changed significantly, always update
    if (!oldConfig.profileSnapshot) {
      console.log('[PolicyEngine] No cached profile, will update');
      return true;
    }
    
    const masteryDelta = Math.abs(profile.masteryScore - oldConfig.profileSnapshot.mastery);
    const struggleDelta = Math.abs(profile.struggleIndex - oldConfig.profileSnapshot.struggle);
    const riskDelta = Math.abs(profile.riskScore - oldConfig.profileSnapshot.risk);
    
    console.log(`[PolicyEngine] Hysteresis check - Mastery Δ${masteryDelta.toFixed(3)} (need ${this.hysteresis.mastery}), Struggle Δ${struggleDelta.toFixed(3)} (need ${this.hysteresis.struggle}), Risk Δ${riskDelta.toFixed(3)} (need ${this.hysteresis.risk})`);
    
    // Check if any metric exceeded hysteresis threshold
    if (masteryDelta > this.hysteresis.mastery) {
      console.log('[PolicyEngine] ✅ Mastery changed enough, updating config');
      return true;
    }
    if (struggleDelta > this.hysteresis.struggle) {
      console.log('[PolicyEngine] ✅ Struggle changed enough, updating config');
      return true;
    }
    if (riskDelta > this.hysteresis.risk) {
      console.log('[PolicyEngine] ✅ Risk changed enough, updating config');
      return true;
    }
    
    // Check time since last update (force update after 30 minutes)
    const timeSinceUpdate = Date.now() - oldConfig.generatedAt.getTime();
    if (timeSinceUpdate > 30 * 60 * 1000) {
      console.log('[PolicyEngine] ✅ Config too old (30+ min), forcing update');
      return true;
    }
    
    console.log('[PolicyEngine] ❌ Changes too small, using cached config');
    return false;
  }
  
  /**
   * Generate sandbox configuration as command-line arguments
   * For use with execution engines
   */
  static generateCommandLineArgs(config) {
    const args = [];
    
    // CPU limit
    args.push(`--cpu-quota=${config.cpuQuota}`);
    
    // Memory limit
    args.push(`--memory-limit=${config.memoryLimit}M`);
    
    // Timeout
    args.push(`--timeout=${config.executionTimeout}`);
    
    // Network restrictions
    if (!config.allowNetworkAccess) {
      args.push('--no-network');
    }
    
    // Filesystem restrictions
    if (!config.allowFileSystem) {
      args.push('--no-filesystem');
    }
    
    // Logging
    args.push(`--log-level=${config.loggingLevel}`);
    
    // Profiling
    if (config.enableProfiler) {
      args.push('--enable-profiler');
    }
    
    return args;
  }
  
  /**
   * Get human-readable explanation of sandbox policy
   */
  static explainPolicy(config) {
    const explanation = {
      resourceAllocation: '',
      securityLevel: '',
      monitoring: '',
      reasoning: []
    };
    
    // Resource explanation
    if (config.cpuQuota >= 80) {
      explanation.resourceAllocation = 'High resources allocated for learning and exploration';
      explanation.reasoning.push('Your current level benefits from more compute time to experiment');
    } else if (config.cpuQuota >= 60) {
      explanation.resourceAllocation = 'Standard resources allocated';
    } else {
      explanation.resourceAllocation = 'Limited resources for focused execution';
    }
    
    // Security explanation
    if (config.isolationLevel === 'container') {
      explanation.securityLevel = 'High security isolation active';
      explanation.reasoning.push('Enhanced security measures for your protection');
    } else if (config.useSeccomp) {
      explanation.securityLevel = 'Standard security isolation';
    } else {
      explanation.securityLevel = 'Relaxed security for advanced users';
    }
    
    // Monitoring explanation
    if (config.enableStepTracing) {
      explanation.monitoring = 'Detailed execution tracking enabled';
      explanation.reasoning.push('We\'re tracking your code execution to provide better hints');
    } else if (config.loggingLevel === 'verbose') {
      explanation.monitoring = 'Enhanced monitoring active';
    } else {
      explanation.monitoring = 'Standard monitoring';
    }
    
    return explanation;
  }
  
  /**
   * PATENT-WORTHY: Dynamic policy adjustment during execution
   * Allows real-time sandbox modification based on runtime behavior
   */
  async adjustPolicyDuringExecution(userId, executionMetrics) {
    const profile = await CognitiveModel.getOrCreateProfile(userId);
    const currentConfig = this.configCache.get(userId) || new SandboxConfig();
    
    let adjusted = false;
    const adjustments = [];
    
    // If execution is taking very long, extend timeout
    if (executionMetrics.elapsedTime > currentConfig.executionTimeout * 0.8) {
      if (profile.struggleIndex > 0.5) {
        currentConfig.executionTimeout += 5000;
        adjusted = true;
        adjustments.push('Extended timeout due to complexity');
      }
    }
    
    // If memory usage is high but not problematic, allow more
    if (executionMetrics.memoryUsed > currentConfig.memoryLimit * 0.9) {
      if (executionMetrics.memoryUsed < 512 * 1024 * 1024 && profile.riskScore < 0.5) {
        currentConfig.memoryLimit += 128;
        adjusted = true;
        adjustments.push('Increased memory limit for complex problem');
      }
    }
    
    // If detecting anomalous behavior, tighten restrictions
    if (executionMetrics.anomalyDetected) {
      currentConfig.loggingLevel = 'debug';
      currentConfig.enableStepTracing = true;
      currentConfig.earlyTerminationOnAnomaly = true;
      adjusted = true;
      adjustments.push('Enhanced monitoring due to unusual behavior');
    }
    
    if (adjusted) {
      this.configCache.set(userId, currentConfig);
    }
    
    return {
      adjusted,
      config: currentConfig,
      adjustments
    };
  }
  
  /**
   * Get recommended policy for new users
   */
  static getDefaultPolicy() {
    const config = new SandboxConfig();
    
    // New users get:
    // - Moderate resources
    // - Standard security
    // - Normal monitoring
    config.cpuQuota = 60;
    config.memoryLimit = 256;
    config.executionTimeout = 10000;
    config.loggingLevel = 'normal';
    config.enableVariableTracking = true;
    
    return config;
  }
  
  /**
   * Compare two configurations
   */
  static compareConfigs(config1, config2) {
    const differences = [];
    
    const keys = ['cpuQuota', 'memoryLimit', 'executionTimeout', 'loggingLevel', 
                  'allowNetworkAccess', 'allowFileSystem', 'isolationLevel'];
    
    for (const key of keys) {
      if (config1[key] !== config2[key]) {
        differences.push({
          parameter: key,
          oldValue: config1[key],
          newValue: config2[key]
        });
      }
    }
    
    return differences;
  }
  
  /**
   * Validate configuration safety
   */
  static validateConfig(config) {
    const errors = [];
    
    // Validate resource limits
    if (config.cpuQuota < 10 || config.cpuQuota > 100) {
      errors.push('CPU quota must be between 10 and 100');
    }
    
    if (config.memoryLimit < 64 || config.memoryLimit > 1024) {
      errors.push('Memory limit must be between 64MB and 1GB');
    }
    
    if (config.executionTimeout < 1000 || config.executionTimeout > 60000) {
      errors.push('Execution timeout must be between 1s and 60s');
    }
    
    // Validate security settings
    if (config.allowNetworkAccess && config.riskScore > 0.5) {
      errors.push('Network access should not be allowed for high-risk users');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = { PolicyEngine, SandboxConfig };

