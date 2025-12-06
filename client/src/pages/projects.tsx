import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FolderTreeResponse, BiodataDocument } from "@/lib/types";

async function fetchMe() {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to load session");
  return res.json() as Promise<{ user: { id: string; username: string } | null }>;
}

async function fetchTree() {
  const res = await fetch("/api/biodata/tree", { credentials: "include" });
  if (res.status === 401) {
    throw new Error("unauthorized");
  }
  if (!res.ok) throw new Error("Failed to load biodatas");
  return res.json() as Promise<FolderTreeResponse>;
}

export default function ProjectsPage() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const meQuery = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const treeQuery = useQuery({
    queryKey: ["biodata-tree"],
    queryFn: fetchTree,
    enabled: !!meQuery.data?.user,
  });

  const visibleDocuments = useMemo(() => {
    if (!treeQuery.data) return [];
    return [...treeQuery.data.documents].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [treeQuery.data]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    navigate("/");
  };

  if (meQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Loading your workspace...</p>
      </div>
    );
  }

  if (!meQuery.data?.user) {
    navigate("/login");
    return null;
  }

  const user = meQuery.data.user;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" className="px-2">
              <span className="font-serif text-xl font-bold text-primary">
                ShadiBio
              </span>
            </Button>
          </Link>
          <span className="text-sm text-slate-400">/ My Biodatas</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">
            Signed in as <span className="font-medium">{user.username}</span>
          </span>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-5xl w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-2xl text-slate-900">
              Your biodata pages
            </h1>
            <p className="text-sm text-slate-500">
              Create, save, and reopen biodata pages for your matches.
            </p>
          </div>
          <Link href="/create">
            <Button>Create new biodata</Button>
          </Link>
        </div>

        <div className="mt-4">
          <h2 className="text-sm font-semibold text-slate-600">
            Your biodata pages
          </h2>
          {treeQuery.isLoading ? (
            <p className="text-xs text-slate-500 mt-2">Loading biodatas...</p>
          ) : visibleDocuments.length === 0 ? (
            <p className="text-xs text-slate-500 mt-2">
              Biodatas you save from the editor will show up here.
            </p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {visibleDocuments.map((doc: BiodataDocument) => (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/create?doc=${doc.id}`)}
                    className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-md px-3 py-2 text-slate-700 hover:border-primary/60 hover:bg-primary/5 text-left"
                  >
                    <span className="truncate">{doc.name}</span>
                    <span className="text-[10px] text-slate-400 ml-2">
                      {new Date(doc.updatedAt).toLocaleDateString()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}


