import { setNewPassword } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";

type ResetPageProps = {
  params: Promise<{ token: string }>;
};

const ResetPage = async ({ params }: ResetPageProps) => {
  const { token } = await params;

  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-6 text-center text-2xl font-bold text-neutral-700">
        Новый пароль
      </h1>

      <ActionForm action={setNewPassword} submit="Сохранить и войти">
        <input type="hidden" name="token" value={token} />

        <div>
          <label className={labelClassName} htmlFor="password">
            Новый пароль, не короче 6 символов
          </label>
          <input
            className={inputClassName}
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
      </ActionForm>
    </div>
  );
};

export default ResetPage;
