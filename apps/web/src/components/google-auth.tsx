import { Button } from "@hireok-mono/ui/components/button";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

type GoogleAuthProps = {
  mode: "signin" | "signup";
};

export default function GoogleAuth({ mode }: GoogleAuthProps) {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [promptDismissed, setPromptDismissed] = useState(false);
  const actionLabel = mode === "signin" ? "Continue with Google" : "Sign up with Google";
  const dashboardUrl =
    typeof window === "undefined"
      ? "/dashboard"
      : new URL("/dashboard", window.location.origin).toString();

  useEffect(() => {
    if (isPending || session) {
      return;
    }

    let isActive = true;

    void authClient
      .oneTap({
        fetchOptions: {
          onSuccess: () => {
            navigate({ to: "/dashboard" });
          },
          onError: (ctx) => {
            if (!isActive) {
              return;
            }

            setPromptDismissed(true);
            toast.error(ctx.error.message || "Google One Tap could not start.");
          },
        },
        onPromptNotification: () => {
          if (isActive) {
            setPromptDismissed(true);
          }
        },
      })
      .catch((error) => {
        if (!isActive) {
          return;
        }

        setPromptDismissed(true);
        toast.error(error instanceof Error ? error.message : "Google One Tap could not start.");
      });

    return () => {
      isActive = false;
    };
  }, [isPending, navigate, session]);

  if (isPending || session) {
    return null;
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="w-full justify-center"
        onClick={() =>
          authClient.signIn.social({
            provider: "google",
            callbackURL: dashboardUrl,
          })
        }
      >
        {actionLabel}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        {promptDismissed
          ? "Google One Tap was dismissed, so you can keep going with the button above."
          : "Google One Tap will appear automatically when your browser allows it."}
      </p>
    </div>
  );
}
