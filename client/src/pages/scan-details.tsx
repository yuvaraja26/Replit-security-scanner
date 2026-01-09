import { useScan, useScanFile, useDeleteScan } from "@/hooks/use-scans";
import { Layout } from "@/components/layout";
import { Card, Button, Badge, cn } from "@/components/ui-components";
import {
  FileCode,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Download,
  Trash2,
  Folder,
  File,
  Loader2,
  Bug,
  CheckCircle
} from "lucide-react";
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion, AnimatePresence } from "framer-motion";
import type { FileNode, VulnerabilityFinding } from "@shared/schema";
import { api } from "@shared/routes";

// File Tree Component
const FileTreeItem = ({ node, level = 0, onSelect }: { node: FileNode, level?: number, onSelect: (path: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isFolder = node.type === 'folder';

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-1 px-2 cursor-pointer hover:bg-muted/50 rounded text-sm transition-colors",
          "text-muted-foreground hover:text-foreground"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => {
          if (isFolder) setIsOpen(!isOpen);
          else if (node.path) onSelect(node.path);
        }}
      >
        {isFolder ? (
          <span className="text-muted-foreground/50">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
        ) : <span className="w-4" />}

        {isFolder ? <Folder className="w-4 h-4 text-blue-400" /> : <File className="w-4 h-4 text-gray-400" />}
        <span className="truncate">{node.name}</span>
      </div>

      {isOpen && node.children && (
        <div>
          {node.children.map((child, i) => (
            <FileTreeItem key={i} node={child} level={level + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function ScanDetails() {
  const [, params] = useRoute("/scans/:id");
  const id = parseInt(params?.id || "0");
  const [, setLocation] = useLocation();

  const { data: scan, isLoading } = useScan(id);
  const deleteScan = useDeleteScan();

  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const { data: fileContent, isLoading: isFileLoading } = useScanFile(id, selectedFile || undefined);

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this scan?")) {
      await deleteScan.mutateAsync(id);
      setLocation("/scans");
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!scan) return <Layout>Scan not found</Layout>;

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <FileCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display">{scan.fileName}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={
                  scan.status === 'completed' ? 'success' :
                    scan.status === 'failed' ? 'destructive' : 'default'
                }>
                  {scan.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  ID: {scan.id} • {(scan.fileSize / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.location.href = api.scans.report.path.replace(':id', id.toString())}>
              <Download className="w-4 h-4 mr-2" />
              Report
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} loading={deleteScan.isPending}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 grid grid-cols-12 gap-6 min-h-0 overflow-hidden">

          {/* File Explorer */}
          <Card className="col-span-3 flex flex-col p-0 overflow-hidden border-r border-border h-full">
            <div className="p-3 border-b border-border/50 bg-muted/20">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Folder className="w-4 h-4 text-primary" />
                Source Files
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
              {scan.fileStructure ? (
                (scan.fileStructure as FileNode[]).map((node, i) => (
                  <FileTreeItem key={i} node={node} onSelect={setSelectedFile} />
                ))
              ) : (
                <div className="p-4 text-sm text-muted-foreground text-center">
                  {scan.status === 'completed' ? 'No file structure available' : 'Processing file structure...'}
                </div>
              )}
            </div>
          </Card>

          {/* Code Viewer */}
          <div className="col-span-6 flex flex-col h-full gap-4">
            <Card className="flex-1 p-0 overflow-hidden relative flex flex-col border border-border/50 bg-[#1E1E1E]">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-[#252526]">
                <span className="text-sm font-mono text-muted-foreground truncate">
                  {selectedFile || "Select a file to view"}
                </span>
                {isFileLoading && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
              </div>

              <div className="flex-1 overflow-auto relative">
                {selectedFile ? (
                  isFileLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Loading file...</span>
                      </div>
                    </div>
                  ) : (
                    <SyntaxHighlighter
                      language="java" // Fallback, could detect from extension
                      style={vscDarkPlus}
                      customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.875rem' }}
                      showLineNumbers={true}
                      wrapLines={true}
                    >
                      {fileContent?.content || "// Failed to load content"}
                    </SyntaxHighlighter>
                  )
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                    <FileCode className="w-12 h-12 mb-2" />
                    <p>Select a file to examine source code</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Findings Panel */}
          <Card className="col-span-3 flex flex-col p-0 overflow-hidden h-full border-l border-border">
            <div className="p-3 border-b border-border/50 bg-muted/20 flex justify-between items-center">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Bug className="w-4 h-4 text-destructive" />
                Vulnerabilities
              </h3>
              <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">
                {scan.findings?.length || 0}
              </Badge>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {scan.findings && (scan.findings as VulnerabilityFinding[]).length > 0 ? (
                (scan.findings as VulnerabilityFinding[]).map((finding, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div
                      className="p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors cursor-pointer group"
                      onClick={() => {
                        setSelectedFile(finding.filePath);
                        // In a real app, we'd also scroll to line number
                      }}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                          {finding.type}
                        </span>
                        <Badge
                          variant={finding.riskLevel === 'Critical' ? 'destructive' : 'warning'}
                          className="scale-75 origin-top-right"
                        >
                          {finding.riskLevel}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate font-mono mb-2" title={finding.filePath}>
                        {finding.filePath}:{finding.lineNumber}
                      </p>
                      <div className="text-xs bg-black/20 p-2 rounded border border-white/5 font-mono text-muted-foreground overflow-hidden">
                        {finding.context || "No context available"}
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2 opacity-50" />
                  <p className="text-sm text-muted-foreground">No vulnerabilities found</p>
                </div>
              )}
            </div>
          </Card>

        </div>
      </div>
    </Layout>
  );
}
