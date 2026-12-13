import { saveLesson } from "@/app/actions";
import type { Lesson } from "@/lib/db";
import { formatWords } from "@/lib/words";
import { ActionForm } from "./ActionForm";

export function LessonForm({ classId, lesson }: { classId: string; lesson?: Lesson }) {
  return (
    <ActionForm action={saveLesson} submit="Сохранить урок" className="sheet max-w-2xl space-y-4">
      <input type="hidden" name="classId" value={classId} />
      {lesson && <input type="hidden" name="lessonId" value={lesson.id} />}
      <div>
        <label className="label" htmlFor="title">Название урока</label>
        <input className="input" id="title" name="title" defaultValue={lesson?.title} placeholder="Unit 3. My neighbours" maxLength={100} required />
      </div>
      <div>
        <label className="label" htmlFor="words">Слова: каждое с новой строки, перевод через дефис с пробелами</label>
        <textarea
          className="input font-serif"
          id="words"
          name="words"
          rows={9}
          defaultValue={lesson && formatWords(lesson.words)}
          placeholder={"to borrow - брать взаймы\na neighbour - сосед\ncurious - любопытный"}
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="text">Текст или правило к уроку, если нужно</label>
        <textarea className="input" id="text" name="text" rows={6} defaultValue={lesson?.text} maxLength={5000} />
      </div>
    </ActionForm>
  );
}
