import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1d2339] text-white px-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 bg-[#252d49] border border-slate-700 rounded-xl shadow-2xl">
        <p className="text-6xl font-serif text-[#d99a36] font-normal">404</p>
        <div className="space-y-2">
          <h1 className="text-2xl font-serif text-white">Page Not Found</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            The engineering specification, project, or page you are looking for does not exist or has been relocated.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
          <Button variant="amber" asChild>
            <Link href="/" className="flex items-center justify-center gap-2">
              <Home className="h-4 w-4" /> Aeromax Home
            </Link>
          </Button>
          <Button
            variant="outline"
            asChild
            className="border-slate-600 text-white hover:bg-slate-800"
          >
            <Link href="/projects" className="flex items-center justify-center gap-2">
              <ArrowLeft className="h-4 w-4" /> View Projects
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
