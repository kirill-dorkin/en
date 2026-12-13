import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { joinClass } from "@/actions/classes";
import { ActionForm } from "@/components/action-form";
import db from "@/db/drizzle";
import { classes, users } from "@/db/schema";
import { currentUser } from "@/lib/auth";

type JoinPageProps = {
  params: Promise<{ code: string }>;
};

// The invitation link a teacher sends to students. Opening it changes
// nothing: the group's teacher can reset a member's password, so joining
// takes the student's own click.
const JoinPage = async ({ params }: JoinPageProps) => {
  const { code } = await params;
  const user = await currentUser();

  if (!user) redirect(`/sign-up?join=${encodeURIComponent(code)}`);
  if (user.role === "TEACHER") redirect("/class");

  const [group] = await db
    .select({ name: classes.name, code: classes.code, teacher: users.name })
    .from(classes)
    .innerJoin(users, eq(classes.teacherId, users.id))
    .where(eq(classes.code, code.toUpperCase()));
  if (!group) redirect("/class");

  return (
    <div className="w-full max-w-[400px] text-center">
      <h1 className="mb-3 text-2xl font-bold text-neutral-700">
        Вступить в группу «{group.name}»?
      </h1>
      <p className="mb-6 text-neutral-500">
        Учитель: {group.teacher}. Он увидит ваши результаты и сможет выдать вам
        новый пароль, если вы забудете свой.
      </p>

      <ActionForm action={joinClass} submit="Вступить в группу">
        <input type="hidden" name="code" value={group.code} />
      </ActionForm>
    </div>
  );
};

export default JoinPage;
