import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
export default function NotFound() {
    return (<div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-card border border-card-border rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-mint/10 rounded-full blur-3xl pointer-events-none"/>

        <div className="w-16 h-16 rounded-2xl bg-mint/15 border border-mint/30 text-mint mx-auto flex items-center justify-center mb-6 shadow-inner">
          <ShieldAlert className="w-8 h-8"/>
        </div>

        <h1 className="text-3xl font-extrabold text-foreground tracking-tight mb-2">404</h1>
        <h2 className="text-xl font-bold text-foreground/90 mb-3">Page Not Found</h2>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          The requested page or route doesn&apos;t exist or may have been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-mint hover:bg-mint/90 text-mint-foreground font-bold text-sm transition shadow-lg shadow-mint/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2">
            <ArrowLeft className="w-4 h-4"/>
            <span>Go to Dashboard</span>
          </Link>
          <Link to="/" className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-card hover:bg-muted border border-card-border text-foreground font-medium text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <Home className="w-4 h-4"/>
            <span>Landing Page</span>
          </Link>
        </div>
      </div>
    </div>);
}
