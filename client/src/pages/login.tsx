import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

async function fetchMe() {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  const text = await res.text();
  let data: any = undefined;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    // probably got HTML (index.html) instead of JSON
  }
  if (!res.ok) {
    const message =
      (data && data.message) ||
      (res.status === 404
        ? "Session endpoint not found – is the backend server running?"
        : "Failed to load session");
    throw new Error(message);
  }
  return (data ??
    { user: null }) as Promise<{ user: { id: string; username: string } | null }>;
}

async function authRequest(
  path: "/api/auth/login" | "/api/auth/register",
  body: { username: string; password: string },
) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: any = undefined;
  const looksLikeHtml = text.trim().startsWith("<");
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    // non-JSON response (likely HTML / server error)
  }
  if (!res.ok) {
    const message =
      (data && data.message) ||
      (res.status === 404
        ? "Auth endpoint not found – is the backend server running?"
        : "Auth failed");
    throw new Error(message);
  }
  if (!data || typeof data.username !== "string") {
    if (looksLikeHtml) {
      throw new Error(
        "Received HTML instead of JSON from auth endpoint – open the app via the server URL (npm run dev) rather than the Vite port.",
      );
    }
    throw new Error("Auth succeeded but server did not return a username.");
  }
  return data as { id: string; username: string };
}

export default function LoginPage() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    staleTime: 60_000,
    onSuccess: (data) => {
      if (data.user) {
        navigate("/projects");
      }
    },
  });

  const mutation = useMutation({
    mutationFn: (vars: { username: string; password: string }) =>
      authRequest(
        mode === "login" ? "/api/auth/login" : "/api/auth/register",
        vars,
      ),
    onSuccess: async (user) => {
      toast({
        title: mode === "login" ? "Welcome back" : "Account created",
        description: `Logged in as ${user.username}`,
      });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      navigate("/projects");
    },
    onError: (err: any) => {
      toast({
        title: "Authentication failed",
        description: err.message ?? "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ username, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md p-8 shadow-xl border border-slate-200 bg-white">
        <div className="mb-6 text-center">
          <h1 className="font-serif text-2xl font-bold text-slate-900 mb-1">
            {mode === "login" ? "Login to ShadiBio" : "Create your ShadiBio account"}
          </h1>
          <p className="text-sm text-slate-500">
            Save your biodatas in folders, just like projects in Overleaf.
          </p>
        </div>

        <div className="flex mb-6 bg-slate-100 rounded-full p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-1.5 text-sm rounded-full transition-all ${
              mode === "login"
                ? "bg-white shadow-sm text-slate-900"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-1.5 text-sm rounded-full transition-all ${
              mode === "register"
                ? "bg-white shadow-sm text-slate-900"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. aarav95"
              required
              autoComplete="username"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>
          <Button
            type="submit"
            className="w-full mt-2"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? mode === "login"
                ? "Logging in..."
                : "Creating account..."
              : mode === "login"
                ? "Login"
                : "Create account"}
          </Button>
        </form>

        <div className="mt-6 text-xs text-slate-500 text-center">
          <p>
            By continuing you agree to our terms. This demo stores data in memory,
            so it resets when the server restarts.
          </p>
          <p className="mt-2">
            <Link href="/">
              <span className="text-primary hover:underline cursor-pointer">
                Back to homepage
              </span>
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}


