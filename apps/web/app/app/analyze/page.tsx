"use client";

import React, { useState } from "react";
import { aiService } from "@/services/ai.service";
import { useAuth } from "@/lib/auth-context";
import {
  SearchCode,
  Sparkles,
  Copy,
  Check,
  Code2,
  Cpu,
  Layers,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  RefreshCw
} from "lucide-react";

interface AnalysisResult {
  title: string;
  pattern: string;
  intuition: string;
  optimalApproach: string[];
  bruteForce: {
    approach: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
  optimal: {
    approach: string;
    timeComplexity: string;
    spaceComplexity: string;
  };
  edgeCases: string[];
  code: string;
}

const presets = [
  {
    name: "LRU Cache (LeetCode 146)",
    topic: "Data Structures & Hash Maps",
    prompt: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement LRUCache class with get(key) and put(key, value) in O(1) average time complexity."
  },
  {
    name: "Subarray Sum Equals K (LeetCode 560)",
    topic: "Prefix Sum & Hash Map",
    prompt: "Given an array of integers nums and an integer k, return the total number of continuous subarrays whose sum equals to k in optimal O(N) time."
  },
  {
    name: "Distributed Saga Orchestrator",
    topic: "System Design & Concurrency",
    prompt: "Design an asynchronous distributed Saga pattern for multi-service transactions (Order -> Payment -> Inventory) with compensating rollback transactions."
  }
];

export default function QuestionAnalysisPage() {
  const [prompt, setPrompt] = useState(presets[0].prompt);
  const [language, setLanguage] = useState("Python");
  const [topic, setTopic] = useState("Data Structures");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>({
    title: "LRU Cache Design Pattern Analysis",
    pattern: "Hash Map + Doubly Linked List",
    intuition: "A simple Hash Map allows O(1) lookup but does not maintain item access order. An array maintains order but requires O(N) shift on eviction. Combining a Hash Map with a Doubly Linked List gives both O(1) element lookup and O(1) node relocation to head/tail.",
    optimalApproach: [
      "Use dummy Head and Tail sentinel nodes in the Doubly Linked List to eliminate edge-case null pointer checks.",
      "The Hash Map maps integer keys directly to DListNode memory references.",
      "On get(key): If key exists, extract node, move to Head, return node.val in O(1).",
      "On put(key, val): If key exists, update value and move to Head. If new and capacity is exceeded, delete node at Tail.prev from list and map, then insert new node at Head."
    ],
    bruteForce: {
      approach: "Array or Python list storing (key, value) pairs with scan on each access.",
      timeComplexity: "O(N) for get and put",
      spaceComplexity: "O(N) auxiliary space"
    },
    optimal: {
      approach: "Hash Map + Doubly Linked List with dummy sentinel pointers.",
      timeComplexity: "O(1) strictly for get and put",
      spaceComplexity: "O(Capacity) memory"
    },
    edgeCases: [
      "Updating an existing key without increasing cache count or capacity.",
      "Evicting when capacity is 1 (Head and Tail sentinels must handle single element safely).",
      "Calling get() on non-existent keys (must return -1 without mutating list order)."
    ],
    code: `class DListNode:
    def __init__(self, key=0, val=0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}  # key -> DListNode
        self.head = DListNode()
        self.tail = DListNode()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: DListNode):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _add_to_front(self, node: DListNode):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._add_to_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            node = self.cache[key]
            self._remove(node)
            node.val = value
            self._add_to_front(node)
        else:
            if len(self.cache) >= self.capacity:
                lru = self.tail.prev
                self._remove(lru)
                del self.cache[lru.key]
            new_node = DListNode(key, value)
            self.cache[key] = new_node
            self._add_to_front(new_node)`
  });

  const { refreshUser } = useAuth();
  const handleRunAnalysis = async () => {
    if (!prompt.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await aiService.analyzeQuestion({
        question: prompt.trim(),
        topic,
        language,
      });
      setAnalysis({
        title: `${res.topic || topic} — Pattern Analysis`,
        pattern: res.pattern || "Optimal Algorithmic Strategy",
        intuition: res.core_concept,
        optimalApproach: (res.solution_approach || "")
          .split(/\d+\.\s+/)
          .map((s: string) => s.trim())
          .filter(Boolean),
        bruteForce: {
          approach: "Naive iterative scan across all candidate pairs/states.",
          timeComplexity: "O(N^2) quadratic time",
          spaceComplexity: "O(1) auxiliary space",
        },
        optimal: {
          approach: res.pattern || "Indexed single-pass architecture",
          timeComplexity: res.time_complexity || "O(N)",
          spaceComplexity: res.space_complexity || "O(N)",
        },
        edgeCases: res.edge_cases || res.follow_up_questions || [],
        code: res.solution_code || "",
      });
      await refreshUser();
    } catch (err: any) {
      alert(err?.message || "Failed to analyze question.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = () => {
    if (!analysis?.code) return;
    navigator.clipboard.writeText(analysis.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-medha-surface p-5 md:p-6 rounded-card border border-medha-border shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-orange/10 text-brand-orange border border-brand-orange/20 uppercase tracking-wider">
              Deep Problem Deconstruction
            </span>
            <span className="text-xs text-medha-muted">Big-O & Pattern Discovery</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-medha-text font-heading">
            AI Question Analysis
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-semibold bg-medha-surfaceSecondary border border-medha-border text-medha-text px-3 py-2 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
          >
            <option value="Python">Python 3.12</option>
            <option value="TypeScript">TypeScript 5</option>
            <option value="Java">Java 21</option>
            <option value="C++">C++ 20</option>
            <option value="Go">Go 1.22</option>
          </select>

          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="text-xs font-semibold bg-medha-surfaceSecondary border border-medha-border text-medha-text px-3 py-2 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
          >
            <option value="Data Structures">Data Structures & Caches</option>
            <option value="Prefix Sum">Prefix Sums & Windows</option>
            <option value="Dynamic Programming">Dynamic Programming</option>
            <option value="Distributed Systems">Distributed Architecture</option>
            <option value="Graph Theory">Graphs & Topological Sort</option>
          </select>
        </div>
      </div>

      {/* Input Box & Presets */}
      <div className="bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-medha-text flex items-center gap-2">
            <SearchCode className="w-4 h-4 text-brand-orange" />
            <span>Problem Statement or Algorithm Prompt</span>
          </label>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-medha-muted">Quick presets:</span>
            {presets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => {
                  setPrompt(preset.prompt);
                  setTopic(preset.topic);
                }}
                className="text-[11px] font-medium bg-medha-surfaceSecondary hover:bg-medha-border text-medha-secondary hover:text-medha-text px-2.5 py-1 rounded border border-medha-border transition-colors"
              >
                {preset.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Paste LeetCode question, system design problem statement, or tricky algorithm puzzle..."
          className="w-full p-4 rounded-card bg-medha-bg border border-medha-border text-sm text-medha-text focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange resize-none"
        />

        <div className="flex justify-between items-center pt-1">
          <span className="text-xs text-medha-muted">
            Deconstructs core invariants, edge cases, and provides verifiable complexity metrics.
          </span>

          <button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="h-10 px-5 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold inline-flex items-center gap-2 shadow-subtle disabled:opacity-50 transition-colors"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Deconstructing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Analyze Question</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Analysis Output */}
      {analysis && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Pattern & Intuition */}
          <div className="bg-medha-surface p-6 md:p-8 rounded-card border border-medha-border shadow-subtle space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-medha-border">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                  Detected Core Pattern
                </span>
                <h2 className="text-xl font-bold text-medha-text font-heading mt-0.5">
                  {analysis.pattern}
                </h2>
              </div>
              <div className="flex items-center gap-2 bg-medha-surfaceSecondary px-3 py-1 rounded-btn border border-medha-border text-xs font-semibold text-medha-text">
                <Cpu className="w-3.5 h-3.5 text-brand-orange" />
                <span>Optimal Pattern Family</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-medha-text flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Core Intuition & Invariant</span>
              </h3>
              <p className="text-xs sm:text-sm text-medha-secondary leading-relaxed bg-medha-surfaceSecondary p-4 rounded-card border border-medha-border">
                {analysis.intuition}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold text-medha-text flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-brand-orange" />
                <span>Optimal Step-by-Step Execution Plan</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.optimalApproach.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-card border border-medha-border bg-medha-bg flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded bg-brand-orange/10 text-brand-orange font-bold text-xs flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </span>
                    <p className="text-xs text-medha-text leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Complexity Comparison Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-medha-muted uppercase tracking-wider">Brute Force Baseline</h3>
                <span className="text-[10px] font-semibold text-red-600 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded">
                  Suboptimal
                </span>
              </div>
              <p className="text-xs text-medha-secondary">{analysis.bruteForce.approach}</p>
              <div className="pt-2 border-t border-medha-border grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-medha-muted block text-[11px]">Time Complexity:</span>
                  <span className="font-mono font-bold text-medha-text">{analysis.bruteForce.timeComplexity}</span>
                </div>
                <div>
                  <span className="text-medha-muted block text-[11px]">Space Complexity:</span>
                  <span className="font-mono font-bold text-medha-text">{analysis.bruteForce.spaceComplexity}</span>
                </div>
              </div>
            </div>

            <div className="bg-medha-surface p-6 rounded-card border border-brand-orange/40 shadow-subtle space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-brand-orange uppercase tracking-wider">Optimal Solution</h3>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                  Target Efficiency
                </span>
              </div>
              <p className="text-xs text-medha-secondary">{analysis.optimal.approach}</p>
              <div className="pt-2 border-t border-medha-border grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-medha-muted block text-[11px]">Time Complexity:</span>
                  <span className="font-mono font-bold text-emerald-600">{analysis.optimal.timeComplexity}</span>
                </div>
                <div>
                  <span className="text-medha-muted block text-[11px]">Space Complexity:</span>
                  <span className="font-mono font-bold text-brand-orange">{analysis.optimal.spaceComplexity}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Edge Cases */}
          <div className="bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-3">
            <h3 className="text-xs font-bold text-medha-text flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Critical Edge Cases to State Aloud in Interview</span>
            </h3>
            <ul className="space-y-2 pl-1">
              {analysis.edgeCases.map((ec, i) => (
                <li key={i} className="text-xs text-medha-secondary flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-sm bg-amber-500 mt-1.5 shrink-0" />
                  <span>{ec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reference Code Block (JetBrains Mono) */}
          <div className="bg-brand-navy dark:bg-brand-darkSurface text-white rounded-card p-6 shadow-subtle space-y-4 border border-brand-darkBorder">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-brand-darkOrange" />
                <span className="text-xs font-semibold text-white/90">
                  Production Reference Implementation ({language})
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="text-xs text-white/70 hover:text-white flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-btn transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Code"}</span>
              </button>
            </div>

            <pre className="font-mono text-xs text-brand-darkTextPrimary overflow-x-auto p-2 leading-relaxed">
              <code>{analysis.code}</code>
            </pre>
          </div>

        </div>
      )}
    </div>
  );
}
