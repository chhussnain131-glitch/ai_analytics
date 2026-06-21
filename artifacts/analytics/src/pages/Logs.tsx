import { useGetFootfallLogs } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Logs() {
  const { data: logs, isLoading } = useGetFootfallLogs();

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Detection Logs</h1>
          <p className="text-muted-foreground">Raw event stream from visual sensors.</p>
        </div>
        <Badge variant="outline" className="font-mono text-xs px-3 py-1 border-primary/30 text-primary bg-primary/5">
          {logs?.length || 0} RECORDS FOUND
        </Badge>
      </div>

      <Card className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-black/20">
              <TableRow className="border-card-border hover:bg-transparent">
                <TableHead className="font-mono text-xs uppercase tracking-wider w-[120px]">Event ID</TableHead>
                <TableHead className="font-mono text-xs uppercase tracking-wider">Timestamp</TableHead>
                <TableHead className="font-mono text-xs uppercase tracking-wider">Gender</TableHead>
                <TableHead className="font-mono text-xs uppercase tracking-wider text-right">Est. Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i} className="border-card-border/50">
                    <TableCell><div className="h-4 w-16 bg-white/5 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-32 bg-white/5 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-white/5 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-12 bg-white/5 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : logs?.length === 0 ? (
                <TableRow className="border-card-border/50 hover:bg-transparent">
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground font-mono text-sm">
                    NO LOGS RECORDED
                  </TableCell>
                </TableRow>
              ) : (
                logs?.map((log) => (
                  <TableRow key={log.id} className="border-card-border/50 hover:bg-white/5 transition-colors">
                    <TableCell className="font-mono text-xs text-muted-foreground">#{log.id.toString().padStart(6, '0')}</TableCell>
                    <TableCell className="font-mono text-sm">
                      <span className="text-white">{format(new Date(log.detectedAt), 'MMM dd, yyyy')}</span>
                      <span className="text-muted-foreground ml-2">{format(new Date(log.detectedAt), 'HH:mm:ss')}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`font-mono text-xs uppercase px-2 py-0 border ${
                        log.gender === 'male' ? 'border-primary/30 text-primary bg-primary/10' : 'border-amber-500/30 text-amber-500 bg-amber-500/10'
                      }`}>
                        {log.gender}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-right font-medium">
                      {log.age} <span className="text-muted-foreground text-xs font-normal">YRS</span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </Layout>
  );
}
