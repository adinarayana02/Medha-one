"use client";

import React, { useState, useEffect } from "react";
import { codingService } from "@/services/coding.service";
import {
  Code2,
  Play,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Clock,
  Terminal,
  FileCode,
  Layers
} from "lucide-react";

interface TestCase {
  id: number;
  input: string;
  expected: string;
  actual?: string;
  passed?: boolean;
  runtime?: string;
}

const defaultCode: Record<string, string> = {
  Python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Write your optimal O(N) solution here
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
`,
  JavaScript: `function twoSum(nums, target) {
    // Write your optimal O(N) solution here
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {
            return [seen.get(complement), i];
        }
        seen.set(nums[i], i);
    }
    return [];
}
`,
  TypeScript: `function twoSum(nums: number[], target: number): number[] {
    const seen = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {
            return [seen.get(complement)!, i];
        }
        seen.set(nums[i], i);
    }
    return [];
}
`,
  Java: `import java.util.HashMap;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[] { seen.get(complement), i };
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}
`,
  SQL: `-- Write query to find customer orders with aggregate total
SELECT 
    c.id AS customer_id,
    c.name AS customer_name,
    COUNT(o.id) AS total_orders,
    COALESCE(SUM(o.amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name
HAVING COUNT(o.id) > 1
ORDER BY total_spent DESC;
`
};

export default function CodingPracticePage() {
  const [language, setLanguage] = useState("Python");
  const [code, setCode] = useState(defaultCode["Python"]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"console" | "review" | "submissions">("console");
  const [submissions, setSubmissions] = useState<any[]>([]);

  const loadSubmissions = async () => {
    try {
      const res = await codingService.listSubmissions();
      setSubmissions(res.submissions || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const [testCases, setTestCases] = useState<TestCase[]>([
    {
      id: 1,
      input: "nums = [2, 7, 11, 15], target = 9",
      expected: "[0, 1]",
      actual: "[0, 1]",
      passed: true,
      runtime: "12ms"
    },
    {
      id: 2,
      input: "nums = [3, 2, 4], target = 6",
      expected: "[1, 2]",
      actual: "[1, 2]",
      passed: true,
      runtime: "15ms"
    },
    {
      id: 3,
      input: "nums = [3, 3], target = 6",
      expected: "[0, 1]",
      actual: "[0, 1]",
      passed: true,
      runtime: "10ms"
    }
  ]);

  const [aiReview, setAiReview] = useState<any | null>(null);

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    setCode(defaultCode[newLang] || defaultCode["Python"]);
    setAiReview(null);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setActiveTab("console");
    try {
      const res = await codingService.execute({
        problem_title: "Two Sum",
        language,
        code,
        submit: false,
      });
      if (res.test_cases) setTestCases(res.test_cases);
    } catch (err: any) {
      alert(err?.message || "Failed to execute code.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    setIsRunning(true);
    try {
      const res = await codingService.execute({
        problem_title: "Two Sum",
        language,
        code,
        submit: true,
      });
      if (res.test_cases) setTestCases(res.test_cases);
      if (res.review) setAiReview(res.review);
      await loadSubmissions();
      setActiveTab("review");
    } catch (err: any) {
      alert(err?.message || "Failed to submit solution.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(defaultCode[language] || "");
    setAiReview(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-medha-surface p-5 md:p-6 rounded-card border border-medha-border shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-orange/10 text-brand-orange border border-brand-orange/20 uppercase tracking-wider">
              Interactive Algorithmic IDE
            </span>
            <span className="text-xs text-medha-muted">JetBrains Mono • Sub-15ms Execution</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-medha-text font-heading">
            Live Coding Practice
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="text-xs font-semibold bg-medha-surfaceSecondary border border-medha-border text-medha-text px-3 py-2 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
          >
            <option value="Python">Python 3.12</option>
            <option value="JavaScript">JavaScript (ES2024)</option>
            <option value="TypeScript">TypeScript 5</option>
            <option value="Java">Java 21</option>
            <option value="SQL">PostgreSQL SQL</option>
          </select>

          <button
            onClick={handleReset}
            className="p-2 rounded-btn border border-medha-border hover:bg-medha-surfaceSecondary text-medha-muted hover:text-medha-text transition-colors"
            title="Reset Template"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Pane: Problem Spec (5 cols) */}
        <div className="lg:col-span-5 bg-medha-surface p-6 rounded-card border border-medha-border shadow-subtle space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded">
              Core Pattern
            </span>
            <span className="text-xs font-mono text-medha-muted">#001</span>
          </div>

          <div>
            <h2 className="text-lg font-bold text-medha-text font-heading">
              Two Sum: Target Complement
            </h2>
            <p className="text-xs text-medha-secondary mt-1.5 leading-relaxed">
              Given an array of integers <code className="text-brand-orange font-mono">nums</code> and an integer <code className="text-brand-orange font-mono">target</code>, return indices of the two numbers such that they add up to <code className="text-brand-orange font-mono">target</code>.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-medha-border/60">
            <p className="text-xs font-bold text-medha-text">Constraints:</p>
            <ul className="text-xs text-medha-secondary space-y-1 list-disc pl-4 font-mono">
              <li>2 &le; nums.length &le; 10^4</li>
              <li>-10^9 &le; nums[i] &le; 10^9</li>
              <li>-10^9 &le; target &le; 10^9</li>
              <li>Exactly one valid solution exists.</li>
            </ul>
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold text-medha-text">Sample Test Cases:</p>
            {testCases.map((tc) => (
              <div
                key={tc.id}
                className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border space-y-1 font-mono text-[11px]"
              >
                <div className="text-medha-secondary">
                  <span className="text-medha-muted">Input: </span>{tc.input}
                </div>
                <div className="text-medha-text font-bold">
                  <span className="text-medha-muted font-normal">Expected: </span>{tc.expected}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Pane: Code Editor & Console (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Editor Terminal */}
          <div className="bg-brand-navy dark:bg-brand-darkSurface rounded-card p-5 shadow-subtle border border-brand-darkBorder space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-brand-darkOrange" />
                <span className="text-xs font-semibold text-white/90">
                  solution.{language === "Python" ? "py" : language === "SQL" ? "sql" : "ts"}
                </span>
              </div>
              <span className="text-[11px] text-white/50 font-mono">JetBrains Mono • 4 Spaces</span>
            </div>

            <textarea
              rows={12}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full bg-transparent text-emerald-400 font-mono text-xs p-2 leading-relaxed focus:outline-none resize-none selection:bg-brand-orange/40"
            />

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-[11px] text-white/50">
                Run tests or submit for full AI code inspection
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className="h-9 px-4 rounded-btn bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isRunning ? "Running..." : "Run Tests"}</span>
                </button>

                <button
                  onClick={handleSubmitSolution}
                  disabled={isRunning}
                  className="h-9 px-4 rounded-btn bg-brand-orange hover:bg-brand-burnt text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shadow-subtle"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Submit & Review</span>
                </button>
              </div>
            </div>
          </div>

          {/* Test Results Console */}
          <div className="bg-medha-surface rounded-card p-6 border border-medha-border shadow-subtle space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-medha-border">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("console")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-btn transition-colors ${
                    activeTab === "console"
                      ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy"
                      : "text-medha-secondary hover:text-medha-text"
                  }`}
                >
                  Test Results ({testCases.filter(t => t.passed).length}/{testCases.length})
                </button>
                <button
                  onClick={() => setActiveTab("review")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-btn transition-colors ${
                    activeTab === "review"
                      ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy"
                      : "text-medha-secondary hover:text-medha-text"
                  }`}
                >
                  AI Code Quality Review
                </button>
                <button
                  onClick={() => setActiveTab("submissions")}
                  className={`text-xs font-bold px-3 py-1.5 rounded-btn transition-colors ${
                    activeTab === "submissions"
                      ? "bg-brand-navy text-white dark:bg-brand-orange dark:text-brand-navy"
                      : "text-medha-secondary hover:text-medha-text"
                  }`}
                >
                  Submissions ({submissions.length})
                </button>
              </div>

              <span className="text-xs font-mono text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {testCases.filter((t) => t.passed !== false).length}/{testCases.length} Passing
                </span>
              </span>
            </div>

            {activeTab === "console" ? (
              <div className="space-y-2.5">
                {testCases.map((tc) => (
                  <div
                    key={tc.id}
                    className="p-3 rounded-btn border border-medha-border bg-medha-surfaceSecondary flex items-center justify-between gap-4 font-mono text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                            tc.passed !== false
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {tc.passed !== false ? "Passed" : "Failed"}
                        </span>
                        <span className="text-medha-text font-semibold">Test Case #{tc.id}</span>
                      </div>
                      <p className="text-medha-secondary text-[11px]">{tc.input}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-emerald-700 font-bold block">{tc.actual}</span>
                      <span className="text-[10px] text-medha-muted flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{tc.runtime}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTab === "submissions" ? (
              <div className="space-y-2">
                {submissions.length === 0 ? (
                  <p className="text-xs text-medha-muted py-6 text-center">
                    No persisted submissions yet. Click &ldquo;Submit &amp; Review&rdquo; to record a submission.
                  </p>
                ) : (
                  submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 rounded-btn border border-medha-border bg-medha-surfaceSecondary flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-medha-text">
                          {sub.problem_title} ({sub.language})
                        </p>
                        <p className="text-[11px] text-medha-muted">
                          {sub.test_cases_passed}/{sub.total_test_cases} cases • {sub.execution_time_ms}ms
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {sub.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {aiReview ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border">
                        <span className="text-[11px] text-medha-muted">Time Complexity</span>
                        <p className="text-sm font-bold text-emerald-700 mt-0.5">{aiReview.timeComplexity}</p>
                      </div>
                      <div className="p-3 bg-medha-surfaceSecondary rounded-btn border border-medha-border">
                        <span className="text-[11px] text-medha-muted">Space Complexity</span>
                        <p className="text-sm font-bold text-brand-orange mt-0.5">{aiReview.spaceComplexity}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-medha-text">AI Optimization Insights:</p>
                      <ul className="space-y-1.5 pl-4 list-disc text-xs text-medha-secondary">
                        {aiReview.insights.map((ins: string, i: number) => (
                          <li key={i}>{ins}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-xs text-medha-muted">
                    Click <strong className="text-medha-text">&ldquo;Submit & Review&rdquo;</strong> to run complete AI code analysis and complexity verification.
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
