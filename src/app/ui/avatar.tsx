type Props = {
  user: { display_name: string; avatar_url: string | null };
  className: string;
};

export function Avatar({ user, className }: Props) {
  if (user.avatar_url) {
    return (
      <span
        className={`block rounded-full bg-cover bg-center ${className}`}
        style={{ backgroundImage: `url("${user.avatar_url}")` }}
      />
    );
  }

  return (
    <span className={`grid place-items-center rounded-full bg-ink font-semibold text-ground ${className}`}>
      {user.display_name[0].toUpperCase()}
    </span>
  );
}
