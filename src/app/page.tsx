"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { HelpCircle, History, Loader2, Sparkles, MessageSquareQuote, Image as ImageIcon, BookOpen, FileDown, Heart } from "lucide-react";
import Image from "next/image";
import jsPDF from "jspdf";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { handleQuestionSubmit, handleImageGenerationSubmit, handleExplanationSubmit } from "./actions";
import { BOARDS, GRADES, LANGUAGES, SUBJECTS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { Auth } from "@/components/auth";


const qnaFormSchema = z.object({
  question: z.string().min(10, "Please ask a more detailed question."),
  language: z.string(),
  board: z.string(),
  subject: z.string(),
  grade: z.string(),
});

type QnaFormValues = z.infer<typeof qnaFormSchema>;

const imageFormSchema = z.object({
    prompt: z.string().min(5, "Please provide a more detailed prompt."),
});

type ImageFormValues = z.infer<typeof imageFormSchema>;

const explanationFormSchema = z.object({
  topic: z.string().min(3, "Please enter a topic."),
  board: z.string(),
  subject: z.string(),
  grade: z.string(),
});

type ExplanationFormValues = z.infer<typeof explanationFormSchema>;


interface QnaHistoryItem {
  question: string;
  answer: string;
}

declare const Razorpay: any;

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [qnaResult, setQnaResult] = React.useState<string | null>(null);
  const [isQnaLoading, setIsQnaLoading] = React.useState(false);
  const [qnaHistory, setQnaHistory] = React.useState<QnaHistoryItem[]>([]);

  const [imageResult, setImageResult] = React.useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = React.useState(false);

  const [explanationResult, setExplanationResult] = React.useState<string | null>(null);
  const [isExplanationLoading, setIsExplanationLoading] = React.useState(false);
  const explanationTopicRef = React.useRef<string>("");
  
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

  const imageForm = useForm<ImageFormValues>({
    resolver: zodResolver(imageFormSchema),
    defaultValues: {
      prompt: "",
    },
  });

  const explanationForm = useForm<ExplanationFormValues>({
    resolver: zodResolver(explanationFormSchema),
    defaultValues: {
      topic: "",
      board: "CBSE",
      subject: "Science",
      grade: "10",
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

  const onImageSubmit = async (data: ImageFormValues) => {
    setIsImageLoading(true);
    setImageResult(null);
    const result = await handleImageGenerationSubmit(data);
    if (result.success && result.data) {
      setImageResult(result.data.imageUrl);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "An unexpected error occurred.",
      });
    }
    setIsImageLoading(false);
  };

  const onExplanationSubmit = async (data: ExplanationFormValues) => {
    setIsExplanationLoading(true);
    setExplanationResult(null);
    explanationTopicRef.current = data.topic;
    const result = await handleExplanationSubmit(data);
    if (result.success && result.data) {
      setExplanationResult(result.data.explanation);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "An unexpected error occurred.",
      });
    }
    setIsExplanationLoading(false);
  };

  const handleDownloadPdf = () => {
    if (!explanationResult) return;
    const doc = new jsPDF();
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.text(explanationTopicRef.current, 105, 20, { align: "center" });

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(12);

    const splitText = doc.splitTextToSize(explanationResult, 180);
    doc.text(splitText, 15, 35);
    
    doc.save(`${explanationTopicRef.current.replace(/ /g, "_")}.pdf`);
  };

  const handlePayment = () => {
    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Razorpay Key ID is not configured.",
      });
      return;
    }

    const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: "10000", // amount in the smallest currency unit (10000 paisa = 100 INR)
        currency: "INR",
        name: "Gyan Setu Lite",
        description: "Donation to support the platform",
        image: "https://placehold.co/128x128.png", // Replace with your logo
        handler: function (response: any){
            toast({
              title: "Payment Successful",
              description: `Payment ID: ${response.razorpay_payment_id}`,
            })
        },
        prefill: {
            name: user?.displayName || "",
            email: user?.email || "",
            contact: ""
        },
        notes: {
            address: "Gyan Setu Lite Donation"
        },
        theme: {
            color: "#3399cc"
        }
    };
    const rzp = new Razorpay(options);
    rzp.open();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl">
        <header className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-4">
            <Logo />
            <div className="text-left">
              <h1 className="font-headline text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight">
                Gyan Setu <span className="text-accent-qna">Lite</span>
              </h1>
              <p className="text-muted-foreground mt-3 text-lg sm:text-xl max-w-xl">
                Your friendly study partner for instant answers.
              </p>
            </div>
          </div>
          <Auth />
        </header>

        <main className="space-y-8">
            <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-qna">
              <CardHeader>
                <CardTitle className="text-2xl font-bold flex items-center"><HelpCircle className="mr-3 h-7 w-7 text-accent-qna"/>Ask Anything</CardTitle>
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
              <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-qna-result">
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

            <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-explain">
              <CardHeader>
                <CardTitle className="text-2xl font-bold flex items-center"><BookOpen className="mr-3 h-7 w-7 text-accent-explain"/>Explain a Chapter</CardTitle>
                <CardDescription>Get a detailed explanation of any topic, ready to download.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...explanationForm}>
                  <form onSubmit={explanationForm.handleSubmit(onExplanationSubmit)} className="space-y-6">
                    <FormField
                      control={explanationForm.control}
                      name="topic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-semibold">Topic or Chapter Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Photosynthesis, The Mughal Empire"
                              className="text-base bg-background/80 h-14"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <FormField control={explanationForm.control} name="grade" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Grade</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>Class {g}</SelectItem>)}</SelectContent>
                          </Select>
                        </FormItem>
                      )}/>
                      <FormField control={explanationForm.control} name="subject" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Subject</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                          </Select>
                        </FormItem>
                      )}/>
                      <FormField control={explanationForm.control} name="board" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold">Board</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger className="bg-background/80"><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{BOARDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                          </Select>
                        </FormItem>
                      )}/>
                    </div>
                    <Button type="submit" size="lg" className="w-full text-lg h-14 font-bold bg-accent-explain text-accent-explain-foreground hover:bg-accent-explain/90" disabled={isExplanationLoading}>
                      {isExplanationLoading ? (
                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-6 w-6" />
                      )}
                      Get Explanation
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {(isExplanationLoading || explanationResult) && (
              <Card className="mt-8 border-2 border-border/80 shadow-lg shadow-black/5 bg-card-explain-result">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="font-headline flex items-center text-2xl font-bold">
                      <Sparkles className="mr-3 h-6 w-6 text-accent-explain" /> Explanation
                    </CardTitle>
                    {!isExplanationLoading && explanationResult && (
                      <Button onClick={handleDownloadPdf} variant="outline" size="sm">
                        <FileDown className="mr-2 h-4 w-4" />
                        Download PDF
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  {isExplanationLoading ? (
                    <div className="space-y-3 pt-2">
                      <Skeleton className="h-5 w-full bg-background/50" />
                      <Skeleton className="h-5 w-full bg-background/50" />
                      <Skeleton className="h-5 w-4/5 bg-background/50" />
                       <Skeleton className="h-5 w-full bg-background/50" />
                      <Skeleton className="h-5 w-2/3 bg-background/50" />
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{explanationResult}</p>
                  )}
                </CardContent>
              </Card>
            )}


            <Card className="border-2 border-border/80 shadow-lg shadow-black/5 bg-card-explain">
              <CardHeader>
                <CardTitle className="text-2xl font-bold flex items-center"><ImageIcon className="mr-3 h-7 w-7 text-accent"/>Generate Image</CardTitle>
                <CardDescription>Create a visual representation from your text description.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...imageForm}>
                  <form onSubmit={imageForm.handleSubmit(onImageSubmit)} className="space-y-6">
                    <FormField
                      control={imageForm.control}
                      name="prompt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-semibold">Image Prompt</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., A detailed diagram of a plant cell with labels"
                              className="text-base bg-background/80 h-14"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" size="lg" className="w-full text-lg h-14 font-bold" disabled={isImageLoading}>
                      {isImageLoading ? (
                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-6 w-6" />
                      )}
                      Generate Image
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {(isImageLoading || imageResult) && (
              <Card className="mt-8 border-2 border-border/80 shadow-lg shadow-black/5 bg-card-explain-result">
                <CardHeader><CardTitle className="font-headline flex items-center text-2xl font-bold">
                  <Sparkles className="mr-3 h-6 w-6 text-accent" /> Generated Image
                </CardTitle></CardHeader>
                <CardContent className="pt-2 flex items-center justify-center">
                  {isImageLoading ? (
                    <div className="w-full aspect-video flex items-center justify-center">
                        <Loader2 className="h-12 w-12 animate-spin text-accent" />
                    </div>
                  ) : (
                    imageResult && <Image src={imageResult} alt="Generated image" width={512} height={512} className="rounded-lg border-2 border-border" />
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="border-2 border-border/80 shadow-lg shadow-black/5">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold flex items-center"><Heart className="mr-3 h-7 w-7 text-red-500"/>Support Us</CardTitle>
                    <CardDescription>If you find this platform helpful, please consider supporting us with a small donation.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handlePayment} size="lg" className="w-full text-lg h-14 font-bold bg-red-500 text-white hover:bg-red-600">
                        <Heart className="mr-2 h-6 w-6" />
                        Donate ₹100
                    </Button>
                </CardContent>
            </Card>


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
        </main>
      </div>
    </div>
  );
}
