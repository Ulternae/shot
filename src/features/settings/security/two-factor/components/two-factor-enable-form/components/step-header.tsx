interface StepHeaderProps {
  description: string;
  number: number;
  title: string;
}

const StepHeader = ({ description, number, title }: StepHeaderProps) => (
  <header className="flex max-w-xl items-center gap-2">
    <span className="text-4xl font-semibold leading-none text-foreground/90">
      {number}
    </span>
    <div>
      <h2 className="text-xl font-semibold leading-tight">{title}</h2>
      <p className="text-xs leading-tight text-muted-foreground">
        {description}
      </p>
    </div>
  </header>
);

export { StepHeader };
