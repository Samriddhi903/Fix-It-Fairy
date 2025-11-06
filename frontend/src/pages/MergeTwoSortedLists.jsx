import React, { useState, useEffect } from "react";
import { ArrowLeft, Play, RotateCcw, Code, Zap, Clock, Cpu, Search, Target } from "lucide-react";

const MergeTwoSortedLists = ({ navigate }) => {
  const [list1, setList1] = useState([1, 3, 5]);
  const [list2, setList2] = useState([2, 4, 6]);
  const [merged, setMerged] = useState([]);
  const [i, setI] = useState(0);
  const [j, setJ] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [isComplete, setIsComplete] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const resetAnimation = () => {
    setMerged([]);
    setI(0);
    setJ(0);
    setIsPlaying(false);
    setIsComplete(false);
    setCurrentStep(0);
  };

  const startAnimation = () => {
    resetAnimation();
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && (i < list1.length || j < list2.length)) {
      const timer = setTimeout(() => {
        const newMerged = [...merged];
        if (i < list1.length && j < list2.length) {
          if (list1[i] <= list2[j]) {
            newMerged.push(list1[i]);
            setI(i + 1);
          } else {
            newMerged.push(list2[j]);
            setJ(j + 1);
          }
        } else if (i < list1.length) {
          newMerged.push(list1[i]);
          setI(i + 1);
        } else {
          newMerged.push(list2[j]);
          setJ(j + 1);
        }
        setMerged(newMerged);
        setCurrentStep(currentStep + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else if (isPlaying) {
      setIsPlaying(false);
      setIsComplete(true);
    }
  }, [isPlaying, i, j, list1, list2, merged, speed, currentStep]);

  const generateNewLists = () => {
    const len1 = Math.floor(Math.random() * 4) + 2;
    const len2 = Math.floor(Math.random() * 4) + 2;
    const newList1 = Array.from({ length: len1 }, () => Math.floor(Math.random() * 20) + 1).sort((a, b) => a - b);
    const newList2 = Array.from({ length: len2 }, () => Math.floor(Math.random() * 20) + 1).sort((a, b) => a - b);
    setList1(newList1);
    setList2(newList2);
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
              <Target className="h-16 w-16 text-orange-400 animate-pulse" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 animate-gradient-x">
              Merge Two Sorted Lists
            </h1>
          </div>
          <p className="text-gray-300 text-xl max-w-3xl mx-auto leading-relaxed">
            Visualize merging two sorted linked lists into one sorted list
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="text-yellow-400 font-semibold">LeetCode #21 - Easy</span>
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
                onClick={generateNewLists}
                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 cursor-pointer rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-purple-500/25 hover:scale-105"
              >
                New Lists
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
              Merge Visualization
            </h3>

            <div className="space-y-8">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">List 1</h4>
                <div className="flex gap-4 justify-center">
                  {list1.map((num, idx) => (
                    <div
                      key={idx}
                      className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                        idx === i && isPlaying ? "bg-yellow-500 border-yellow-400 scale-110" : "bg-gray-700 border-gray-600"
                      }`}
                    >
                      <span className="text-white font-bold text-xl">{num}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-white mb-4">List 2</h4>
                <div className="flex gap-4 justify-center">
                  {list2.map((num, idx) => (
                    <div
                      key={idx}
                      className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                        idx === j && isPlaying ? "bg-yellow-500 border-yellow-400 scale-110" : "bg-gray-700 border-gray-600"
                      }`}
                    >
                      <span className="text-white font-bold text-xl">{num}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Merged List</h4>
                <div className="flex gap-4 justify-center flex-wrap">
                  {merged.map((num, idx) => (
                    <div
                      key={idx}
                      className="w-16 h-16 rounded-xl border-2 bg-green-600 border-green-500 flex items-center justify-center animate-pulse"
                    >
                      <span className="text-white font-bold text-xl">{num}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center mt-6">
              {isComplete ? (
                <div className="text-2xl font-bold text-green-400">
                  Merge Complete! Final list: [{merged.join(', ')}]
                </div>
              ) : isPlaying ? (
                <div className="text-lg text-yellow-400">
                  Comparing {i < list1.length ? list1[i] : 'end'} and {j < list2.length ? list2[j] : 'end'}
                </div>
              ) : (
                <div className="text-gray-400">
                  Click "Start Animation" to begin merging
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
              <div className="text-blue-400">ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) &#123;</div>
              <div className="text-green-400 ml-4">if (!list1) return list2;</div>
              <div className="text-green-400 ml-4">if (!list2) return list1;</div>
              <div className="text-green-400 ml-4">ListNode* dummy = new ListNode(0);</div>
              <div className="text-green-400 ml-4">ListNode* curr = dummy;</div>
              <div className="text-green-400 ml-4">while (list1 && list2) &#123;</div>
              <div className={`text-yellow-400 ml-8 ${isPlaying ? "bg-yellow-500/20 px-2 rounded" : ""}`}>
                if (list1-&gt;val &lt;= list2-&gt;val) &#123;
              </div>
              <div className="text-red-400 ml-12">curr-&gt;next = list1;</div>
              <div className="text-red-400 ml-12">list1 = list1-&gt;next;</div>
              <div className="text-yellow-400 ml-8">&#125; else &#123;</div>
              <div className="text-red-400 ml-12">curr-&gt;next = list2;</div>
              <div className="text-red-400 ml-12">list2 = list2-&gt;next;</div>
              <div className="text-yellow-400 ml-8">&#125;</div>
              <div className="text-green-400 ml-8">curr = curr-&gt;next;</div>
              <div className="text-green-400 ml-4">&#125;</div>
              <div className="text-green-400 ml-4">curr-&gt;next = list1 ? list1 : list2;</div>
              <div className="text-green-400 ml-4">return dummy-&gt;next;</div>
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
                  <div className="text-sm text-gray-400">O(m + n) - Single pass through both lists</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Space Complexity</div>
                  <div className="text-sm text-gray-400">O(1) - No extra space used</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-purple-400 mt-0.5" />
                <div>
                  <div className="font-bold text-white">Approach</div>
                  <div className="text-sm text-gray-400">Two Pointers - Compare and merge</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MergeTwoSortedLists;
