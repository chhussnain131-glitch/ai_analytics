import { useGetFootfallSummary } from "@workspace/api-client-react";
import { useFaceDetection } from "@/hooks/useFaceDetection";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, User, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { data: summary } = useGetFootfallSummary({ query: { refetchInterval: 5000 } });
  const { videoRef, isDetecting, currentGender, currentAge, isLoading, error, handleVideoPlay } = useFaceDetection();

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Live Dashboard</h1>
        <p className="text-muted-foreground">Real-time footfall monitoring and demographic analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card overflow-hidden">
            <div className="p-4 border-b border-card-border flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center border border-primary/30">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <h2 className="font-mono text-sm tracking-widest text-primary">TARGET MATRIX</h2>
              </div>
              <div className={`px-3 py-1 rounded-full border text-xs font-mono flex items-center gap-2 transition-colors ${isDetecting ? 'bg-secondary/20 border-secondary/50 text-secondary shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-muted/50 border-muted text-muted-foreground'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${isDetecting ? 'bg-secondary animate-pulse' : 'bg-muted-foreground'}`} />
                {isDetecting ? 'ACTIVE TARGET' : 'NO FACE'}
              </div>
            </div>
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              {isLoading && <div className="text-primary font-mono animate-pulse">INITIALIZING OPTICS...</div>}
              {error && <div className="text-destructive font-mono">{error}</div>}
              
              <video
                ref={videoRef}
                onPlay={handleVideoPlay}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover transition-opacity duration-1000 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                style={{ transform: 'scaleX(-1)' }}
              />
              
              {!isLoading && !error && (
                <div className="absolute inset-4 pointer-events-none">
                  <div className="reticle-corner reticle-tl" />
                  <div className="reticle-corner reticle-tr" />
                  <div className="reticle-corner reticle-bl" />
                  <div className="reticle-corner reticle-br" />
                  <div className={`scan-line ${isDetecting ? 'locked' : ''}`} />
                </div>
              )}
            </div>
            <div className="p-4 bg-black/40 font-mono text-sm border-t border-card-border">
              {isDetecting && currentGender && currentAge ? (
                <div className="flex items-center gap-2 text-secondary">
                  <ArrowRight className="w-4 h-4" />
                  <span>{currentGender.toUpperCase()} · Est. Age: {currentAge} Years</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-primary/70">
                  <ArrowRight className="w-4 h-4" />
                  <span>Scanning field of view...</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-card p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider font-mono">Total Footfall</h3>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-4xl font-mono font-bold text-white">{summary?.todayTotal || 0}</div>
                <div className="text-xs text-muted-foreground mt-1 tracking-wider">TODAY</div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider font-mono">Gender Split</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <div className="flex items-center gap-2 text-primary mb-1">
                    <User className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Male</span>
                  </div>
                  <div className="text-2xl font-mono font-bold">{summary?.malePercent ? Math.round(summary.malePercent) : 0}%</div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-amber-500 mb-1 justify-end">
                    <span className="text-xs font-bold uppercase tracking-wider">Female</span>
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-amber-500">{summary?.femalePercent ? Math.round(summary.femalePercent) : 0}%</div>
                </div>
              </div>
              <div className="h-2 flex rounded-full overflow-hidden bg-muted">
                <div className="bg-primary h-full transition-all duration-500" style={{ width: `${summary?.malePercent || 50}%` }} />
                <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${summary?.femalePercent || 50}%` }} />
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider font-mono">Average Age</h3>
            <div className="flex items-center justify-between mb-4">
              <div className="text-4xl font-mono font-bold text-white">{summary?.averageAge ? Math.round(summary.averageAge) : '--'}</div>
              <div className="text-xs text-muted-foreground tracking-wider uppercase">Years</div>
            </div>
            <Progress value={summary?.averageAge ? (summary.averageAge / 80) * 100 : 0} className="h-2" />
          </Card>
        </div>
      </div>
    </Layout>
  );
}
