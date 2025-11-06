import React, { useState, useEffect } from "react";
import { ArrowLeft, Play, RotateCcw, Code, Zap, Clock, Cpu, Search, Target, TrendingUp } from "lucide-react";

const MaximumSubarray = ({ navigate }) => {
  const [nums, setNums] = useState([-2, 1, -3, 4, -1, 2, 1, -5, 4]);
  const [currentSum, setCurrentSum] = useState(0);
  const [maxSum, setMaxSum] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startIndex, setStartIndex] = useState(0);
  const [endIndex, setEndIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [isComplete, setIsComplete] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [resetFlag, setResetFlag] = useState(false);

  const resetAnimation = () => {
    setCurrentSum(0);
    setMaxSum(0);
    setCurrentIndex(0);
    setStartIndex(0);
    setEndIndex(0);
    setIsPlaying(false);
    setIsComplete(false);
    setCurrentStep(0);
    setResetFlag(!resetFlag);
  };

  const startAnimation = () => {
    resetAnimation();
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && currentIndex < nums.length) {
      const timer = setTimeout(() => {
        let newCurrentSum = currentSum;
        let newMaxSum = maxSum;
        let newStartIndex = startIndex;
        let newEndIndex = endIndex;

        if (currentIndex === 0) {
          newCurrentSum = nums[0];
          newMaxSum = nums[0];
          newStartIndex = 0;
          newEndIndex = 0;
        } else {
          newCurrentSum = Math.max(nums[currentIndex], currentSum + nums[currentIndex]);
          if (newCurrentSum === nums[currentIndex]) {
            newStartIndex = currentIndex;
          }
          newEndIndex = currentIndex;
          if (newCurrentSum > newMaxSum) {
            newMaxSum = newCurrentSum;
          }
        }

        setCurrentSum(newCurrentSum);
        setMaxSum(newMaxSum);
        setStartIndex(newStartIndex);
        setEndIndex(newEndIndex);
        setCurrentIndex(currentIndex + 1);
        setCurrentStep(currentStep + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else if (isPlaying) {
      setIsPlaying(false);
      setIsComplete(true);
    }
  }, [isPlaying, currentIndex, nums, currentSum, maxSum, startIndex, endIndex, speed, currentStep, resetFlag]);

  const generateNewArray = () => {
    const len = Math.floor(Math.random() * 8) + 5;
    const newNums = Array.from({ length: len }, () => Math.floor(Math.random() * 20) - 10);
    setNums(newNums);
    resetAnimation();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(249,115,22,0.1),transparent_50%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto mb-8 relative z-10">
        <button
          onClick={() => navigate('array')}
          className="flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 mb-6 group cursor-pointer bg-gray-800/50 hover:bg-gray-700/50 px-4 py-2 rounded-xl backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/50"
        >
          <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-300" />
          Back to Array Problems
        </button>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative">
              <TrendingUp className="h-16 w-16 text-orange-400 animate-pulse" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 animate-gradient-x">
              Maximum Subarray
            </h1>
          </div>
          <p className="text-gray-300 text-xl max-w-3xl mx-auto leading-relaxed">
            Find the contiguous subarray with the largest sum using Kadane's algorithm
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="text-yellow-400 font-semibold">LeetCode #53 - Easy</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-800 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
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
                onClick={generateNewArray}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 cursor-pointer rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-purple-500/25 hover:scale-105"
              >
                New Array
              </button>
            </div>

            <div className="flex items-center gap-6 mb-6">
              <div className="flex items-center gap-3">
                <label className="text-gray-300 text-sm font-medium">Speed:</label>
                <select
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white cursor-pointer hover:border-gray-600 transition-colors"
                >
                  <option value={1500}>Slow</option>
                  <option value={1000}>Medium</option>
                  <option value={500}>Fast</option>
                  <option value={250}>Very Fast</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-white mb-6 text-center flex items-center justify-center gap-3">
              <Search className="h-6 w-6 text-blue-400" />
              Kadane's Algorithm Visualization
            </h3>

            <div className="space-y-8">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Array Elements</h4>
                <div className="flex gap-4 justify-center flex-wrap">
                  {nums.map((num, idx) => (
                    <div
                      key={idx}
                      className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-300 ${
                        idx === currentIndex && isPlaying
                          ? "bg-yellow-500 border-yellow-400 scale-110"
                          : idx >= startIndex && idx <= endIndex && isComplete
                          ? "bg-green-500 border-green-400 scale-105"
                          : "bg-gray-700 border-gray-600"
                      }`}
                    >
                      <span className="text-white font-bold text-lg">{num}</span>
                      <span className="text-xs text-gray-300">[{idx}]</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-800 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-white mb-2">Current Sum</h4>
                  <div className="text-3xl font-bold text-blue-400">{currentSum}</div>
                  <p className="text-sm text-gray-400 mt-1">Max(current element, current sum + element)</p>
                </div>

                <div className="bg-gray-800 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-white mb-2">Maximum Sum</h4>
                  <div className="text-3xl font-bold text-green-400">{maxSum}</div>
                  <p className="text-sm text-gray-400 mt-1">Global maximum found so far</p>
                </div>
              </div>
            </div>

            <div className="text-center mt-6">
              {isComplete ? (
                <div className="text-2xl font-bold text-green-400">
                  Complete! Maximum subarray sum: {maxSum} (indices {startIndex} to {endIndex})
                </div>
              ) : isPlaying ? (
                <div className="text-lg text-yellow-400">
                  Processing index {currentIndex}: {currentIndex < nums.length ? nums[currentIndex] : 'done'}
                </div>
              ) : (
                <div className="text-gray-400">
                  Click "Start Animation" to begin Kadane's algorithm
                </div>
              )}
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
              <div className="text-blue-400">int maxSubArray(vector&lt;int&gt;&amp; nums) &#123;</div>
              <div className="text-green-400 ml-4">int maxSum = nums[0];</div>
              <div className="text-green-400 ml-4">int currentSum = nums[0];</div>
              <div className="text-green-400 ml-4">for (int i = 1; i &lt; nums.size(); i++) &#123;</div>
              <div className={`text-yellow-400 ml-8 ${isPlaying ? "bg-yellow-500/20 px-2 rounded" : ""}`}>
                currentSum = max(nums[i], currentSum + nums[i]);
              </div>
              <div className="text-red-400 ml-8">if (currentSum {'>'} maxSum) maxSum = currentSum;</div>
              <div className="text-green-400 ml-4">&#125;</div>
              <div className="text-green-400 ml-4">return maxSum;</div>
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
                  <div className="text-sm text-gray-400">O(n) - Single pass through array</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Space Complexity</div>
                  <div className="text-sm text-gray-400">O(1) - Constant extra space</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-purple-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Approach</div>
                  <div className="text-sm text-gray-400">Dynamic Programming - Kadane's Algorithm</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaximumSubarray;
