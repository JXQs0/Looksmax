"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function FollowButton({
  targetUserId,
  currentUserId,
  initiallyFollowing
}: {
  targetUserId: string;
  currentUserId: string | null;
  initiallyFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const router = useRouter();

  if (currentUserId === targetUserId) return null;

  async function toggle() {
    if (!currentUserId) {
      router.push("/login");
      return;
    }
    const supabase = createClient();
    if (following) {
      setFollowing(false);
      await supabase
        .from("follows")
        .delete()
        .eq("follower_id", currentUserId)
        .eq("following_id", targetUserId);
    } else {
      setFollowing(true);
      await supabase
        .from("follows")
        .insert({ follower_id: currentUserId, following_id: targetUserId });
    }
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`rounded-full px-5 py-2 text-sm font-bold transition ${
        following
          ? "border border-line text-gray-200 hover:border-gray-500"
          : "bg-accent text-ink"
      }`}
    >
      {following ? "Seguindo" : "Seguir"}
    </button>
  );
}
