"use client"
import { useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const adminDashboard = () => {
  const { signOut } = useClerk();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      // Clears the session and redirects to sign-in instantly
      await signOut(() => router.push("/sign-in"));
    } catch (error) {
      console.error("Failed to log out cleanly:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-background">
      <div className="text-2xl font-bold">Admin</div>
      
      <Button 
        onClick={handleLogout} 
        variant="destructive"
        className="px-6 py-2"
      >
        Log Out
      </Button>
    </div>
  );
};

export default adminDashboard