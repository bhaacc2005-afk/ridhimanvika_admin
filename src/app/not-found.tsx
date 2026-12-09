import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="max-w-md w-full text-center py-16">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#B99656]">
          404 Error — M/S Ridhimanvika Enterprises
        </p>
        <h1
          className="text-3xl md:text-4xl font-bold text-[#142B45] mt-2 tracking-tight"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Page Not Found
        </h1>
        <p className="text-[#6B7280] text-sm mt-4 leading-relaxed">
          The requested portal page could not be located or may have been moved.
          Return to the dashboard or sign in to continue.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button href="/dashboard" variant="primary" size="md">
            Go to Dashboard
          </Button>
          <Button href="/login" variant="secondary" size="md">
            Portal Login
          </Button>
        </div>
      </div>
    </div>
  );
}
