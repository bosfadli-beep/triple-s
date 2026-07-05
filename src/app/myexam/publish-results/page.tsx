"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { PageContainer } from "@/components/shared/page-container";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MockExamPublishService } from "@/lib/myexam/mock-publish-service";
import { ExamPublishWithPackage } from "@/lib/myexam/myexam-types";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function PublishResultsPage() {
  const [publishes, setPublishes] = useState<ExamPublishWithPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadPublishes = async () => {
      try {
        setIsLoading(true);
        const data = await MockExamPublishService.getPublishes();
        if (isMounted) {
          setPublishes(data);
        }
      } catch {
        if (isMounted) {
          toast.error("Failed to load exam publishes");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPublishes();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggle = async (id: string, field: 'allow_student_view' | 'allow_parent_view', currentValue: boolean) => {
    try {
      setUpdatingId(id);
      const updated = await MockExamPublishService.updatePublish(id, { [field]: !currentValue });

      if (updated) {
        setPublishes(prev => prev.map(p => p.id === id ? updated : p));
        toast.success(`Updated visibility settings`);
      }
    } catch {
      toast.error("Failed to update visibility settings");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
      <PageContainer>
        <div className="space-y-6">
          <PageHeader
            title="Publish Exam Results"
            description="Manage visibility of exam results for students and parents."
          />

          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-6">
              {publishes.map((publish) => (
                <Card key={publish.id}>
                  <CardHeader>
                    <CardTitle>{publish.exam_package?.title || "Unknown Exam"}</CardTitle>
                    <CardDescription>
                      Published on {new Date(publish.published_at).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between space-x-2">
                        <Label htmlFor={`student-view-${publish.id}`} className="flex flex-col space-y-1">
                          <span>Student View</span>
                          <span className="font-normal text-sm text-muted-foreground">
                            Allow students to see their results for this exam
                          </span>
                        </Label>
                        <Switch
                          id={`student-view-${publish.id}`}
                          checked={publish.allow_student_view}
                          onCheckedChange={() => handleToggle(publish.id, 'allow_student_view', publish.allow_student_view)}
                          disabled={updatingId === publish.id}
                        />
                      </div>
                      <div className="flex items-center justify-between space-x-2">
                        <Label htmlFor={`parent-view-${publish.id}`} className="flex flex-col space-y-1">
                          <span>Parent View</span>
                          <span className="font-normal text-sm text-muted-foreground">
                            Allow parents to see these results on the parent portal
                          </span>
                        </Label>
                        <Switch
                          id={`parent-view-${publish.id}`}
                          checked={publish.allow_parent_view}
                          onCheckedChange={() => handleToggle(publish.id, 'allow_parent_view', publish.allow_parent_view)}
                          disabled={updatingId === publish.id}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {publishes.length === 0 && (
                <div className="text-center p-8 border rounded-lg bg-muted/20">
                  <p className="text-muted-foreground">No published exams found.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </PageContainer>
    </RoleGuard>
  );
}
