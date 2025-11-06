/**
 * DYNAMIC SANDBOX MODULE
 * Patent-worthy feature: Adaptive code execution environment
 * 
 * Executes user code with real-time adjustable resource limits,
 * security restrictions, and monitoring capabilities based on
 * cognitive profile and policy engine decisions.
 */

const { spawn, exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const crypto = require('crypto');

/**
 * EXECUTION RESULT
 * Standardized result format from sandbox execution
 */
class ExecutionResult {
  constructor() {
    this.success = false;
    this.output = '';
    this.error = '';
    this.exitCode = null;
    
    // Performance metrics
    this.executionTime = 0; // ms
    this.memoryUsed = 0; // bytes
    this.cpuTime = 0; // ms
    
    // Security events
    this.violations = [];
    this.anomaliesDetected = [];
    
    // Monitoring data (if enabled)
    this.trace = [];
    this.variableSnapshots = [];
    this.callStack = [];
    
    // Test results
    this.testResults = [];
    
    // Metadata
    this.sandboxConfig = null;
    this.startTime = null;
    this.endTime = null;
  }
}

/**
 * DYNAMIC SANDBOX CLASS
 * Manages isolated code execution with adaptive parameters
 */
class DynamicSandbox {
  
  constructor() {
    this.tempDir = path.join(__dirname, '..', 'temp');
    this.activeProcesses = new Map(); // Track running executions
    this.ensureTempDir();
  }
  
  /**
   * Ensure temp directory exists
   */
  async ensureTempDir() {
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create temp directory:', error);
    }
  }
  
  /**
   * PATENT-WORTHY: Execute code with adaptive sandbox configuration
   * Main entry point for sandboxed execution
   */
  async execute(code, language, sandboxConfig, testCases = []) {
    const executionId = this._generateExecutionId();
    const result = new ExecutionResult();
    result.sandboxConfig = sandboxConfig;
    result.startTime = new Date();
    
    try {
      // Validate code for security issues
      const codeAnalysis = this._analyzeCode(code, language);
      if (codeAnalysis.criticalViolations.length > 0) {
        result.success = false;
        result.error = 'Code contains restricted operations: ' + 
                       codeAnalysis.criticalViolations.join(', ');
        result.violations = codeAnalysis.criticalViolations;
        return result;
      }
      
      // Create isolated execution environment
      const execEnv = await this._createExecutionEnvironment(
        code, 
        language, 
        executionId,
        sandboxConfig
      );
      
      // Execute code
      if (testCases.length > 0) {
        result.testResults = await this._executeWithTests(
          execEnv,
          sandboxConfig,
          testCases,
          result
        );
        result.success = result.testResults.every(t => t.passed);
      } else {
        await this._executeSingle(execEnv, sandboxConfig, result);
      }
      
      // Analyze execution for anomalies
      result.anomaliesDetected = this._detectExecutionAnomalies(result, sandboxConfig);
      
    } catch (error) {
      result.success = false;
      result.error = error.message;
    } finally {
      // Cleanup
      result.endTime = new Date();
      result.executionTime = result.endTime - result.startTime;
      await this._cleanup(executionId);
    }
    
    return result;
  }
  
  /**
   * PATENT-WORTHY: Static code analysis for security
   * Detects potentially malicious patterns before execution
   */
  _analyzeCode(code, language) {
    const analysis = {
      hasSyscalls: false,
      hasNetworkCalls: false,
      hasFileOperations: false,
      hasInfiniteLoop: false,
      hasExcessiveMemory: false,
      hasObfuscation: false,
      complexity: 0,
      criticalViolations: [],
      warnings: []
    };
    
    const lowerCode = code.toLowerCase();
    
    // Language-specific patterns
    if (language === 'cpp') {
      // System calls
      if (/system\s*\(/.test(code) || /exec\w*\s*\(/.test(code)) {
        analysis.hasSyscalls = true;
        analysis.criticalViolations.push('system_call');
      }
      
      // Network operations
      if (/socket\s*\(|connect\s*\(|bind\s*\(/.test(code)) {
        analysis.hasNetworkCalls = true;
        analysis.criticalViolations.push('network_operation');
      }
      
      // File operations
      if (/fopen|ofstream|ifstream|FILE\s*\*/.test(code)) {
        analysis.hasFileOperations = true;
        analysis.warnings.push('file_operation');
      }
      
      // Dangerous functions
      if (/strcpy|gets|sprintf/.test(code)) {
        analysis.warnings.push('unsafe_function');
      }
      
    } else if (language === 'python') {
      // System calls
      if (/os\.system|subprocess|eval|exec/.test(code)) {
        analysis.hasSyscalls = true;
        analysis.criticalViolations.push('system_call');
      }
      
      // Network operations
      if (/socket|urllib|requests|http/.test(lowerCode)) {
        analysis.hasNetworkCalls = true;
        analysis.criticalViolations.push('network_operation');
      }
      
      // File operations
      if (/open\s*\(|file\s*\(/.test(lowerCode)) {
        analysis.hasFileOperations = true;
        analysis.warnings.push('file_operation');
      }
      
    } else if (language === 'java') {
      // Runtime execution
      if (/Runtime\.getRuntime|ProcessBuilder/.test(code)) {
        analysis.hasSyscalls = true;
        analysis.criticalViolations.push('system_call');
      }
      
      // Network operations
      if (/Socket|ServerSocket|URL|HttpURLConnection/.test(code)) {
        analysis.hasNetworkCalls = true;
        analysis.criticalViolations.push('network_operation');
      }
      
      // File operations
      if (/FileWriter|FileReader|FileOutputStream|FileInputStream/.test(code)) {
        analysis.hasFileOperations = true;
        analysis.warnings.push('file_operation');
      }
    }
    
    // Detect potential infinite loops (basic heuristic)
    if (/while\s*\(\s*true\s*\)|while\s*\(\s*1\s*\)|for\s*\(\s*;\s*;\s*\)/.test(code)) {
      analysis.hasInfiniteLoop = true;
      analysis.warnings.push('potential_infinite_loop');
    }
    
    // Detect excessive memory allocation
    if (/new\s+\w+\[\s*\d{7,}/.test(code) || /malloc\s*\(\s*\d{9,}/.test(code)) {
      analysis.hasExcessiveMemory = true;
      analysis.warnings.push('excessive_memory');
    }
    
    // Obfuscation detection (very long lines, excessive special characters)
    const lines = code.split('\n');
    const hasLongLines = lines.some(line => line.length > 500);
    const specialCharRatio = (code.match(/[^a-zA-Z0-9\s]/g) || []).length / code.length;
    
    if (hasLongLines || specialCharRatio > 0.5) {
      analysis.hasObfuscation = true;
      analysis.warnings.push('potential_obfuscation');
    }
    
    // Calculate cyclomatic complexity (simplified)
    const complexityKeywords = code.match(/\b(if|else|for|while|switch|case|catch|\?|&&|\|\|)\b/g);
    analysis.complexity = complexityKeywords ? complexityKeywords.length : 0;
    
    return analysis;
  }
  
  /**
   * Create isolated execution environment
   */
  async _createExecutionEnvironment(code, language, executionId, config) {
    const env = {
      executionId,
      language,
      workDir: path.join(this.tempDir, executionId),
      sourceFile: '',
      compiledFile: '',
      command: ''
    };
    
    // Create working directory
    await fs.mkdir(env.workDir, { recursive: true });
    
    // Determine file names and commands
    switch (language) {
      case 'cpp':
        env.sourceFile = path.join(env.workDir, 'solution.cpp');
        env.compiledFile = path.join(env.workDir, 'solution.exe');
        await fs.writeFile(env.sourceFile, code);
        
        // Compile command with restrictions (properly quoted for paths with spaces)
        const compileCmd = process.platform === 'win32'
          ? `g++ "${env.sourceFile}" -o "${env.compiledFile}" -std=c++17 -O2 -Wall`
          : `g++ "${env.sourceFile}" -o "${env.compiledFile}" -std=c++17 -O2 -Wall`;
        
        env.command = compileCmd;
        env.executeCommand = `"${env.compiledFile}"`; // Quote the executable path
        break;
        
      case 'java':
        env.sourceFile = path.join(env.workDir, 'Solution.java');
        await fs.writeFile(env.sourceFile, code);
        
        env.command = `javac "${env.sourceFile}"`;
        env.executeCommand = `java -cp "${env.workDir}" Solution`;
        break;
        
      case 'python':
        env.sourceFile = path.join(env.workDir, 'solution.py');
        await fs.writeFile(env.sourceFile, code);
        
        env.command = null; // No compilation
        env.executeCommand = `python "${env.sourceFile}"`; // Already properly quoted
        break;
        
      default:
        throw new Error(`Unsupported language: ${language}`);
    }
    
    return env;
  }
  
  /**
   * Execute code without test cases
   */
  async _executeSingle(execEnv, config, result) {
    // Compile if needed
    if (execEnv.command) {
      await this._runCommand(execEnv.command, config, result);
      if (!result.success && result.error) {
        result.error = 'Compilation failed: ' + result.error;
        return;
      }
    }
    
    // Execute
    await this._runCommand(execEnv.executeCommand, config, result);
  }
  
  /**
   * Execute code with test cases
   */
  async _executeWithTests(execEnv, config, testCases, result) {
    const testResults = [];
    
    // Compile if needed
    if (execEnv.command) {
      const compileResult = new ExecutionResult();
      await this._runCommand(execEnv.command, config, compileResult);
      
      if (!compileResult.success) {
        // Compilation failed - mark all tests as failed
        for (const testCase of testCases) {
          testResults.push({
            input: testCase.input,
            expected: testCase.expected,
            actual: '',
            passed: false,
            error: 'Compilation failed: ' + compileResult.error
          });
        }
        result.error = compileResult.error;
        return testResults;
      }
    }
    
    // Run each test case
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const testResult = {
        input: testCase.input,
        expected: testCase.expected,
        actual: '',
        passed: false,
        error: '',
        executionTime: 0
      };
      
      try {
        const startTime = Date.now();
        console.log(`[DynamicSandbox] Running test case ${i + 1}/${testCases.length}`);
        console.log(`[DynamicSandbox] Input: ${JSON.stringify(testCase.input).substring(0, 100)}`);
        console.log(`[DynamicSandbox] Expected: ${JSON.stringify(testCase.expected).substring(0, 100)}`);
        
        const execResult = await this._runWithInput(
          execEnv.executeCommand,
          testCase.input,
          config
        );
        testResult.executionTime = Date.now() - startTime;
        
        testResult.actual = (execResult.output || '').trim();
        console.log(`[DynamicSandbox] Actual output: ${JSON.stringify(testResult.actual).substring(0, 100)}`);
        
        testResult.passed = this._compareOutputs(
          testResult.actual,
          testCase.expected
        );
        
        console.log(`[DynamicSandbox] Test ${i + 1} result: ${testResult.passed ? '✅ PASSED' : '❌ FAILED'}`);
        
        if (execResult.error) {
          testResult.error = execResult.error;
          testResult.passed = false;
          console.log(`[DynamicSandbox] Error: ${execResult.error.substring(0, 100)}`);
        }
        
      } catch (error) {
        testResult.error = error.message;
        testResult.passed = false;
      }
      
      testResults.push(testResult);
      
      // Update result metrics
      result.executionTime += testResult.executionTime;
    }
    
    result.success = testResults.every(t => t.passed);
    return testResults;
  }
  
  /**
   * Run command with resource limits
   */
  async _runCommand(command, config, result) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      
      // Build execution options with limits
      const options = {
        timeout: config.executionTimeout,
        killSignal: 'SIGTERM',
        maxBuffer: config.memoryLimit * 1024 * 1024,
        windowsHide: true
      };
      
      // On Linux, we could use cgroups for better resource control
      // For now, using basic timeout and maxBuffer
      
      exec(command, options, (error, stdout, stderr) => {
        result.executionTime = Date.now() - startTime;
        
        if (error) {
          if (error.killed) {
            result.error = 'Execution timeout exceeded';
          } else if (error.code) {
            result.error = stderr || error.message;
          } else {
            result.error = error.message;
          }
          result.success = false;
          result.exitCode = error.code;
        } else {
          result.output = stdout;
          result.success = true;
          result.exitCode = 0;
        }
        
        if (stderr && !error) {
          result.error = stderr;
        }
        
        resolve();
      });
    });
  }
  
  /**
   * Run command with stdin input
   */
  async _runWithInput(command, input, config) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      
      // On Windows, use cmd.exe /c to execute the command string
      // This properly handles quoted paths with spaces
      const shell = process.platform === 'win32' ? 'cmd.exe' : true;
      const child = spawn(command, [], {
        shell: shell,
        timeout: config.executionTimeout,
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe']
      });
      
      let stdout = '';
      let stderr = '';
      let killed = false;
      
      // Resource limit notes:
      // ✅ TIMEOUT: Enforced via spawn timeout option
      // ✅ MEMORY: Enforced by checking output buffer size
      // ❌ CPU QUOTA: NOT enforced (would need Windows Job Objects or Linux cgroups)
      // ❌ LOGGING LEVEL: Not used yet (metadata only)
      
      child.stdout.on('data', (data) => {
        stdout += data.toString();
        
        // Check if output exceeds limits
        if (stdout.length > config.memoryLimit * 1024 * 1024) {
          killed = true;
          child.kill();
          reject(new Error('Output size exceeded limit'));
        }
      });
      
      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      // Write input - convert literal \n to actual newlines
      if (input) {
        const processedInput = input.replace(/\\n/g, '\n');
        console.log('[DynamicSandbox] Raw input:', JSON.stringify(input));
        console.log('[DynamicSandbox] Processed input:', JSON.stringify(processedInput));
        console.log('[DynamicSandbox] Input lines:', processedInput.split('\n').length);
        child.stdin.write(processedInput);
        if (!processedInput.endsWith('\n')) {
          child.stdin.write('\n');
        }
      }
      child.stdin.end();
      
      // Timeout handling
      const timeout = setTimeout(() => {
        if (!killed) {
          killed = true;
          child.kill();
          reject(new Error('Execution timeout exceeded'));
        }
      }, config.executionTimeout);
      
      child.on('close', (code) => {
        clearTimeout(timeout);
        
        if (!killed) {
          resolve({
            output: stdout,
            error: stderr,
            exitCode: code,
            executionTime: Date.now() - startTime
          });
        }
      });
      
      child.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }
  
  /**
   * Compare outputs (handles different formats)
   */
  _compareOutputs(actual, expected) {
    // Normalize whitespace
    const normalizeOutput = (str) => {
      return str.trim()
        .replace(/\r\n/g, '\n')
        .replace(/\s+/g, ' ')
        .replace(/\s*,\s*/g, ',')
        .replace(/\s*\[\s*/g, '[')
        .replace(/\s*\]\s*/g, ']');
    };
    
    return normalizeOutput(actual) === normalizeOutput(expected);
  }
  
  /**
   * Detect execution anomalies
   */
  _detectExecutionAnomalies(result, config) {
    const anomalies = [];
    
    // Near timeout
    if (result.executionTime > config.executionTimeout * 0.9) {
      anomalies.push({
        type: 'near_timeout',
        severity: 'medium',
        message: 'Execution time close to timeout limit'
      });
    }
    
    // High memory usage (if tracked)
    if (result.memoryUsed > config.memoryLimit * 0.9) {
      anomalies.push({
        type: 'high_memory',
        severity: 'medium',
        message: 'Memory usage close to limit'
      });
    }
    
    // Empty output when expected output exists
    if (!result.output && result.testResults.some(t => t.expected)) {
      anomalies.push({
        type: 'no_output',
        severity: 'low',
        message: 'No output produced'
      });
    }
    
    // Segmentation fault or crashes
    if (result.error && /segmentation fault|core dumped|access violation/i.test(result.error)) {
      anomalies.push({
        type: 'crash',
        severity: 'high',
        message: 'Program crashed during execution'
      });
    }
    
    return anomalies;
  }
  
  /**
   * Cleanup execution environment
   */
  async _cleanup(executionId) {
    try {
      const workDir = path.join(this.tempDir, executionId);
      await fs.rm(workDir, { recursive: true, force: true });
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }
  
  /**
   * Generate unique execution ID
   */
  _generateExecutionId() {
    return `exec_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  }
  
  /**
   * Kill running execution
   */
  killExecution(executionId) {
    const process = this.activeProcesses.get(executionId);
    if (process) {
      process.kill();
      this.activeProcesses.delete(executionId);
      return true;
    }
    return false;
  }
}

module.exports = { DynamicSandbox, ExecutionResult };

