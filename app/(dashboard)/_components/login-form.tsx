
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plane } from "lucide-react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        callbackUrl: "/dashboard",
        email: email.trim(),
        password,
      });

      if (!result || !result.ok || result.error) {
        toast.error("Login Failed", {
          description: "Invalid email or password.",
        });

        setLoading(false);
        return;
      }

      toast.success("Login Successful", {
        description: "Redirecting to dashboard...",
      });

      window.location.replace("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      toast.error("Login Failed", {
        description: "Unable to complete login. Please try again.",
      });

      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center">
          <div className="mb-4 flex items-center gap-2">
            <Plane className="h-8 w-8 text-[#FF8C00]" />
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              SkyFlyWithUs
            </span>
          </div>

          <h2 className="text-xl text-gray-600 dark:text-gray-300">
            Admin Dashboard
          </h2>
        </div>

        <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
          <h3 className="mb-6 text-center text-2xl font-bold text-gray-900 dark:text-white">
            Admin Login
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                placeholder="teamdms@gmail.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#FF8C00] hover:bg-[#FFB667]"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
