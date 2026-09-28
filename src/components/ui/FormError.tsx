type FormErrorProps = {
  message: string;
};

export default function FormError({ message }: FormErrorProps) {
  if (!message) return null;

  return (
    <p role="alert" className="rounded-lg bg-danger/15 p-3 text-sm text-danger">
      {message}
    </p>
  );
}
