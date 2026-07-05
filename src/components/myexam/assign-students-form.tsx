"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FilterToolbar } from "@/components/shared/filter-toolbar";

// Static mock data for students
const MOCK_STUDENTS = [
  { id: "stu-1", nis: "2023001", full_name: "Ahmad Rizki", current_classroom_name: "Grade 5A" },
  { id: "stu-2", nis: "2023002", full_name: "Budi Santoso", current_classroom_name: "Grade 5A" },
  { id: "stu-3", nis: "2023003", full_name: "Citra Kirana", current_classroom_name: "Grade 5B" },
  { id: "stu-4", nis: "2023004", full_name: "Dewi Lestari", current_classroom_name: "Grade 5B" },
  { id: "stu-5", nis: "2023005", full_name: "Eko Prasetyo", current_classroom_name: "Grade 6A" },
];

export default function AssignStudentsForm({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  // Pre-select some students to simulate existing assignments
  const [selectedStudents, setSelectedStudents] = useState<string[]>(["stu-1", "stu-2"]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredStudents = MOCK_STUDENTS.filter(s =>
    s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nis.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleStudent = (id: string) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(studentId => studentId !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    const allFilteredIds = filteredStudents.map(s => s.id);
    const allSelected = allFilteredIds.every(id => selectedStudents.includes(id));

    if (allSelected) {
      setSelectedStudents(prev => prev.filter(id => !allFilteredIds.includes(id)));
    } else {
      const newSelections = new Set([...selectedStudents, ...allFilteredIds]);
      setSelectedStudents(Array.from(newSelections));
    }
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      // Simulate API call delay for assigning students to exam_session_students
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log(`Saved ${selectedStudents.length} students to session ${sessionId}`);
      router.push("/myexam/sessions");
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const allFilteredSelected = filteredStudents.length > 0 &&
    filteredStudents.every(s => selectedStudents.includes(s.id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign Students</CardTitle>
        <CardDescription>Select the students who are allowed to participate in this exam session.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">

        <FilterToolbar
          searchPlaceholder="Search by name or NIS..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <div className="border rounded-md">
          <div className="flex items-center p-4 border-b bg-slate-50 font-medium">
            <Checkbox
              checked={allFilteredSelected}
              onCheckedChange={selectAll}
              className="mr-4"
            />
            <div className="grid grid-cols-3 w-full">
              <div>Student Name</div>
              <div>NIS</div>
              <div>Classroom</div>
            </div>
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {filteredStudents.length === 0 ? (
              <div className="p-8 text-center text-slate-500">No students found matching your search.</div>
            ) : (
              filteredStudents.map(student => (
                <div
                  key={student.id}
                  className="flex items-center p-4 border-b last:border-b-0 hover:bg-slate-50/50 cursor-pointer"
                  onClick={() => toggleStudent(student.id)}
                >
                  <Checkbox
                    checked={selectedStudents.includes(student.id)}
                    onCheckedChange={() => toggleStudent(student.id)}
                    className="mr-4"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="grid grid-cols-3 w-full text-slate-700">
                    <div className="font-medium text-slate-900">{student.full_name}</div>
                    <div>{student.nis}</div>
                    <div>{student.current_classroom_name}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-slate-500">
            {selectedStudents.length} student(s) selected
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              onClick={() => router.push("/myexam/sessions")}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              className="bg-sd-primary text-white"
              onClick={handleSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Assignments"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
