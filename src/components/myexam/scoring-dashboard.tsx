"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ClipboardEdit, BrainCircuit } from "lucide-react";

export default function ScoringDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "queue" | "review">("overview");

  return (
    <div className="space-y-6">
      <div className="flex border-b border-slate-200">
        <button
          className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "overview"
              ? "border-sd-primary text-sd-primary"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
          onClick={() => setActiveTab("overview")}
        >
          Scoring Overview
        </button>
        <button
          className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "queue"
              ? "border-sd-primary text-sd-primary"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
          onClick={() => setActiveTab("queue")}
        >
          Essay Queue
        </button>
        <button
          className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "review"
              ? "border-sd-primary text-sd-primary"
              : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
          }`}
          onClick={() => setActiveTab("review")}
        >
          Teacher Review
        </button>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">MCQ Auto-Scored</p>
                    <p className="text-2xl font-bold text-slate-900">1,245</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                    <ClipboardEdit className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Pending Essays</p>
                    <p className="text-2xl font-bold text-slate-900">42</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">AI Suggestions</p>
                    <p className="text-2xl font-bold text-slate-900">42</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Recent Exam Sessions</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold">
                    <tr>
                      <th className="px-4 py-3">Session Name</th>
                      <th className="px-4 py-3">Completed Attempts</th>
                      <th className="px-4 py-3">MCQ Status</th>
                      <th className="px-4 py-3">Essay Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    <tr className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-900">Midterm Mathematics Grade 5</td>
                      <td className="px-4 py-3">30 / 30</td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Completed</span></td>
                      <td className="px-4 py-3"><span className="text-slate-400 italic">No Essays</span></td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="outline" size="sm">Calculate Final Score</Button>
                      </td>
                    </tr>
                     <tr className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-900">English Literature Final</td>
                      <td className="px-4 py-3">28 / 30</td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Completed</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">42 Pending</span></td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" onClick={() => setActiveTab("queue")}>Review Essays</Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "queue" && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Essay Review Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between hover:bg-slate-50 transition-colors">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-1">Q{i}: Explain the significance of the main character&apos;s journey.</h4>
                    <p className="text-sm text-slate-500 mb-2">Student: NIS 100{i} • English Literature Final</p>
                    <div className="bg-slate-100 p-3 rounded-md text-sm text-slate-700 line-clamp-2">
                      The main character&apos;s journey represents a coming-of-age story where...
                    </div>
                  </div>
                  <div className="shrink-0 flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                     <Button className="w-full md:w-auto" onClick={() => setActiveTab("review")}>Review Answer</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "review" && (
        <div className="space-y-6">
           <Card className="border-0 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-100">
               <div className="flex items-start justify-between gap-4">
                 <div>
                   <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-800 mb-2">English Literature Final</span>
                   <CardTitle className="text-lg">Q1: Explain the significance of the main character&apos;s journey.</CardTitle>
                   <p className="text-sm text-slate-500 mt-1">Student: NIS 1001 • Attempt ID: 8f72a...</p>
                 </div>
                 <div className="text-right">
                   <p className="text-sm font-medium text-slate-500">Max Score</p>
                   <p className="text-2xl font-bold text-slate-900">10</p>
                 </div>
               </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                   <div>
                     <h4 className="text-sm font-semibold text-slate-900 mb-2">Student&apos;s Answer</h4>
                     <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-slate-700 text-sm whitespace-pre-wrap min-h-[150px]">
                        The main character&apos;s journey represents a coming-of-age story where they learn to overcome their internal fears. Through facing the dragon, which symbolizes their anxiety, they realize that true courage isn&apos;t the absence of fear, but acting despite it.
                     </div>
                   </div>
                   <div>
                     <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
                       <BrainCircuit className="w-4 h-4 text-purple-600" />
                       AI Suggested Score & Feedback
                     </h4>
                     <div className="bg-purple-50 border border-purple-100 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-purple-900">Suggested Score: 8 / 10</span>
                          <Button size="sm" variant="outline" className="h-7 text-xs border-purple-200 text-purple-700 hover:bg-purple-100">Apply Score</Button>
                        </div>
                        <p className="text-sm text-purple-800">
                          The student correctly identified the symbolic nature of the dragon and the theme of coming-of-age. However, they could have provided specific examples from the text to strengthen their argument.
                        </p>
                     </div>
                   </div>
                </div>

                <div className="space-y-4 bg-slate-50 p-4 rounded-lg border border-slate-100 h-fit">
                   <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2">Teacher Evaluation</h4>

                   <div>
                     <label className="block text-xs font-medium text-slate-700 mb-1">Final Score</label>
                     <input type="number" min="0" max="10" defaultValue="8" className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary" />
                   </div>

                   <div>
                     <label className="block text-xs font-medium text-slate-700 mb-1">Feedback (Optional)</label>
                     <textarea rows={4} className="w-full p-3 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary resize-none" placeholder="Provide feedback to the student..."></textarea>
                   </div>

                   <Button className="w-full bg-sd-primary hover:bg-sd-primary/90 text-white">Save & Next</Button>
                   <Button variant="outline" className="w-full">Skip for now</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
