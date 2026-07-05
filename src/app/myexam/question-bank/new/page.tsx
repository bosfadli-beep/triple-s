"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { ACTIONS } from "@/lib/permissions/permission-constants";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Database, Loader as Loader2, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";
import { RichEditor } from "@/components/myexam/rich-editor";
import { Input } from "@/components/ui/input";

export default function NewQuestionBankPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [subjects, setSubjects] = useState<{id: string, name: string}[]>([]);
  const [levels, setLevels] = useState<{id: string, name: string, sort_order: number}[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    subject_id: "",
    level_id: "",
    topic: "",
    difficulty: "Medium",
    question_type: "Multiple Choice",
    status: "Active",
    question_text: "",
    explanation: "",
  });

  const [options, setOptions] = useState<{ option_label: string, option_text: string, is_correct: boolean }[]>([]);
  const [keywords, setKeywords] = useState<{ keyword: string }[]>([]);
  const [mediaList, setMediaList] = useState<{ media_type: string, file_url: string }[]>([]);

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [subjRes, levelRes] = await Promise.all([
          supabase.from("subjects").select("id, name").eq("is_active", true),
          supabase.from("levels").select("id, name, sort_order"),
        ]);
        if (subjRes.data) setSubjects(subjRes.data);
        if (levelRes.data) setLevels(levelRes.data);
      } catch {
        // Handle gracefully if missing
      }
    };
    loadRefs();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRichEditorChange = (field: string) => (val: string) => {
    setFormData({ ...formData, [field]: val });
  };

  const addOption = () => setOptions([...options, { option_label: "", option_text: "", is_correct: false }]);
  const updateOption = (index: number, key: string, val: string | boolean) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [key]: val };
    setOptions(newOptions);
  };
  const removeOption = (index: number) => setOptions(options.filter((_, i) => i !== index));
  const setCorrectOption = (index: number) => {
    if (formData.question_type === "Multiple Choice") {
      setOptions(options.map((opt, i) => ({ ...opt, is_correct: i === index })));
    } else {
      const newOptions = [...options];
      newOptions[index].is_correct = !newOptions[index].is_correct;
      setOptions(newOptions);
    }
  };

  const addKeyword = () => setKeywords([...keywords, { keyword: "" }]);
  const updateKeyword = (index: number, val: string) => {
    const newKeywords = [...keywords];
    newKeywords[index].keyword = val;
    setKeywords(newKeywords);
  };
  const removeKeyword = (index: number) => setKeywords(keywords.filter((_, i) => i !== index));

  const addMedia = () => setMediaList([...mediaList, { media_type: "Image", file_url: "" }]);
  const updateMedia = (index: number, key: string, val: string) => {
    const newMediaList = [...mediaList];
    newMediaList[index] = { ...newMediaList[index], [key]: val };
    setMediaList(newMediaList);
  };
  const removeMedia = (index: number) => setMediaList(mediaList.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { data, error } = await supabase
        .from("question_banks")
        .insert([{
          title: formData.title,
          subject_id: formData.subject_id || null,
          grade_level: levels.find(l => l.id === formData.level_id)?.sort_order || null,
          topic: formData.topic,
          difficulty: formData.difficulty,
          question_type: formData.question_type,
          status: formData.status,
          question_text: formData.question_text,
          explanation: formData.explanation,
        }])
        .select()
        .single();

      if (error) throw new Error(error.message);

      const questionId = data.id;

      if (options.length > 0) {
        const { error: optErr } = await supabase.from("question_options").insert(
          options.map(opt => ({ question_id: questionId, ...opt }))
        );
        if (optErr) console.error("Error inserting options:", optErr.message);
      }

      if (keywords.length > 0) {
        const { error: kwErr } = await supabase.from("question_keywords").insert(
          keywords.filter(k => k.keyword.trim() !== "").map(k => ({ question_id: questionId, keyword: k.keyword }))
        );
        if (kwErr) console.error("Error inserting keywords:", kwErr.message);
      }

      if (mediaList.length > 0) {
        const { error: mediaErr } = await supabase.from("question_media").insert(
          mediaList.filter(m => m.file_url.trim() !== "").map(m => ({ question_id: questionId, ...m }))
        );
        if (mediaErr) console.error("Error inserting media:", mediaErr.message);
      }

      router.push("/myexam/question-bank");
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg((err as Error).message || "Failed to save question");
    } finally {
      setLoading(false);
    }
  };

  return (
     <RoleGuard requiredAction={ACTIONS.CREATE}>
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Question</h1>
                <p className="text-sm text-slate-500 mt-1">Add a new question to the bank.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Question
              </Button>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <Card className="border-0 shadow-sm sticky top-24">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Database className="w-5 h-5 text-sd-primary" />
                    Metadata
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <FormField label="Title" required>
                    <FormInput required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Math Q1" />
                  </FormField>

                  <FormField label="Subject">
                    <FormSelect required name="subject_id" value={formData.subject_id} onChange={handleChange}>
                      <option value="">Select Subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </FormSelect>
                  </FormField>

                  <FormField label="Level">
                    <FormSelect required name="level_id" value={formData.level_id} onChange={handleChange}>
                      <option value="">Select Level</option>
                      {levels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </FormSelect>
                  </FormField>

                  <FormField label="Topic">
                    <FormInput name="topic" value={formData.topic} onChange={handleChange} placeholder="e.g. Algebra" />
                  </FormField>

                  <FormField label="Difficulty">
                    <FormSelect required name="difficulty" value={formData.difficulty} onChange={handleChange}>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </FormSelect>
                  </FormField>

                  <FormField label="Question Type" required>
                    <FormSelect required name="question_type" value={formData.question_type} onChange={handleChange}>
                      <option value="Multiple Choice">Multiple Choice</option>
                      <option value="Essay">Essay</option>
                      <option value="True/False">True/False</option>
                    </FormSelect>
                  </FormField>

                  <FormField label="Status" required>
                    <FormSelect required name="status" value={formData.status} onChange={handleChange}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </FormSelect>
                  </FormField>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    Question Content
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Question Text</label>
                    <RichEditor value={formData.question_text} onChange={handleRichEditorChange("question_text")} />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Explanation</label>
                    <RichEditor value={formData.explanation} onChange={handleRichEditorChange("explanation")} />
                  </div>
                </CardContent>
              </Card>

              {formData.question_type !== "Essay" && (
                <Card className="border-0 shadow-sm">
                  <CardHeader className="border-b border-slate-100 pb-4 flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      Options
                    </CardTitle>
                    <Button type="button" onClick={addOption} variant="outline" size="sm" className="bg-white">
                      <Plus className="w-4 h-4 mr-2" /> Add Option
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    {options.length === 0 ? (
                      <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <p className="text-slate-500 text-sm">No options added yet.</p>
                      </div>
                    ) : (
                      options.map((opt, idx) => (
                        <div key={idx} className="flex gap-4 items-start p-4 bg-slate-50 rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => setCorrectOption(idx)}
                            className={`mt-2 shrink-0 ${opt.is_correct ? 'text-emerald-500' : 'text-slate-300 hover:text-slate-400'}`}
                            title="Mark as correct"
                          >
                            <CheckCircle2 className="w-6 h-6" />
                          </button>
                          <div className="flex-1 space-y-3">
                            <div className="flex gap-3">
                              <Input
                                value={opt.option_label}
                                onChange={(e) => updateOption(idx, "option_label", e.target.value)}
                                placeholder="Label (e.g. A, B, C)"
                                className="w-32 bg-white"
                              />
                              <Input
                                value={opt.option_text}
                                onChange={(e) => updateOption(idx, "option_text", e.target.value)}
                                placeholder="Option text"
                                className="flex-1 bg-white"
                              />
                            </div>
                          </div>
                          <Button type="button" onClick={() => removeOption(idx)} variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4 flex flex-row items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    Keywords & Media
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-700">Keywords</label>
                      <Button type="button" onClick={addKeyword} variant="outline" size="sm" className="bg-white h-8">
                        <Plus className="w-3 h-3 mr-1" /> Add
                      </Button>
                    </div>
                    {keywords.map((kw, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          value={kw.keyword}
                          onChange={(e) => updateKeyword(idx, e.target.value)}
                          placeholder="Keyword"
                          className="flex-1"
                        />
                        <Button type="button" onClick={() => removeKeyword(idx)} variant="ghost" size="icon" className="text-red-500 shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <hr className="border-slate-100" />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-700">Media</label>
                      <Button type="button" onClick={addMedia} variant="outline" size="sm" className="bg-white h-8">
                        <Plus className="w-3 h-3 mr-1" /> Add
                      </Button>
                    </div>
                    {mediaList.map((m, idx) => (
                      <div key={idx} className="flex gap-2">
                        <select
                          value={m.media_type}
                          onChange={(e) => updateMedia(idx, "media_type", e.target.value)}
                          className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary w-32 shrink-0"
                        >
                          <option value="Image">Image</option>
                          <option value="Video">Video</option>
                          <option value="Audio">Audio</option>
                        </select>
                        <Input
                          value={m.file_url}
                          onChange={(e) => updateMedia(idx, "file_url", e.target.value)}
                          placeholder="Media URL"
                          className="flex-1"
                        />
                        <Button type="button" onClick={() => removeMedia(idx)} variant="ghost" size="icon" className="text-red-500 shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

            </div>
          </div>
        </div>
      </AppLayout>
    </RoleGuard>
  );
}
