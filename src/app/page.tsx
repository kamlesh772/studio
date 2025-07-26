"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BookOpen, Download, HelpCircle, History, Loader2, Sparkles, MessageSquareQuote } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Auth } from "@/components/auth";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";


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

interface QnaHistoryItem {
  question: string;
  answer: string;
}

export default function Home() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState("qna");
  const [qnaResult, setQnaResult] = React.useState<string | null>(null);
  const [isQnaLoading, setIsQnaLoading] = React.useState(false);
  const [qnaHistory, setQnaHistory] = React.useState<QnaHistoryItem[]>([]);
  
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
      setQnaHistory((prevHistory) => [
        { question: data.question, answer: result.data!.answer },
        ...prevHistory,
      ]);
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
    const result = await handleChapterExplanationSubmit({
      ...data,
      gradeLevel: parseInt(data.gradeLevel, 10),
    });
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
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl">
        <header className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-4">
            <Logo />
            <div className="text-left">
              <h1 className="font-headline text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight">
                Gyan Setu <span className={cn("transition-colors", activeTab === 'qna' ? 'text-accent-qna' : 'text-accent-explain')}>Lite</span>
              </h1>
              <p className="text-muted-foreground mt-3 text-lg sm:text-xl max-w-xl">
                Your friendly study partner for instant answers and clear chapter summaries.
              </p>
            </div>
          </div>
          <Auth />
        </header>

        <main>
          <Tabs defaultValue="qna" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 h-14 rounded-lg p-1.5 bg-card-qna-light">
              <TabsTrigger
                value="qna"
                className={cn(
                  "h-full text-base font-semibold rounded-md transition-colors data-[state=inactive]:hover:bg-muted data-[state=active]:text-accent-qna-foreground data-[state=active]:bg-accent-qna",
                )}
              >
                <HelpCircle className="mr-2 h-5 w-5" /> Ask a Question
              </TabsTrigger>
              <TabsTrigger
                value="explain"
                className={cn(
                  "h-full text-base font-semibold rounded-md transition-colors data-[state=inactive]:hover:bg-muted data-[state=active]:text-accent-explain-foreground data-[state=active]:bg-accent-explain",
                )}
              >
                <BookOpen className="mr-2 h-5 w-5" /> Chapter Explanation
              </TabsTrigger>
            </TabsList>
            <TabsContent value="qna" className="mt-8">
              <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-qna">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Ask Anything</CardTitle>
                  <CardDescription>Get a quick, clear answer to your toughest questions.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...qnaForm}>
                    <form onSubmit={qnaForm.handleSubmit(onQnaSubmit)} className="space-y-6">
                      <FormField
                        control={qnaForm.control}
                        name="question"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold">Your Question</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="e.g., Explain Newton's First Law of Motion."
                                className="min-h-[120px] text-base bg-background/80"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <FormField control={qnaForm.control} name="grade" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Grade</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>Class {g}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="subject" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Subject</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="board" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Board</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={qnaForm.control} name="language" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Language</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                      </div>
                      <Button type="submit" size="lg" className="w-full text-lg h-14 font-bold bg-accent-qna text-accent-qna-foreground hover:bg-accent-qna/90" disabled={isQnaLoading}>
                        {isQnaLoading ? (
                          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                        ) : (
                          <Sparkles className="mr-2 h-6 w-6" />
                        )}
                        Get Answer
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
              {(isQnaLoading || qnaResult) && (
                <Card className="mt-8 border-2 border-border/80 shadow-lg shadow-black/5 bg-card-qna-result">
                  <CardHeader><CardTitle className="font-headline flex items-center text-2xl font-bold">
                    <Sparkles className="mr-3 h-6 w-6 text-accent-qna" /> Answer
                  </CardTitle></CardHeader>
                  <CardContent className="pt-2">
                    {isQnaLoading ? (
                      <div className="space-y-3 pt-2">
                        <Skeleton className="h-5 w-full bg-background/50" />
                        <Skeleton className="h-5 w-full bg-background/50" />
                        <Skeleton className="h-5 w-4/5 bg-background/50" />
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-base leading-relaxed">{qnaResult}</p>
                    )}
                  </CardContent>
                </Card>
              )}
               {qnaHistory.length > 0 && (
                <Card className="mt-8 border-2 border-border/80 shadow-lg shadow-black/5 bg-card-history">
                  <CardHeader>
                    <CardTitle className="font-headline flex items-center text-2xl font-bold">
                      <History className="mr-3 h-6 w-6 text-accent-qna" /> History
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <Accordion type="single" collapsible className="w-full">
                      {qnaHistory.map((item, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                          <AccordionTrigger className="text-left hover:no-underline text-base font-medium">
                            <p className="truncate flex items-center">
                              <MessageSquareQuote className="mr-3 h-5 w-5 shrink-0 text-muted-foreground" />
                              {item.question}
                            </p>
                          </AccordionTrigger>
                          <AccordionContent className="whitespace-pre-wrap text-base leading-relaxed text-muted-foreground pl-10">
                            {item.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            <TabsContent value="explain" className="mt-8">
              <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-explain">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Explain a Chapter</CardTitle>
                  <CardDescription>Get a complete explanation of any chapter, delivered as a PDF.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...chapterForm}>
                    <form onSubmit={chapterForm.handleSubmit(onChapterSubmit)} className="space-y-6">
                       <FormField
                        control={chapterForm.control}
                        name="chapterName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold">Chapter Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., The Fundamental Unit of Life" {...field} className="h-12 text-base bg-background/80" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FormField control={chapterForm.control} name="gradeLevel" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Grade</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="h-12 bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>Class {g}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                        <FormField control={chapterForm.control} name="subject" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Subject</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="h-12 bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                         <FormField control={chapterForm.control} name="board" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-semibold">Board</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="h-12 bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>{BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                            </Select>
                          </FormItem>
                        )}/>
                      </div>
                      <Button type="submit" size="lg" className="w-full text-lg h-14 font-bold bg-accent-explain text-accent-explain-foreground hover:bg-accent-explain/90" disabled={isChapterLoading}>
                        {isChapterLoading ? (
                          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                        ) : (
                          <BookOpen className="mr-2 h-6 w-6" />
                        )}
                        Generate Explanation PDF
                      </Button>
                    </form>
                  </Form>
                  {isChapterLoading && (
                     <div className="w-full text-center mt-6">
                      <p className="text-muted-foreground flex items-center justify-center">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                        Generating your PDF, please wait a moment...
                      </p>
                    </div>
                  )}
                   {chapterPdfUri && !isChapterLoading && (
                     <Card className="mt-6 bg-card-explain-result">
                        <CardContent className="p-4 flex items-center justify-between">
                            <p className="font-medium text-secondary-foreground">Your PDF is ready!</p>
                            <Button asChild variant="default" className="bg-accent-explain text-accent-explain-foreground hover:bg-accent-explain/90 font-bold">
                                <a href={chapterPdfUri} download={`${chapterForm.getValues("chapterName") || 'chapter'}.pdf`}>
                                <Download className="mr-2 h-5 w-5" />
                                Download
                                </a>
                            </Button>
                        </CardContent>
                     </Card>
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
