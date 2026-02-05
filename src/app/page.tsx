"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Loader2,
  Replace,
  Search,
  FolderSearch,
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
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";

const FormSchema = z.object({
  search: z.string().min(1, "Search term cannot be empty."),
  replace: z.string(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function Home() {
  const [results, setResults] = React.useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [searchInitiated, setSearchInitiated] = React.useState(false);
  const { toast } = useToast();
  const { t, language } = useLanguage();

  const [fileHandleMap, setFileHandleMap] = React.useState<Map<string, FileSystemFileHandle>>(new Map());
  const [sessionFiles, setSessionFiles] = React.useState<MockFile[]>([]);
  const [selectedDirectoryName, setSelectedDirectoryName] = React.useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      search: "",
      replace: "",
    },
  });

  const handleSelectFolder = async () => {
    try {
      // @ts-ignore - File System Access API may not be in default TS lib
      const directoryHandle = await window.showDirectoryPicker();
      setIsLoading(true);
      setSearchInitiated(false);
      setResults([]);
      setSelectedDirectoryName(directoryHandle.name);
      
      const newFileHandleMap = new Map<string, FileSystemFileHandle>();
      const newSessionFiles: MockFile[] = [];
      let fileIdCounter = 0;

      for await (const entry of directoryHandle.values()) {
          if (entry.kind === 'file') {
              const file = await entry.getFile();
              // Process only text-based files to avoid corruption
              if (file.type.startsWith('text/') || ['.md', '.txt', '.json', '.js', '.ts', '.html', '.css'].some(ext => entry.name.endsWith(ext))) {
                  try {
                      const content = await file.text();
                      const fileId = `${Date.now()}-${fileIdCounter++}`;
      
                      newSessionFiles.push({
                          id: fileId,
                          name: entry.name,
                          type: 'word', // Simplified type for display
                          content: content,
                          folder: directoryHandle.name,
                      });
                      newFileHandleMap.set(fileId, entry);
                  } catch (readErr) {
                      console.warn(`Could not read file ${entry.name} as text. Skipping.`, readErr);
                  }
              }
          }
      }
      
      setFileHandleMap(newFileHandleMap);
      setSessionFiles(newSessionFiles);
      
    } catch (err: any) {
        if (err.name !== 'AbortError') {
            console.error("Error selecting folder:", err);
            toast({
              variant: "destructive",
              title: "Error accessing folder",
              description: err.message || "Could not read the selected directory. Please check permissions.",
            });
        }
    } finally {
        setIsLoading(false);
    }
  };


  const getContextSnippet = (content: string, index: number, length: number) => {
    const start = Math.max(0, index - 30);
    const end = Math.min(content.length, index + length + 30);
    return content.substring(start, end);
  };

  const handleBatchProcess = async (data: FormValues) => {
    setIsLoading(true);
    setSearchInitiated(true);
    setResults([]);

    const { search } = data;
    const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');

    const filesToSearch = sessionFiles;
    const allResults: MatchResult[] = [];

    filesToSearch.forEach((file) => {
      let match;
      while ((match = searchRegex.exec(file.content)) !== null) {
        if (match.index === searchRegex.lastIndex) {
          searchRegex.lastIndex++;
        }
        allResults.push({
          id: `${file.id}-${match.index}`,
          file,
          matchIndex: match.index,
          originalSnippet: getContextSnippet(file.content, match.index, match[0].length),
          confirmed: false,
        });
      }
    });

    setResults(allResults);
    setIsLoading(false);
  };

  const handleConfirmationChange = (resultId: string, checked: boolean) => {
    setResults((prevResults) =>
      prevResults.map((r) => (r.id === resultId ? { ...r, confirmed: checked } : r))
    );
  };

  const handleApplyChanges = async () => {
    const confirmedResults = results.filter(r => r.confirmed);
    if (confirmedResults.length === 0) return;

    setIsLoading(true);
    const { replace: replaceTerm, search: searchTerm } = form.getValues();

    const changesByFile = confirmedResults.reduce((acc, result) => {
      if (!acc[result.file.id]) {
        acc[result.file.id] = [];
      }
      acc[result.file.id].push(result);
      return acc;
    }, {} as Record<string, MatchResult[]>);

    let modifiedFilesCount = 0;
    const updatedSessionFiles = new Map(sessionFiles.map(f => [f.id, { ...f }]));

    for (const fileId in changesByFile) {
        const fileHandle = fileHandleMap.get(fileId);
        const originalFile = updatedSessionFiles.get(fileId);

        if (!fileHandle || !originalFile) continue;

        const changesForFile = changesByFile[fileId];
        changesForFile.sort((a, b) => b.matchIndex - a.matchIndex);

        let newContent = originalFile.content;
        changesForFile.forEach(change => {
            const actualMatch = newContent.substring(change.matchIndex, change.matchIndex + searchTerm.length);
            newContent =
                newContent.substring(0, change.matchIndex) +
                replaceTerm +
                newContent.substring(change.matchIndex + actualMatch.length);
        });
        
        try {
            // @ts-ignore
            const writable = await fileHandle.createWritable();
            await writable.write(newContent);
            await writable.close();

            originalFile.content = newContent;
            updatedSessionFiles.set(fileId, originalFile);
            modifiedFilesCount++;

        } catch (err) {
            console.error(`Failed to write to file ${originalFile.name}`, err);
            toast({
                variant: "destructive",
                title: `Error saving ${originalFile.name}`,
                description: "Could not save changes to the file.",
            });
        }
    }
    
    setIsLoading(false);

    if (modifiedFilesCount > 0) {
      setSessionFiles(Array.from(updatedSessionFiles.values()));
      toast({
        title: t('successTitle'),
        description: t('successDescription', { count: modifiedFilesCount }),
        action: <div className="p-2 rounded-full bg-green-500"><Check className="text-white h-4 w-4" /></div>
      });
    }

    setResults([]);
    setSearchInitiated(false);
    form.reset({
      search: "",
      replace: "",
    });
  }

  const handleToggleAllConfirmations = (checked: boolean) => {
    setResults(prevResults =>
      prevResults.map(r => ({ ...r, confirmed: checked }))
    );
  };

  const handleToggleFileConfirmations = (fileId: string, checked: boolean) => {
    setResults(prevResults =>
      prevResults.map(r => (r.file.id === fileId ? { ...r, confirmed: checked } : r))
    );
  };

  const groupedResults = React.useMemo(() => {
    return results.reduce((acc, result) => {
      const fileId = result.file.id;
      if (!acc[fileId]) {
        acc[fileId] = {
          file: result.file,
          matches: [],
        };
      }
      acc[fileId].matches.push(result);
      return acc;
    }, {} as Record<string, { file: MockFile; matches: MatchResult[] }>);
  }, [results]);

  const confirmedCount = results.filter(r => r.confirmed).length;
  const allChangesSelected = results.length > 0 && results.every(r => r.confirmed);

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
                  <div className="space-y-2">
                      <Button type="button" onClick={handleSelectFolder} variant="outline">
                          <FolderSearch className="mr-2 h-4 w-4" />
                          {t('selectFolder')}
                      </Button>
                      {selectedDirectoryName && (
                      <p className="text-sm text-muted-foreground">
                          {t('selectedFolderLabel')}: <span className="font-medium text-foreground">{selectedDirectoryName}</span>
                      </p>
                      )}
                  </div>
                
                <Separator />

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
                <Button type="submit" disabled={isLoading || sessionFiles.length === 0} className="w-full md:w-auto ml-auto">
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
                          <div className="bg-muted rounded-full p-3 animate-pulse"><FileText className="h-6 w-6 text-transparent" /></div>
                          <div className="space-y-2 flex-1">
                            <div className="h-4 bg-muted rounded w-1/3 animate-pulse"></div>
                            <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Accordion type="multiple" className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 w-full">
                      {Object.values(groupedResults).map((group) => {
                        const allInFileConfirmed = group.matches.length > 0 && group.matches.every(m => m.confirmed);
                        const Icon = group.file.type === 'word' ? FileText : FileSpreadsheet;

                        return (
                          <AccordionItem value={group.file.id} key={group.file.id} className="border rounded-lg overflow-hidden bg-card">
                            <div className="flex items-center p-4 bg-muted/50 border-b">
                              <AccordionTrigger className="p-0 flex-1 hover:no-underline">
                                <div className="flex items-center gap-3 text-left">
                                  <Icon className="h-6 w-6 text-primary" />
                                  <span className="font-semibold text-foreground">{group.file.name}</span>
                                  <span className="text-sm text-muted-foreground">({t('changesInFile', { count: group.matches.length })})</span>
                                </div>
                              </AccordionTrigger>
                              <div className="flex items-center space-x-2 pl-4">
                                <Checkbox
                                  id={`confirm-file-${group.file.id}`}
                                  checked={allInFileConfirmed}
                                  onCheckedChange={(checked) => handleToggleFileConfirmations(group.file.id, checked as boolean)}
                                  aria-label={t('confirmAllInFile', { count: group.matches.length })}
                                />
                                <label htmlFor={`confirm-file-${group.file.id}`} className="text-sm text-muted-foreground cursor-pointer">
                                  {t('confirmAllInFileShort')}
                                </label>
                              </div>
                            </div>
                            <AccordionContent className="p-0">
                              <div className="flex flex-col">
                                {group.matches.map((result, index) => (
                                  <div key={result.id} className={cn(index > 0 && "border-t")}>
                                    <ResultItem
                                      result={result}
                                      formValues={form.getValues()}
                                      onConfirmChange={handleConfirmationChange}
                                    />
                                  </div>
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  )}
                </CardContent>
                {!isLoading && results.length > 0 && (
                  <CardFooter className="flex-col sm:flex-row items-center gap-4">
                    {results.length > 0 && (
                      <div className="flex items-center space-x-2 mr-auto">
                        <Checkbox
                          id="select-all-confirmations"
                          checked={allChangesSelected}
                          onCheckedChange={(checked) => handleToggleAllConfirmations(checked as boolean)}
                        />
                        <label
                          htmlFor="select-all-confirmations"
                          className="text-sm text-muted-foreground"
                        >
                          {t('confirmAllChanges', { count: results.length })}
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
  const { t } = useLanguage();

  const snippetStart = result.matchIndex - Math.max(0, result.matchIndex - 30);
  const matchLength = formValues.search.length;
  
  const highlightedSnippet = (
    <>
      {result.originalSnippet.substring(0, snippetStart)}
      <span className="bg-yellow-200 text-yellow-800 rounded px-1">
        {result.originalSnippet.substring(snippetStart, snippetStart + matchLength)}
      </span>
      {result.originalSnippet.substring(snippetStart + matchLength)}
    </>
  );
  
  const matchedText = result.originalSnippet.substring(snippetStart, snippetStart + matchLength);

  return (
    <div className="p-4 space-y-3">
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md font-mono leading-relaxed">
        ...{highlightedSnippet}...
      </div>

      <div className="flex items-center text-sm">
        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-l-md line-through">{matchedText}</span>
        <ChevronRight className="h-5 w-5 bg-muted text-muted-foreground" />
        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-r-md">{formValues.replace || '""'}</span>
      </div>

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
    </div>
  );
}