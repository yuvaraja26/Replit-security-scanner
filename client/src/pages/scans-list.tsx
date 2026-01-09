import { useScans } from "@/hooks/use-scans";
import { Layout } from "@/components/layout";
import { Card, Badge, Button, Input } from "@/components/ui-components";
import { FileCode, Search, Filter, Clock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function ScansList() {
  const { data: scans, isLoading } = useScans();
  const [search, setSearch] = useState("");

  const filteredScans = scans?.filter(scan => 
    scan.fileName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Scan History</h1>
          <p className="text-muted-foreground mt-1">Archive of all analyzed applications</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative">
             <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
             <Input 
               placeholder="Search scans..." 
               className="pl-9 w-64 bg-card"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
           </div>
           <Button variant="outline" size="icon">
             <Filter className="w-4 h-4" />
           </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 bg-card/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredScans?.length === 0 ? (
        <div className="text-center py-24 bg-card/30 rounded-xl border border-dashed border-border">
          <FileCode className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-medium text-foreground">No scans found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search terms</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredScans?.map((scan, idx) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link href={`/scans/${scan.id}`}>
                <Card className="flex items-center gap-6 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer group py-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                    <FileCode className="w-6 h-6" />
                  </div>
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    <div className="md:col-span-1">
                      <h3 className="font-semibold truncate text-foreground group-hover:text-primary transition-colors text-lg">
                        {scan.fileName}
                      </h3>
                      <p className="text-xs text-muted-foreground">ID: #{scan.id}</p>
                    </div>

                    <div className="flex items-center gap-2 md:justify-center">
                      <Badge variant={
                        scan.status === 'completed' ? 'success' :
                        scan.status === 'failed' ? 'destructive' : 'default'
                      } className="capitalize px-3 py-1">
                        {scan.status}
                      </Badge>
                    </div>

                    <div className="text-sm text-muted-foreground flex items-center gap-2 md:justify-center">
                      <Clock className="w-4 h-4" />
                      {scan.createdAt && format(new Date(scan.createdAt), "MMM d, yyyy HH:mm")}
                    </div>

                    <div className="text-right flex items-center justify-end gap-2 text-muted-foreground">
                      <span className="font-mono text-sm">{(scan.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                      <ArrowRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}
