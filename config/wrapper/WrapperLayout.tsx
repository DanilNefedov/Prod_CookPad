export default function WrapperLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="wrapper non-over">
            {children}
        </div>
    );
}
