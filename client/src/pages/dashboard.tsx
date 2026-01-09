import { useScans, useUploadScan } from "@/hooks/use-scans";
import { Layout } from "@/components/layout";
import { Card, Button, Badge, cn } from "@/components/ui-components";
import { Upload, FileCode, AlertTriangle, CheckCircle, Clock, XCircle, Search, ArrowUpRight, ArrowRight } from "lucide-react";
import { useState, useRef } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: scans, isLoading } = useScans();
  const uploadScan = useUploadScan();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append("file", file);
      await uploadScan.mutateAsync(formData);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.apk') || file.name.endsWith('.aab')) {
        const formData = new FormData();
        formData.append("file", file);
        await uploadScan.mutateAsync(formData);
      }
    }
  };

  const stats = [
    {
      label: "Total Scans",
      value: scans?.length || 0,
      icon: FileCode,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    {
      label: "Critical Issues",
      value: scans?.reduce((acc, scan) => acc + (scan.findings?.filter(f => f.riskLevel === 'Critical').length || 0), 0) || 0,
      icon: AlertTriangle,
      color: "text-red-500",
      bg: "bg-red-500/10"
    },
    {
      label: "Secure Apps",
      value: scans?.filter(scan => scan.status === 'completed' && (!scan.findings || scan.findings.length === 0)).length || 0,
      icon: CheckCircle,
      color: "text-green-500",
      bg: "bg-green-500/10"
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your security posture</p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()}>
          <Upload className="w-4 h-4 mr-2" />
          New Scan
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="flex items-center gap-4 hover:border-primary/20 transition-all">
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold font-mono">{isLoading ? "-" : stat.value}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Upload Area */}
      <Card className="relative overflow-hidden group">
        <div
          className={cn(
            "border-2 border-dashed rounded-xl p-8 transition-colors flex flex-col items-center justify-center text-center cursor-pointer",
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".apk,.aab"
            onChange={handleFileChange}
          />
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            {uploadScan.isPending ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            ) : (
              <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Upload Application</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Drag and drop your APK or AAB file here, or click to browse.
            Maximum file size: 500MB
          </p>
        </div>
      </Card>

      {/* Recent Scans */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <Link href="/scans" className="text-sm text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-card/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : scans?.length === 0 ? (
          <div className="text-center py-12 bg-card/30 rounded-xl border border-dashed border-border">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">No scans found</h3>
            <p className="text-muted-foreground">Upload your first application to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {scans?.slice(0, 5).map((scan) => (
              <Link key={scan.id} href={`/scans/${scan.id}`}>
                <div className="group flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer">
                  <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                    <FileCode className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate text-foreground group-hover:text-primary transition-colors">{scan.fileName}</h3>
                      <Badge variant={
                        scan.status === 'completed' ? 'success' :
                          scan.status === 'failed' ? 'destructive' : 'default'
                      }>
                        {scan.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {scan.createdAt && format(new Date(scan.createdAt), "MMM d, yyyy HH:mm")}
                      </span>
                      <span>{(scan.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  </div>

                  <div className="hidden md:flex flex-col items-end gap-1">
                    {scan.status === 'processing' && (
                      <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary animate-pulse"
                          style={{ width: `${scan.progress || 0}%` }}
                        />
                      </div>
                    )}
                    {scan.status === 'completed' && (
                      <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
                        {scan.findings?.length || 0} issues found
                      </span>
                    )}
                  </div>

                  <ArrowUpRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
