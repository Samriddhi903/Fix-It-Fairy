import React, { useEffect, useState, useRef } from "react";
import { Play, Pause, RotateCcw, ArrowLeft } from "lucide-react";

const TwoSum = ({ navigate }) => {
  const [nums, setNums] = useState([2, 7, 11, 15]);
  const [target, setTarget] = useState(9);
  const [hashMap, setHashMap] = useState({});
  const [current, setCurrent] = useState(-1);
  const [foundPair, setFoundPair] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [speed, setSpeed] = useState(700);
  const timerRef = useRef(null);
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState(0);
  const [complement, setComplement] = useState(null);
  const [progress, setProgress] = useState(0);

  const reset = () => {
    clearTimeout(timerRef.current);
    setHashMap({});
    setCurrent(-1);
    setFoundPair([]);
    setIsPlaying(false);
    setIsPaused(false);
    setExplanation("");
    setStep(0);
    setPhase(0);
    setComplement(null);
    setProgress(0);
  };

  const runStep = () => {
    if (step >= nums.length || foundPair.length > 0) {
      setIsPlaying(false);
      return;
    }

    const val = nums[step];
    if (phase === 0) {
      setCurrent(step);
      const comp = target - val;
      setComplement(comp);
      setExplanation(`Compute complement: ${target} - ${val} = ${comp}`);
      setPhase(1);
    } else if (phase === 1) {
      if (hashMap[complement] !== undefined) {
        setFoundPair([hashMap[complement], step]);
        setExplanation(
          `Found pair: nums[${hashMap[complement]}] + nums[${step}] = ${target}`
        );
        setIsPlaying(false);
        return;
      } else {
        setExplanation(`${complement} not found, adding ${val} to hash map.`);
        setHashMap({ ...hashMap, [val]: step });
        setStep(step + 1);
        setPhase(0);
        setComplement(null);
        setCurrent(-1);
        setProgress(((step + 1) / nums.length) * 100);
      }
    }
  };

  useEffect(() => {
    if (!isPlaying || isPaused) return;
    timerRef.current = setTimeout(runStep, speed);
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, isPaused, step, phase, hashMap, speed]);

  const start = () => {
    reset();
    setIsPlaying(true);
    setExplanation("Starting Two Sum visualization...");
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-gray-100 flex flex-col items-center p-8">
      {/* Header */}
      <div className="flex items-center justify-between w-full max-w-6xl mb-8">
        <button
          onClick={() => navigate && navigate("array")}
          className="flex items-center gap-2 text-pink-400 hover:text-pink-300"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl font-semibold text-pink-400">
          Two Sum Visualizer
        </h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 w-full max-w-6xl">
        {/* Code Panel */}
        <div className="bg-[#14141a] border border-[#1f1f25] rounded-2xl shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#19191f] border-b border-[#2a2a30]">
            <span className="text-sm text-pink-400 font-mono">two_sum.py</span>
            <div className="flex items-center gap-2">
              <button
                onClick={start}
                disabled={isPlaying && !isPaused}
                className="px-3 py-1 rounded-md bg-pink-500 text-white text-sm flex items-center gap-2 hover:bg-pink-600 transition"
              >
                <Play className="w-4 h-4" /> Run
              </button>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 text-sm flex items-center gap-2 hover:bg-gray-700 transition"
                disabled={!isPlaying}
              >
                <Pause className="w-4 h-4" /> {isPaused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={reset}
                className="px-3 py-1 rounded-md bg-gray-800 text-gray-200 text-sm flex items-center gap-2 hover:bg-gray-700 transition"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </div>

          {/* Code body */}
          <div className="p-6 font-mono text-sm leading-6 text-gray-200">
            <pre>
              <code>
                <span className="text-pink-400">def</span> two_sum(nums, target):
                {"\n"}&nbsp;&nbsp;map = {`{}`}
                {"\n"}&nbsp;&nbsp;
                <span className="text-pink-400">for</span> i, num{" "}
                <span className="text-pink-400">in</span> enumerate(nums):
                {"\n"}&nbsp;&nbsp;&nbsp;&nbsp;comp = target - num
                {"\n"}&nbsp;&nbsp;&nbsp;&nbsp;
                <span className="text-pink-400">if</span> comp{" "}
                <span className="text-pink-400">in</span> map:
                {"\n"}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                <span className="text-green-400">return</span> [map[comp], i]
                {"\n"}&nbsp;&nbsp;&nbsp;&nbsp;map[num] = i
                {"\n"}&nbsp;&nbsp;
                <span className="text-pink-400">return</span> []
              </code>
            </pre>
          </div>

          <div className="px-6 py-3 border-t border-[#2a2a30] text-xs text-gray-400">
            {explanation || "Ready to start"}
          </div>
        </div>

        {/* Visualizer Panel */}
        <div className="bg-[#14141a] border border-[#1f1f25] rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-pink-400">
              Array Visualization
            </div>
            <div className="text-sm">
              Target:{" "}
              <span className="text-white font-semibold">{target}</span>
            </div>
          </div>

          <div className="flex gap-4 justify-center mt-8">
            {nums.map((n, i) => {
              const isCurrent = i === current;
              const isFound = foundPair.includes(i);
              return (
                <div
                  key={i}
                  className={`relative w-16 h-16 flex items-center justify-center rounded-lg border transition-all duration-300 font-semibold ${
                    isFound
                      ? "bg-green-500 text-white border-green-300 shadow-lg shadow-green-500/30"
                      : isCurrent
                      ? "bg-pink-500 text-white border-white shadow-lg shadow-pink-500/50 scale-110"
                      : "bg-[#1f1f25] text-gray-200 border-[#2a2a30] hover:border-pink-400/60"
                  }`}
                >
                  {n}
                  <span className="absolute text-xs text-gray-500 -bottom-5">
                    {i}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Hash map */}
          <div className="mt-10">
            <div className="text-sm font-medium text-pink-400 mb-2">
              Hash Map
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.keys(hashMap).length === 0 ? (
                <span className="text-gray-500 text-xs">Empty</span>
              ) : (
                Object.entries(hashMap).map(([key, val]) => (
                  <div
                    key={key}
                    className="px-3 py-1 bg-[#1f1f25] border border-pink-500/30 rounded-md text-xs text-gray-200"
                  >
                    {key} → {val}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Result */}
          {foundPair.length > 0 && (
            <div className="mt-6 p-3 rounded-md bg-green-500/10 border border-green-400/40 text-green-300 text-sm">
              ✅ Found pair: nums[{foundPair[0]}] + nums[{foundPair[1]}] ={" "}
              {target}
            </div>
          )}

          {/* Progress */}
          <div className="mt-6">
            <div className="h-2 w-full bg-[#1f1f25] rounded-full overflow-hidden">
              <div
                className="h-2 bg-pink-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoSum;
