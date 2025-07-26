"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BookOpen, Download, HelpCircle, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { handleChapterExplanationSubmit, handleQuestionSubmit } from "./actions";
import { BOARDS, GRADES, LANGUAGES, SUBJECTS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

const qnaFormSchema = z.object({
  question: z.string().min(10, "Please ask a more detailed question."),
  language: z.string(),
  board: z.string(),
  subject: z.string(),
  grade: z.string(),
});

type QnaFormValues = z.infer<typeof qnaFormSchema>;

const chapterFormSchema = z.object({
  chapterName: z.string().min(3, "Chapter name must be at least 3 characters."),
  subject: z.string(),
  gradeLevel: z.string(),
  board: z.string(),
});

type ChapterFormValues = z.infer<typeof chapterFormSchema>;

export default function Home() {
  const { toast } = useToast();
  const [qnaResult, setQnaResult] = React.useState<string | null>(null);
  const [isQnaLoading, setIsQnaLoading] = React.useState(false);
  
  const [chapterPdfUri, setChapterPdfUri] = React.useState<string | null>(null);
  const [isChapterLoading, setIsChapterLoading] = React.useState(false);

  const qnaForm = useForm<QnaFormValues>({
    resolver: zodResolver(qnaFormSchema),
    defaultValues: {
      question: "",
      language: "English",
      board: "CBSE",
      subject: "Science",
      grade: "10",
    },
  });

  const chapterForm = useForm<ChapterFormValues>({
    resolver: zodResolver(chapterFormSchema),
    defaultValues: {
      chapterName: "",
      subject: "Science",
      gradeLevel: "10",
      board: "CBSE",
    },
  });

  const onQnaSubmit = async (data: QnaFormValues) => {
    setIsQnaLoading(true);
    setQnaResult(null);
    const result = await handleQuestionSubmit(data);
    if (result.success && result.data) {
      setQnaResult(result.data.answer);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "An unexpected error occurred.",
      });
    }
    setIsQnaLoading(false);
  };

  const onChapterSubmit = async (data: ChapterFormValues) => {
    setIsChapterLoading(true);
    setChapterPdfUri(null);
    const result = await handleChapterExplanationSubmit(data);
    if (result.success && result.data) {
      setChapterPdfUri(result.data.pdfDataUri);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "An unexpected error occurred.",
      });
    }
    setIsChapterLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl">
        <header className="text-center mb-8">
          <h1 className="font-headline text-4xl sm:text-5xl font-bold text-foreground">
            ज्ञान सेतु लाइट
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Your AI-powered study partner
          </p>
        </header>

        <main>
          <Tabs defaultValue="qna" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-12">
              <TabsTrigger value="qna" className="h-full text-base">
                <HelpCircle className="mr-2 h-5 w-5" /> Ask a Question
              </TabsTrigger>
              <TabsTrigger value="explain" className="h-full text-base">
                <BookOpen className="mr-2 h-5 w-5" /> Chapter Explanation
              </TabsTrigger>
            </TabsList>
            <TabsContent value="qna" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <Form {...qnaForm}>
                    <form onSubmit={qnaForm.handleSubmit(onQnaSubmit)} className="space-y-6">
                      <FormField
                        control={qnaForm.control}
                        name="question"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-lg">Your Question</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="e.g., What is photosynthesis?"
                                className="min-h-[100px] text-base"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={qnaForm.control} name="grade" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grade</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>Class {g}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="subject" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="board" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Board</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="language" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Language</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                      </div>
                      <Button type="submit" className="w-full text-lg h-12" disabled={isQnaLoading}>
                        {isQnaLoading ? (
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                          <Sparkles className="mr-2 h-5 w-5" />
                        )}
                        Get Answer
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
              {(isQnaLoading || qnaResult) && (
                <Card className="mt-6">
                  <CardHeader><CardTitle className="font-headline flex items-center">
                    <Sparkles className="mr-2 text-primary" /> AI Generated Answer
                  </CardTitle></CardHeader>
                  <CardContent>
                    {isQnaLoading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-base">{qnaResult}</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="explain" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <Form {...chapterForm}>
                    <form onSubmit={chapterForm.handleSubmit(onChapterSubmit)} className="space-y-6">
                       <FormField
                        control={chapterForm.control}
                        name="chapterName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-lg">Chapter Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., The Living World" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={chapterForm.control} name="gradeLevel" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grade</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>Class {g}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={chapterForm.control} name="subject" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                         <FormField control={chapterForm.control} name="board" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Board</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                      </div>
                      <Button type="submit" className="w-full text-lg h-12" disabled={isChapterLoading}>
                        {isChapterLoading ? (
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                          <Sparkles className="mr-2 h-5 w-5" />
                        )}
                        Generate Explanation PDF
                      </Button>
                    </form>
                  </Form>
                   {chapterPdfUri && (
                     <Button asChild variant="default" className="w-full text-lg h-12 mt-4 bg-accent text-accent-foreground hover:bg-accent/90">
                      <a href={chapterPdfUri} download={`${chapterForm.getValues("chapterName")}.pdf`}>
                        <Download className="mr-2 h-5 w-5" />
                        Download PDF
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
