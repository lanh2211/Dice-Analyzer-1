import { useSessions, useStats, usePrediction, useNextSessionId } from "@/hooks/use-sessions";
import { StatCard } from "@/components/StatCard";
import { OutcomeBadge, ResultBadge } from "@/components/OutcomeBadge";
import { RecentActivityChart } from "@/components/RecentActivityChart";
import { 
  Trophy, 
  Target, 
  TrendingDown, 
  Activity, 
  Dices, 
  RefreshCw,
  Clock,
  Hash,
  Zap
} from "lucide-react";
import roboticsLogo from "@assets/robotics-ezgif.com-gif-to-webp-converter_1766432102681.webp";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: sessions = [], isLoading: loadingSessions, isFetching } = useSessions();
  const { data: stats, isLoading: loadingStats } = useStats();
  const { data: prediction } = usePrediction();
  const { data: nextSessionData } = useNextSessionId();

  if (loadingSessions || loadingStats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-muted-foreground animate-pulse">Đang khởi tạo hệ thống...</p>
        </div>
      </div>
    );
  }

  const latestSession = sessions[0];

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border/40 pb-6">
        <div className="flex items-center gap-4">
          <img 
            src={roboticsLogo} 
            alt="Phúc Lành Logo" 
            className="w-12 h-12 md:w-16 md:h-16 object-contain"
            data-testid="img-logo-main"
          />
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              Phúc Lành - Tài Xỉu AI
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Trạng thái: <span className="text-green-500 font-medium">Hoạt động</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-card/50 px-4 py-2 rounded-lg border border-border/50 flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${isFetching ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
            <span className="text-xs font-mono text-muted-foreground">
              {isFetching ? "ĐANG ĐỒNG BỘ..." : "DỮ LIỆU TRỰC TIẾP"}
            </span>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-foreground">{format(new Date(), "PPP")}</p>
            <p className="text-xs text-muted-foreground font-mono">{format(new Date(), "HH:mm:ss")}</p>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Tổng Trận Đấu"
          value={stats?.total || 0}
          icon={<Dices className="w-6 h-6" />}
          description="Phiên xử lý trọn đời"
          className="border-primary/20"
        />
        <StatCard
          title="Tỷ Lệ Thắng"
          value={`${((stats?.winRate || 0) * 100).toFixed(1)}%`}
          icon={<Target className="w-6 h-6 text-accent" />}
          description="Độ chính xác dự đoán"
          className="border-accent/20"
        />
        <StatCard
          title="Trận Thắng"
          value={stats?.wins || 0}
          icon={<Trophy className="w-6 h-6 text-green-500" />}
          description="Dự đoán thành công"
          className="border-green-500/20"
        />
        <StatCard
          title="Trận Thua"
          value={stats?.losses || 0}
          icon={<TrendingDown className="w-6 h-6 text-red-500" />}
          description="Dự đoán thất bại"
          className="border-red-500/20"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Live Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl border border-border/50 overflow-hidden flex flex-col h-[600px]">
            <div className="p-6 border-b border-border/50 flex justify-between items-center bg-card/30">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Hash className="w-5 h-5 text-primary" />
                Nhật Ký Phiên
              </h2>
              <span className="text-xs font-mono px-2 py-1 rounded bg-secondary text-secondary-foreground">
                {sessions.length} MỤC CUỐI
              </span>
            </div>
            
            <div className="overflow-auto flex-1">
              <Table>
                <TableHeader className="bg-secondary/20 sticky top-0 backdrop-blur-sm z-10">
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="w-[120px] font-mono">MÃ PHIÊN</TableHead>
                    <TableHead>THỜI GIAN</TableHead>
                    <TableHead>KẾT QUẢ</TableHead>
                    <TableHead>DỰ ĐOÁN</TableHead>
                    <TableHead className="text-right">KẾT QUẢ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="font-mono text-sm">
                  {sessions.map((session, i) => (
                    <motion.tr 
                      key={session.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                      className="border-border/40 hover:bg-white/5 transition-colors group"
                    >
                      <TableCell className="font-bold text-primary">
                        #{session.sessionId}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col">
                          <span>{session.hour}</span>
                          <span className="text-[10px] opacity-50">{session.createdDate}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <ResultBadge result={session.result as "T" | "X"} />
                      </TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">
                          {session.prediction}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <OutcomeBadge 
                          type={
                            session.outcome === "Win" ? "win" : 
                            session.outcome === "Lose" ? "loss" : "pending"
                          } 
                        />
                      </TableCell>
                    </motion.tr>
                  ))}
                  {sessions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        Chưa có phiên nào được ghi lại. Đang chờ dữ liệu...
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Right Column: Analytics & Latest */}
        <div className="space-y-6">
          {/* Latest Session Card */}
          <div className="glass-card p-6 rounded-2xl border border-primary/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
            </div>

            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-6">
              Kết Quả Mới Nhất
            </h3>

            {latestSession ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Mã Phiên</p>
                    <p className="text-2xl font-mono font-bold">#{latestSession.sessionId}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground mb-1">Giờ</p>
                    <p className="text-lg font-mono">{latestSession.hour}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-secondary/30 border border-white/5 flex justify-between items-center">
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-muted-foreground mb-1">Kết Quả</p>
                    <ResultBadge result={latestSession.result as "T" | "X"} />
                  </div>
                  
                  <div className="h-8 w-px bg-border/50" />
                  
                  <div className="text-center">
                    <p className="text-[10px] uppercase text-muted-foreground mb-1">Kết Quả</p>
                    <OutcomeBadge 
                      type={
                        latestSession.outcome === "Win" ? "win" : 
                        latestSession.outcome === "Loss" ? "loss" : "pending"
                      } 
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground text-sm">
                Đang chờ kết quả đầu tiên...
              </div>
            )}
          </div>

          {/* Activity Chart */}
          <div className="glass-card p-6 rounded-2xl border border-border/50">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-2">
              Xu Hướng Hiệu Suất
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Hình ảnh hóa kết quả 30 phiên cuối
            </p>
            <RecentActivityChart sessions={sessions} />
          </div>

          {/* Next Prediction Card */}
          <div className="glass-card p-6 rounded-2xl border border-accent/20 bg-accent/5">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" />
              Dự Đoán Phiên Tiếp Theo
            </h3>
            {prediction ? (
              <div className="space-y-4">
                {/* Version Prediction */}
                <div className="p-3 rounded-lg bg-secondary/20 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Mã Phiên Tiếp Theo</p>
                  <p className="text-xl font-mono font-bold text-accent">#{nextSessionData?.sessionId || "..."}</p>
                </div>

                {/* Outcome Prediction */}
                <div className="flex items-center gap-4">
                  <div className="text-center flex-1">
                    <p className="text-xs text-muted-foreground mb-2">Dự Đoán Kết Quả</p>
                    <ResultBadge result={prediction.prediction as "T" | "X"} />
                  </div>
                  <div className="text-center flex-1">
                    <p className="text-xs text-muted-foreground mb-2">Độ Tin Cậy</p>
                    <p className="text-2xl font-bold text-accent">{prediction.confidence.toFixed(0)}%</p>
                  </div>
                </div>
                <div className="w-full bg-secondary/30 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-accent to-primary h-full transition-all duration-300"
                    style={{ width: `${prediction.confidence}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Đang tải dự đoán...</p>
            )}
          </div>

          {/* System Info */}
          <div className="p-4 rounded-xl bg-secondary/10 border border-dashed border-border/50">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs font-mono text-muted-foreground uppercase">
                Cập Nhật Lần Cuối
              </span>
            </div>
            <p className="text-sm font-mono pl-7">
              {latestSession?.processedAt 
                ? format(new Date(latestSession.processedAt), "PP HH:mm:ss")
                : "Không có dữ liệu"}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground/60">
               <RefreshCw className="w-3 h-3 animate-spin" />
               Tự động làm mới mỗi 5 giây
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
