import { getTranslations } from "next-intl/server";
import { CreateOrganizationForm } from "../create-organization-form";

const CreateOrganizationPanel = async () => {
  const t = await getTranslations("organizations.new");

  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-14 px-4 py-14 max-sm:gap-10 max-sm:py-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-base font-semibold text-foreground">{t("heading")}</h2>
        <p className="max-w-2xl text-xs/relaxed text-muted-foreground">{t("members_description")}</p>
      </div>

      <div className="mt-auto pb-16 max-sm:pb-6">
        <CreateOrganizationForm />
      </div>
    </main>
  );
};

export { CreateOrganizationPanel };
