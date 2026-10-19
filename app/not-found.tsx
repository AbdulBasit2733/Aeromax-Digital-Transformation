import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#131726] text-white px-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 bg-[#1d2339] border border-slate-700/80 rounded-2xl shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d99a36]/10 border border-[#d99a36]/30 shadow-inner p-2.5">
          <Image
            src="/logo_2.webp"
            alt="Aeromax Engineering Logo"
            width={36}
            height={36}
            className="h-full w-full object-contain brightness-0 invert"
          />
        </div>
        <p className="text-5xl font-serif text-[#d99a36] font-normal">404</p>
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
