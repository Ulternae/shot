import { useTranslations } from "next-intl";

interface FormErrorsProps<TField extends string> {
  fieldErrors?: Partial<Record<TField, string[]>>;
  formError?: string;
}

const errorClassName = "relative rounded-lg border border-border bg-background px-3 py-4 text-xs text-foreground";
const labelClassName = "absolute left-3 top-0 max-w-[calc(100%-2rem)] -translate-y-1/2 overflow-hidden text-ellipsis whitespace-nowrap bg-background px-2 text-[11px] font-semibold uppercase leading-none text-destructive";
const messagesClassName = "m-0 p-0 leading-tight";

const fieldToTranslationKey = (field: string) =>
  field.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const FormErrors = <TField extends string>({ fieldErrors, formError }: FormErrorsProps<TField>) => {

  const common = useTranslations("common.fields")
  const error = useTranslations("error")

  const entries = Object.entries(fieldErrors ?? {}) as [TField, string[]][];

  if (entries.length === 0 && !formError) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 pt-2" role="alert" aria-live="polite">
      {entries.map(([field, messages]) => (
        <div className={errorClassName} key={field}>
          <span className={labelClassName}>
            {common.has(fieldToTranslationKey(String(field))) ? common(fieldToTranslationKey(String(field))) : String(field)}
          </span>
          <ul className={messagesClassName}>
            {messages.map((message) => (
              <li key={message}>{error.has(message) ? error(message) : message}</li>
            ))}
          </ul>
        </div>
      ))}


      {formError && (
        <div className={errorClassName}>
          <span className={labelClassName}>{common("error")}</span>
          <p className={messagesClassName}>
            {error.has(formError) ? error(formError) : error("GENERIC_ERROR")}
          </p>
        </div>
      )}
    </div>
  );
};

export { FormErrors };
