import { Button } from "@/components/ui/button";
import { Shield, Package, Hospital, Users, QrCode, Lock, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();
  const features = [{
    icon: Shield,
    title: "Blockchain Security",
    description: "Immutable records powered by Hyperledger Fabric ensure authenticity",
    color: "from-blue-500 to-cyan-500",
    bgColor: "from-blue-50 to-cyan-50",
    iconColor: "text-blue-600"
  }, {
    icon: QrCode,
    title: "QR Code Tracking",
    description: "Instant verification with unique batch identification codes",
    color: "from-emerald-500 to-teal-500",
    bgColor: "from-emerald-50 to-teal-50",
    iconColor: "text-emerald-600"
  }, {
    icon: Package,
    title: "Supply Chain Visibility",
    description: "Complete transparency from manufacture to administration",
    color: "from-purple-500 to-pink-500",
    bgColor: "from-purple-50 to-pink-50",
    iconColor: "text-purple-600"
  }, {
    icon: Lock,
    title: "Secure Access",
    description: "Role-based permissions for all stakeholders",
    color: "from-orange-500 to-red-500",
    bgColor: "from-orange-50 to-red-50",
    iconColor: "text-orange-600"
  }];
  const stakeholders = [{
    role: "Manufacturer",
    description: "Create batches and generate QR codes",
    icon: Package,
    path: "/manufacturer",
    color: "from-blue-500 to-cyan-500",
    bgColor: "from-blue-50 to-cyan-50",
    hoverColor: "hover:from-blue-600 hover:to-cyan-600"
  }, {
    role: "Distributor",
    description: "Track shipments and logistics",
    icon: Users,
    path: "/distributor",
    color: "from-emerald-500 to-teal-500",
    bgColor: "from-emerald-50 to-teal-50",
    hoverColor: "hover:from-emerald-600 hover:to-teal-600"
  }, {
    role: "Hospital",
    description: "Verify and administer vaccines",
    icon: Hospital,
    path: "/hospital",
    color: "from-purple-500 to-pink-500",
    bgColor: "from-purple-50 to-pink-50",
    hoverColor: "hover:from-purple-600 hover:to-pink-600"
  }, {
    role: "Patient",
    description: "Verify vaccine authenticity",
    icon: Shield,
    path: "/patient",
    color: "from-orange-500 to-red-500",
    bgColor: "from-orange-50 to-red-50",
    hoverColor: "hover:from-orange-600 hover:to-red-600"
  }];
  
  return <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-light to-secondary">
        {/* Background Image with Blur */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/vaxledger-bg.jpg')",
            filter: 'blur(8px)',
            transform: 'scale(1.1)'
          }}
        ></div>
        
        {/* Dark overlay to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/70 to-secondary/80"></div>
        
        {/* Animated background pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnptMCAzYy0xLjY1NyAwLTMgMS4zNDMtMyAzczEuMzQzIDMgMyAzIDMtMS4zNDMgMy0zLTEuMzQzLTMtMy0zeiIgZmlsbD0iI2ZmZiIgZmlsbC1vcGFjaXR5PSIuMDUiLz48L2c+PC9zdmc+')] opacity-20"></div>
        
        {/* Floating sparkles */}
        <div className="absolute top-20 left-10 animate-pulse z-10">
          <Sparkles className="h-8 w-8 text-white/40" />
        </div>
        <div className="absolute top-40 right-20 animate-pulse delay-300 z-10">
          <Sparkles className="h-6 w-6 text-white/30" />
        </div>
        <div className="absolute bottom-20 left-1/4 animate-pulse delay-700 z-10">
          <Sparkles className="h-5 w-5 text-white/35" />
        </div>
        
        {/* Gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"></div>
        
        <div className="container relative mx-auto px-4 py-24 md:py-32 z-20">
          <div className="text-center text-white relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm border border-white/20">
              <CheckCircle2 className="h-4 w-4 text-white/90" />
              <span className="text-sm font-medium text-white/90">Blockchain-Powered Security</span>
            </div>
            <h1 className="mb-6 text-5xl font-bold md:text-6xl lg:text-7xl bg-gradient-to-r from-white via-white to-white/90 bg-clip-text text-transparent drop-shadow-2xl">
              VaxLedger
            </h1>
            <p className="mx-auto mb-4 max-w-2xl text-xl text-white/95 md:text-2xl font-medium drop-shadow-lg">
              Secure Vaccine Supply Chain Tracking with Blockchain Technology
            </p>
            <p className="mx-auto mb-8 max-w-xl text-lg text-white/80">
              Select your role below to access your dashboard
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <div className="flex items-center gap-2 text-white/90">
                <Shield className="h-5 w-5" />
                <span className="text-sm font-medium">Immutable Records</span>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <QrCode className="h-5 w-5" />
                <span className="text-sm font-medium">QR Tracking</span>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <Lock className="h-5 w-5" />
                <span className="text-sm font-medium">Secure Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="mb-4 text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Why VaxLedger?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the future of vaccine supply chain management with cutting-edge technology
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`group relative rounded-xl border-2 border-transparent bg-gradient-to-br ${feature.bgColor} p-6 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl overflow-hidden`}
            >
              {/* Gradient border effect */}
              <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-10`}></div>
              
              {/* Icon with gradient background */}
              <div className={`mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`h-8 w-8 text-white`} />
              </div>
              
              <h3 className="mb-3 text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              
              {/* Decorative element */}
              <div className={`absolute bottom-0 right-0 h-20 w-20 bg-gradient-to-br ${feature.color} opacity-10 rounded-tl-full transform translate-x-1/2 translate-y-1/2`}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Stakeholders Section */}
      <div className="relative bg-gradient-to-b from-muted/30 via-muted/20 to-background py-20 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]"></div>
        
        <div className="container relative mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="mb-4 text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
              Access Your Dashboard
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose your role to get started with VaxLedger
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stakeholders.map((stakeholder, index) => (
              <div 
                key={index} 
                className="group relative cursor-pointer rounded-xl border-2 border-border bg-card p-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:border-primary/50 overflow-hidden"
                onClick={() => navigate(stakeholder.path)}
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${stakeholder.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 -z-10`}></div>
                
                {/* Icon container with gradient */}
                <div className={`mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br ${stakeholder.color} shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                  <stakeholder.icon className="h-8 w-8 text-white" />
                </div>
                
                <h3 className="mb-2 text-xl font-bold text-card-foreground group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-secondary group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
                  {stakeholder.role}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {stakeholder.description}
                </p>
                
                {/* Arrow indicator */}
                <div className="flex items-center text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="text-sm font-semibold mr-2">Get Started</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
                
                {/* Decorative corner */}
                <div className={`absolute top-0 right-0 h-16 w-16 bg-gradient-to-br ${stakeholder.color} opacity-5 rounded-bl-full`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative border-t border-border/50 bg-gradient-to-b from-background to-muted/20 py-12">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="container relative mx-auto px-4 text-center">
          <div className="mb-4 inline-flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-lg font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              VaxLedger
            </span>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Stay informed, stay safe — trusting <span className="font-semibold text-foreground">VaxLedger</span> to protect your health every step of the way.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Blockchain Secured
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-blue-500" />
              Real-time Tracking
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-purple-500" />
              Verified Authenticity
            </span>
          </div>
        </div>
      </footer>
    </div>;
};
export default Landing;