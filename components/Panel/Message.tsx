/** Result of an action. The box is always there, so a screen reader announces what appears in it. */
const Message = ({ error, done }: { error?: string; done?: string }) => (
    <div aria-live="polite">
        {(error || done) && (
            <p
                className={`text text-main-color! border-l-4 pl-3 ${error ? "border-red" : "border-secondary-color"}`}
            >
                {error || done}
            </p>
        )}
    </div>
);

export default Message;
