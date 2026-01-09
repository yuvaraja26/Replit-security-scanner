import { Card } from "@/components/ui-components";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background bg-grid-pattern">
      <Card className="w-full max-w-md mx-4 text-center py-12">
        <div className="mb-4 flex justify-center">
          <AlertTriangle className="h-12 w-12 text-warning" />
        </div>
        <h1 className="text-2xl font-bold font-display text-white mb-2">404 Page Not Found</h1>
        <p className="text-muted-foreground mb-6">
          The resource you are looking for might have been removed or is temporarily unavailable.
        </p>
        <Link href="/" className="text-primary hover:underline font-medium">
          Return to Dashboard
        </Link>
      </Card>
    </div>
  );
}
