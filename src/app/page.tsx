"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Folder,
  Loader2,
  Replace,
  Search,
  X,
} from "lucide-react";

import type { MatchResult, MockFile } from "@/app/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { intelligentConfirmationTool, type ConfirmationItem } from "@/ai/flows/intelligent-confirmation-tool";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

const FormSchema = z.object({
  folder: z.string({ required_error: "Please select a folder." }),
  search: z.string().min(1, "Search term cannot be empty."),
  replace: z.string(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function Home() {
  const [results, setResults] = React.useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [searchInitiated, setSearchInitiated] = React.useState(false);
  const { toast } = useToast();
  const { t, tMockFiles, language } = useLanguage();
  
  const mockFiles = tMockFiles();
  const folders = [...new Set(mockFiles.map(f => f.folder))];

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      search: "",
      replace: "",
      folder: folders.length > 0 ? folders[0] : "",
    },
  });

  React.useEffect(() => {
    const currentMockFiles = tMockFiles();
    const currentFolders = [...new Set(currentMockFiles.map(f => f.folder))];
    if (currentFolders.length > 0) {
      form.setValue('folder', currentFolders[0]);
    }
  }, [language, tMockFiles, form]);


  const getContextSnippet = (content: string, index: number, length: number) => {
    const start = Math.max(0, index - 30);
    const end = Math.min(content.length, index + length + 30);
    return content.substring(start, end);
  };

  const handleBatchProcess = async (data: FormValues) => {
    setIsLoading(true);
    setSearchInitiated(true);
    setResults([]);

    const { search, replace, folder } = data;
    const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    let allMatches: Omit<MatchResult, "needsConfirmation" | "reason" | "confirmed">[] = [];

    const filesToSearch = mockFiles.filter((file) => file.folder === folder);

    filesToSearch.forEach((file) => {
      let match;
      while ((match = searchRegex.exec(file.content)) !== null) {
        allMatches.push({
          id: `${file.id}-${match.index}`,
          file,
          matchIndex: match.index,
          originalSnippet: getContextSnippet(file.content, match.index, search.length),
        });
      }
    });

    if (allMatches.length > 0) {
      try {
        const itemsToConfirm: ConfirmationItem[] = allMatches.map((match) => ({
          id: match.id,
          originalText: match.file.content.substring(
            match.matchIndex,
            match.matchIndex + search.length
          ),
          searchText: search,
          replacementText: replace,
          documentContext: match.originalSnippet,
        }));

        const aiResponse = await intelligentConfirmationTool({ items: itemsToConfirm });
        
        const aiResultsMap = new Map(aiResponse.results.map((r) => [r.id, r]));

        const processedResults: MatchResult[] = allMatches.map((match) => {
          const aiResult = aiResultsMap.get(match.id);
          const needsConfirmation = aiResult?.needsConfirmation ?? false;
          return {
            ...match,
            needsConfirmation: needsConfirmation,
            reason: aiResult?.reason,
            confirmed: !needsConfirmation,
          };
        });
        setResults(processedResults);
      } catch (error) {
        console.error("AI confirmation tool failed:", error);
        // Fallback for AI failure: mark all as not needing confirmation
        const processedResults: MatchResult[] = allMatches.map((match) => ({
          ...match,
          needsConfirmation: false,
          reason: "AI check failed, proceeding without confirmation.",
          confirmed: true,
        }));
        setResults(processedResults);
      }
    }

    setIsLoading(false);
  };
  
  const handleConfirmationChange = (resultId: string, checked: boolean) => {
    setResults((prevResults) =>
      prevResults.map((r) => (r.id === resultId ? { ...r, confirmed: checked } : r))
    );
  };
  
  const handleApplyChanges = () => {
    const modifiedFilesCount = new Set(results.filter(r => r.confirmed).map(r => r.file.id)).size;
    toast({
        title: t('successTitle'),
        description: t('successDescription', { count: modifiedFilesCount }),
        action: <div className="p-2 rounded-full bg-green-500"><Check className="text-white h-4 w-4"/></div>
    });
    setResults([]);
    setSearchInitiated(false);
    form.reset();
  }

  const handleToggleAllConfirmations = (checked: boolean) => {
    setResults(prevResults =>
      prevResults.map(r =>
        r.needsConfirmation ? { ...r, confirmed: checked } : r
      )
    );
  };

  const confirmedCount = results.filter(r => r.confirmed).length;
  const needsConfirmationCount = results.filter(r => r.needsConfirmation).length;
  const allNeedingConfirmationsSelected = needsConfirmationCount > 0 && results.filter(r => r.needsConfirmation).every(r => r.confirmed);
  
  React.useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);


  return (
    <main className="min-h-screen w-full bg-background flex items-start justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8 relative">
          <h1 className="text-4xl font-bold text-primary tracking-tight">
            {t('title')}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {t('description')}
          </p>
          <div className="absolute top-0 right-0">
            <LanguageSwitcher />
          </div>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
            <CardTitle>{t('createBatchEdit')}</CardTitle>
            <CardDescription>
              {t('createBatchEditDescription')}
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleBatchProcess)}>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="folder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Folder className="h-4 w-4 mr-2" />
                        {t('folderLabel')}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('selectFolderPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {folders.map((folder) => (
                            <SelectItem key={folder} value={folder}>
                              {folder}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <FormField
                    control={form.control}
                    name="search"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Search className="h-4 w-4 mr-2" />
                          {t('findLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder={t('findPlaceholder')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="replace"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Replace className="h-4 w-4 mr-2" />
                          {t('replaceLabel')}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder={t('replacePlaceholder')} {...field} />
                        </FormControl>
                         <FormDescription>
                          {t('replaceDescription')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full md:w-auto ml-auto">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('processing')}
                    </>
                  ) : (
                    t('startBatchEdit')
                  )}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <AnimatePresence>
        {searchInitiated && (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="mt-8"
            >
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle>{t('reviewChanges')}</CardTitle>
                        <CardDescription>
                            {isLoading ? t('analyzing') : 
                            results.length > 0 ? t('foundChanges', { count: results.length }) : t('noResults')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-4">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                                        <div className="bg-muted rounded-full p-3 animate-pulse"><FileText className="h-6 w-6 text-transparent"/></div>
                                        <div className="space-y-2 flex-1">
                                            <div className="h-4 bg-muted rounded w-1/3 animate-pulse"></div>
                                            <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                                {results.map((result) => (
                                    <ResultItem key={result.id} result={result} formValues={form.getValues()} onConfirmChange={handleConfirmationChange} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                    {!isLoading && results.length > 0 && (
                        <CardFooter className="flex-col sm:flex-row items-center gap-4">
                            {needsConfirmationCount > 0 && (
                                <div className="flex items-center space-x-2 mr-auto">
                                  <Checkbox
                                    id="select-all-confirmations"
                                    checked={allNeedingConfirmationsSelected}
                                    onCheckedChange={(checked) => handleToggleAllConfirmations(checked as boolean)}
                                  />
                                  <label
                                    htmlFor="select-all-confirmations"
                                    className="text-sm text-muted-foreground"
                                  >
                                    {t('changesNeedConfirmation', { count: needsConfirmationCount })}
                                  </label>
                                </div>
                            )}
                            <Button onClick={handleApplyChanges} disabled={confirmedCount === 0} className="w-full sm:w-auto">
                                {confirmedCount > 0 ? t('applyNChanges', { count: confirmedCount }) : t('applyChanges')}
                            </Button>
                        </CardFooter>
                    )}
                </Card>
            </motion.div>
        )}
        </AnimatePresence>
      </div>
    </main>
  );
}


function ResultItem({ result, formValues, onConfirmChange }: { result: MatchResult; formValues: FormValues; onConfirmChange: (id: string, checked: boolean) => void; }) {
  const Icon = result.file.type === 'word' ? FileText : FileSpreadsheet;
  const highlightRegex = new RegExp(`(${formValues.search})`, 'gi');
  const { t } = useLanguage();

  const highlightedSnippet = result.originalSnippet.split(highlightRegex).map((part, index) => 
    highlightRegex.test(part) ? (
      <span key={index} className="bg-yellow-200 text-yellow-800 rounded px-1">
        {part}
      </span>
    ) : (
      part
    )
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={cn("border rounded-lg overflow-hidden", result.needsConfirmation && !result.confirmed ? "border-destructive/50" : "border")}
    >
      {result.needsConfirmation && (
          <Alert variant="destructive" className="rounded-b-none border-x-0 border-t-0">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{t('aiConfirmationNeeded')}</AlertTitle>
            <AlertDescription>{result.reason}</AlertDescription>
          </Alert>
        )}

      <div className="p-4 space-y-3">
        <div className="flex items-center space-x-3">
          <Icon className="h-6 w-6 text-primary flex-shrink-0" />
          <span className="font-medium text-foreground truncate">{result.file.name}</span>
        </div>
        
        <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md font-mono leading-relaxed">
          ...{highlightedSnippet}...
        </div>

        <div className="flex items-center text-sm">
            <span className="bg-red-100 text-red-800 px-2 py-1 rounded-l-md line-through">{formValues.search}</span>
            <ChevronRight className="h-5 w-5 bg-muted text-muted-foreground"/>
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-r-md">{formValues.replace || '""'}</span>
        </div>

        {result.needsConfirmation && (
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox
              id={`confirm-${result.id}`}
              checked={result.confirmed}
              onCheckedChange={(checked) => onConfirmChange(result.id, checked as boolean)}
            />
            <label
              htmlFor={`confirm-${result.id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {t('reviewConfirmation')}
            </label>
          </div>
        )}
      </div>
    </motion.div>
  );
}
