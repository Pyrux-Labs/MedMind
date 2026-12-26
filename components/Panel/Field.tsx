import { input } from "./styles";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    hint?: string;
}

const Field = ({ label, hint, ...props }: FieldProps) => (
    <label className="flex flex-col gap-1.5">
        <span className="label">{label}</span>
        <input {...props} className={input} />
        {hint && <span className="label font-normal!">{hint}</span>}
    </label>
);

export default Field;
