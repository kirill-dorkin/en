import { currentUser } from "@/lib/auth";

// Teachers edit the course content.
export const getIsAdmin = async () => {
  return (await currentUser())?.role === "TEACHER";
};
