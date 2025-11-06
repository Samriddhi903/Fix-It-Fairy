import React, { useState, useEffect } from "react";
import { ArrowLeft, Target, Play, RotateCcw, Code, Zap, Clock, Cpu, Search, BookOpen, HelpCircle, ChevronRight, ChevronDown, Brain, Eye, Layers, CheckCircle, XCircle } from "lucide-react";
import VisualizerPointer from "../components/VisualizerPointer";

const ValidParentheses = ({ navigate }) => {
  const [input, setInput] = useState("()[]{}");
  const [stack, setStack] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [isValid, setIsValid] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [currentExplanation, setCurrentExplanation] = useState("");
  const [matchedPairs, setMatchedPairs] = useState([]);

  const resetAnimation = () => {
    setStack([]);
    setCurrentIndex(0);
    setIsPlaying(false);
    setIsValid(null);
    setIsComplete(false);
    setCurrentExplanation("");
    setMatchedPairs([]);
  };

  const explanations = {
    opening: "🔓 Opening bracket - Push onto stack to wait for its closing match",
    closing: "🔒 Closing bracket - Check if it matches the top of stack",
    match: "✅ Match found - Remove the opening bracket from stack",
    mismatch: "❌ Mismatch - Different bracket types can't match",
    empty: "⚠️ Empty stack - Closing bracket without opening pair"
  };

  const startAnimation = () => {
    resetAnimation();
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && currentIndex < input.length) {
      const timer = setTimeout(() => {
        const char = input[currentIndex];
        const newStack = [...stack];
        const newMatchedPairs = [...matchedPairs];

        if (char === '(' || char === '{' || char === '[') {
          newStack.push({ char, index: currentIndex });
          setStack(newStack);
          setCurrentExplanation(explanations.opening);
        } else {
          if (newStack.length === 0) {
            setIsValid(false);
            setIsPlaying(false);
            setIsComplete(true);
            setCurrentExplanation(explanations.empty);
            return;
          }

          const top = newStack[newStack.length - 1];
          if ((char === ')' && top.char === '(') ||
              (char === '}' && top.char === '{') ||
              (char === ']' && top.char === '[')) {
            newStack.pop();
            setStack(newStack);
            newMatchedPairs.push({ open: top.index, close: currentIndex });
            setMatchedPairs(newMatchedPairs);
            setCurrentExplanation(explanations.match);
          } else {
            setIsValid(false);
            setIsPlaying(false);
            setIsComplete(true);
            setCurrentExplanation(explanations.mismatch);
            return;
          }
        }

        const nextIndex = currentIndex + 1;
        if (nextIndex >= input.length) {
          setIsValid(newStack.length === 0);
          setIsPlaying(false);
          setIsComplete(true);
          setCurrentExplanation(newStack.length === 0 ? "✅ All brackets matched perfectly!" : "❌ Unmatched opening brackets remain");
        } else {
          setCurrentIndex(nextIndex);
        }
      }, speed);
      return () => clearTimeout(timer);
    }
  }, [isPlaying, currentIndex, input, stack, speed, matchedPairs]);

  const generateNewInput = () => {
    const examples = ["()", "()[]{}", "(]", "([)]", "{[]}", ""];
    const randomExample = examples[Math.floor(Math.random() * examples.length)];
    setInput(randomExample);
    resetAnimation();
  };

  const getBracketColor = (bracket) => {
    switch (bracket) {
      case '(': case ')': return 'text-blue-400';
      case '{': case '}': return 'text-green-400';
      case '[': case ']': return 'text-yellow-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,197,94,0.1),transparent_50%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto mb-8 relative z-10">
        <button
          onClick={() => navigate('stack')}
          className="flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 mb-6 group cursor-pointer bg-gray-800/50 hover:bg-gray-700/50 px-4 py-2 rounded-xl backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/50"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-300" />
          Back to Stack Problems
        </button>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative">
              <Layers className="h-16 w-16 text-green-400 animate-pulse" />
              <CheckCircle className="h-6 w-6 text-emerald-400 absolute -top-2 -right-2 animate-bounce" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 animate-gradient-x">
              Valid Parentheses
            </h1>
          </div>
          <p className="text-gray-300 text-xl max-w-3xl mx-auto leading-relaxed">
            Validate bracket matching using stack data structure
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-yellow-400" />
              <span className="text-yellow-400 font-semibold">LeetCode #20 - Easy</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-400" />
              <span className="text-blue-400 font-semibold">Stack Technique</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-2 space-y-6">
          {/* Educational Panel */}
          <div className="bg-gradient-to-r from-green-900/30 to-blue-900/30 rounded-2xl p-6 border border-green-800/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-green-400" />
                Learning Objectives
              </h3>
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="flex items-center gap-2 px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition-colors"
              >
                {showExplanation ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                {showExplanation ? "Hide" : "Show"} Details
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">1</div>
                <div>
                  <div className="font-semibold text-white">Stack Data Structure</div>
                  <div className="text-sm text-gray-300">LIFO principle for bracket matching</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">2</div>
                <div>
                  <div className="font-semibold text-white">Bracket Validation</div>
                  <div className="text-sm text-gray-300">Ensure proper opening/closing pairs</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">3</div>
                <div>
                  <div className="font-semibold text-white">Single Pass Algorithm</div>
                  <div className="text-sm text-gray-300">Process string in one iteration</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">4</div>
                <div>
                  <div className="font-semibold text-white">Edge Case Handling</div>
                  <div className="text-sm text-gray-300">Empty stack and mismatched types</div>
                </div>
              </div>
            </div>

            {showExplanation && (
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  <Eye className="h-5 w-5 text-green-400" />
                  How the Algorithm Works
                </h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <p>• <strong>Opening brackets:</strong> Push onto stack and wait for closing match</p>
                  <p>• <strong>Closing brackets:</strong> Check if they match the top of stack</p>
                  <p>• <strong>Match found:</strong> Remove opening bracket from stack</p>
                  <p>• <strong>Valid result:</strong> Stack must be empty at the end</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-xl font-medium transition-all duration-300 cursor-pointer shadow-lg hover:shadow-blue-500/25 hover:scale-105"
                >
                  <HelpCircle className="h-4 w-4" />
                  {showHints ? "Hide" : "Show"} Hints
                </button>
                <button
                  onClick={startAnimation}
                  disabled={isPlaying}
                  className="flex items-center gap-2 px-6 py-3 cursor-pointer bg-green-500 hover:bg-green-600 disabled:bg-green-500/50 rounded-xl font-medium transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-green-500/25 hover:scale-105 disabled:hover:scale-100"
                >
                  <Play className="h-4 w-4" />
                  {isPlaying ? "Running..." : "Start Animation"}
                </button>
                <button
                  onClick={resetAnimation}
                  className="flex items-center gap-2 cursor-pointer px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-gray-500/25 hover:scale-105"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              </div>
              <button
                onClick={generateNewInput}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 cursor-pointer rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-purple-500/25 hover:scale-105"
              >
                New Input
              </button>
            </div>

            {showHints && (
              <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-600/30 rounded-lg">
                <h4 className="font-semibold text-yellow-400 mb-2 flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  💡 Pro Tips
                </h4>
                <div className="space-y-1 text-sm text-yellow-200">
                  <p>• Stack follows LIFO (Last In, First Out) principle</p>
                  <p>• Only opening brackets go on the stack</p>
                  <p>• Closing brackets must match the most recent opening bracket</p>
                  <p>• Empty stack at the end means all brackets matched</p>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">Input String:</label>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    resetAnimation();
                  }}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 text-white font-mono"
                  placeholder="Enter parentheses string..."
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Input Characters</h3>
                <div className="flex gap-2 flex-wrap justify-center" id="input-container">
                  {input.split('').map((char, idx) => (
                    <div
                      key={idx}
                      id={`input-container-element-${idx}`}
                      className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center text-white font-bold font-mono transition-all duration-300 transform hover:scale-105 ${
                        idx === currentIndex && isPlaying ? 'bg-yellow-500 border-yellow-400 scale-110 animate-pulse' : 
                        matchedPairs.some(pair => pair.open === idx || pair.close === idx) ? 'bg-green-500 border-green-400 scale-105' :
                        'bg-gray-700 border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <span className={getBracketColor(char)}>{char}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2 flex items-center justify-center gap-2">
                  <Layers className="h-5 w-5 text-blue-400" />
                  Stack (LIFO)
                </h3>
                <div className="min-h-[120px] bg-gray-800 rounded-lg p-4 border border-gray-600 flex flex-col justify-end">
                  <div className="flex gap-2 flex-wrap justify-center">
                    {stack.map((item, idx) => (
                      <div
                        key={idx}
                        className="w-16 h-16 rounded-xl border-2 bg-blue-600 border-blue-500 flex items-center justify-center text-white font-bold font-mono transform hover:scale-105 transition-all duration-300"
                      >
                        <span className={getBracketColor(item.char)}>{item.char}</span>
                      </div>
                    ))}
                  </div>
                  {stack.length === 0 && (
                    <div className="text-center text-gray-400 text-sm mt-4">
                      Stack is empty
                    </div>
                  )}
                </div>
              </div>

              {/* Visualizer Pointers */}
              {currentIndex < input.length && isPlaying && (
                <VisualizerPointer
                  index={currentIndex}
                  containerId="input-container"
                  color="yellow"
                  label="Current Character"
                  direction="up"
                  description={`Processing: ${input[currentIndex]}`}
                  animationType="pulse"
                  size="normal"
                />
              )}

              {/* Status Display */}
              <div className="text-center">
                {isComplete ? (
                  <div className={`p-6 rounded-xl ${isValid ? 'bg-green-900/30 border border-green-500/50' : 'bg-red-900/30 border border-red-500/50'}`}>
                    <div className={`text-2xl font-bold mb-2 ${isValid ? 'text-green-400' : 'text-red-400'}`}>
                      {isValid ? '✅ Valid Parentheses!' : '❌ Invalid Parentheses!'}
                    </div>
                    <div className={`text-sm ${isValid ? 'text-green-300' : 'text-red-300'}`}>
                      {currentExplanation}
                    </div>
                  </div>
                ) : isPlaying ? (
                  <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-xl p-4">
                    <div className="flex items-center justify-center gap-3 text-lg text-yellow-400 mb-2">
                      <Search className="h-5 w-5 animate-spin" />
                      Algorithm Running...
                    </div>
                    <div className="text-yellow-300 text-sm">
                      {currentExplanation || "Processing brackets..."}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-800/50 border border-gray-600 rounded-xl p-4">
                    <div className="text-gray-300 mb-2">Ready to validate parentheses</div>
                    <div className="text-sm text-gray-400">Click "Start Animation" to see stack-based validation</div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        <div className="space-y-6">
          <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
              <Code className="h-6 w-6 text-green-400" />
              C++ Solution
            </h3>
            <div className="bg-gray-950 rounded-lg p-4 font-mono text-sm overflow-x-auto">
              <div className="text-blue-400">bool isValid(string s) &#123;</div>
              <div className="text-green-400 ml-4">stack&lt;char&gt; st;</div>
              <div className="text-green-400 ml-4">for (char c : s) &#123;</div>
              <div className={`text-yellow-400 ml-8 ${isPlaying ? "bg-yellow-500/20 px-2 rounded" : ""}`}>
                if (c == '(' || c == '&#123;' || c == '[') &#123;
              </div>
              <div className="text-blue-400 ml-12">st.push(c);</div>
              <div className="text-yellow-400 ml-8">&#125; else &#123;</div>
              <div className="text-red-400 ml-12">if (st.empty()) return false;</div>
              <div className="text-red-400 ml-12">char top = st.top();</div>
              <div className="text-red-400 ml-12">st.pop();</div>
              <div className="text-red-400 ml-12">if ((c == ')' && top != '(') ||</div>
              <div className="text-red-400 ml-16">(c == '&#125;' && top != '&#123;') ||</div>
              <div className="text-red-400 ml-16">(c == ']' && top != '[')) &#123;</div>
              <div className="text-red-400 ml-20">return false;</div>
              <div className="text-yellow-400 ml-16">&#125;</div>
              <div className="text-yellow-400 ml-8">&#125;</div>
              <div className="text-green-400 ml-4">&#125;</div>
              <div className="text-green-400 ml-4">return st.empty();</div>
              <div className="text-blue-400">&#125;</div>
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800">
            <h3 className="text-xl font-bold text-white mb-4">Algorithm Details</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-green-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Time Complexity</div>
                  <div className="text-sm text-gray-400">O(n) - Single pass through string</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Space Complexity</div>
                  <div className="text-sm text-gray-400">O(n) - Stack storage in worst case</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-purple-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Approach</div>
                  <div className="text-sm text-gray-400">Stack - LIFO for bracket matching</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValidParentheses;
