import { redirect } from "next/navigation";

import { addToClass } from "@/db/classes";
import { currentUser } from "@/lib/auth";

type JoinPageProps = {
  params: Promise<{ code: string }>;
};

// The invitation link a teacher sends to students.
const JoinPage = async ({ params }: JoinPageProps) => {
  const { code } = await params;
  const user = await currentUser();

  if (!user) redirect(`/sign-up?join=${encodeURIComponent(code)}`);
  if (user.role === "TEACHER") redirect("/class");

  redirect((await addToClass(user, code)) ? "/learn" : "/class");
};

export default JoinPage;
