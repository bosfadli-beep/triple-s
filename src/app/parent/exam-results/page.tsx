"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { PageContainer } from "@/components/shared/page-container";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions/permission-constants";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MockExamPublishService } from "@/lib/myexam/mock-publish-service";
import { ExamPublishWithPackage } from "@/lib/myexam/myexam-types";
import { toast } from "sonner";
import { Loader2, FileText, CheckCircle, User } from "lucide-react";

export default function ParentExamResultsPage() {
  const [publishes, setPublishes] = useState<ExamPublishWithPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadPublishes = async () => {
      try {
        setIsLoading(true);
        const data = await MockExamPublishService.getPublishes();
        // Only show results where allow_parent_view is true
        const visibleData = data.filter(p => p.allow_parent_view);
        if (isMounted) {
          setPublishes(visibleData);
        }
      } catch {
        if (isMounted) {
          toast.error("Failed to load student exam results");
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

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.PARENT]}>
      <PageContainer>
        <div className="space-y-6">
          <PageHeader
            title="Student Exam Results"
            description="View published exam scores and performance for your child."
          />

          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishes.map((publish) => (
                <Card key={publish.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3 border-b bg-muted/20">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2 bg-background w-fit px-2 py-1 rounded-md border">
                          <User className="h-3 w-3" /> Student Name
                        </div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="h-5 w-5 text-purple-600" />
                          {publish.exam_package?.title || "Exam"}
                        </CardTitle>
                        <CardDescription>
                          Published {new Date(publish.published_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex flex-col items-center justify-center space-y-2 py-4">
                      <div className="text-sm text-muted-foreground">Final Score</div>
                      <div className="text-4xl font-bold text-emerald-600 flex items-center gap-2">
                        92 <span className="text-lg text-muted-foreground font-normal">/ 100</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-emerald-600 font-medium mt-2">
                        <CheckCircle className="h-4 w-4" /> Passed
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {publishes.length === 0 && (
                <div className="col-span-full text-center p-12 border border-dashed rounded-xl bg-muted/30">
                  <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-1">No Results Available</h3>
                  <p className="text-muted-foreground">The school hasn&apos;t published any exam results for your child yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </PageContainer>
    </RoleGuard>
  );
}
