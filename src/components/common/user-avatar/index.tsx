import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  className?: string;
  image?: null | string;
  name?: null | string;
  size?: "default" | "lg" | "sm";
}

const getInitial = (name?: null | string) => {
  const value = name?.trim() || "?";

  return value.charAt(0).toUpperCase();
};

const UserAvatar = ({
  className,
  image,
  name,
  size = "default",
}: UserAvatarProps) => {
  return (
    <Avatar className={cn("rounded-full", className)} size={size}>
      <AvatarImage src={image ?? undefined} alt="" />
      <AvatarFallback>{getInitial(name)}</AvatarFallback>
    </Avatar>
  );
};

export { UserAvatar };
