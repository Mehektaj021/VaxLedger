import { useWeb3 } from "@/contexts/Web3Context";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Wallet, Link, Unlink, Zap, Sparkles } from "lucide-react";

export const WalletConnection = () => {
  const { account, isConnected, connectWallet, disconnectWallet } = useWeb3();

  if (!isConnected) {
    return (
      <div className="space-y-4">
        <Alert className="border-2 border-primary/40 bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 shadow-lg backdrop-blur-sm">
          <div className="relative">
            <Zap className="h-5 w-5 text-primary animate-pulse" />
            <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-secondary animate-ping" />
          </div>
          <AlertDescription className="ml-3">
            <span className="font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Connect your wallet
            </span>
            <span className="text-muted-foreground ml-1">to create blockchain records</span>
          </AlertDescription>
        </Alert>
        <Button 
          onClick={connectWallet} 
          className="w-full bg-gradient-to-r from-primary via-primary/90 to-secondary hover:from-primary/90 hover:via-primary hover:to-secondary/90 text-white font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all duration-300 transform hover:scale-[1.02] border-0"
          size="lg"
        >
          <Wallet className="mr-2 h-5 w-5 animate-pulse" />
          Connect Wallet
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative flex items-center justify-between p-4 rounded-xl border-2 border-green-300/60 bg-gradient-to-br from-green-50 via-emerald-50/80 to-teal-50/60 shadow-lg shadow-green-200/50 backdrop-blur-sm overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 via-emerald-400/10 to-teal-400/10 animate-pulse"></div>
        {/* Gradient border effect */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-400/30 via-emerald-400/30 to-teal-400/30 -z-10 blur-sm"></div>
        
        <div className="relative flex items-center gap-4">
          {/* Animated status indicator */}
          <div className="relative">
            <div className="h-4 w-4 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 animate-pulse shadow-lg shadow-green-400/50"></div>
            <div className="absolute inset-0 h-4 w-4 rounded-full bg-green-400 animate-ping opacity-75"></div>
          </div>
          
          <div>
            <p className="text-sm font-bold bg-gradient-to-r from-green-700 via-emerald-700 to-teal-700 bg-clip-text text-transparent">
              {account?.slice(0, 6)}...{account?.slice(-4)}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge 
                variant="outline" 
                className="text-xs border-2 border-primary/60 bg-gradient-to-br from-primary/10 to-secondary/10 text-primary font-semibold shadow-md hover:shadow-lg transition-all duration-300"
              >
                <Link className="h-3 w-3 mr-1.5 text-secondary" />
                Blockchain
              </Badge>
              <Badge 
                className="text-xs bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-300 border-0"
              >
                <Sparkles className="h-3 w-3 mr-1.5" />
                Connected
              </Badge>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={disconnectWallet} 
          variant="outline" 
          size="sm"
          className="relative border-2 border-red-300/50 hover:border-red-400 hover:bg-red-50 text-red-600 hover:text-red-700 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
        >
          <Unlink className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
