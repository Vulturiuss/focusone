"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function GetStartedButton() {
  const [path, setPath] = useState("/login");
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) setPath("/");
    });
  }, []);
  return (
    <Link href={path} className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:opacity-90">
      {path === "/" ? "Ouvrir l’app" : "Commencer gratuitement"}
    </Link>
  );
}
