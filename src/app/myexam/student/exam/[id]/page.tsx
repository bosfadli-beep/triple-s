"use client";

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { PageContainer } from '@/components/shared/page-container';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

// Mock Data
const MOCK_QUESTIONS = [
  { id: 1, text: "What is 2 + 2?", options: ["3", "4", "5", "6"] },
  { id: 2, text: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"] },
  { id: 3, text: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"] },
  { id: 4, text: "Who painted the Mona Lisa?", options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"] },
  { id: 5, text: "What is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"] }
];

export default function StudentExamPage() {
  const [examState, setExamState] = useState<'landing' | 'active' | 'submitted'>('landing');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(90 * 60); // 90 minutes in seconds
  const [isInitialized, setIsInitialized] = useState(false);

  // Resume Logic
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('student_exam_state');
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          setTimeout(() => {
            setExamState(parsed.examState);
            setCurrentQuestionIndex(parsed.currentQuestionIndex);
            setAnswers(parsed.answers);
            setTimeLeft(parsed.timeLeft);
            setIsInitialized(true);
          }, 0);
          return;
        } catch {
          console.error("Failed to parse saved exam state");
        }
      }
      setTimeout(() => setIsInitialized(true), 0);
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (isInitialized && examState !== 'landing') {
      localStorage.setItem('student_exam_state', JSON.stringify({
        examState,
        currentQuestionIndex,
        answers,
        timeLeft
      }));
    }
  }, [examState, currentQuestionIndex, answers, timeLeft, isInitialized]);

  const startExam = () => {
    setExamState('active');
  };

  const handleSubmit = () => {
    if (confirm("Are you sure you want to submit your exam? You cannot change your answers after submitting.")) {
      setExamState('submitted');
      localStorage.removeItem('student_exam_state');
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (examState === 'active' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && examState === 'active') {
      setTimeout(() => {
        setExamState('submitted');
        localStorage.removeItem('student_exam_state');
      }, 0);
    }
    return () => clearInterval(timer);
  }, [examState, timeLeft]);

  const handleAnswerSelect = (option: string) => {
    const questionId = MOCK_QUESTIONS[currentQuestionIndex].id;
    setAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? `${h}:` : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const renderActiveExam = () => {
    const currentQuestion = MOCK_QUESTIONS[currentQuestionIndex];
    const currentAnswer = answers[currentQuestion.id];

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Question {currentQuestionIndex + 1} of {MOCK_QUESTIONS.length}</CardTitle>
              <div className="text-lg font-mono font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded">
                Time: {formatTime(timeLeft)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg mb-6">{currentQuestion.text}</p>
              <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleAnswerSelect(option)}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      currentAnswer === option
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        currentAnswer === option ? 'border-blue-500' : 'border-slate-300'
                      }`}>
                        {currentAnswer === option && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                      </div>
                      <span>{option}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t pt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>
              {currentQuestionIndex === MOCK_QUESTIONS.length - 1 ? (
                <Button onClick={handleSubmit} variant="default" className="bg-green-600 hover:bg-green-700">
                  Submit
                </Button>
              ) : (
                <Button
                  onClick={() => setCurrentQuestionIndex(prev => Math.min(MOCK_QUESTIONS.length - 1, prev + 1))}
                >
                  Next
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>

        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Question Navigation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2 mb-6">
                {MOCK_QUESTIONS.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentQuestionIndex;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      className={`w-8 h-8 rounded text-sm font-medium flex items-center justify-center ${
                        isCurrent
                          ? 'bg-blue-600 text-white'
                          : isAnswered
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <Button onClick={handleSubmit} variant="outline" className="w-full border-green-600 text-green-700 hover:bg-green-50">
                Submit Exam
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderSubmitted = () => (
    <Card className="max-w-xl mx-auto text-center py-12">
      <CardContent className="space-y-4">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Exam Submitted Successfully!</h2>
        <p className="text-slate-500">
          Your answers have been saved. You may now close this window.
        </p>
      </CardContent>
    </Card>
  );

  const renderLanding = () => (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Midterm Mathematics Examination</CardTitle>
        <CardDescription>Academic Year 2023/2024 - Semester 1</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col space-y-1">
            <span className="text-slate-500 font-medium">Duration</span>
            <span className="font-semibold text-slate-900">90 Minutes</span>
          </div>
          <div className="flex flex-col space-y-1">
            <span className="text-slate-500 font-medium">Total Questions</span>
            <span className="font-semibold text-slate-900">40 Questions</span>
          </div>
        </div>

        <Separator className="my-4" />

        <div>
          <h3 className="text-lg font-semibold mb-2">Instructions</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
            <li>Ensure you have a stable internet connection before starting the exam.</li>
            <li>Once you start, the timer will continuously run even if you close the browser.</li>
            <li>You can navigate between questions using the &apos;Previous&apos; and &apos;Next&apos; buttons, or the question grid.</li>
            <li>Your answers are automatically saved when you select an option or move to a different question.</li>
            <li>Click the &apos;Submit&apos; button on the last question when you are finished.</li>
            <li>Do not refresh the page unnecessarily. If disconnected, you can resume the exam within the allotted time.</li>
          </ul>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end border-t pt-6">
        <Button onClick={startExam} size="lg">
          Start Exam
        </Button>
      </CardFooter>
    </Card>
  );

  if (!isInitialized) {
    return <div className="p-8 text-center text-slate-500">Loading exam...</div>;
  }

  return (
    <PageContainer>
      <PageHeader
        title="Student Exam"
        description="Take your exam"
      />
      <div className="mt-6">
        {examState === 'landing' && renderLanding()}
        {examState === 'active' && renderActiveExam()}
        {examState === 'submitted' && renderSubmitted()}
      </div>
    </PageContainer>
  );
}
